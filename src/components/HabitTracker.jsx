import { useState, useEffect } from 'react';
import api from '../utils/api.js';

const HabitTracker = ({ date, onUpdate }) => {
  const [habits, setHabits] = useState([]);
  const [dayHabits, setDayHabits] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState({});

  useEffect(() => {
    loadHabits();
  }, []);

  useEffect(() => {
    loadDayHabits();
  }, [date]);

  const loadHabits = async () => {
    try {
      const res = await api.get('/habits');
      setHabits(res.data || []);
    } catch (error) {
      console.error('Error loading habits:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadDayHabits = async () => {
    try {
      const res = await api.get(`/habits/entries?date=${date}`);
      const entries = res.data || [];
      const entriesMap = {};
      entries.forEach(entry => {
        entriesMap[entry.habitId] = entry.completed;
      });
      setDayHabits(entriesMap);
    } catch (error) {
      console.error('Error loading day habits:', error);
    }
  };

  const handleToggleHabit = async (habitId) => {
    const completed = !dayHabits[habitId];
    try {
      await api.post('/habits/entries', {
        date,
        habitId,
        completed,
      });
      setDayHabits({ ...dayHabits, [habitId]: completed });
      onUpdate();
    } catch (error) {
      console.error('Error updating habit entry:', error);
    }
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategories({
      ...expandedCategories,
      [categoryId]: !expandedCategories[categoryId],
    });
  };

  if (loading) {
    return <div className="text-gray-500 text-sm">Loading habits...</div>;
  }

  // Separate habits into categories, sub-habits, and regular habits
  const categories = habits.filter(h => h.category && !h.parentId);
  const subHabits = habits.filter(h => h.parentId);
  const regularHabits = habits.filter(h => !h.category && !h.parentId);

  const getCategorySubHabits = (categoryId) => {
    return subHabits.filter(sh => sh.parentId === categoryId);
  };

  const getCategoryCompletion = (categoryId) => {
    const categorySubHabits = getCategorySubHabits(categoryId);
    if (categorySubHabits.length === 0) return { completed: 0, total: 0 };
    const completed = categorySubHabits.filter(sh => dayHabits[sh._id]).length;
    return { completed, total: categorySubHabits.length };
  };

  if (categories.length === 0 && regularHabits.length === 0) {
    return (
      <div>
        <h3 className="text-lg font-semibold mb-3 text-gray-900">Daily Habits</h3>
        <p className="text-gray-500 text-sm">No habits set up. Add habits in the navbar to start tracking!</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-semibold mb-3 text-gray-900">Daily Habits</h3>
      <div className="space-y-3">
        {/* Categories */}
        {categories.map(category => {
          const categorySubHabits = getCategorySubHabits(category._id);
          const completion = getCategoryCompletion(category._id);
          const isExpanded = expandedCategories[category._id];
          
          return (
            <div
              key={category._id}
              className="border-2 border-purple-300 rounded-lg overflow-hidden"
            >
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-3 flex items-center gap-3">
                <button
                  onClick={() => toggleCategory(category._id)}
                  className="text-purple-600 hover:text-purple-800 font-bold"
                >
                  {isExpanded ? '▼' : '▶'}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleHabit(category._id)}
                  className={`w-6 h-6 rounded border-2 flex items-center justify-center transition flex-shrink-0 ${
                    dayHabits[category._id]
                      ? 'bg-green-500 border-green-600 text-white'
                      : 'bg-white border-gray-300 hover:border-green-400'
                  }`}
                >
                  {dayHabits[category._id] && '✓'}
                </button>
                <span className={`font-semibold flex-1 ${dayHabits[category._id] ? 'text-green-700 line-through' : 'text-gray-900'}`}>
                  {category.name}
                </span>
                {categorySubHabits.length > 0 && (
                  <span className="text-sm text-gray-600 bg-white px-2 py-1 rounded">
                    {completion.completed}/{completion.total}
                  </span>
                )}
              </div>

              {isExpanded && (
                <div className="bg-white p-3 space-y-2 animate-slideDown">
                  {categorySubHabits.map(subHabit => (
                    <div
                      key={subHabit._id}
                      className="flex items-center gap-3 pl-8 p-2 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleHabit(subHabit._id)}
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition flex-shrink-0 ${
                          dayHabits[subHabit._id]
                            ? 'bg-green-500 border-green-600 text-white'
                            : 'bg-white border-gray-300 hover:border-green-400'
                        }`}
                      >
                        {dayHabits[subHabit._id] && '✓'}
                      </button>
                      <span className={`font-medium flex-1 text-sm ${dayHabits[subHabit._id] ? 'text-green-700 line-through' : 'text-gray-900'}`}>
                        {subHabit.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Regular Habits */}
        {regularHabits.map(habit => (
          <div
            key={habit._id}
            className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition"
          >
            <button
              type="button"
              onClick={() => handleToggleHabit(habit._id)}
              className={`w-6 h-6 rounded border-2 flex items-center justify-center transition flex-shrink-0 ${
                dayHabits[habit._id]
                  ? 'bg-green-500 border-green-600 text-white'
                  : 'bg-white border-gray-300 hover:border-green-400'
              }`}
            >
              {dayHabits[habit._id] && '✓'}
            </button>
            <span className={`font-medium flex-1 ${dayHabits[habit._id] ? 'text-green-700 line-through' : 'text-gray-900'}`}>
              {habit.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HabitTracker;
