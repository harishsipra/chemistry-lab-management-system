import seedData from '../data/demoSeedData.json';

const DB_KEY = 'chem_demo_db_v1';

export const isDemoMode = () => {
  if (import.meta.env.VITE_DEMO_MODE === 'true') return true;
  if (import.meta.env.VITE_API_URL?.trim()) return false;
  if (typeof window !== 'undefined') {
    return window.location.hostname.endsWith('.github.io');
  }
  return false;
};

const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

const loadDb = () => {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.experiments) && Array.isArray(parsed.users)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted local cache
  }
  const initial = deepClone(seedData);
  initial.messages = initial.messages || [
    {
      _id: 'msg_0001',
      sessionId: initial.classroomSessions?.[0]?._id || 'cls_0001',
      senderId: initial.users?.[1]?._id || 'usr_0002',
      senderName: initial.users?.[1]?.name || 'Prof. Alan Vance',
      senderRole: 'teacher',
      message: 'Welcome to the live virtual chemistry classroom! Start with the Acid-Base Titration simulation and share your concordant reading here.',
      type: 'chat',
      createdAt: new Date().toISOString()
    }
  ];
  saveDb(initial);
  return initial;
};

const saveDb = (db) => {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // storage quota fallback
  }
};

const makeId = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const sanitizeUser = (u) => {
  if (!u) return null;
  const { password, ...rest } = u;
  return { ...rest, id: rest._id };
};

const makeResponse = (config, status, data) => {
  if (status >= 400) {
    const err = new Error(data?.message || `Request failed with status ${status}`);
    err.response = { status, data, config, headers: {} };
    err.config = config;
    return Promise.reject(err);
  }
  return Promise.resolve({
    data,
    status,
    statusText: status === 201 ? 'Created' : 'OK',
    headers: {},
    config
  });
};

const parseBody = (data) => {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
};

const getCurrentUser = (db, config) => {
  const authHeader = config?.headers?.Authorization || config?.headers?.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : localStorage.getItem('chem_token');
  if (!token || !token.startsWith('demo_token_')) return null;
  const userId = token.slice('demo_token_'.length);
  return db.users.find((u) => u._id === userId) || null;
};

const matchesSearch = (obj, fields, q) => {
  if (!q || !q.trim()) return true;
  const needle = q.trim().toLowerCase();
  return fields.some((f) => String(obj?.[f] || '').toLowerCase().includes(needle));
};

const populateExp = (db, expId) => {
  const exp = db.experiments.find((e) => e._id === expId);
  return exp ? { _id: exp._id, title: exp.title, category: exp.category, difficulty: exp.difficulty, durationMinutes: exp.durationMinutes, objective: exp.objective, steps: exp.steps, requiredChemicals: exp.requiredChemicals, requiredApparatus: exp.requiredApparatus, initialLiquidColor: exp.initialLiquidColor, reactionLiquidColor: exp.reactionLiquidColor, labSimulationType: exp.labSimulationType } : expId;
};

const populateUserBrief = (db, userId) => {
  const u = db.users.find((usr) => usr._id === userId);
  return u ? { _id: u._id, name: u.name, email: u.email, role: u.role, department: u.department, rollNo: u.rollNo } : userId;
};

const addAudit = (db, user, action, entityType, details) => {
  db.auditLogs = db.auditLogs || [];
  db.auditLogs.unshift({
    _id: makeId('log'),
    userId: user?._id || null,
    userEmail: user?.email || 'system',
    action,
    entityType,
    details,
    createdAt: new Date().toISOString()
  });
};

export const demoAdapter = async (config) => {
  const db = loadDb();
  const method = (config.method || 'get').toLowerCase();
  const rawUrl = (config.url || '').split('?')[0];
  const path = rawUrl.replace(/^\/api/, '') || '/';
  const queryParams = new URLSearchParams((config.url || '').split('?')[1] || '');
  const params = { ...Object.fromEntries(queryParams.entries()), ...(config.params || {}) };
  const body = parseBody(config.data);
  const currentUser = getCurrentUser(db, config);

  const requireAuth = () => {
    if (!currentUser) {
      return makeResponse(config, 401, { success: false, message: 'Please sign in to continue.' });
    }
    return null;
  };

  // --- AUTH ---
  if (method === 'get' && path === '/auth/me') {
    const authErr = requireAuth();
    if (authErr) return authErr;
    return makeResponse(config, 200, { success: true, user: sanitizeUser(currentUser) });
  }

  if (method === 'post' && path === '/auth/login') {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || user.password !== password) {
      return makeResponse(config, 401, { success: false, message: 'Invalid email or password.' });
    }
    if (user.isActive === false) {
      return makeResponse(config, 403, { success: false, message: 'This account has been deactivated.' });
    }
    return makeResponse(config, 200, {
      success: true,
      token: `demo_token_${user._id}`,
      user: sanitizeUser(user)
    });
  }

  if (method === 'post' && path === '/auth/google') {
    const email = String(body.email || 'student@chemlab.edu').trim().toLowerCase();
    let user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      user = {
        _id: makeId('usr'),
        name: body.name || 'Google Demo Student',
        email,
        password: makeId('pw'),
        role: body.role || 'student',
        department: 'Virtual Chemistry Cohort',
        rollNo: `CHM-G-${Math.floor(100 + Math.random() * 899)}`,
        isActive: true,
        createdAt: new Date().toISOString()
      };
      db.users.push(user);
      saveDb(db);
    }
    return makeResponse(config, 200, {
      success: true,
      token: `demo_token_${user._id}`,
      user: sanitizeUser(user)
    });
  }

  if (method === 'post' && path === '/auth/register') {
    const email = String(body.email || '').trim().toLowerCase();
    if (!email || !body.password || !body.name) {
      return makeResponse(config, 400, { success: false, message: 'Name, email, and password are required.' });
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return makeResponse(config, 400, { success: false, message: 'An account with this email already exists.' });
    }
    const newUser = {
      _id: makeId('usr'),
      name: body.name,
      email,
      password: body.password,
      role: body.role === 'teacher' ? 'teacher' : 'student',
      department: body.department || 'Chemistry Department',
      rollNo: body.rollNo || '',
      teacherId: body.teacherId || '',
      bio: '',
      isActive: true,
      createdAt: new Date().toISOString()
    };
    db.users.push(newUser);
    addAudit(db, newUser, 'REGISTER', 'USER', `Registered demo account: ${newUser.email}`);
    saveDb(db);
    return makeResponse(config, 201, {
      success: true,
      token: `demo_token_${newUser._id}`,
      user: sanitizeUser(newUser)
    });
  }

  if (method === 'put' && path === '/auth/profile') {
    const authErr = requireAuth();
    if (authErr) return authErr;
    Object.assign(currentUser, {
      name: body.name ?? currentUser.name,
      department: body.department ?? currentUser.department,
      bio: body.bio ?? currentUser.bio,
      rollNo: body.rollNo ?? currentUser.rollNo,
      teacherId: body.teacherId ?? currentUser.teacherId
    });
    saveDb(db);
    return makeResponse(config, 200, { success: true, user: sanitizeUser(currentUser), message: 'Profile updated (Demo Mode).' });
  }

  if (method === 'put' && path === '/auth/change-password') {
    const authErr = requireAuth();
    if (authErr) return authErr;
    if (body.currentPassword && body.currentPassword !== currentUser.password) {
      return makeResponse(config, 400, { success: false, message: 'Current password is incorrect.' });
    }
    currentUser.password = body.newPassword || currentUser.password;
    saveDb(db);
    return makeResponse(config, 200, { success: true, message: 'Password updated successfully (Demo Mode).' });
  }

  if (method === 'post' && path === '/auth/forgot-password') {
    const token = makeId('rst');
    return makeResponse(config, 200, {
      success: true,
      message: 'Demo Mode: password reset token generated locally.',
      resetToken: token
    });
  }

  if (method === 'put' && path.startsWith('/auth/reset-password/')) {
    return makeResponse(config, 200, { success: true, message: 'Password reset completed (Demo Mode).' });
  }

  // --- EXPERIMENTS ---
  if (method === 'get' && path === '/experiments') {
    let list = [...db.experiments];
    if (params.category && params.category !== 'All') {
      list = list.filter((e) => e.category === params.category);
    }
    if (params.difficulty && params.difficulty !== 'All') {
      list = list.filter((e) => e.difficulty === params.difficulty);
    }
    list = list.filter((e) => matchesSearch(e, ['title', 'category', 'objective', 'description'], params.search));
    const total = list.length;
    const limit = Number(params.limit || 100);
    const page = Number(params.page || 1);
    const data = list.slice((page - 1) * limit, page * limit);
    return makeResponse(config, 200, { success: true, count: data.length, total, totalPages: Math.max(1, Math.ceil(total / limit)), currentPage: page, data });
  }

  let match;
  if (method === 'post' && (match = path.match(/^\/experiments\/([^/]+)\/bookmark$/))) {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const exp = db.experiments.find((e) => e._id === match[1]);
    if (!exp) return makeResponse(config, 404, { success: false, message: 'Experiment not found' });
    exp.bookmarks = exp.bookmarks || [];
    const idx = exp.bookmarks.indexOf(currentUser._id);
    if (idx >= 0) exp.bookmarks.splice(idx, 1);
    else exp.bookmarks.push(currentUser._id);
    saveDb(db);
    return makeResponse(config, 200, { success: true, bookmarked: idx < 0, bookmarks: exp.bookmarks });
  }

  if (method === 'get' && (match = path.match(/^\/experiments\/([^/]+)$/))) {
    const exp = db.experiments.find((e) => e._id === match[1]);
    if (!exp) return makeResponse(config, 404, { success: false, message: 'Experiment not found' });
    return makeResponse(config, 200, { success: true, data: exp });
  }

  if (method === 'post' && path === '/experiments') {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const exp = { _id: makeId('exp'), bookmarks: [], createdAt: new Date().toISOString(), ...body };
    db.experiments.unshift(exp);
    addAudit(db, currentUser, 'CREATE_EXPERIMENT', 'EXPERIMENT', `Created experiment: ${exp.title}`);
    saveDb(db);
    return makeResponse(config, 201, { success: true, data: exp });
  }

  // --- CHEMICALS ---
  if (method === 'get' && path === '/chemicals') {
    let list = [...db.chemicals];
    if (params.category && params.category !== 'All') list = list.filter((c) => c.category === params.category);
    if (params.hazard && params.hazard !== 'All') list = list.filter((c) => (c.hazardSymbols || []).includes(params.hazard));
    list = list.filter((c) => matchesSearch(c, ['name', 'formula', 'commonName', 'casNumber'], params.search));
    list.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    const total = list.length;
    const limit = Number(params.limit || 100);
    const page = Number(params.page || 1);
    const data = list.slice((page - 1) * limit, page * limit);
    return makeResponse(config, 200, { success: true, count: data.length, total, totalPages: Math.max(1, Math.ceil(total / limit)), currentPage: page, data });
  }

  if (method === 'post' && path === '/chemicals') {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const chem = { _id: makeId('chem'), createdAt: new Date().toISOString(), ...body };
    db.chemicals.push(chem);
    addAudit(db, currentUser, 'CREATE_CHEMICAL', 'CHEMICAL', `Added chemical: ${chem.name}`);
    saveDb(db);
    return makeResponse(config, 201, { success: true, data: chem });
  }

  if (method === 'delete' && (match = path.match(/^\/chemicals\/([^/]+)$/))) {
    const authErr = requireAuth();
    if (authErr) return authErr;
    db.chemicals = db.chemicals.filter((c) => c._id !== match[1]);
    saveDb(db);
    return makeResponse(config, 200, { success: true, message: 'Chemical deleted successfully' });
  }

  // --- EQUIPMENT ---
  if (method === 'get' && path === '/equipment') {
    let list = [...db.equipment];
    if (params.category && params.category !== 'All') list = list.filter((e) => e.category === params.category);
    list = list.filter((e) => matchesSearch(e, ['name', 'category', 'purpose', 'material'], params.search));
    const total = list.length;
    const limit = Number(params.limit || 100);
    const page = Number(params.page || 1);
    const data = list.slice((page - 1) * limit, page * limit);
    return makeResponse(config, 200, { success: true, count: data.length, total, totalPages: Math.max(1, Math.ceil(total / limit)), currentPage: page, data });
  }

  if (method === 'post' && path === '/equipment') {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const item = { _id: makeId('eq'), createdAt: new Date().toISOString(), ...body };
    db.equipment.push(item);
    addAudit(db, currentUser, 'CREATE_EQUIPMENT', 'EQUIPMENT', `Added equipment: ${item.name}`);
    saveDb(db);
    return makeResponse(config, 201, { success: true, data: item });
  }

  if (method === 'delete' && (match = path.match(/^\/equipment\/([^/]+)$/))) {
    const authErr = requireAuth();
    if (authErr) return authErr;
    db.equipment = db.equipment.filter((e) => e._id !== match[1]);
    saveDb(db);
    return makeResponse(config, 200, { success: true, message: 'Equipment deleted successfully' });
  }

  // --- LEARNING RESOURCES ---
  if (method === 'get' && path === '/resources') {
    let list = [...db.learningResources];
    if (params.category && params.category !== 'All') list = list.filter((r) => r.category === params.category);
    const reqType = params.resourceType || params.type;
    if (reqType && reqType !== 'All') {
      if (reqType === 'youtube') {
        list = list.filter((r) => /youtube|youtu\.be/i.test(String(r.fileUrl || '')) || (r.tags || []).includes('youtube'));
      } else {
        list = list.filter((r) => r.resourceType === reqType || r.type === reqType);
      }
    }
    list = list.filter((r) => matchesSearch(r, ['title', 'description', 'category', 'relatedExperiment'], params.search));
    const data = list.map((r) => ({ ...r, uploadedBy: populateUserBrief(db, r.uploadedBy) }));
    return makeResponse(config, 200, { success: true, count: data.length, total: data.length, data });
  }

  if (method === 'post' && (match = path.match(/^\/resources\/([^/]+)\/view$/))) {
    const resItem = db.learningResources.find((r) => r._id === match[1]);
    if (resItem) {
      resItem.viewsCount = (resItem.viewsCount || 0) + 1;
      saveDb(db);
    }
    return makeResponse(config, 200, { success: true });
  }

  if (method === 'post' && path === '/resources') {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const item = { _id: makeId('res'), uploadedBy: currentUser._id, viewsCount: 0, createdAt: new Date().toISOString(), ...body };
    db.learningResources.unshift(item);
    saveDb(db);
    return makeResponse(config, 201, { success: true, data: { ...item, uploadedBy: populateUserBrief(db, currentUser._id) } });
  }

  if (method === 'delete' && (match = path.match(/^\/resources\/([^/]+)$/))) {
    const authErr = requireAuth();
    if (authErr) return authErr;
    db.learningResources = db.learningResources.filter((r) => r._id !== match[1]);
    saveDb(db);
    return makeResponse(config, 200, { success: true, message: 'Resource deleted successfully' });
  }

  // --- QUIZZES ---
  if (method === 'get' && path === '/quizzes/attempts/my') {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const attempts = db.quizAttempts
      .filter((a) => a.userId === currentUser._id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((a) => {
        const quiz = db.quizzes.find((q) => q._id === a.quizId);
        return { ...a, quizId: quiz ? { _id: quiz._id, title: quiz.title, category: quiz.category, difficulty: quiz.difficulty, passingScorePercent: quiz.passingScorePercent } : a.quizId };
      });
    return makeResponse(config, 200, { success: true, count: attempts.length, data: attempts });
  }

  if (method === 'get' && path === '/quizzes') {
    let list = db.quizzes.filter((q) => q.isActive !== false);
    if (params.category && params.category !== 'All') list = list.filter((q) => q.category === params.category);
    if (params.difficulty && params.difficulty !== 'All') list = list.filter((q) => q.difficulty === params.difficulty);
    list = list.filter((q) => matchesSearch(q, ['title', 'description', 'category'], params.search));
    const data = list.map((q) => ({
      ...q,
      experimentId: populateExp(db, q.experimentId),
      questions: (q.questions || []).map(({ correctOptionIndex, ...rest }) => rest)
    }));
    return makeResponse(config, 200, { success: true, count: data.length, data });
  }

  if (method === 'post' && (match = path.match(/^\/quizzes\/([^/]+)\/submit$/))) {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const quiz = db.quizzes.find((q) => q._id === match[1]);
    if (!quiz) return makeResponse(config, 404, { success: false, message: 'Quiz not found' });
    const submitted = Array.isArray(body.answers) ? body.answers : [];
    let score = 0;
    let totalPoints = 0;
    const evaluatedAnswers = (quiz.questions || []).map((q, index) => {
      const studentAns = submitted.find((a) => a.questionIndex === index);
      const selectedIndex = studentAns !== undefined ? studentAns.selectedOptionIndex : null;
      const isCorrect = selectedIndex === q.correctOptionIndex;
      const points = q.points || 1;
      totalPoints += points;
      if (isCorrect) score += points;
      return {
        questionIndex: index,
        questionText: q.questionText,
        selectedOptionIndex: selectedIndex,
        correctOptionIndex: q.correctOptionIndex,
        isCorrect,
        explanation: q.explanation || ''
      };
    });
    const percentage = totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0;
    const passed = percentage >= (quiz.passingScorePercent || 60);
    const attempt = {
      _id: makeId('qa'),
      userId: currentUser._id,
      quizId: quiz._id,
      answers: evaluatedAnswers,
      score,
      totalPoints,
      percentage,
      passed,
      timeSpentSeconds: body.timeSpentSeconds || 0,
      createdAt: new Date().toISOString()
    };
    db.quizAttempts.unshift(attempt);
    saveDb(db);
    return makeResponse(config, 200, {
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
  }

  if (method === 'get' && (match = path.match(/^\/quizzes\/([^/]+)$/))) {
    const quiz = db.quizzes.find((q) => q._id === match[1]);
    if (!quiz) return makeResponse(config, 404, { success: false, message: 'Quiz not found' });
    const safeQuiz = {
      ...quiz,
      experimentId: populateExp(db, quiz.experimentId),
      questions: (quiz.questions || []).map(({ correctOptionIndex, ...rest }) => rest)
    };
    return makeResponse(config, 200, { success: true, data: safeQuiz });
  }

  // --- PRACTICAL REPORTS ---
  if (method === 'get' && path === '/reports/my') {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const data = db.practicalReports
      .filter((r) => r.studentId === currentUser._id)
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
      .map((r) => ({ ...r, experimentId: populateExp(db, r.experimentId), reviewedBy: populateUserBrief(db, r.reviewedBy) }));
    return makeResponse(config, 200, { success: true, count: data.length, data });
  }

  if (method === 'get' && path === '/reports/review/all') {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const data = db.practicalReports
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
      .map((r) => ({
        ...r,
        studentId: populateUserBrief(db, r.studentId),
        experimentId: populateExp(db, r.experimentId),
        reviewedBy: populateUserBrief(db, r.reviewedBy)
      }));
    return makeResponse(config, 200, { success: true, count: data.length, data });
  }

  if (method === 'post' && path === '/reports') {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const now = new Date().toISOString();
    let report;
    if (body.reportId) {
      report = db.practicalReports.find((r) => r._id === body.reportId && r.studentId === currentUser._id);
      if (!report) return makeResponse(config, 404, { success: false, message: 'Report draft not found' });
      Object.assign(report, { ...body, updatedAt: now });
      if (body.status === 'submitted' && !report.submittedAt) report.submittedAt = now;
    } else {
      const reportStatus = body.status === 'submitted' ? 'submitted' : 'draft';
      report = {
        _id: makeId('rep'),
        studentId: currentUser._id,
        experimentId: body.experimentId || db.experiments[0]?._id,
        title: body.title || 'Practical Journal Report',
        aim: body.aim || 'Laboratory practical observation and results.',
        apparatus: body.apparatus || '',
        chemicals: body.chemicals || '',
        procedure: body.procedure || '',
        observations: body.observations || '',
        calculations: body.calculations || '',
        result: body.result || '',
        conclusion: body.conclusion || '',
        status: reportStatus,
        maxMarks: 20,
        submittedAt: reportStatus === 'submitted' ? now : null,
        createdAt: now,
        updatedAt: now
      };
      db.practicalReports.unshift(report);
    }
    saveDb(db);
    return makeResponse(config, 200, {
      success: true,
      message: report.status === 'submitted' ? 'Practical report submitted successfully' : 'Practical report saved as draft',
      data: report
    });
  }

  if (method === 'put' && (match = path.match(/^\/reports\/([^/]+)\/submit$/))) {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const report = db.practicalReports.find((r) => r._id === match[1]);
    if (!report) return makeResponse(config, 404, { success: false, message: 'Report not found' });
    report.status = 'submitted';
    report.submittedAt = new Date().toISOString();
    report.updatedAt = report.submittedAt;
    saveDb(db);
    return makeResponse(config, 200, { success: true, data: report });
  }

  if (method === 'put' && (match = path.match(/^\/reports\/([^/]+)\/grade$/))) {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const report = db.practicalReports.find((r) => r._id === match[1]);
    if (!report) return makeResponse(config, 404, { success: false, message: 'Report not found' });
    report.marksObtained = Number(body.marksObtained ?? report.marksObtained ?? 0);
    report.maxMarks = Number(body.maxMarks ?? report.maxMarks ?? 20);
    report.teacherFeedback = body.teacherFeedback ?? '';
    report.status = 'reviewed';
    report.reviewedBy = currentUser._id;
    report.reviewedAt = new Date().toISOString();
    report.updatedAt = report.reviewedAt;
    saveDb(db);
    return makeResponse(config, 200, { success: true, data: report });
  }

  // --- CLASSROOM ---
  if (method === 'get' && path === '/classroom') {
    const data = db.classroomSessions.map((s) => ({
      ...s,
      teacherId: populateUserBrief(db, s.teacherId),
      experimentId: populateExp(db, s.experimentId)
    }));
    return makeResponse(config, 200, { success: true, count: data.length, data });
  }

  if (method === 'post' && path === '/classroom') {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    const session = {
      _id: makeId('cls'),
      sessionCode: code,
      title: body.title || 'Live Chemistry Session',
      description: body.description || '',
      teacherId: currentUser._id,
      experimentId: body.experimentId || null,
      status: 'live',
      scheduledDate: body.scheduledDate || new Date().toISOString(),
      instructions: body.instructions || '',
      participants: [{ userId: currentUser._id, name: currentUser.name, role: currentUser.role, joinedAt: new Date().toISOString() }],
      announcements: [],
      createdAt: new Date().toISOString()
    };
    db.classroomSessions.unshift(session);
    saveDb(db);
    return makeResponse(config, 201, { success: true, data: session });
  }

  if (method === 'post' && (match = path.match(/^\/classroom\/([^/]+)\/join$/))) {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const session = db.classroomSessions.find((s) => s.sessionCode.toUpperCase() === match[1].toUpperCase());
    if (!session) return makeResponse(config, 404, { success: false, message: 'Session not found' });
    if (!session.participants.some((p) => p.userId === currentUser._id)) {
      session.participants.push({ userId: currentUser._id, name: currentUser.name, role: currentUser.role, joinedAt: new Date().toISOString() });
      saveDb(db);
    }
    return makeResponse(config, 200, { success: true, message: 'Joined classroom session', data: session });
  }

  if (method === 'get' && (match = path.match(/^\/classroom\/([^/]+)\/messages$/))) {
    const session = db.classroomSessions.find((s) => s.sessionCode.toUpperCase() === match[1].toUpperCase());
    if (!session) return makeResponse(config, 404, { success: false, message: 'Session not found' });
    const messages = (db.messages || []).filter((m) => m.sessionId === session._id);
    return makeResponse(config, 200, { success: true, data: messages });
  }

  if (method === 'post' && (match = path.match(/^\/classroom\/([^/]+)\/messages$/))) {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const session = db.classroomSessions.find((s) => s.sessionCode.toUpperCase() === match[1].toUpperCase());
    if (!session) return makeResponse(config, 404, { success: false, message: 'Session not found' });
    const msg = {
      _id: makeId('msg'),
      sessionId: session._id,
      senderId: currentUser._id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      message: body.message || '',
      type: body.type || 'chat',
      createdAt: new Date().toISOString()
    };
    db.messages = db.messages || [];
    db.messages.push(msg);
    saveDb(db);
    return makeResponse(config, 201, { success: true, data: msg });
  }

  if (method === 'post' && (match = path.match(/^\/classroom\/([^/]+)\/announcements$/))) {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const session = db.classroomSessions.find((s) => s.sessionCode.toUpperCase() === match[1].toUpperCase());
    if (!session) return makeResponse(config, 404, { success: false, message: 'Session not found' });
    const ann = { text: body.text || '', timestamp: new Date().toISOString() };
    session.announcements = [ann, ...(session.announcements || [])];
    saveDb(db);
    return makeResponse(config, 201, { success: true, data: ann });
  }

  if (method === 'get' && (match = path.match(/^\/classroom\/([^/]+)$/))) {
    const session = db.classroomSessions.find((s) => s.sessionCode.toUpperCase() === match[1].toUpperCase());
    if (!session) return makeResponse(config, 404, { success: false, message: 'Classroom session not found with this code' });
    return makeResponse(config, 200, {
      success: true,
      data: { ...session, teacherId: populateUserBrief(db, session.teacherId), experimentId: populateExp(db, session.experimentId) }
    });
  }

  // --- ADMIN ---
  if (method === 'get' && path === '/admin/stats') {
    const avgScore = db.quizAttempts.length
      ? Math.round(db.quizAttempts.reduce((sum, a) => sum + (a.percentage || 0), 0) / db.quizAttempts.length)
      : 0;
    const reportMap = {};
    db.practicalReports.forEach((r) => { reportMap[r.status] = (reportMap[r.status] || 0) + 1; });
    const catMap = {};
    db.experiments.forEach((e) => { catMap[e.category] = (catMap[e.category] || 0) + 1; });
    return makeResponse(config, 200, {
      success: true,
      data: {
        totalStudents: db.users.filter((u) => u.role === 'student').length,
        totalTeachers: db.users.filter((u) => u.role === 'teacher').length,
        totalExperiments: db.experiments.length,
        totalChemicals: db.chemicals.length,
        totalEquipment: db.equipment.length,
        totalQuizzes: db.quizzes.length,
        totalReports: db.practicalReports.length,
        totalAttempts: db.quizAttempts.length,
        avgScore,
        reportStats: Object.entries(reportMap).map(([_id, count]) => ({ _id, count })),
        categoryStats: Object.entries(catMap).map(([_id, count]) => ({ _id, count }))
      }
    });
  }

  if (method === 'get' && path === '/admin/users') {
    let list = [...db.users];
    if (currentUser?.role === 'teacher') list = list.filter((u) => u.role === 'student');
    else if (params.role && params.role !== 'All') list = list.filter((u) => u.role === params.role);
    list = list.filter((u) => matchesSearch(u, ['name', 'email', 'department'], params.search));
    const data = list.map(sanitizeUser);
    return makeResponse(config, 200, { success: true, count: data.length, total: data.length, data });
  }

  if (method === 'get' && path === '/admin/audit-logs') {
    return makeResponse(config, 200, { success: true, data: db.auditLogs || [] });
  }

  if (method === 'post' && path === '/admin/users') {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const u = {
      _id: makeId('usr'),
      isActive: true,
      createdAt: new Date().toISOString(),
      ...body
    };
    db.users.unshift(u);
    addAudit(db, currentUser, 'CREATE_USER', 'USER', `Created user: ${u.email}`);
    saveDb(db);
    return makeResponse(config, 201, { success: true, data: sanitizeUser(u) });
  }

  if (method === 'put' && (match = path.match(/^\/admin\/users\/([^/]+)\/status$/))) {
    const authErr = requireAuth();
    if (authErr) return authErr;
    const u = db.users.find((usr) => usr._id === match[1]);
    if (!u) return makeResponse(config, 404, { success: false, message: 'User not found' });
    u.isActive = u.isActive === false ? true : false;
    saveDb(db);
    return makeResponse(config, 200, { success: true, data: sanitizeUser(u) });
  }

  if (method === 'delete' && (match = path.match(/^\/admin\/users\/([^/]+)$/))) {
    const authErr = requireAuth();
    if (authErr) return authErr;
    db.users = db.users.filter((usr) => usr._id !== match[1]);
    saveDb(db);
    return makeResponse(config, 200, { success: true, message: 'User deleted successfully' });
  }

  return makeResponse(config, 404, { success: false, message: `Demo endpoint not implemented: ${method.toUpperCase()} ${path}` });
};
