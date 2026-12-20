const Experiment = require('../models/Experiment');
const AuditLog = require('../models/AuditLog');
const escapeRegex = require('../utils/escapeRegex');

// @desc    Get all published experiments with filtering and search
// @route   GET /api/experiments
exports.getExperiments = async (req, res, next) => {
  try {
    const { category, difficulty, search, page = 1, limit = 12 } = req.query;
    let query = {};

    // Filter by category
    if (category && category !== 'All') {
      query.category = category;
    }

    // Filter by difficulty
    if (difficulty && difficulty !== 'All') {
      query.difficulty = difficulty;
    }

    // Search keyword in title, theory, objective
    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      query.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { objective: { $regex: safeSearch, $options: 'i' } },
        { 'requiredChemicals.name': { $regex: safeSearch, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Experiment.countDocuments(query);
    const experiments = await Experiment.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('createdBy', 'name email role');

    res.status(200).json({
      success: true,
      count: experiments.length,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      data: experiments
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single experiment by ID
// @route   GET /api/experiments/:id
exports.getExperimentById = async (req, res, next) => {
  try {
    const experiment = await Experiment.findById(req.params.id).populate('createdBy', 'name email role department');
    if (!experiment) {
      return res.status(404).json({ success: false, message: 'Experiment not found' });
    }
    res.status(200).json({ success: true, data: experiment });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new experiment (Teacher / Admin)
// @route   POST /api/experiments
exports.createExperiment = async (req, res, next) => {
  try {
    const experimentData = {
      ...req.body,
      createdBy: req.user.id
    };

    const experiment = await Experiment.create(experimentData);

    await AuditLog.create({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'CREATE_EXPERIMENT',
      entityType: 'EXPERIMENT',
      details: `Created experiment: ${experiment.title}`
    });

    res.status(201).json({ success: true, data: experiment });
  } catch (err) {
    next(err);
  }
};

// @desc    Update experiment
// @route   PUT /api/experiments/:id
exports.updateExperiment = async (req, res, next) => {
  try {
    let experiment = await Experiment.findById(req.params.id);
    if (!experiment) {
      return res.status(404).json({ success: false, message: 'Experiment not found' });
    }

    // Role check: Only author teacher or admin can update
    if (req.user.role !== 'admin' && experiment.createdBy && experiment.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this experiment' });
    }

    experiment = await Experiment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: experiment });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete experiment
// @route   DELETE /api/experiments/:id
exports.deleteExperiment = async (req, res, next) => {
  try {
    const experiment = await Experiment.findById(req.params.id);
    if (!experiment) {
      return res.status(404).json({ success: false, message: 'Experiment not found' });
    }

    if (req.user.role !== 'admin' && experiment.createdBy && experiment.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this experiment' });
    }

    await experiment.deleteOne();

    await AuditLog.create({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'DELETE_EXPERIMENT',
      entityType: 'EXPERIMENT',
      details: `Deleted experiment: ${experiment.title}`
    });

    res.status(200).json({ success: true, message: 'Experiment removed successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle bookmark for student
// @route   POST /api/experiments/:id/bookmark
exports.toggleBookmark = async (req, res, next) => {
  try {
    const experiment = await Experiment.findById(req.params.id);
    if (!experiment) {
      return res.status(404).json({ success: false, message: 'Experiment not found' });
    }

    const isBookmarked = experiment.bookmarks.includes(req.user.id);
    if (isBookmarked) {
      experiment.bookmarks = experiment.bookmarks.filter(id => id.toString() !== req.user.id);
    } else {
      experiment.bookmarks.push(req.user.id);
    }

    await experiment.save();

    res.status(200).json({
      success: true,
      isBookmarked: !isBookmarked,
      bookmarksCount: experiment.bookmarks.length
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get categories stats
// @route   GET /api/experiments/categories/stats
exports.getCategories = async (req, res, next) => {
  try {
    const stats = await Experiment.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    res.status(200).json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
};
