import { useState, useEffect } from 'react';
import api from '../utils/api.js';

const DistractionTracker = ({ date, onUpdate }) => {
  const [distractions, setDistractions] = useState([]);
  const [dayDistractions, setDayDistractions] = useState({});
  const [loading, setLoading] = useState(true);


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

  const loadDayDistractions = async () => {
    try {
      const res = await api.get(`/distractions/entries?date=${date}`);
      const entries = res.data || [];
      const entriesMap = {};
      entries.forEach(entry => {
        entriesMap[entry.distractionId] = entry.count || 0;
      });
      setDayDistractions(entriesMap);
    } catch (error) {
      console.error('Error loading day distractions:', error);
    }
  };

  useEffect(() => {
    loadDistractions();
  }, []);

  useEffect(() => {
    loadDayDistractions();
  }, [date]);

  const handleIncrement = async (distractionId, limit) => {
    const currentCount = dayDistractions[distractionId] || 0;
    if (limit && currentCount >= limit) {
      alert(`You've reached your daily limit of ${limit} for this distraction!`);
      return;
    }
    
    try {
      const newCount = currentCount + 1;
      await api.post('/distractions/entries', {
        date,
        distractionId,
        count: newCount,
      });
      setDayDistractions({ ...dayDistractions, [distractionId]: newCount });
      onUpdate();
    } catch (error) {
      console.error('Error updating distraction entry:', error);
    }
  };

  const handleDecrement = async (distractionId) => {
    const currentCount = dayDistractions[distractionId] || 0;
    if (currentCount <= 0) return;
    
    try {
      const newCount = Math.max(0, currentCount - 1);
      await api.post('/distractions/entries', {
        date,
        distractionId,
        count: newCount,
      });
      setDayDistractions({ ...dayDistractions, [distractionId]: newCount });
      onUpdate();
    } catch (error) {
      console.error('Error updating distraction entry:', error);
    }
  };

  if (loading) {
    return <div className="text-gray-500 text-sm">Loading distractions...</div>;
  }

  if (distractions.length === 0) {
    return (
      <div>
        <h3 className="text-lg font-semibold mb-3 text-gray-900">Distractions</h3>
        <p className="text-gray-500 text-sm">No distractions set up. Add distractions in the navbar to start tracking!</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-semibold mb-3 text-gray-900">Distractions</h3>
      <div className="space-y-3">
        {distractions.map(distraction => {
          const count = dayDistractions[distraction._id] || 0;
          const limit = distraction.dailyLimit;
          const isAtLimit = limit && count >= limit;
          const percentage = limit ? Math.min(100, (count / limit) * 100) : 0;
          
          return (
            <div
              key={distraction._id}
              className="p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex-1">
                  <span className="font-medium text-gray-900">{distraction.name}</span>
                  {limit && (
                    <span className="ml-2 text-sm text-gray-600">
                      (Limit: {limit} h)
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDecrement(distraction._id)}
                    disabled={count === 0}
                    className="w-8 h-8 rounded border-2 border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-bold text-gray-600"
                  >
                    −
                  </button>
                  <span className={`text-lg font-bold min-w-8 text-center ${
                    isAtLimit ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {count}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleIncrement(distraction._id, limit)}
                    disabled={isAtLimit}
                    className="w-8 h-8 rounded border-2 border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-bold text-gray-600"
                  >
                    +
                  </button>
                </div>
              </div>
              {limit && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      isAtLimit ? 'bg-red-500' : count > limit * 0.8 ? 'bg-yellow-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DistractionTracker;

