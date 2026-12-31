const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/websiteController');

router.get('/settings', ctrl.getPublicSettings);
router.get('/home', ctrl.getPublicHome);
router.get('/programs', ctrl.getPublicPrograms);
router.get('/programs/:slug', ctrl.getPublicProgram);
router.get('/plans', ctrl.getPublicPlans);
router.get('/trainers', ctrl.getPublicTrainers);
router.get('/gallery', ctrl.getPublicGallery);
router.get('/testimonials', ctrl.getPublicTestimonials);
router.post('/inquiries', ctrl.createInquiry);

module.exports = router;
