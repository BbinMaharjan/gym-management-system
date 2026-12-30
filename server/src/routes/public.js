const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const ctrl = require('../controllers/websiteController');

const inquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { error: 'Too many inquiries submitted, please try again later' },
});

router.get('/settings', ctrl.getPublicSettings);
router.get('/home', ctrl.getPublicHome);
router.get('/programs', ctrl.getPublicPrograms);
router.get('/programs/:slug', ctrl.getPublicProgram);
router.get('/plans', ctrl.getPublicPlans);
router.get('/trainers', ctrl.getPublicTrainers);
router.get('/gallery', ctrl.getPublicGallery);
router.get('/testimonials', ctrl.getPublicTestimonials);
router.post('/inquiries', inquiryLimiter, ctrl.createInquiry);

module.exports = router;
