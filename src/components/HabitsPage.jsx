import { useState, useEffect } from 'react';
import api from '../utils/api.js';
import { useNavigate } from 'react-router-dom';

const HabitsPage = () => {
  const [habits, setHabits] = useState([]);
  const [newHabitName, setNewHabitName] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [addingHabit, setAddingHabit] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);
  const [loading, setLoading] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [newSubHabit, setNewSubHabit] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    loadHabits();
  }, []);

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

  const handleAddHabit = async (e) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;

    setAddingHabit(true);
    try {
      await api.post('/habits', {
        name: newHabitName.trim(),
        category: null,
        parentId: null,
      });
      setNewHabitName('');
      await loadHabits();
    } catch (error) {
      console.error('Error adding habit:', error);
      alert('Failed to add habit');
    } finally {
      setAddingHabit(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;

    setAddingCategory(true);
    try {
      await api.post('/habits', {
        name: newCategory.trim(),
        category: newCategory.trim(),
        parentId: null,
      });
      setNewCategory('');
      await loadHabits();
    } catch (error) {
      console.error('Error adding category:', error);
      alert('Failed to add category');
    } finally {
      setAddingCategory(false);
    }
  };

  const handleAddSubHabit = async (categoryId, e) => {
    e.preventDefault();
    const subHabitText = newSubHabit[categoryId];
    if (!subHabitText || !subHabitText.trim()) return;

    try {
      await api.post('/habits', {
        name: subHabitText.trim(),
        category: null,
        parentId: categoryId,
      });
      setNewSubHabit({ ...newSubHabit, [categoryId]: '' });
      await loadHabits();
    } catch (error) {
      console.error('Error adding sub-habit:', error);
      alert('Failed to add sub-habit');
    }
  };

  const handleDeleteHabit = async (habitId) => {
    if (!confirm('Delete this habit? This will also delete all its entries.')) return;

    try {
      await api.delete(`/habits/${habitId}`);
      await loadHabits();
    } catch (error) {
      console.error('Error deleting habit:', error);
    }
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategories({
      ...expandedCategories,
      [categoryId]: !expandedCategories[categoryId],
    });
  };

  // Separate habits into categories, sub-habits, and regular habits
  const categories = habits.filter(h => h.category && !h.parentId);
  const subHabits = habits.filter(h => h.parentId);
  const regularHabits = habits.filter(h => !h.category && !h.parentId);

  const getCategorySubHabits = (categoryId) => {
    return subHabits.filter(sh => sh.parentId === categoryId);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-500">Loading habits...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50 to-emerald-50 py-8 px-4 animate-fadeIn">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100 animate-slideUp">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Daily Habits</h1>
            <p className="text-gray-600">Manage your daily habits that you want to track every day</p>
          </div>

          {/* Add Category */}
          <form onSubmit={handleAddCategory} className="mb-4 bg-purple-50 rounded-lg p-4 border-2 border-purple-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add Category (e.g., Fitness, Learning, Wellness)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Enter category name..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900 placeholder-gray-400"
              />
              <button
                type="submit"
                disabled={addingCategory}
                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 font-semibold transition"
              >
                {addingCategory ? 'Adding...' : 'Add Category'}
              </button>
            </div>
          </form>

          {/* Add New Habit */}
          <form onSubmit={handleAddHabit} className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add Regular Habit
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                placeholder="Enter a new habit (e.g., Exercise, Read, Meditate)..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-900 placeholder-gray-400"
                autoFocus
              />
              <button
                type="submit"
                disabled={addingHabit}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold transition"
              >
                {addingHabit ? 'Adding...' : 'Add Habit'}
              </button>
            </div>
          </form>

          {/* Habits List */}
          {categories.length === 0 && regularHabits.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <div className="text-4xl mb-4">📋</div>
              <p className="text-gray-500 text-lg">No habits yet</p>
              <p className="text-gray-400 text-sm mt-2">Add a habit or category above to start tracking your daily routines</p>
            </div>
          ) : (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">
                Your Habits ({habits.length})
              </h2>
              
              {/* Categories */}
              {categories.map(category => {
                const categorySubHabits = getCategorySubHabits(category._id);
                const isExpanded = expandedCategories[category._id];
                
                return (
                  <div
                    key={category._id}
                    className="border-2 border-purple-300 rounded-lg overflow-hidden animate-slideUp"
                  >
                    <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 flex items-center gap-3">
                      <button
                        onClick={() => toggleCategory(category._id)}
                        className="text-purple-600 hover:text-purple-800 font-bold"
                      >
                        {isExpanded ? '▼' : '▶'}
                      </button>
                      <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold">
                        ✓
                      </div>
                      <span className="font-semibold text-gray-900 text-lg flex-1">{category.name}</span>
                      {categorySubHabits.length > 0 && (
                        <span className="text-sm text-gray-600 bg-white px-2 py-1 rounded">
                          {categorySubHabits.length} habits
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteHabit(category._id)}
                        className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-semibold transition"
                        title="Delete category"
                      >
                        Delete
                      </button>
                    </div>
                    
                    {isExpanded && (
                      <div className="bg-white p-3 space-y-2 animate-slideDown">
                        {categorySubHabits.map(subHabit => (
                          <div
                            key={subHabit._id}
                            className="flex items-center justify-between pl-8 p-3 bg-gray-50 rounded-lg border border-gray-200"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white font-bold text-xs">
                                ✓
                              </div>
                              <span className="font-medium text-gray-900">{subHabit.name}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteHabit(subHabit._id)}
                              className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200"
                            >
                              Delete
                            </button>
                          </div>
                        ))}
                        
                        <form
                          onSubmit={(e) => handleAddSubHabit(category._id, e)}
                          className="pl-8 pt-2"
                        >
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newSubHabit[category._id] || ''}
                              onChange={(e) =>
                                setNewSubHabit({ ...newSubHabit, [category._id]: e.target.value })
                              }
                              placeholder="Add sub-habit..."
                              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900 placeholder-gray-400"
                            />
                            <button
                              type="submit"
                              className="px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm"
                            >
                              Add
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                );
              })}
              
              {/* Regular Habits */}
              {regularHabits.map(habit => (
                <div
                  key={habit._id}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border-2 border-green-200 hover:border-green-300 hover:shadow-md transition animate-slideUp"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white font-bold">
                      ✓
                    </div>
                    <span className="font-medium text-gray-900 text-lg">{habit.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteHabit(habit._id)}
                    className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-semibold transition"
                    title="Delete habit"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Navigation */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={() => navigate('/calendar')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition"
            >
              Back to Calendar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HabitsPage;
