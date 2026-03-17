import { useState, useEffect } from 'react';
import api from '../utils/api.js';
import { useNavigate } from 'react-router-dom';

const TodosPage = () => {
  const [todos, setTodos] = useState([]);
  const [newTodoText, setNewTodoText] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newTodoDate, setNewTodoDate] = useState('');
  const [addingTodo, setAddingTodo] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [expandedCategories, setExpandedCategories] = useState({});
  const [newSubTask, setNewSubTask] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    // Set default date to today
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    setNewTodoDate(todayStr);
    setFilterDate(todayStr);
    loadTodos();
  }, []);

  const loadTodos = async () => {
    try {
      const res = await api.get('/todos?startDate=2026-01-01&endDate=2026-12-31');
      const sortedTodos = (res.data || []).sort((a, b) => {
        // Sort by date (newest first), then by creation time
        if (a.date !== b.date) {
          return b.date.localeCompare(a.date);
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
      setTodos(sortedTodos);
    } catch (error) {
      console.error('Error loading todos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTodoText.trim() || !newTodoDate) return;

    setAddingTodo(true);
    try {
      await api.post('/todos', {
        text: newTodoText.trim(),
        date: newTodoDate,
        category: null,
        parentId: null,
        subTasks: [],
      });
      setNewTodoText('');
      await loadTodos();
    } catch (error) {
      console.error('Error adding todo:', error);
      alert('Failed to add todo');
    } finally {
      setAddingTodo(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim() || !newTodoDate) return;

    setAddingCategory(true);
    try {
      await api.post('/todos', {
        text: newCategory.trim(),
        date: newTodoDate,
        category: newCategory.trim(),
        parentId: null,
        subTasks: [],
      });
      setNewCategory('');
      await loadTodos();
    } catch (error) {
      console.error('Error adding category:', error);
      alert('Failed to add category');
    } finally {
      setAddingCategory(false);
    }
  };

  const handleAddSubTask = async (categoryId, e) => {
    e.preventDefault();
    const subTaskText = newSubTask[categoryId];
    if (!subTaskText || !subTaskText.trim()) return;

    const category = todos.find(t => t._id === categoryId);
    if (!category) return;

    try {
      await api.post('/todos', {
        text: subTaskText.trim(),
        date: category.date,
        category: null,
        parentId: categoryId,
        subTasks: [],
      });
      setNewSubTask({ ...newSubTask, [categoryId]: '' });
      await loadTodos();
    } catch (error) {
      console.error('Error adding sub-task:', error);
      alert('Failed to add sub-task');
    }
  };

  const handleToggleTodo = async (todoId, completed) => {
    try {
      await api.put(`/todos/${todoId}`, {
        completed: !completed,
      });
      await loadTodos();
    } catch (error) {
      console.error('Error updating todo:', error);
    }
  };

  const handleDeleteTodo = async (todoId) => {
    if (!confirm('Delete this todo?')) return;

    try {
      await api.delete(`/todos/${todoId}`);
      // Use setTimeout to ensure the DOM updates before focusing
      setTimeout(() => {
        // Focus the first input field after deletion
        const firstInput = document.querySelector('input[type="text"]');
        if (firstInput) {
          firstInput.focus();
        }
      }, 100);
      await loadTodos();
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const filteredTodos = filterDate 
    ? todos.filter(t => t.date === filterDate)
    : todos;

  // Separate todos into sub-tasks
  const subTasks = filteredTodos.filter(t => t.parentId);

  // Group todos by date
  const todosByDate = {};
  filteredTodos.forEach(todo => {
    if (!todosByDate[todo.date]) {
      todosByDate[todo.date] = { categories: [], regularTodos: [] };
    }
    if (todo.category && !todo.parentId) {
      todosByDate[todo.date].categories.push(todo);
    } else if (!todo.parentId) {
      todosByDate[todo.date].regularTodos.push(todo);
    }
  });

  const sortedDates = Object.keys(todosByDate).sort((a, b) => b.localeCompare(a));

  const getCategorySubTasks = (categoryId, date) => {
    return subTasks.filter(st => st.parentId === categoryId && st.date === date);
  };

  const getCategoryCompletion = (categoryId, date) => {
    const categorySubTasks = getCategorySubTasks(categoryId, date);
    if (categorySubTasks.length === 0) return { completed: 0, total: 0 };
    const completed = categorySubTasks.filter(st => st.completed).length;
    return { completed, total: categorySubTasks.length };
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategories({
      ...expandedCategories,
      [categoryId]: !expandedCategories[categoryId],
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-500">Loading todos...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 py-8 px-4 animate-fadeIn">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100 animate-slideUp">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Todos</h1>
            <p className="text-gray-600">Manage your todos for specific dates</p>
          </div>

          {/* Add Category */}
          <form onSubmit={handleAddCategory} className="mb-4 bg-purple-50 rounded-lg p-4 border-2 border-purple-200 animate-slideUp">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add Category (e.g., Math, Science)
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Enter category name..."
                className="md:col-span-2 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900 placeholder-gray-400"
              />
              <input
                type="date"
                value={newTodoDate}
                onChange={(e) => setNewTodoDate(e.target.value)}
                min="2026-01-01"
                max="2026-12-31"
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900"
              />
            </div>
            <button
              type="submit"
              disabled={addingCategory}
              className="w-full md:w-auto px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 font-semibold transition"
            >
              {addingCategory ? 'Adding...' : 'Add Category'}
            </button>
          </form>

          {/* Add New Todo */}
          <form onSubmit={handleAddTodo} className="mb-6 bg-blue-50 rounded-lg p-4 border-2 border-blue-200 animate-slideUp">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add Regular Todo
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <input
                type="text"
                value={newTodoText}
                onChange={(e) => setNewTodoText(e.target.value)}
                placeholder="Enter a new todo..."
                className="md:col-span-2 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400"
                autoFocus
              />
              <input
                type="date"
                value={newTodoDate}
                onChange={(e) => setNewTodoDate(e.target.value)}
                min="2026-01-01"
                max="2026-12-31"
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              />
            </div>
            <button
              type="submit"
              disabled={addingTodo}
              className="w-full md:w-auto px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold transition"
            >
              {addingTodo ? 'Adding...' : 'Add Todo'}
            </button>
          </form>

          {/* Filter by Date */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Date (leave empty to show all)
            </label>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              min="2026-01-01"
              max="2026-12-31"
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            />
            {filterDate && (
              <button
                onClick={() => setFilterDate('')}
                className="ml-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm"
              >
                Clear Filter
              </button>
            )}
          </div>

          {/* Todos List */}
          {sortedDates.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 animate-fadeIn">
              <div className="text-4xl mb-4">📝</div>
              <p className="text-gray-500 text-lg">No todos yet</p>
              <p className="text-gray-400 text-sm mt-2">Add a todo or category above to get started</p>
            </div>
          ) : (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 animate-fadeIn">
                {filterDate ? `Todos for ${formatDate(filterDate)}` : `All Todos (${todos.length})`}
              </h2>
              {sortedDates.map(date => {
                const dateCategories = todosByDate[date].categories || [];
                const dateRegularTodos = todosByDate[date].regularTodos || [];
                
                return (
                  <div key={date} className="bg-gray-50 rounded-lg p-4 border-2 border-gray-200 animate-slideUp">
                    <h3 className="font-semibold text-gray-900 mb-3 text-lg">
                      {formatDate(date)}
                    </h3>
                    <div className="space-y-3">
                      {/* Categories */}
                      {dateCategories.map(category => {
                        const categorySubTasks = getCategorySubTasks(category._id, date);
                        const completion = getCategoryCompletion(category._id, date);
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
                                onClick={() => handleToggleTodo(category._id, category.completed)}
                                className={`w-6 h-6 rounded border-2 flex items-center justify-center transition flex-shrink-0 ${
                                  category.completed
                                    ? 'bg-green-500 border-green-600 text-white'
                                    : 'bg-white border-gray-300 hover:border-green-400'
                                }`}
                              >
                                {category.completed && '✓'}
                              </button>
                              <span className={`flex-1 font-semibold ${
                                category.completed 
                                  ? 'text-gray-500 line-through' 
                                  : 'text-gray-900'
                              }`}>
                                {category.text}
                              </span>
                              {categorySubTasks.length > 0 && (
                                <span className="text-sm text-gray-600 bg-white px-2 py-1 rounded">
                                  {completion.completed}/{completion.total}
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteTodo(category._id)}
                                className="px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 text-sm font-semibold transition"
                              >
                                Delete
                              </button>
                            </div>
                            
                            {isExpanded && (
                              <div className="bg-white p-3 space-y-2 animate-slideDown">
                                {categorySubTasks.map(subTask => (
                                  <div
                                    key={subTask._id}
                                    className="flex items-center gap-3 pl-8 p-2 bg-gray-50 rounded border border-gray-200"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => handleToggleTodo(subTask._id, subTask.completed)}
                                      className={`w-5 h-5 rounded border-2 flex items-center justify-center transition flex-shrink-0 ${
                                        subTask.completed
                                          ? 'bg-green-500 border-green-600 text-white'
                                          : 'bg-white border-gray-300 hover:border-green-400'
                                      }`}
                                    >
                                      {subTask.completed && '✓'}
                                    </button>
                                    <span className={`flex-1 text-sm ${
                                      subTask.completed 
                                        ? 'text-gray-500 line-through' 
                                        : 'text-gray-900'
                                    }`}>
                                      {subTask.text}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteTodo(subTask._id)}
                                      className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs hover:bg-red-200"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                ))}
                                
                                <form
                                  onSubmit={(e) => handleAddSubTask(category._id, e)}
                                  className="pl-8 pt-2"
                                >
                                  <div className="flex gap-2">
                                    <input
                                      type="text"
                                      value={newSubTask[category._id] || ''}
                                      onChange={(e) =>
                                        setNewSubTask({ ...newSubTask, [category._id]: e.target.value })
                                      }
                                      placeholder="Add sub-task (e.g., ch2, ch3)..."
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
                      
                      {/* Regular Todos */}
                      {dateRegularTodos.map(todo => (
                        <div
                          key={todo._id}
                          className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-md transition"
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleTodo(todo._id, todo.completed)}
                            className={`w-6 h-6 rounded border-2 flex items-center justify-center transition flex-shrink-0 ${
                              todo.completed
                                ? 'bg-green-500 border-green-600 text-white'
                                : 'bg-white border-gray-300 hover:border-green-400'
                            }`}
                          >
                            {todo.completed && '✓'}
                          </button>
                          <span className={`flex-1 font-medium ${
                            todo.completed 
                              ? 'text-gray-500 line-through' 
                              : 'text-gray-900'
                          }`}>
                            {todo.text}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteTodo(todo._id)}
                            className="px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 text-sm font-semibold transition"
                            title="Delete todo"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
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

export default TodosPage;

