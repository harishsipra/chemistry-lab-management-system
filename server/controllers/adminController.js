const User = require('../models/User');
const Experiment = require('../models/Experiment');
const Chemical = require('../models/Chemical');
const Equipment = require('../models/Equipment');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const PracticalReport = require('../models/PracticalReport');
const AuditLog = require('../models/AuditLog');
const escapeRegex = require('../utils/escapeRegex');

// @desc    Get aggregate analytics & statistics
// @route   GET /api/admin/stats
exports.getStats = async (req, res, next) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const totalExperiments = await Experiment.countDocuments();
    const totalChemicals = await Chemical.countDocuments();
    const totalEquipment = await Equipment.countDocuments();
    const totalQuizzes = await Quiz.countDocuments();
    const totalReports = await PracticalReport.countDocuments();
    const totalAttempts = await QuizAttempt.countDocuments();

    // Average quiz score
    const avgScoreAgg = await QuizAttempt.aggregate([
      { $group: { _id: null, avgScore: { $avg: '$percentage' } } }
    ]);
    const avgScore = avgScoreAgg.length > 0 ? Math.round(avgScoreAgg[0].avgScore) : 0;

    // Reports status distribution
    const reportStats = await PracticalReport.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Experiments by category
    const categoryStats = await Experiment.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalTeachers,
        totalExperiments,
        totalChemicals,
        totalEquipment,
        totalQuizzes,
        totalReports,
        totalAttempts,
        avgScore,
        reportStats,
        categoryStats
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all users with role filtering & pagination (Admin can view all; Teacher can view students)
// @route   GET /api/admin/users
exports.getUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    let query = {};

    // Teachers are strictly restricted to querying student cohort
    if (req.user && req.user.role === 'teacher') {
      query.role = 'student';
    } else if (role && role !== 'All') {
      query.role = role;
    }

    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      query.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { email: { $regex: safeSearch, $options: 'i' } },
        { department: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      data: users
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new user by Admin
// @route   POST /api/admin/users
exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, department, rollNo, teacherId } = req.body;
    const cleanEmail = email?.trim().toLowerCase();

    if (!name || !name.trim() || !cleanEmail) {
      return res.status(400).json({ success: false, message: 'Name and email are required.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: password || 'Default@123',
      role: role || 'student',
      department: department || 'Chemistry & Chemical Sciences',
      rollNo,
      teacherId
    });

    await AuditLog.create({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'ADMIN_CREATE_USER',
      entityType: 'USER',
      details: `Admin created user: ${user.name} (${user.role})`
    });

    res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle user active status (deactivate/activate)
// @route   PUT /api/admin/users/:id/status
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'Admins cannot deactivate their own active session' });
    }

    user.isActive = !user.isActive;
    await user.save();

    await AuditLog.create({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'ADMIN_TOGGLE_USER_STATUS',
      entityType: 'USER',
      details: `User ${user.email} status changed to ${user.isActive ? 'active' : 'inactive'}`
    });

    res.status(200).json({
      success: true,
      message: `User is now ${user.isActive ? 'Active' : 'Deactivated'}`,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['student', 'teacher', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role. Must be student, teacher, or admin.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user._id.toString() === req.user.id && role !== user.role) {
      return res.status(400).json({ success: false, message: 'You cannot change your own administrator role.' });
    }

    const prevRole = user.role;
    user.role = role;
    await user.save();

    await AuditLog.create({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'UPDATE_USER_ROLE',
      entityType: 'USER',
      details: `Updated role for ${user.email} from ${prevRole} to ${role}`
    });

    res.status(200).json({ success: true, message: 'User role updated', data: user });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'Admins cannot delete their own account' });
    }

    await user.deleteOne();

    await AuditLog.create({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'ADMIN_DELETE_USER',
      entityType: 'USER',
      details: `Deleted user: ${user.name} (${user.email})`
    });

    res.status(200).json({ success: true, message: 'User account deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get audit logs
// @route   GET /api/admin/audit-logs
exports.getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    next(err);
  }
};
