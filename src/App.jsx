import React, { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import StudentRoom from './pages/StudentRoom';
import TeacherDashboard from './pages/TeacherDashboard';
import TeacherLogin from './pages/TeacherLogin';
import { classService } from './services/appServices';

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [activeClass, setActiveClass] = useState(null);
  const [user, setUser] = useState(null); // { type: 'teacher', data: ... }

  const handleJoinClass = (id) => {
    const cls = classService.getClass(id);
    if (cls) {
      setActiveClass(cls);
      setCurrentPage('student-room');
    } else {
      alert('Class not found! Try AB1234 (if created)');
    }
  };

  const handleLoginSuccess = (teacherData) => {
    setUser({ type: 'teacher', data: teacherData });
    setCurrentPage('teacher-dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('landing');
  };

  return (
    <div className="min-h-screen text-slate-50 selection:bg-primary-500/30">
      {currentPage === 'landing' && (
        <LandingPage 
          onJoinClass={handleJoinClass} 
          onTeacherLogin={() => setCurrentPage('teacher-login')} 
        />
      )}
      
      {currentPage === 'teacher-login' && (
        <TeacherLogin 
          onLoginSuccess={handleLoginSuccess}
          onBack={() => setCurrentPage('landing')}
        />
      )}

      {currentPage === 'student-room' && activeClass && (
        <StudentRoom 
          activeClass={activeClass} 
          onBack={() => setCurrentPage('landing')} 
        />
      )}

      {currentPage === 'teacher-dashboard' && user && (
        <TeacherDashboard 
          teacher={user.data}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}
