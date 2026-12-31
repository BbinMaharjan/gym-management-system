const User = require('../models/User');
const { ALLOWED_ROLES, ALLOWED_PERMISSIONS } = require('../config/permissions');
const { escapeRegex, EMAIL_REGEX } = require('../utils/helpers');

const validatePermissions = (permissions) => {
  if (permissions === undefined) return { value: undefined };
  if (!Array.isArray(permissions)) {
    return { error: 'Permissions must be an array' };
  }
  const invalid = permissions.filter((p) => !ALLOWED_PERMISSIONS.includes(p));
  if (invalid.length > 0) {
    return { error: `Invalid permissions: ${invalid.join(', ')}` };
  }
  return { value: [...new Set(permissions)] };
};

const validatePassword = (password) => {
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return 'Password must be between 8 and 128 characters';
  }
  return null;
};

exports.getUsers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = {};
    if (search) {
      const safeSearch = escapeRegex(String(search).slice(0, 100));
      filter.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { email: { $regex: safeSearch, $options: 'i' } },
      ];
    }
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).lean();
    res.json(users);
  } catch (err) {
    next(err);
  }
};

exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password').lean();
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, role = 'staff', permissions = [] } = req.body || {};

    if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
      return res.status(400).json({ error: 'Name is required (max 100 characters)' });
    }
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ error: 'A valid email is required' });
    }
    const passwordError = validatePassword(password);
    if (passwordError) return res.status(400).json({ error: passwordError });
    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }
    if (role === 'superadmin' && req.user.role !== 'superadmin') {
      return res.status(403).json({ error: 'Only a SuperAdmin can create another SuperAdmin' });
    }
    const perms = validatePermissions(permissions);
    if (perms.error) return res.status(400).json({ error: perms.error });

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role,
      permissions: role === 'superadmin' ? [] : perms.value || [],
      createdBy: req.user._id,
    });
    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
      isActive: user.isActive,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { name, email, role, permissions, isActive, password } = req.body || {};
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (user.role === 'superadmin' && req.user.role !== 'superadmin') {
      return res.status(403).json({ error: 'Only a SuperAdmin can modify a SuperAdmin account' });
    }
    if (role !== undefined && role !== user.role && user.role === 'superadmin') {
      return res.status(400).json({ error: 'Cannot change SuperAdmin role' });
    }

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
        return res.status(400).json({ error: 'Name is required (max 100 characters)' });
      }
      user.name = name.trim();
    }
    if (email !== undefined) {
      const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
      if (!EMAIL_REGEX.test(normalizedEmail)) {
        return res.status(400).json({ error: 'A valid email is required' });
      }
      user.email = normalizedEmail;
    }
    if (role !== undefined) {
      if (!ALLOWED_ROLES.includes(role)) {
        return res.status(400).json({ error: 'Invalid role' });
      }
      if (role === 'superadmin' && req.user.role !== 'superadmin') {
        return res.status(403).json({ error: 'Only a SuperAdmin can grant the SuperAdmin role' });
      }
      user.role = role;
    }
    if (permissions !== undefined) {
      const perms = validatePermissions(permissions);
      if (perms.error) return res.status(400).json({ error: perms.error });
      user.permissions = perms.value;
    }
    if (isActive !== undefined) {
      if (typeof isActive !== 'boolean') {
        return res.status(400).json({ error: 'isActive must be a boolean' });
      }
      if (user._id.equals(req.user._id) && isActive === false) {
        return res.status(400).json({ error: 'You cannot deactivate your own account' });
      }
      user.isActive = isActive;
    }
    if (password !== undefined) {
      const passwordError = validatePassword(password);
      if (passwordError) return res.status(400).json({ error: passwordError });
      user.password = password;
    }
    if (user.role === 'superadmin') {
      user.permissions = [];
    }

    await user.save();
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
      isActive: user.isActive,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role === 'superadmin') {
      return res.status(400).json({ error: 'Cannot delete SuperAdmin' });
    }
    if (user._id.equals(req.user._id)) {
      return res.status(400).json({ error: 'You cannot delete your own account' });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};
