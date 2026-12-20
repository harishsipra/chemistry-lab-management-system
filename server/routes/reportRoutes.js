const express = require('express');
const router = express.Router();
const {
  getMyReports,
  getReportById,
  saveReportDraft,
  submitReport,
  getAllReportsForTeacher,
  gradeReport
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my', protect, getMyReports);
router.get('/review/all', protect, authorize('teacher', 'admin'), getAllReportsForTeacher);
router.get('/:id', protect, getReportById);
router.post('/', protect, saveReportDraft);
router.put('/:id/submit', protect, submitReport);
router.put('/:id/grade', protect, authorize('teacher', 'admin'), gradeReport);

module.exports = router;
