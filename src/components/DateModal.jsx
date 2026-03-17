import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api.js';
import TodoList from './TodoList.jsx';
import ReflectionForm from './ReflectionForm.jsx';
import HabitTracker from './HabitTracker.jsx';
import DistractionTracker from './DistractionTracker.jsx';

const DateModal = ({ date, onClose }) => {
  const [todos, setTodos] = useState([]);
  const [reflection, setReflection] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDateData = useCallback(async () => {
    try {
      const [todosRes, reflectionsRes] = await Promise.all([
        api.get(`/todos?date=${date}`),
        api.get(`/reflections?date=${date}`),
      ]);

      setTodos(todosRes.data);
      setReflection(reflectionsRes.data[0] || null);
    } catch (error) {
      console.error('Error loading date data:', error);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    loadDateData();
  }, [loadDateData]);

  const handleRefresh = () => {
    loadDateData();
  };

  const formatDateDisplay = (dateStr) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">Loading...</div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[95vh] overflow-y-auto shadow-2xl animate-scaleIn">
        <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{formatDateDisplay(date)}</h2>
            <p className="text-sm text-gray-500 mt-1">End-of-Day Review</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Reflection Section - Primary focus for end of day */}
          <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-lg p-5 border-2 border-purple-200">
            <ReflectionForm 
              date={date} 
              reflection={reflection} 
              onUpdate={handleRefresh} 
            />
          </div>

          {/* Habit Tracker Section */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-5 border-2 border-green-200">
            <HabitTracker date={date} onUpdate={handleRefresh} />
          </div>

          {/* Distraction Tracker Section */}
          <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-lg p-5 border-2 border-red-200">
            <DistractionTracker date={date} onUpdate={handleRefresh} />
          </div>

          {/* Todos Section - View and manage existing todos */}
          <div className="border-t pt-6">
            <div className="mb-3">
              <h3 className="text-lg font-semibold text-gray-900">Your Todos</h3>
              <p className="text-sm text-gray-500">View and manage your todos for this day</p>
            </div>
            <TodoList date={date} todos={todos} onUpdate={handleRefresh} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DateModal;

