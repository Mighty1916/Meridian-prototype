import { useState } from 'react';
import api from '../utils/api.js';

const TodoList = ({ date, todos, onUpdate }) => {
  const [newTodo, setNewTodo] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [adding, setAdding] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [newSubTask, setNewSubTask] = useState({});

  // Separate todos into categories and regular todos
  const categories = todos.filter(t => t.category && !t.parentId);
  const regularTodos = todos.filter(t => !t.category && !t.parentId);
  const subTasks = todos.filter(t => t.parentId);

  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    setAdding(true);
    try {
      await api.post('/todos', {
        text: newTodo.trim(),
        date,
        category: null,
        parentId: null,
        subTasks: [],
      });
      setNewTodo('');
      onUpdate();
    } catch (error) {
      console.error('Error adding todo:', error);
      alert('Failed to add todo');
    } finally {
      setAdding(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;

    setAddingCategory(true);
    try {
      await api.post('/todos', {
        text: newCategory.trim(),
        date,
        category: newCategory.trim(),
        parentId: null,
        subTasks: [],
      });
      setNewCategory('');
      onUpdate();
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

    try {
      await api.post('/todos', {
        text: subTaskText.trim(),
        date,
        category: null,
        parentId: categoryId,
        subTasks: [],
      });
      setNewSubTask({ ...newSubTask, [categoryId]: '' });
      onUpdate();
    } catch (error) {
      console.error('Error adding sub-task:', error);
      alert('Failed to add sub-task');
    }
  };

  const handleToggleComplete = async (todoId, completed) => {
    try {
      await api.put(`/todos/${todoId}`, { completed: !completed });
      onUpdate();
    } catch (error) {
      console.error('Error updating todo:', error);
    }
  };

  const handleDelete = async (todoId) => {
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
      onUpdate();
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategories({
      ...expandedCategories,
      [categoryId]: !expandedCategories[categoryId],
    });
  };

  const getCategorySubTasks = (categoryId) => {
    return subTasks.filter(st => st.parentId === categoryId);
  };

  const getCategoryCompletion = (categoryId) => {
    const categorySubTasks = getCategorySubTasks(categoryId);
    if (categorySubTasks.length === 0) return { completed: 0, total: 0 };
    const completed = categorySubTasks.filter(st => st.completed).length;
    return { completed, total: categorySubTasks.length };
  };

  return (
    <div className="animate-fadeIn">
      <h3 className="text-lg font-semibold mb-3 text-gray-900">Todos</h3>
      
      {/* Add Category Form */}
      <form onSubmit={handleAddCategory} className="mb-3 p-3 bg-purple-50 rounded-lg border-2 border-purple-200">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Add Category (e.g., Math, Science)
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="Enter category name..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900 placeholder-gray-400"
          />
          <button
            type="submit"
            disabled={addingCategory}
            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
          >
            {addingCategory ? 'Adding...' : 'Add Category'}
          </button>
        </div>
      </form>

      {/* Add Regular Todo Form */}
      <form onSubmit={handleAddTodo} className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Add Regular Todo
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="Add a todo..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400"
          />
          <button
            type="submit"
            disabled={adding}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            Add
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {/* Categories */}
        {categories.map(category => {
          const categorySubTasks = getCategorySubTasks(category._id);
          const completion = getCategoryCompletion(category._id);
          const isExpanded = expandedCategories[category._id];
          
          return (
            <div
              key={category._id}
              className="border-2 border-purple-300 rounded-lg overflow-hidden animate-slideUp"
            >
              {/* Category Header */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-3 flex items-center gap-3">
                <button
                  onClick={() => toggleCategory(category._id)}
                  className="text-purple-600 hover:text-purple-800 font-bold"
                >
                  {isExpanded ? '▼' : '▶'}
                </button>
                <input
                  type="checkbox"
                  checked={category.completed}
                  onChange={() => handleToggleComplete(category._id, category.completed)}
                  className="w-5 h-5"
                />
                <span
                  className={`flex-1 font-semibold ${category.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}
                >
                  {category.text}
                </span>
                {categorySubTasks.length > 0 && (
                  <span className="text-sm text-gray-600 bg-white px-2 py-1 rounded">
                    {completion.completed}/{completion.total}
                  </span>
                )}
                <button
                  onClick={() => handleDelete(category._id)}
                  className="text-red-600 hover:text-red-800 text-sm font-semibold"
                >
                  Delete
                </button>
              </div>

              {/* Sub-tasks */}
              {isExpanded && (
                <div className="bg-white p-3 space-y-2 animate-slideDown">
                  {categorySubTasks.map(subTask => (
                    <div
                      key={subTask._id}
                      className="flex items-center gap-3 pl-8 p-2 bg-gray-50 rounded border border-gray-200"
                    >
                      <input
                        type="checkbox"
                        checked={subTask.completed}
                        onChange={() => handleToggleComplete(subTask._id, subTask.completed)}
                        className="w-4 h-4"
                      />
                      <span
                        className={`flex-1 text-sm ${subTask.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}
                      >
                        {subTask.text}
                      </span>
                      <button
                        onClick={() => handleDelete(subTask._id)}
                        className="text-red-600 hover:text-red-800 text-xs"
                      >
                        Delete
                      </button>
                    </div>
                  ))}

                  {/* Add Sub-task Form */}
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
                        className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900 placeholder-gray-400"
                      />
                      <button
                        type="submit"
                        className="px-3 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-sm"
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
        {regularTodos.map(todo => (
          <div
            key={todo._id}
            className="flex items-center gap-3 p-3 border border-gray-200 rounded-md bg-white hover:shadow-md transition animate-slideUp"
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => handleToggleComplete(todo._id, todo.completed)}
              className="w-5 h-5"
            />
            <span
              className={`flex-1 ${todo.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}
            >
              {todo.text}
            </span>
            <button
              onClick={() => handleDelete(todo._id)}
              className="text-red-600 hover:text-red-800 text-sm"
            >
              Delete
            </button>
          </div>
        ))}

        {categories.length === 0 && regularTodos.length === 0 && (
          <p className="text-gray-500 text-sm text-center py-4">No todos for this date</p>
        )}
      </div>
    </div>
  );
};

export default TodoList;
