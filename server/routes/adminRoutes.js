const express = require('express');
const router = express.Router();
const {
  getStats,
  getUsers,
  createUser,
  toggleUserStatus,
  updateUserRole,
  deleteUser,
  getAuditLogs
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// Route-level protection and authorization
router.use(protect);

router.get('/stats', authorize('admin'), getStats);
router.get('/users', authorize('teacher', 'admin'), getUsers);
router.post('/users', authorize('admin'), createUser);
router.put('/users/:id/status', authorize('admin'), toggleUserStatus);
router.put('/users/:id/role', authorize('admin'), updateUserRole);
router.delete('/users/:id', authorize('admin'), deleteUser);
router.get('/audit-logs', authorize('admin'), getAuditLogs);

module.exports = router;
