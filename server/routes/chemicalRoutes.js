const express = require('express');
const router = express.Router();
const {
  getChemicals,
  getChemicalById,
  createChemical,
  updateChemical,
  deleteChemical
} = require('../controllers/chemicalController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getChemicals);
router.get('/:id', getChemicalById);
router.post('/', protect, authorize('teacher', 'admin'), createChemical);
router.put('/:id', protect, authorize('teacher', 'admin'), updateChemical);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteChemical);

module.exports = router;
