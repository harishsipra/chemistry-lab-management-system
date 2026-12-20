import React, { useState, useEffect } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Footer from './Footer';
import { useAuth } from '../context/AuthContext';

const MainLayout = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  
  // Collapse sidebar by default on smaller laptops (< 1280px) to maximize table and content room
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 1280;
    }
    return false;
  });

  // Fullscreen mode for 3D Virtual Lab (hides navbar for 100% viewport coverage)
  const [labFullscreen, setLabFullscreen] = useState(false);

  // Resize listener to auto-adjust sidebar if window is resized across breakpoint
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1100 && !sidebarCollapsed) {
        setSidebarCollapsed(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [sidebarCollapsed]);

  // Show sidebar on dashboard pages or specific workspace routes
  const isDashboardView =
    isAuthenticated &&
    (location.pathname.startsWith('/student') ||
      location.pathname.startsWith('/teacher') ||
      location.pathname.startsWith('/admin') ||
      location.pathname === '/results');

  const isVirtualLab = location.pathname.startsWith('/virtual-lab') || location.pathname === '/lab';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: isVirtualLab ? '100vh' : 'auto',
        minHeight: '100vh',
        width: '100%',
        overflow: isVirtualLab ? 'hidden' : 'visible'
      }}
    >
      {/* Navbar: shown unless user toggled full-screen lab mode */}
      {(!isVirtualLab || !labFullscreen) && <Navbar />}

      <div
        style={{
          display: 'flex',
          flex: '1 1 auto',
          width: '100%',
          overflow: isVirtualLab ? 'hidden' : 'visible',
          position: 'relative'
        }}
      >
        {isDashboardView && (
          <Sidebar
            collapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed((prev) => !prev)}
          />
        )}
        
        {/* Main Content Area: minWidth 0 is critical to prevent flex children tables/charts from overflowing */}
        <main
          style={{
            flex: '1 1 0%',
            minWidth: 0,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflow: isVirtualLab ? 'hidden' : 'visible'
          }}
        >
          <Outlet
            context={{
              isSidebarCollapsed: sidebarCollapsed,
              setSidebarCollapsed,
              labFullscreen,
              setLabFullscreen
            }}
          />
        </main>
      </div>

      {!isVirtualLab && <Footer />}
    </div>
  );
};

export default MainLayout;
