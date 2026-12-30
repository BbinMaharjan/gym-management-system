const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/websiteController');
const { verifyToken, checkPermission } = require('../middleware/auth');
const websiteUpload = require('../middleware/websiteUpload');

router.use(verifyToken, checkPermission('website:manage'));

router.get('/settings', ctrl.getAdminSettings);
router.put('/settings', ctrl.updateSettings);

router.get('/programs', ctrl.getAdminPrograms);
router.post('/programs', ctrl.createProgram);
router.put('/programs/:id', ctrl.updateProgram);
router.delete('/programs/:id', ctrl.deleteProgram);

router.get('/trainers', ctrl.getAdminTrainers);
router.post('/trainers', ctrl.createTrainer);
router.put('/trainers/:id', ctrl.updateTrainer);
router.delete('/trainers/:id', ctrl.deleteTrainer);

router.get('/gallery', ctrl.getAdminGallery);
router.post('/gallery', ctrl.createGalleryItem);
router.put('/gallery/:id', ctrl.updateGalleryItem);
router.delete('/gallery/:id', ctrl.deleteGalleryItem);

router.get('/testimonials', ctrl.getAdminTestimonials);
router.post('/testimonials', ctrl.createTestimonial);
router.put('/testimonials/:id', ctrl.updateTestimonial);
router.delete('/testimonials/:id', ctrl.deleteTestimonial);

router.get('/inquiries', ctrl.getAdminInquiries);
router.patch('/inquiries/:id', ctrl.updateInquiryStatus);
router.delete('/inquiries/:id', ctrl.deleteInquiry);

router.post('/upload', websiteUpload.single('image'), ctrl.uploadWebsiteImage);

module.exports = router;
