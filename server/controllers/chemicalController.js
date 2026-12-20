const Chemical = require('../models/Chemical');
const AuditLog = require('../models/AuditLog');
const escapeRegex = require('../utils/escapeRegex');

// @desc    Get all chemicals with search, category filter, hazard filter & pagination
// @route   GET /api/chemicals
exports.getChemicals = async (req, res, next) => {
  try {
    const { search, category, hazard, page = 1, limit = 100 } = req.query;
    let query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (hazard && hazard !== 'All') {
      query.hazardSymbols = hazard;
    }

    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      query.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { formula: { $regex: safeSearch, $options: 'i' } },
        { commonName: { $regex: safeSearch, $options: 'i' } },
        { casNumber: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Chemical.countDocuments(query);
    const chemicals = await Chemical.find(query)
      .sort({ name: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: chemicals.length,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      data: chemicals
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single chemical
// @route   GET /api/chemicals/:id
exports.getChemicalById = async (req, res, next) => {
  try {
    const chemical = await Chemical.findById(req.params.id);
    if (!chemical) {
      return res.status(404).json({ success: false, message: 'Chemical record not found' });
    }
    res.status(200).json({ success: true, data: chemical });
  } catch (err) {
    next(err);
  }
};

// @desc    Create chemical record (Teacher / Admin)
// @route   POST /api/chemicals
exports.createChemical = async (req, res, next) => {
  try {
    const chemical = await Chemical.create(req.body);

    await AuditLog.create({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'CREATE_CHEMICAL',
      entityType: 'CHEMICAL',
      details: `Added chemical: ${chemical.name} (${chemical.formula})`
    });

    res.status(201).json({ success: true, data: chemical });
  } catch (err) {
    next(err);
  }
};

// @desc    Update chemical record (Teacher / Admin)
// @route   PUT /api/chemicals/:id
exports.updateChemical = async (req, res, next) => {
  try {
    const chemical = await Chemical.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!chemical) {
      return res.status(404).json({ success: false, message: 'Chemical record not found' });
    }
    res.status(200).json({ success: true, data: chemical });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete chemical (Teacher / Admin)
// @route   DELETE /api/chemicals/:id
exports.deleteChemical = async (req, res, next) => {
  try {
    const chemical = await Chemical.findById(req.params.id);
    if (!chemical) {
      return res.status(404).json({ success: false, message: 'Chemical record not found' });
    }

    await chemical.deleteOne();

    await AuditLog.create({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'DELETE_CHEMICAL',
      entityType: 'CHEMICAL',
      details: `Deleted chemical: ${chemical.name}`
    });

    res.status(200).json({ success: true, message: 'Chemical deleted successfully' });
  } catch (err) {
    next(err);
  }
};
