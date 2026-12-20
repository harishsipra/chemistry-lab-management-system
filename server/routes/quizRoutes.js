const express = require('express');
const router = express.Router();
const {
  getQuizzes,
  getQuizById,
  submitQuizAttempt,
  getMyQuizAttempts,
  getAllStudentResults,
  createQuiz,
  deleteQuiz
} = require('../controllers/quizController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getQuizzes);
router.get('/attempts/my', protect, getMyQuizAttempts);
router.get('/results/all', protect, authorize('teacher', 'admin'), getAllStudentResults);
router.get('/:id', getQuizById);
router.post('/:id/submit', protect, submitQuizAttempt);
router.post('/', protect, authorize('teacher', 'admin'), createQuiz);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteQuiz);

module.exports = router;
