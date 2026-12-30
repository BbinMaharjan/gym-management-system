import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Table,
  Button,
  Input,
  Space,
  Tag,
  Modal,
  Form,
  Select,
  Checkbox,
  message,
  Popconfirm,
  Avatar,
  Badge,
  Empty,
  Tooltip,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  SearchOutlined,
  ReloadOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { usersAPI } from "../../api/api";
import { usePermission } from "../../hooks/useAuth";
import PageHeader from "../../components/PageHeader";
import type { User } from "../../types";

const PERMISSION_GROUPS = [
  {
    label: "Members",
    items: [
      { value: "members:view", label: "View" },
      { value: "members:create", label: "Create" },
      { value: "members:edit", label: "Edit" },
      { value: "members:delete", label: "Delete" },
      { value: "members:manage", label: "Manage plans" },
    ],
  },
  {
    label: "Payments",
    items: [
      { value: "payments:view", label: "View" },
      { value: "payments:manage", label: "Manage" },
    ],
  },
  {
    label: "Attendance",
    items: [
      { value: "attendance:view", label: "View" },
      { value: "attendance:manage", label: "Manage" },
    ],
  },
  {
    label: "Equipment",
    items: [
      { value: "equipment:view", label: "View" },
      { value: "equipment:create", label: "Create" },
      { value: "equipment:edit", label: "Edit" },
      { value: "equipment:delete", label: "Delete" },
    ],
  },
  {
    label: "Administration",
    items: [
      { value: "users:manage", label: "Manage users" },
      { value: "website:manage", label: "Manage website" },
      { value: "reports:view", label: "View reports" },
    ],
  },
];

const roleColors: Record<User["role"], string> = {
  superadmin: "gold",
  admin: "blue",
  staff: "default",
};

const roleLabels: Record<User["role"], string> = {
  superadmin: "Super Admin",
  admin: "Admin",
  staff: "Staff",
};

export default function Users() {
  const queryClient = useQueryClient();
  const canManage = usePermission("users:manage");
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();
  const watchedRole = Form.useWatch("role", form);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["users", search],
    queryFn: async () => {
      const res = await usersAPI.getAll(search || undefined);
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: Partial<User> & { password?: string }) =>
      usersAPI.create(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      message.success("User created successfully");
      setIsModalOpen(false);
      form.resetFields();
    },
    onError: () => {
      message.error("Failed to create user");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: Partial<User> }) =>
      usersAPI.update(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      message.success("User updated successfully");
      setIsModalOpen(false);
      setEditingUser(null);
      form.resetFields();
    },
    onError: () => {
      message.error("Failed to update user");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => usersAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      message.success("User deleted successfully");
    },
    onError: () => {
      message.error("Failed to delete user");
    },
  });

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    form.setFieldsValue({ role: "staff", permissions: [] });
    setIsModalOpen(true);
  };

  const handleEdit = (record: User) => {
    setEditingUser(record);
    form.setFieldsValue({
      name: record.name,
      email: record.email,
      role: record.role,
      permissions: record.permissions,
    });
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    form.resetFields();
  };

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      const payload = { ...values };
      if (payload.role === "superadmin") {
        payload.permissions = [];
      }
      if (editingUser) {
        updateMutation.mutate({ id: editingUser._id, values: payload });
      } else {
        createMutation.mutate(payload);
      }
    });
  };

  const columns = [
    {
      title: "User",
      key: "user",
      render: (_: unknown, record: User) => (
        <Space size={12}>
          <Avatar
            size={38}
            style={{
              background:
                "linear-gradient(135deg, #075fac 0%, #06b6d4 100%)",
              fontWeight: 600,
              fontSize: 14,
              flexShrink: 0,
            }}
          >
            {record.name?.charAt(0)?.toUpperCase()}
          </Avatar>
          <div style={{ lineHeight: 1.35 }}>
            <div style={{ fontWeight: 600, color: "#0f172a" }}>
              {record.name}
            </div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>
              {record.email}
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (val: User["role"]) => (
        <Tag color={roleColors[val]}>{roleLabels[val] ?? val}</Tag>
      ),
    },
    {
      title: "Permissions",
      dataIndex: "permissions",
      key: "permissions",
      render: (val: string[], record: User) => {
        if (record.role === "superadmin") {
          return <Tag color="gold">All access</Tag>;
        }
        if (!val?.length) {
          return <span style={{ color: "#94a3b8", fontSize: 12.5 }}>None</span>;
        }
        const visible = val.slice(0, 3);
        const hidden = val.slice(3);
        return (
          <Space wrap size={[0, 4]}>
            {visible.map((p) => (
              <Tag key={p} style={{ margin: 0 }}>
                {p}
              </Tag>
            ))}
            {hidden.length > 0 && (
              <Tooltip title={hidden.join(", ")}>
                <Tag color="blue" style={{ margin: 0 }}>
                  +{hidden.length} more
                </Tag>
              </Tooltip>
            )}
          </Space>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "isActive",
      key: "isActive",
      render: (val: boolean) => (
        <Badge
          status={val ? "success" : "error"}
          text={
            <span style={{ fontSize: 13, color: "#475569" }}>
              {val ? "Active" : "Inactive"}
            </span>
          }
        />
      ),
    },
    ...(canManage
      ? [
          {
            title: "Actions",
            key: "actions",
            render: (_: unknown, record: User) => (
              <Space size={2}>
                <Tooltip title="Edit">
                  <Button
                    type="text"
                    icon={<EditOutlined />}
                    onClick={() => handleEdit(record)}
                  />
                </Tooltip>
                <Popconfirm
                  title="Delete this user?"
                  description="This action cannot be undone."
                  onConfirm={() => deleteMutation.mutate(record._id)}
                  okText="Delete"
                  cancelText="Cancel"
                  okButtonProps={{ danger: true }}
                >
                  <Tooltip title="Delete">
                    <Button type="text" danger icon={<DeleteOutlined />} />
                  </Tooltip>
                </Popconfirm>
              </Space>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="page">
      <PageHeader
        title="Users"
        subtitle="Manage staff accounts, roles and permissions"
        icon={<TeamOutlined />}
        actions={
          <>
            <Tooltip title="Refresh">
              <Button
                icon={<ReloadOutlined />}
                onClick={() =>
                  queryClient.invalidateQueries({ queryKey: ["users"] })
                }
              />
            </Tooltip>
            {canManage && (
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                Add User
              </Button>
            )}
          </>
        }
      />

      <div className="panel" style={{ overflow: "hidden" }}>
        <div className="toolbar" style={{ padding: "16px 20px", marginBottom: 0 }}>
          <Input
            placeholder="Search users by name or email..."
            prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 320, maxWidth: "100%" }}
            allowClear
          />
        </div>

        <Table
          columns={columns}
          dataSource={users}
          rowKey="_id"
          loading={isLoading}
          scroll={{ x: 760 }}
          pagination={{ pageSize: 10 }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No users found"
              />
            ),
          }}
        />
      </div>

      <Modal
        title={editingUser ? "Edit User" : "Add User"}
        open={isModalOpen}
        onOk={handleSubmit}
        okText={editingUser ? "Save Changes" : "Create User"}
        onCancel={handleCancel}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        width={640}
        centered
        styles={{
          body: { maxHeight: "calc(100vh - 200px)", overflowY: "auto" },
        }}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: "Please enter name" }]}
          >
            <Input prefix={<UserOutlined style={{ color: "#94a3b8" }} />} placeholder="Full name" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Please enter email" },
              { type: "email", message: "Please enter a valid email" },
            ]}
          >
            <Input placeholder="user@example.com" />
          </Form.Item>
          {!editingUser && (
            <Form.Item
              name="password"
              label="Password"
              rules={[{ required: true, message: "Please enter password" }]}
            >
              <Input.Password placeholder="Create a strong password" />
            </Form.Item>
          )}
          <Form.Item
            name="role"
            label="Role"
            rules={[{ required: true, message: "Please select role" }]}
          >
            <Select
              options={[
                { value: "superadmin", label: "Super Admin" },
                { value: "admin", label: "Admin" },
                { value: "staff", label: "Staff" },
              ]}
            />
          </Form.Item>
          {watchedRole && watchedRole !== "superadmin" && (
            <Form.Item
              name="permissions"
              label="Permissions"
              extra="Select the actions this user is allowed to perform."
            >
              <Checkbox.Group style={{ width: "100%" }}>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                  }}
                >
                  {PERMISSION_GROUPS.map((group) => (
                    <div
                      key={group.label}
                      style={{
                        padding: "12px 14px",
                        border: "1px solid #eef2f7",
                        borderRadius: 10,
                        background: "#fbfcfe",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#475569",
                          marginBottom: 8,
                        }}
                      >
                        {group.label}
                      </div>
                      <Space wrap size={[12, 8]}>
                        {group.items.map((item) => (
                          <Checkbox key={item.value} value={item.value}>
                            <span style={{ fontSize: 13 }}>{item.label}</span>
                          </Checkbox>
                        ))}
                      </Space>
                    </div>
                  ))}
                </div>
              </Checkbox.Group>
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
}
