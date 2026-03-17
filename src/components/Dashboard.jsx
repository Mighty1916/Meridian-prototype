import { useState, useMemo, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

const Dashboard = ({ yearSetup, streakInfo }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [showWelcome, setShowWelcome] = useState(() => {
    // Check if we should show welcome message on initial render
    const shouldShow = localStorage.getItem('showWelcome') === 'true';
    if (shouldShow) {
      // Remove the flag so it doesn't show again
      localStorage.removeItem('showWelcome');
    }
    return shouldShow;
  });
  const [buttonsVisible, setButtonsVisible] = useState(false);
  const buttonRefs = useRef([]);

  useEffect(() => {
    // Staggered entrance animation
    const timer = setTimeout(() => {
      setButtonsVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const createRipple = (event) => {
    const button = event.currentTarget;
    const circle = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;

    const rect = button.getBoundingClientRect();
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - rect.left - radius}px`;
    circle.style.top = `${event.clientY - rect.top - radius}px`;
    circle.classList.add('ripple');

    const ripple = button.getElementsByClassName('ripple')[0];
    if (ripple) {
      ripple.remove();
    }

    button.appendChild(circle);
  };

  // Calculate 2026 progress
  const yearProgress = useMemo(() => {
    const yearStart = new Date('2026-01-01');
    const yearEnd = new Date('2026-12-31');
    const today = new Date();
    
    // Set time to midnight for accurate day calculation
    yearStart.setHours(0, 0, 0, 0);
    yearEnd.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    
    // If we're before 2026, return 0
    if (today < yearStart) return { percentage: 0, daysPassed: 0, totalDays: 365 };
    
    // If we're after 2026, return 100
    if (today > yearEnd) return { percentage: 100, daysPassed: 365, totalDays: 365 };
    
    const totalDays = Math.ceil((yearEnd - yearStart) / (1000 * 60 * 60 * 24)) + 1;
    const daysPassed = Math.ceil((today - yearStart) / (1000 * 60 * 60 * 24)) + 1;
    const percentage = Math.round((daysPassed / totalDays) * 100);
    
    return { percentage, daysPassed, totalDays };
  }, []);

  if (!yearSetup) return null;
  
  const { currentStreak = 0, longestStreak = 0 } = streakInfo || {};

  return (
    <div className="bg-white border-b shadow-sm animate-slideDown">
      <div className="max-w-7xl mx-auto px-4 py-4">
        {showWelcome && (
          <div className="mb-4 p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg text-white text-center animate-slideUp">
            <h2 className="text-2xl font-bold mb-1">Welcome albab</h2>
            <p className="text-blue-100">Let's make 2026 your best year!</p>
            <button
              onClick={() => setShowWelcome(false)}
              className="mt-2 text-sm text-blue-100 hover:text-white underline"
            >
              Dismiss
            </button>
          </div>
        )}
        
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900">Welcome, albab</h2>
            <div className="flex flex-wrap gap-2 mt-4">
              <button
                ref={el => buttonRefs.current[0] = el}
                onClick={(e) => {
                  createRipple(e);
                  setTimeout(() => navigate('/setup'), 150);
                }}
                className={`group relative px-5 py-2.5 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 hover:border-gray-400 hover:shadow-lg hover:-translate-y-1 hover:scale-105 active:translate-y-0 active:scale-100 transition-all duration-300 ease-out shadow-sm overflow-hidden will-change-transform ${
                  buttonsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
                style={{ 
                  animation: buttonsVisible ? 'buttonEntrance 0.4s ease-out forwards' : 'none'
                }}
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  <span className="inline-block group-hover:rotate-12 transition-transform duration-300">📋</span>
                  <span>Year Plan</span>
                </span>
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></span>
              </button>
              <button
                ref={el => buttonRefs.current[1] = el}
                onClick={(e) => {
                  createRipple(e);
                  setTimeout(() => navigate('/habits'), 150);
                }}
                className={`group relative px-5 py-2.5 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 hover:border-gray-400 hover:shadow-lg hover:-translate-y-1 hover:scale-105 active:translate-y-0 active:scale-100 transition-all duration-300 ease-out shadow-sm overflow-hidden will-change-transform ${
                  buttonsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
                style={{ 
                  animation: buttonsVisible ? 'buttonEntrance 0.4s ease-out 0.05s forwards' : 'none'
                }}
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  <span className="inline-block group-hover:rotate-12 transition-transform duration-300">✅</span>
                  <span>Habits</span>
                </span>
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></span>
              </button>
              <button
                ref={el => buttonRefs.current[2] = el}
                onClick={(e) => {
                  createRipple(e);
                  setTimeout(() => navigate('/todos'), 150);
                }}
                className={`group relative px-5 py-2.5 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 hover:border-gray-400 hover:shadow-lg hover:-translate-y-1 hover:scale-105 active:translate-y-0 active:scale-100 transition-all duration-300 ease-out shadow-sm overflow-hidden will-change-transform ${
                  buttonsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
                style={{ 
                  animation: buttonsVisible ? 'buttonEntrance 0.4s ease-out 0.1s forwards' : 'none'
                }}
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  <span className="inline-block group-hover:rotate-12 transition-transform duration-300">📝</span>
                  <span>Todos</span>
                </span>
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></span>
              </button>
              <button
                ref={el => buttonRefs.current[3] = el}
                onClick={(e) => {
                  createRipple(e);
                  setTimeout(() => navigate('/distractions'), 150);
                }}
                className={`group relative px-5 py-2.5 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 hover:border-gray-400 hover:shadow-lg hover:-translate-y-1 hover:scale-105 active:translate-y-0 active:scale-100 transition-all duration-300 ease-out shadow-sm overflow-hidden will-change-transform ${
                  buttonsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
                style={{ 
                  animation: buttonsVisible ? 'buttonEntrance 0.4s ease-out 0.15s forwards' : 'none'
                }}
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  <span className="inline-block group-hover:rotate-12 transition-transform duration-300">🚫</span>
                  <span>Distractions</span>
                </span>
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></span>
              </button>
              <button
                ref={el => buttonRefs.current[4] = el}
                onClick={(e) => {
                  createRipple(e);
                  setTimeout(() => navigate('/settings'), 150);
                }}
                className={`group relative px-5 py-2.5 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 hover:border-gray-400 hover:shadow-lg hover:-translate-y-1 hover:scale-105 active:translate-y-0 active:scale-100 transition-all duration-300 ease-out shadow-sm overflow-hidden will-change-transform ${
                  buttonsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
                style={{ 
                  animation: buttonsVisible ? 'buttonEntrance 0.4s ease-out 0.2s forwards' : 'none'
                }}
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  <span className="inline-block group-hover:rotate-180 transition-transform duration-500">⚙️</span>
                  <span>Settings</span>
                </span>
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></span>
              </button>
            </div>
            
            <style>{`
              @keyframes buttonEntrance {
                0% {
                  opacity: 0;
                  transform: translateY(10px);
                }
                100% {
                  opacity: 1;
                  transform: translateY(0);
                }
              }
            `}</style>
          </div>
          
          {/* Streak Display */}
          <div className="flex gap-4 items-center">
            <div className="text-right">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🔥</span>
                <div>
                  <div className="text-sm text-gray-600">Current Streak</div>
                  <div className="text-2xl font-bold text-orange-600">{currentStreak}</div>
                </div>
              </div>
            </div>
            <div className="text-right border-l pl-4">
              <div className="text-sm text-gray-600">Best Streak</div>
              <div className="text-xl font-bold text-purple-600">{longestStreak}</div>
            </div>
            <button
              onClick={logout}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 ml-4"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Year Progress Bar */}
        <div className="mb-4 p-5 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-200 shadow-md relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-gray-800">2026 Progress</h3>
              <span className="text-2xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                {yearProgress.percentage}%
              </span>
            </div>
            
            {/* Progress Bar Container */}
            <div className="relative w-full bg-gray-200 rounded-full h-5 mb-3 overflow-hidden shadow-inner">
              {/* Main progress bar with optimized animation */}
              <div 
                className="relative h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-700 ease-out shadow-md will-change-[width]"
                style={{ width: `${yearProgress.percentage}%` }}
              >
                {/* Single optimized shine effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-[shine_2.5s_ease-in-out_infinite] will-change-transform"></div>
              </div>
            </div>
            
            {/* Stats */}
            <div className="flex justify-between text-sm text-gray-600">
              <span className="font-medium">{yearProgress.daysPassed} days completed</span>
              <span className="font-medium">{yearProgress.totalDays - yearProgress.daysPassed} days remaining</span>
            </div>
          </div>
          
          <style>{`
            @keyframes shine {
              0% { transform: translateX(-100%) skewX(-10deg); }
              100% { transform: translateX(300%) skewX(-10deg); }
            }
          `}</style>
        </div>

        {(yearSetup.dos.length > 0 || yearSetup.donts.length > 0) && (
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            {yearSetup.dos.length > 0 && (
              <div>
                <h3 className="font-semibold text-green-700 mb-2">My Do's</h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                  {yearSetup.dos.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {yearSetup.donts.length > 0 && (
              <div>
                <h3 className="font-semibold text-red-700 mb-2">My Don'ts</h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                  {yearSetup.donts.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

