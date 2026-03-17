import { useState, useEffect } from 'react';
import api from '../utils/api.js';
import { useNavigate } from 'react-router-dom';

const DistractionsPage = () => {
  const [distractions, setDistractions] = useState([]);
  const [newDistractionName, setNewDistractionName] = useState('');
  const [newDistractionLimit, setNewDistractionLimit] = useState('');
  const [addingDistraction, setAddingDistraction] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadDistractions();
  }, []);

  const loadDistractions = async () => {
    try {
      const res = await api.get('/distractions');
      setDistractions(res.data || []);
    } catch (error) {
      console.error('Error loading distractions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDistraction = async (e) => {
    e.preventDefault();
    if (!newDistractionName.trim()) return;

    setAddingDistraction(true);
    try {
      await api.post('/distractions', {
        name: newDistractionName.trim(),
        dailyLimit: newDistractionLimit ? parseInt(newDistractionLimit) : null,
      });
      setNewDistractionName('');
      setNewDistractionLimit('');
      await loadDistractions();
    } catch (error) {
      console.error('Error adding distraction:', error);
      alert('Failed to add distraction');
    } finally {
      setAddingDistraction(false);
    }
  };

  const handleDeleteDistraction = async (distractionId) => {
    if (!confirm('Delete this distraction? This will also delete all its entries.')) return;

    try {
      await api.delete(`/distractions/${distractionId}`);
      await loadDistractions();
    } catch (error) {
      console.error('Error deleting distraction:', error);
    }
  };

  const handleUpdateLimit = async (distractionId, newLimit) => {
    try {
      await api.put(`/distractions/${distractionId}`, {
        dailyLimit: newLimit ? parseInt(newLimit) : null,
      });
      await loadDistractions();
    } catch (error) {
      console.error('Error updating distraction limit:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-500">Loading distractions...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-red-50 to-orange-50 py-8 px-4 animate-fadeIn">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100 animate-slideUp">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Distraction Tracker</h1>
            <p className="text-gray-600">Track and limit your daily distractions to stay focused</p>
          </div>

          {/* Add New Distraction */}
          <form onSubmit={handleAddDistraction} className="mb-6">
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newDistractionName}
                  onChange={(e) => setNewDistractionName(e.target.value)}
                  placeholder="Enter distraction name (e.g., Social Media, YouTube, Games)..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-900 placeholder-gray-400"
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <input
                    type="number"
                    value={newDistractionLimit}
                    onChange={(e) => setNewDistractionLimit(e.target.value)}
                    placeholder="How many hours do you think you use this distraction? (e.g., 2)"
                    min="0"
                    step="0.5"
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-900 placeholder-gray-400"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">/h</span>
                </div>
                <button
                  type="submit"
                  disabled={addingDistraction}
                  className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 font-semibold transition"
                >
                  {addingDistraction ? 'Adding...' : 'Add Distraction'}
                </button>
              </div>
            </div>
          </form>

          {/* Distractions List */}
          {distractions.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <div className="text-4xl mb-4">🚫</div>
              <p className="text-gray-500 text-lg">No distractions yet</p>
              <p className="text-gray-400 text-sm mt-2">Add a distraction above to start tracking and limiting them</p>
            </div>
          ) : (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Your Distractions ({distractions.length})</h2>
              {distractions.map(distraction => (
                <div
                  key={distraction._id}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border-2 border-red-200 hover:border-red-300 hover:shadow-md transition"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center text-white font-bold">
                        ⚠
                      </div>
                      <span className="font-medium text-gray-900 text-lg">{distraction.name}</span>
                    </div>
                    <div className="ml-11">
                      <label className="text-sm text-gray-600 mr-2">Hours per day:</label>
                      <div className="inline-flex items-center">
                        <input
                          type="number"
                          defaultValue={distraction.dailyLimit || ''}
                          placeholder="No limit"
                          min="0"
                          step="0.5"
                          onBlur={(e) => handleUpdateLimit(distraction._id, e.target.value)}
                          className="w-24 px-2 py-1 pr-8 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-900 text-sm"
                        />
                        <span className="text-xs text-gray-500 -ml-7">/h</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteDistraction(distraction._id)}
                    className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-semibold transition ml-4"
                    title="Delete distraction"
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

export default DistractionsPage;

