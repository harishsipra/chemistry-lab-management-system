import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import EntranceScreen from './components/EntranceScreen';

// 18 Website Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminDashboard from './pages/AdminDashboard';
import VirtualLabPage from './pages/VirtualLabPage';
import ExperimentsPage from './pages/ExperimentsPage';
import ExperimentDetailsPage from './pages/ExperimentDetailsPage';
import ChemicalsPage from './pages/ChemicalsPage';
import EquipmentPage from './pages/EquipmentPage';
import LearningResourcesPage from './pages/LearningResourcesPage';
import LiveClassroomPage from './pages/LiveClassroomPage';
import QuizzesPage from './pages/QuizzesPage';
import QuizTakingPage from './pages/QuizTakingPage';
import ProgressResultsPage from './pages/ProgressResultsPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';
import HelpContactPage from './pages/HelpContactPage';
import NotFoundPage from './pages/NotFoundPage';

const ENTRANCE_KEY = 'vcl_entrance_shown';

function App() {
  const [showEntrance, setShowEntrance] = useState(() => {
    // Only show entrance screen on root landing page, and once per session
    if (typeof window !== 'undefined') {
      const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
      const path = window.location.pathname.replace(/\/+$/, '');
      if (path !== '' && path !== base) {
        return false;
      }
    }
    return !sessionStorage.getItem(ENTRANCE_KEY);
  });

  const handleEnterLab = () => {
    sessionStorage.setItem(ENTRANCE_KEY, '1');
    setShowEntrance(false);
  };

  if (showEntrance) {
    return <EntranceScreen onEnter={handleEnterLab} />;
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <Router basename={import.meta.env.BASE_URL}>
          <Routes>
            {/* Wrap inside common MainLayout (Navbar, optional Sidebar, Footer) */}
            <Route path="/" element={<MainLayout />}>
              {/* Public Pages */}
              <Route index element={<HomePage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
              <Route path="experiments" element={<ExperimentsPage />} />
              <Route path="experiments/:id" element={<ExperimentDetailsPage />} />
              <Route path="chemicals" element={<ChemicalsPage />} />
              <Route path="equipment" element={<EquipmentPage />} />
              <Route path="learning" element={<LearningResourcesPage />} />
              <Route path="classroom" element={<LiveClassroomPage />} />
              <Route path="quizzes" element={<QuizzesPage />} />
              <Route path="quizzes/:id" element={<QuizTakingPage />} />
              <Route path="results" element={<ProgressResultsPage />} />
              <Route path="help" element={<HelpContactPage />} />

              {/* 3D Virtual Chemistry Lab */}
              <Route path="virtual-lab" element={<VirtualLabPage />} />
              <Route path="lab" element={<Navigate to="/virtual-lab" replace />} />

              {/* Protected Role-Based Dashboards */}
              <Route
                path="student/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['student', 'admin']}>
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="teacher/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                    <TeacherDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="profile"
                element={
                  <ProtectedRoute>
                    <ProfileSettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Custom 404 Catch-All Page */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
