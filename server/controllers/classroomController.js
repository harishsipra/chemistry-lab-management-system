const ClassroomSession = require('../models/ClassroomSession');
const Message = require('../models/Message');

// Helper to generate a 6-character clean session code
const generateSessionCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// @desc    Get all active/scheduled sessions
// @route   GET /api/classroom
exports.getSessions = async (req, res, next) => {
  try {
    const sessions = await ClassroomSession.find()
      .sort({ createdAt: -1 })
      .populate('teacherId', 'name email department')
      .populate('experimentId', 'title category durationMinutes');

    res.status(200).json({ success: true, count: sessions.length, data: sessions });
  } catch (err) {
    next(err);
  }
};

// @desc    Get session by code
// @route   GET /api/classroom/:code
exports.getSessionByCode = async (req, res, next) => {
  try {
    const session = await ClassroomSession.findOne({ sessionCode: req.params.code.toUpperCase() })
      .populate('teacherId', 'name email department avatar')
      .populate('experimentId', 'title category objective steps requiredChemicals requiredApparatus initialLiquidColor reactionLiquidColor labSimulationType');

    if (!session) {
      return res.status(404).json({ success: false, message: 'Classroom session not found with this code' });
    }

    res.status(200).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new live session (Teacher / Admin)
// @route   POST /api/classroom
exports.createSession = async (req, res, next) => {
  try {
    const { title, description, experimentId, scheduledDate, instructions } = req.body;
    let code = generateSessionCode();

    // ensure uniqueness
    let exists = await ClassroomSession.findOne({ sessionCode: code });
    while (exists) {
      code = generateSessionCode();
      exists = await ClassroomSession.findOne({ sessionCode: code });
    }

    const session = await ClassroomSession.create({
      sessionCode: code,
      title,
      description,
      teacherId: req.user.id,
      experimentId: experimentId || null,
      scheduledDate: scheduledDate || new Date(),
      instructions,
      status: 'live'
    });

    res.status(201).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};

// @desc    Join classroom session by code (Student / Teacher)
// @route   POST /api/classroom/:code/join
exports.joinSession = async (req, res, next) => {
  try {
    const session = await ClassroomSession.findOne({ sessionCode: req.params.code.toUpperCase() });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const alreadyJoined = session.participants.some(p => p.userId && p.userId.toString() === req.user.id);
    if (!alreadyJoined) {
      session.participants.push({
        userId: req.user.id,
        name: req.user.name,
        role: req.user.role,
        joinedAt: new Date()
      });
      await session.save();
    }

    res.status(200).json({ success: true, message: 'Joined classroom session', data: session });
  } catch (err) {
    next(err);
  }
};

// @desc    Get session chat messages
// @route   GET /api/classroom/:code/messages
exports.getSessionMessages = async (req, res, next) => {
  try {
    const session = await ClassroomSession.findOne({ sessionCode: req.params.code.toUpperCase() });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const messages = await Message.find({ sessionId: session._id }).sort({ createdAt: 1 }).limit(100);

    res.status(200).json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
};

// @desc    Post message / question to session
// @route   POST /api/classroom/:code/messages
exports.postMessage = async (req, res, next) => {
  try {
    const rawText = req.body.text !== undefined ? req.body.text : req.body.message;
    const cleanText = typeof rawText === 'string' ? rawText.trim() : '';
    const { type } = req.body;
    if (!cleanText) {
      return res.status(400).json({ success: false, message: 'Message text cannot be empty' });
    }

    const session = await ClassroomSession.findOne({ sessionCode: req.params.code.toUpperCase() });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const message = await Message.create({
      sessionId: session._id,
      senderId: req.user.id,
      senderName: req.user.name,
      senderRole: req.user.role,
      message: cleanText,
      type: type || 'chat'
    });

    res.status(201).json({ success: true, data: message });
  } catch (err) {
    next(err);
  }
};

// @desc    Post teacher announcement
// @route   POST /api/classroom/:code/announcements
exports.postAnnouncement = async (req, res, next) => {
  try {
    const cleanText = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!cleanText) {
      return res.status(400).json({ success: false, message: 'Announcement text cannot be empty' });
    }

    const session = await ClassroomSession.findOne({ sessionCode: req.params.code.toUpperCase() });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    session.announcements.push({ text: cleanText, timestamp: new Date() });
    await session.save();

    res.status(200).json({ success: true, data: session.announcements });
  } catch (err) {
    next(err);
  }
};

// @desc    Update session status (e.g., end session)
// @route   PUT /api/classroom/:code/status
exports.updateSessionStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['scheduled', 'live', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status. Must be scheduled, live, or completed.' });
    }

    const session = await ClassroomSession.findOne({ sessionCode: req.params.code.toUpperCase() });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    session.status = status;
    await session.save();

    res.status(200).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};
