const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretchemkey_development_change_in_production', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

const logAudit = async (userId, userEmail, action, entityType, details, req) => {
  try {
    const ip = req ? req.ip || req.connection.remoteAddress : 'unknown';
    await AuditLog.create({
      userId,
      userEmail,
      action,
      entityType,
      details,
      ipAddress: ip
    });
  } catch (e) {
    console.error('Audit log failed:', e.message);
  }
};

// @desc    Register a new user (default: student; teacher allowed if specified; admin forbidden via public registration)
// @route   POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, department, rollNo, teacherId } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    // Security requirement: Do not allow users to select admin role freely during public registration
    let userRole = 'student';
    if (role === 'teacher') {
      userRole = 'teacher';
    } else if (role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Security Notice: Administrator accounts cannot be created via public registration. Contact college lab administrator.'
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: userRole,
      department: department || 'Chemistry & Chemical Sciences',
      rollNo: userRole === 'student' ? rollNo : '',
      teacherId: userRole === 'teacher' ? teacherId : ''
    });

    const token = generateToken(user._id);

    await logAudit(user._id, user.email, 'USER_REGISTER', 'AUTH', `New ${user.role} registered: ${user.name}`, req);

    res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        rollNo: user.rollNo,
        teacherId: user.teacherId,
        avatar: user.avatar
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Login user & return JWT token
// @route   POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide both email and password' });
    }

    email = email.trim().toLowerCase();

    // Support flexible logins: check exact email first, then fallback to aliases (@chemlab.edu / @chem.edu)
    let user = await User.findOne({ email }).select('+password');
    if (!user) {
      let candidateEmails = [];
      if (!email.includes('@')) {
        candidateEmails.push(`${email}@chemlab.edu`, `${email}@chem.edu`);
      } else if (email.endsWith('@chem.edu')) {
        candidateEmails.push(email.replace('@chem.edu', '@chemlab.edu'));
      } else if (email.endsWith('@chemlab.edu')) {
        candidateEmails.push(email.replace('@chemlab.edu', '@chem.edu'));
      }
      if (candidateEmails.length > 0) {
        user = await User.findOne({ email: { $in: candidateEmails } }).select('+password');
      }
    }
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. User not found.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account is deactivated. Please contact administrator.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. Password incorrect.' });
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id);

    await logAudit(user._id, user.email, 'USER_LOGIN', 'AUTH', `Successful login as ${user.role}`, req);

    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        rollNo: user.rollNo,
        teacherId: user.teacherId,
        avatar: user.avatar,
        bio: user.bio
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Google OAuth Sign-in & Sign-up
// @route   POST /api/auth/google
exports.googleAuth = async (req, res, next) => {
  try {
    const { email, name, picture, googleId } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Google account email is required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    let user = await User.findOne({ email: cleanEmail });

    if (!user) {
      // Auto register student with Google credentials
      const randomPassword = crypto.randomBytes(16).toString('hex') + 'A1!';
      user = await User.create({
        name: name || cleanEmail.split('@')[0],
        email: cleanEmail,
        password: randomPassword,
        role: 'student',
        department: 'Chemistry & Chemical Sciences',
        avatar: picture || '',
        googleId: googleId || 'google_' + Date.now()
      });
      await logAudit(user._id, user.email, 'USER_REGISTER_GOOGLE', 'AUTH', `New student registered via Google: ${user.name}`, req);
    } else {
      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Your account has been deactivated by an administrator. Contact support.'
        });
      }
      if (user.role === 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Administrator accounts require standard email and password authentication.'
        });
      }
      if (googleId && !user.googleId) {
        user.googleId = googleId;
      }
      if (picture && !user.avatar) {
        user.avatar = picture;
      }
      user.lastLogin = new Date();
      await user.save({ validateBeforeSave: false });
      await logAudit(user._id, user.email, 'USER_LOGIN_GOOGLE', 'AUTH', `User logged in via Google: ${user.name}`, req);
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        rollNo: user.rollNo,
        teacherId: user.teacherId,
        avatar: user.avatar,
        bio: user.bio
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user profile details
// @route   PUT /api/auth/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, department, bio, rollNo, teacherId, avatar } = req.body;
    const user = await User.findById(req.user.id);

    if (name !== undefined && name.trim()) user.name = name.trim();
    if (department !== undefined) user.department = department;
    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;
    if (rollNo !== undefined && user.role === 'student') user.rollNo = rollNo;
    if (teacherId !== undefined && user.role === 'teacher') user.teacherId = teacherId;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide both current and new password.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user.id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password does not match.' });
    }

    user.password = newPassword;
    await user.save();

    await logAudit(user._id, user.email, 'PASSWORD_CHANGE', 'AUTH', 'Password updated successfully', req);

    res.status(200).json({
      success: true,
      message: 'Password changed successfully.'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Forgot password interface request
// @route   POST /api/auth/forgot-password
exports.forgotPassword = async (req, res, next) => {
  try {
    const cleanEmail = req.body.email?.trim().toLowerCase();
    const user = cleanEmail ? await User.findOne({ email: cleanEmail }) : null;

    if (!user) {
      return res.status(404).json({ success: false, message: 'There is no user registered with that email.' });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = Date.now() + 30 * 60 * 1000; // 30 minutes

    await user.save({ validateBeforeSave: false });

    // In production this sends an email. In academic/local setup, we return the resetToken so the user can easily proceed
    res.status(200).json({
      success: true,
      message: 'Password reset token generated. In a deployed environment this is emailed.',
      resetToken: resetToken
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Reset password using token
// @route   PUT /api/auth/reset-password/:token
exports.resetPassword = async (req, res, next) => {
  try {
    const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset token' });
    }

    if (!req.body.newPassword || req.body.newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }
    user.password = req.body.newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Password reset successful. You are now logged in.',
      token
    });
  } catch (err) {
    next(err);
  }
};
