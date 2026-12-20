const express = require('express');
const router = express.Router();
const {
  getEquipment,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  deleteEquipment
} = require('../controllers/equipmentController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getEquipment);
router.get('/:id', getEquipmentById);
router.post('/', protect, authorize('teacher', 'admin'), createEquipment);
router.put('/:id', protect, authorize('teacher', 'admin'), updateEquipment);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteEquipment);

module.exports = router;
