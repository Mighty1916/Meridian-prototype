import { useState, useEffect, useMemo } from 'react';
import api from '../utils/api.js';
import DateModal from './DateModal.jsx';
import QuickTodoModal from './QuickTodoModal.jsx';
import Dashboard from './Dashboard.jsx';
import WeeklyReview from './WeeklyReview.jsx';
import { calculateStreaks } from '../utils/streak.js';

const Calendar = () => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [quickTodoDate, setQuickTodoDate] = useState(null);
  const [weeklyReviewDate, setWeeklyReviewDate] = useState(null);
  const [todos, setTodos] = useState({});
  const [reflections, setReflections] = useState({});
  const [yearSetup, setYearSetup] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showAntiLaziness, setShowAntiLaziness] = useState(false);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        // Load todos for 2026
        const todosRes = await api.get('/todos?startDate=2026-01-01&endDate=2026-12-31');
        if (!isMounted) return;
        const todosMap = {};
        // Include all todos (categories, sub-tasks, and regular todos)
        todosRes.data.forEach(todo => {
          if (!todosMap[todo.date]) todosMap[todo.date] = [];
          todosMap[todo.date].push(todo);
        });
        setTodos(todosMap);

        // Load reflections for 2026
        const reflectionsRes = await api.get('/reflections?startDate=2026-01-01&endDate=2026-12-31');
        if (!isMounted) return;
        const reflectionsMap = {};
        reflectionsRes.data.forEach(reflection => {
          reflectionsMap[reflection.date] = reflection;
        });
        setReflections(reflectionsMap);

        // Load year setup
        const yearSetupRes = await api.get('/user/year-setup');
        if (!isMounted) return;
        setYearSetup(yearSetupRes.data);
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  // Calculate streaks from reflections
  const streakInfo = useMemo(() => {
    // Convert reflections object (date -> reflection) to array format
    const reflectionsArray = Object.values(reflections);
    return calculateStreaks(reflectionsArray);
  }, [reflections]);

  const getDaysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month, year) => {
    return new Date(year, month, 1).getDay();
  };

  const formatDate = (year, month, day) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const hasData = (dateStr) => {
    return todos[dateStr]?.length > 0 || reflections[dateStr];
  };

  const isToday = (dateStr) => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    return dateStr === todayStr;
  };

  const isInCurrentStreak = (dateStr) => {
    return streakInfo?.currentStreakDates?.includes(dateStr) || false;
  };

  const getDayStyle = (dateStr, hasContent, dateTodos, reflection) => {
    if (isToday(dateStr)) {
      return 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg transform scale-105';
    }
    
    // Highlight streak days with a fire emoji indicator
    const inStreak = isInCurrentStreak(dateStr);
    
    if (hasContent) {
      if (reflection) {
        const energyLevel = reflection.energyLevel;
        if (energyLevel === 'high') {
          return inStreak 
            ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-orange-400 ring-2 ring-orange-300' 
            : 'bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300';
        }
        if (energyLevel === 'medium') {
          return inStreak 
            ? 'bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-orange-400 ring-2 ring-orange-300' 
            : 'bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-300';
        }
        if (energyLevel === 'low') {
          return inStreak 
            ? 'bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-400 ring-2 ring-orange-300' 
            : 'bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-300';
        }
      }
      return inStreak 
        ? 'bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-orange-400 ring-2 ring-orange-300' 
        : 'bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-300';
    }
    
    return inStreak 
      ? 'bg-orange-50 border-2 border-orange-300 ring-2 ring-orange-200' 
      : 'bg-white border border-gray-200 hover:border-blue-300';
  };

  const renderCalendar = (monthIndex) => {
      const year = 2026;
      const daysInMonth = getDaysInMonth(monthIndex, year);
      const firstDay = getFirstDayOfMonth(monthIndex, year);
      const days = [];

      // Empty cells for days before month starts
      for (let i = 0; i < firstDay; i++) {
        days.push(<div key={`empty-${i}`} className="h-24 rounded-lg"></div>);
      }

      // Days of the month
      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = formatDate(year, monthIndex, day);
        const dateTodos = todos[dateStr] || [];
        const reflection = reflections[dateStr];
        const hasContent = hasData(dateStr);
        const today = isToday(dateStr);
        // Count only top-level todos (not sub-tasks) for display
        const topLevelTodos = dateTodos.filter(t => !t.parentId);
        const completedTodos = topLevelTodos.filter(t => t.completed).length;
        const totalTodos = topLevelTodos.length;
        
        // Check if it's a Sunday
        const dateObj = new Date(dateStr + 'T00:00:00');
        const isSunday = dateObj.getDay() === 0;

        days.push(
          <div
            key={day}
            className={`h-24 rounded-lg p-2 relative group transition-all duration-200 hover:shadow-md hover:scale-105 ${getDayStyle(dateStr, hasContent, dateTodos, reflection)}`}
          >
            <div 
              onClick={() => {
                setSelectedDate(dateStr);
              }}
              className="h-full cursor-pointer"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-1">
                  <div 
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDate(dateStr);
                    }}
                    className={`text-sm font-bold cursor-pointer hover:underline ${today ? 'text-white' : 'text-gray-900'}`}
                    title="Click to view day details"
                  >
                    {day}
                  </div>
                </div>
                <div className="flex gap-1">
                  {isSunday && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setWeeklyReviewDate(dateStr);
                      }}
                      className={`opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold ${today ? 'text-white hover:text-blue-200' : 'text-blue-600 hover:text-blue-800'}`}
                      title="Weekly Review"
                    >
                      📊
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setQuickTodoDate(dateStr);
                    }}
                    className={`opacity-0 group-hover:opacity-100 transition-opacity text-lg font-bold ${today ? 'text-white hover:text-blue-200' : 'text-gray-400 hover:text-blue-600'}`}
                    title="Quick add todo"
                  >
                    +
                  </button>
                </div>
              </div>
              {dateTodos.length > 0 && (
                <div className={`text-xs mt-1 font-medium ${today ? 'text-blue-100' : 'text-blue-700'}`}>
                  <span className="inline-flex items-center gap-1">
                    <span className="text-xs">✓</span>
                    {completedTodos}/{totalTodos}
                  </span>
                </div>
              )}
              {reflection && reflection.energyLevel && (
                <div className={`text-xs mt-1 font-semibold capitalize ${
                  today 
                    ? reflection.energyLevel === 'high' ? 'text-green-200' : reflection.energyLevel === 'medium' ? 'text-yellow-200' : 'text-red-200'
                    : reflection.energyLevel === 'high' ? 'text-green-700' : reflection.energyLevel === 'medium' ? 'text-yellow-700' : 'text-red-700'
                }`}>
                  ⚡ {reflection.energyLevel}
                </div>
              )}
              {isInCurrentStreak(dateStr) && !today && (
                <div className="absolute top-1 right-1 text-xs">🔥</div>
              )}
            </div>
          </div>
        );
      }

    return days;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 animate-fadeIn">
      <Dashboard yearSetup={yearSetup} streakInfo={streakInfo} />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-10 animate-slideDown">
          <h1 className="text-5xl font-extrabold mb-2 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
            2026 Calendar
          </h1>
          <p className="text-gray-600">Plan your year, track your progress</p>
        </div>

        {/* Anti-Laziness Section */}
        <div className="mb-8 bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 rounded-xl shadow-lg border-2 border-orange-200 overflow-hidden animate-slideUp">
          <button
            onClick={() => setShowAntiLaziness(!showAntiLaziness)}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-orange-100 transition-colors duration-200"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">💪</span>
              <h2 className="text-xl font-bold text-gray-800">Laziness Quit Guide - Systems Over Motivation</h2>
            </div>
            <span className="text-2xl text-gray-600 transform transition-transform duration-200" style={{ transform: showAntiLaziness ? 'rotate(180deg)' : 'rotate(0deg)' }}>
              ▼
            </span>
          </button>
          
          {showAntiLaziness && (
            <div className="px-6 py-6 border-t border-orange-200 bg-white/50">
              <div className="space-y-6 text-gray-800">
                <div className="bg-white/80 rounded-lg p-5 border-l-4 border-blue-500 shadow-sm">
                  <h3 className="text-lg font-bold text-blue-700 mb-2">1. KAIZEN - One-Minute Rule</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Itna chhota start karo ki dimaag mana hi na kar paaye.<br/>
                    Ek push-up. Ek sentence. Ek minute.<br/>
                    Harvard research dikhata hai ki tiny habits mental resistance ko bypass kar dete hain aur time ke saath compound hote hain.<br/>
                    <span className="font-semibold text-blue-600">Pressure se better hai progress.</span>
                  </p>
                </div>

                <div className="bg-white/80 rounded-lg p-5 border-l-4 border-purple-500 shadow-sm">
                  <h3 className="text-lg font-bold text-purple-700 mb-2">2. IKIGAI - Uthne ki Wajah</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Sawal yeh nahi hai "tum kya karte ho?" Sawal yeh hai ki tum uthte kyun ho?<br/>
                    Purpose aur longevity par studies dikhati hain ki meaning se energy aur discipline badhti hai.<br/>
                    <span className="font-semibold text-purple-600">Jab tumhara why clear hota hai, effort halka lagta hai.</span>
                  </p>
                </div>

                <div className="bg-white/80 rounded-lg p-5 border-l-4 border-green-500 shadow-sm">
                  <h3 className="text-lg font-bold text-green-700 mb-2">3. HARA HACHI BU - 80% Per ruk jao</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Zyada khaana focus, mood aur drive sab khatam kar deta hai.<br/>
                    Japanese elders active rehte hain kyunki woh full hone se pehle ruk jaate hain.<br/>
                    Light digestion = better energy aur mental clarity.<br/>
                    <span className="font-semibold text-green-600">Zyadatar "laziness" actually physical overload hoti hai.</span>
                  </p>
                </div>

                <div className="bg-white/80 rounded-lg p-5 border-l-4 border-indigo-500 shadow-sm">
                  <h3 className="text-lg font-bold text-indigo-700 mb-2">4. ANCHORED FOCUS - Ritualised Work Sessions</h3>
                  <p className="text-gray-700 leading-relaxed">
                    25 minute kaam. 5 minute rest.<br/>
                    Ek ritual add karo: ek saans, ek gesture, ek sound.<br/>
                    Tumhara dimaag seekh leta hai: yeh signal = focus.<br/>
                    <span className="font-semibold text-indigo-600">Neuroscience isse conditioning kehti hai - aur yeh fast</span>
                  </p>
                </div>

                <div className="bg-white/80 rounded-lg p-5 border-l-4 border-teal-500 shadow-sm">
                  <h3 className="text-lg font-bold text-teal-700 mb-2">5. SEIRI & SEITON - Space Clear Karo</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Ganda room mental noise create karta hai.<br/>
                    Clutter stress badhata hai aur focus kam karta hai (Princeton research).<br/>
                    <span className="font-semibold text-teal-600">Clean space = clean action.</span>
                  </p>
                </div>

                <div className="bg-white/80 rounded-lg p-5 border-l-4 border-rose-500 shadow-sm">
                  <h3 className="text-lg font-bold text-rose-700 mb-2">6. KINTSUGI MINDSET - Imperfect Hote Hue Finish Karo</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Laziness aksar failure ke darr ke peeche chhupi hoti hai.<br/>
                    Kintsugi sikhata hai ki flaws galti nahi, progress ka hissa hote hain.<br/>
                    <span className="font-semibold text-rose-600">Completion momentum banata hai. Perfection nahi.</span>
                  </p>
                </div>

                <div className="bg-white/80 rounded-lg p-5 border-l-4 border-amber-500 shadow-sm">
                  <h3 className="text-lg font-bold text-amber-700 mb-2">7. WABI-SABI - Perfect Ka Wait Mat Karo</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Japanese ideal conditions ka intezaar nahi karte.<br/>
                    Jo hai uske saath move karte hain.<br/>
                    Perfection action ko delay karta hai. Movement clarity laata hai.<br/>
                    <span className="font-semibold text-amber-600">Zyadatar procrastination = fear jo patience ka mask pehne hota hai.</span>
                  </p>
                </div>

                <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-lg p-5 text-white shadow-lg mt-6">
                  <p className="text-lg font-bold text-center">
                    Yeh hacks nahi hain.<br/>
                    Yeh systems hain.<br/>
                    Aur systems hamesha motivation se jeet jaate hain.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {months.map((month, monthIndex) => (
            <div key={month} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-5 border border-gray-100 animate-slideUp" style={{ animationDelay: `${monthIndex * 0.05}s` }}>
              <div className="mb-4 pb-3 border-b-2 border-blue-200">
                <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  {month} 2026
                </h2>
              </div>
              <div className="grid grid-cols-7 gap-1 mb-3">
                {daysOfWeek.map((day, idx) => (
                  <div 
                    key={day} 
                    className={`text-xs font-bold text-center py-1 ${
                      idx === 0 || idx === 6 
                        ? 'text-red-500' 
                        : 'text-gray-600'
                    }`}
                  >
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {renderCalendar(monthIndex)}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-10 bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Legend</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 shadow"></div>
              <span className="text-sm text-gray-700">Today</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300"></div>
              <span className="text-sm text-gray-700">High Energy</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-300"></div>
              <span className="text-sm text-gray-700">Medium Energy</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-300"></div>
              <span className="text-sm text-gray-700">Low Energy</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-300"></div>
              <span className="text-sm text-gray-700">Has Todos</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-orange-50 border-2 border-orange-300 ring-2 ring-orange-200 relative">
                <span className="absolute top-0 right-0 text-xs">🔥</span>
              </div>
              <span className="text-sm text-gray-700">Streak Day</span>
            </div>
          </div>
        </div>
      </div>

      {selectedDate && (
        <DateModal
          date={selectedDate}
          onClose={() => {
            setSelectedDate(null);
            setRefreshKey(prev => prev + 1);
          }}
        />
      )}

      {quickTodoDate && (
        <QuickTodoModal
          date={quickTodoDate}
          onClose={() => setQuickTodoDate(null)}
          onSuccess={() => {
            setRefreshKey(prev => prev + 1);
          }}
        />
      )}

      {weeklyReviewDate && (
        <WeeklyReview
          date={weeklyReviewDate}
          onClose={() => {
            setWeeklyReviewDate(null);
            setRefreshKey(prev => prev + 1);
          }}
        />
      )}
    </div>
  );
};

export default Calendar;

