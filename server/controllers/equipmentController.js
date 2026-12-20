const Equipment = require('../models/Equipment');
const AuditLog = require('../models/AuditLog');
const escapeRegex = require('../utils/escapeRegex');

// @desc    Get all equipment items
// @route   GET /api/equipment
exports.getEquipment = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 100 } = req.query;
    let query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      query.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { purpose: { $regex: safeSearch, $options: 'i' } },
        { precautions: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Equipment.countDocuments(query);
    const items = await Equipment.find(query)
      .sort({ category: 1, name: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: items.length,
      total,
      data: items
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single equipment item
// @route   GET /api/equipment/:id
exports.getEquipmentById = async (req, res, next) => {
  try {
    const item = await Equipment.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Equipment item not found' });
    }
    res.status(200).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

// @desc    Create equipment item (Teacher / Admin)
// @route   POST /api/equipment
exports.createEquipment = async (req, res, next) => {
  try {
    const item = await Equipment.create(req.body);

    await AuditLog.create({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'CREATE_EQUIPMENT',
      entityType: 'EQUIPMENT',
      details: `Added equipment: ${item.name}`
    });

    res.status(201).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

// @desc    Update equipment item (Teacher / Admin)
// @route   PUT /api/equipment/:id
exports.updateEquipment = async (req, res, next) => {
  try {
    const item = await Equipment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Equipment item not found' });
    }
    res.status(200).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete equipment item (Teacher / Admin)
// @route   DELETE /api/equipment/:id
exports.deleteEquipment = async (req, res, next) => {
  try {
    const item = await Equipment.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Equipment item not found' });
    }

    await item.deleteOne();

    await AuditLog.create({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'DELETE_EQUIPMENT',
      entityType: 'EQUIPMENT',
      details: `Deleted equipment: ${item.name}`
    });

    res.status(200).json({ success: true, message: 'Equipment item deleted' });
  } catch (err) {
    next(err);
  }
};
