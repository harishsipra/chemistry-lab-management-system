const LearningResource = require('../models/LearningResource');
const escapeRegex = require('../utils/escapeRegex');

// Helper to extract YouTube ID
const extractYouTubeId = (url) => {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/|watch\?.+&v=))([\w-]{11})/);
  return match ? match[1] : null;
};

// @desc    Get learning resources with category and type filtering
// @route   GET /api/resources
exports.getResources = async (req, res, next) => {
  try {
    const { resourceType, category, search } = req.query;
    let query = {};

    if (resourceType && resourceType !== 'All') {
      if (resourceType === 'youtube') {
        query.$or = [
          { fileUrl: { $regex: 'youtube|youtu\\.be', $options: 'i' } },
          { tags: 'youtube' }
        ];
      } else {
        query.resourceType = resourceType;
      }
    }
    if (category && category !== 'All') {
      query.category = category;
    }
    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      const searchConditions = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
        { relatedExperiment: { $regex: safeSearch, $options: 'i' } }
      ];
      // If $or already set (e.g. by youtube filter), combine with $and
      if (query.$or) {
        const existingOr = query.$or;
        delete query.$or;
        query.$and = [{ $or: existingOr }, { $or: searchConditions }];
      } else {
        query.$or = searchConditions;
      }
    }

    const resources = await LearningResource.find(query)
      .sort({ createdAt: -1 })
      .populate('uploadedBy', 'name email role');

    res.status(200).json({ success: true, count: resources.length, data: resources });
  } catch (err) {
    next(err);
  }
};

// @desc    Create learning resource (Teacher / Admin)
// @route   POST /api/resources
exports.createResource = async (req, res, next) => {
  try {
    let { title, resourceType, category, description, fileUrl, thumbnailUrl, relatedExperiment, tags } = req.body;

    // Auto-detect and format YouTube links
    const ytId = extractYouTubeId(fileUrl);
    if (ytId) {
      resourceType = 'video';
      fileUrl = `https://www.youtube.com/embed/${ytId}`;
      if (!thumbnailUrl) {
        thumbnailUrl = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
      }
    }

    const resource = await LearningResource.create({
      title,
      resourceType: resourceType || 'video',
      category: category || 'General Lab',
      description,
      fileUrl,
      thumbnailUrl,
      relatedExperiment,
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()) : []),
      uploadedBy: req.user.id
    });
    res.status(201).json({ success: true, data: resource });
  } catch (err) {
    next(err);
  }
};

// @desc    Increment view count
// @route   POST /api/resources/:id/view
exports.incrementViews = async (req, res, next) => {
  try {
    const resource = await LearningResource.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewsCount: 1 } },
      { new: true }
    );
    res.status(200).json({ success: true, viewsCount: resource ? resource.viewsCount : 0 });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete learning resource (Teacher / Admin)
// @route   DELETE /api/resources/:id
exports.deleteResource = async (req, res, next) => {
  try {
    const resource = await LearningResource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    await resource.deleteOne();
    res.status(200).json({ success: true, message: 'Resource removed successfully' });
  } catch (err) {
    next(err);
  }
};
