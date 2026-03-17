import { useState } from 'react';
import api from '../utils/api.js';

const QuickTodoModal = ({ date, onClose, onSuccess }) => {
  const [todoText, setTodoText] = useState('');
  const [isCategory, setIsCategory] = useState(false);
  const [adding, setAdding] = useState(false);

  const formatDateDisplay = (dateStr) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!todoText.trim()) return;

    setAdding(true);
    try {
      await api.post('/todos', {
        text: todoText.trim(),
        date,
        category: isCategory ? todoText.trim() : null,
        parentId: null,
        subTasks: [],
      });
      setTodoText('');
      setIsCategory(false);
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error adding todo:', error);
      alert('Failed to add todo');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-lg max-w-md w-full p-6 animate-scaleIn">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-gray-900 mb-1">Add Todo</h2>
          <p className="text-sm text-gray-600">{formatDateDisplay(date)}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {isCategory ? 'Category Name (e.g., Math, Science)' : 'What do you need to do?'}
            </label>
            <input
              type="text"
              value={todoText}
              onChange={(e) => setTodoText(e.target.value)}
              placeholder={isCategory ? "Enter category name..." : "Enter your todo..."}
              autoFocus
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isCategory"
              checked={isCategory}
              onChange={(e) => setIsCategory(e.target.checked)}
              className="w-4 h-4"
            />
            <label htmlFor="isCategory" className="text-sm text-gray-700">
              This is a category (for organizing sub-tasks)
            </label>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={adding || !todoText.trim()}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {adding ? 'Adding...' : 'Add Todo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuickTodoModal;

