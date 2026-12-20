const PracticalReport = require('../models/PracticalReport');
const Experiment = require('../models/Experiment');
const AuditLog = require('../models/AuditLog');

// @desc    Get student's own reports (drafts and submitted)
// @route   GET /api/reports/my
exports.getMyReports = async (req, res, next) => {
  try {
    const reports = await PracticalReport.find({ studentId: req.user.id })
      .sort({ updatedAt: -1 })
      .populate('experimentId', 'title category difficulty durationMinutes')
      .populate('reviewedBy', 'name email');

    res.status(200).json({ success: true, count: reports.length, data: reports });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single report by ID
// @route   GET /api/reports/:id
exports.getReportById = async (req, res, next) => {
  try {
    const report = await PracticalReport.findById(req.params.id)
      .populate('studentId', 'name email rollNo department')
      .populate('experimentId', 'title category')
      .populate('reviewedBy', 'name email');

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    // Role security: student can only view their own; teachers/admins can view any
    if (req.user.role === 'student' && report.studentId?._id?.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized to view this student report' });
    }

    res.status(200).json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
};

// @desc    Create or update report draft
// @route   POST /api/reports
exports.saveReportDraft = async (req, res, next) => {
  try {
    let { reportId, experimentId, title, aim, apparatus, chemicals, procedure, observations, calculations, result, conclusion, status } = req.body;

    let report;
    if (reportId) {
      report = await PracticalReport.findOne({ _id: reportId, studentId: req.user.id });
      if (!report) {
        return res.status(404).json({ success: false, message: 'Report draft not found' });
      }

      if (report.status === 'reviewed') {
        return res.status(400).json({ success: false, message: 'Cannot edit an already graded practical report.' });
      }

      if (title !== undefined) report.title = title;
      if (aim !== undefined) report.aim = aim;
      if (apparatus !== undefined) report.apparatus = apparatus;
      if (chemicals !== undefined) report.chemicals = chemicals;
      if (procedure !== undefined) report.procedure = procedure;
      if (observations !== undefined) report.observations = observations;
      if (calculations !== undefined) report.calculations = calculations;
      if (result !== undefined) report.result = result;
      if (conclusion !== undefined) report.conclusion = conclusion;
      if (status) {
        report.status = status;
        if (status === 'submitted' && !report.submittedAt) {
          report.submittedAt = new Date();
        }
      }

      await report.save();
    } else {
      // Resolve experimentId if not supplied or empty
      if (!experimentId) {
        const fallbackExp = await Experiment.findOne();
        if (fallbackExp) {
          experimentId = fallbackExp._id;
        } else {
          return res.status(400).json({ success: false, message: 'Please select an experiment for this practical report.' });
        }
      }

      const reportStatus = status === 'submitted' ? 'submitted' : 'draft';
      report = await PracticalReport.create({
        studentId: req.user.id,
        experimentId,
        title: title || 'Practical Journal Report',
        aim: aim || 'Laboratory practical observation and results.',
        apparatus: apparatus || '',
        chemicals: chemicals || '',
        procedure: procedure || '',
        observations: observations || '',
        calculations: calculations || '',
        result: result || '',
        conclusion: conclusion || '',
        status: reportStatus,
        submittedAt: reportStatus === 'submitted' ? new Date() : null
      });
    }

    res.status(200).json({
      success: true,
      message: report.status === 'submitted' ? 'Practical report submitted successfully' : 'Practical report saved as draft',
      data: report
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Submit report for grading
// @route   PUT /api/reports/:id/submit
exports.submitReport = async (req, res, next) => {
  try {
    const report = await PracticalReport.findOne({ _id: req.params.id, studentId: req.user.id });
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    report.status = 'submitted';
    report.submittedAt = new Date();
    await report.save();

    res.status(200).json({
      success: true,
      message: 'Practical report submitted successfully to teacher for grading',
      data: report
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all submitted reports for teacher review
// @route   GET /api/reports/review/all
exports.getAllReportsForTeacher = async (req, res, next) => {
  try {
    const { status } = req.query;
    let query = {};
    if (status && status !== 'All') {
      query.status = status;
    }

    const reports = await PracticalReport.find(query)
      .sort({ submittedAt: -1, createdAt: -1 })
      .populate('studentId', 'name email rollNo department')
      .populate('experimentId', 'title category')
      .populate('reviewedBy', 'name');

    res.status(200).json({ success: true, count: reports.length, data: reports });
  } catch (err) {
    next(err);
  }
};

// @desc    Grade report and provide feedback (Teacher / Admin)
// @route   PUT /api/reports/:id/grade
exports.gradeReport = async (req, res, next) => {
  try {
    const { marksObtained, teacherFeedback } = req.body;
    const report = await PracticalReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    report.marksObtained = marksObtained;
    report.teacherFeedback = teacherFeedback;
    report.status = 'reviewed';
    report.reviewedBy = req.user.id;
    report.reviewedAt = new Date();

    await report.save();

    await AuditLog.create({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'GRADE_REPORT',
      entityType: 'REPORT',
      details: `Graded report for ${report.title}: ${marksObtained}/${report.maxMarks}`
    });

    res.status(200).json({
      success: true,
      message: 'Report graded successfully with feedback',
      data: report
    });
  } catch (err) {
    next(err);
  }
};
