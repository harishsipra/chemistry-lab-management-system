const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const AuditLog = require('../models/AuditLog');
const escapeRegex = require('../utils/escapeRegex');

// @desc    Get all active quizzes (without answer keys exposed)
// @route   GET /api/quizzes
exports.getQuizzes = async (req, res, next) => {
  try {
    const { category, experimentId, difficulty, search } = req.query;
    let query = { isActive: true };

    if (category && category !== 'All') query.category = category;
    if (experimentId) query.experimentId = experimentId;
    if (difficulty && difficulty !== 'All') query.difficulty = difficulty;
    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      query.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
        { category: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    // Do NOT include correctOptionIndex for students
    const quizzes = await Quiz.find(query)
      .select('-questions.correctOptionIndex')
      .populate('experimentId', 'title category difficulty')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: quizzes.length, data: quizzes });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single quiz by ID (without answer keys for test taker)
// @route   GET /api/quizzes/:id
exports.getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .select('-questions.correctOptionIndex')
      .populate('experimentId', 'title category difficulty');

    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    res.status(200).json({ success: true, data: quiz });
  } catch (err) {
    next(err);
  }
};

// @desc    Submit quiz attempt & score on backend
// @route   POST /api/quizzes/:id/submit
exports.submitQuizAttempt = async (req, res, next) => {
  try {
    const { answers, timeSpentSeconds } = req.body; // array of { questionIndex, selectedOptionIndex }
    const submittedAnswers = Array.isArray(answers) ? answers : [];

    // Fetch quiz WITH correct answer keys and explanations
    const quiz = await Quiz.findById(req.params.id).select('+questions.correctOptionIndex');
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    let score = 0;
    let totalPoints = 0;
    const evaluatedAnswers = [];

    quiz.questions.forEach((q, index) => {
      const studentAns = submittedAnswers.find(a => a.questionIndex === index);
      const selectedIndex = studentAns !== undefined ? studentAns.selectedOptionIndex : null;
      const isCorrect = selectedIndex === q.correctOptionIndex;

      const points = q.points || 1;
      totalPoints += points;
      if (isCorrect) {
        score += points;
      }

      evaluatedAnswers.push({
        questionIndex: index,
        questionText: q.questionText,
        selectedOptionIndex: selectedIndex,
        correctOptionIndex: q.correctOptionIndex,
        isCorrect,
        explanation: q.explanation || ''
      });
    });

    const percentage = totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0;
    const passed = percentage >= (quiz.passingScorePercent || 60);

    const attempt = await QuizAttempt.create({
      userId: req.user.id,
      quizId: quiz._id,
      answers: evaluatedAnswers,
      score,
      totalPoints,
      percentage,
      passed,
      timeSpentSeconds: timeSpentSeconds || 0
    });

    res.status(200).json({
      success: true,
      data: {
        attemptId: attempt._id,
        score,
        totalPoints,
        percentage,
        passed,
        passingScorePercent: quiz.passingScorePercent,
        evaluatedAnswers
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user's quiz attempts history
// @route   GET /api/quizzes/attempts/my
exports.getMyQuizAttempts = async (req, res, next) => {
  try {
    const attempts = await QuizAttempt.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('quizId', 'title category durationMinutes');

    res.status(200).json({ success: true, count: attempts.length, data: attempts });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all student results for teacher/admin dashboard analytics
// @route   GET /api/quizzes/results/all
exports.getAllStudentResults = async (req, res, next) => {
  try {
    const attempts = await QuizAttempt.find()
      .sort({ createdAt: -1 })
      .populate('userId', 'name email rollNo department')
      .populate('quizId', 'title category');

    res.status(200).json({ success: true, count: attempts.length, data: attempts });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new quiz (Teacher / Admin)
// @route   POST /api/quizzes
exports.createQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.create({
      ...req.body,
      createdBy: req.user.id
    });

    await AuditLog.create({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'CREATE_QUIZ',
      entityType: 'QUIZ',
      details: `Created quiz: ${quiz.title}`
    });

    res.status(201).json({ success: true, data: quiz });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete quiz
// @route   DELETE /api/quizzes/:id
exports.deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    await quiz.deleteOne();
    res.status(200).json({ success: true, message: 'Quiz deleted successfully' });
  } catch (err) {
    next(err);
  }
};
