const express = require('express');
const router = express.Router();
const {
  getResources,
  createResource,
  deleteResource,
  incrementViews
} = require('../controllers/resourceController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getResources);
router.post('/', protect, authorize('teacher', 'admin'), createResource);
router.post('/:id/view', incrementViews);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteResource);

module.exports = router;
