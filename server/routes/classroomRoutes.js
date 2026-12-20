const express = require('express');
const router = express.Router();
const {
  getSessions,
  getSessionByCode,
  createSession,
  joinSession,
  getSessionMessages,
  postMessage,
  postAnnouncement,
  updateSessionStatus
} = require('../controllers/classroomController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, getSessions);
router.post('/', protect, authorize('teacher', 'admin'), createSession);
router.get('/:code', protect, getSessionByCode);
router.post('/:code/join', protect, joinSession);
router.get('/:code/messages', protect, getSessionMessages);
router.post('/:code/messages', protect, postMessage);
router.post('/:code/announcements', protect, authorize('teacher', 'admin'), postAnnouncement);
router.put('/:code/status', protect, authorize('teacher', 'admin'), updateSessionStatus);

module.exports = router;
