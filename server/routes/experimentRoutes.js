const express = require('express');
const router = express.Router();
const {
  getExperiments,
  getExperimentById,
  createExperiment,
  updateExperiment,
  deleteExperiment,
  toggleBookmark,
  getCategories
} = require('../controllers/experimentController');
const { protect, authorize } = require('../middleware/auth');

router.get('/categories/stats', getCategories);
router.get('/', getExperiments);
router.get('/:id', getExperimentById);
router.post('/', protect, authorize('teacher', 'admin'), createExperiment);
router.put('/:id', protect, authorize('teacher', 'admin'), updateExperiment);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteExperiment);
router.post('/:id/bookmark', protect, toggleBookmark);

module.exports = router;
