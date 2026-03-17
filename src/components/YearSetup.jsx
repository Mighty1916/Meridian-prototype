import { useState, useEffect } from 'react';
import api from '../utils/api.js';
import { useNavigate } from 'react-router-dom';

const YearSetup = () => {
  const [dos, setDos] = useState(['']);
  const [donts, setDonts] = useState(['']);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadYearSetup();
  }, []);

  const loadYearSetup = async () => {
    try {
      const response = await api.get('/user/year-setup');
      if (response.data.dos.length > 0) {
        setDos(response.data.dos);
      }
      if (response.data.donts.length > 0) {
        setDonts(response.data.donts);
      }
    } catch (error) {
      console.error('Error loading year setup:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const dosFiltered = dos.filter(item => item.trim() !== '');
      const dontsFiltered = donts.filter(item => item.trim() !== '');
      
      await api.put('/user/year-setup', {
        dos: dosFiltered,
        donts: dontsFiltered,
      });
      
      navigate('/calendar');
    } catch (error) {
      console.error('Error saving year setup:', error);
      alert('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const addItem = (type) => {
    if (type === 'dos') {
      setDos([...dos, '']);
    } else {
      setDonts([...donts, '']);
    }
  };

  const updateItem = (type, index, value) => {
    if (type === 'dos') {
      const newDos = [...dos];
      newDos[index] = value;
      setDos(newDos);
    } else {
      const newDonts = [...donts];
      newDonts[index] = value;
      setDonts(newDonts);
    }
  };

  const removeItem = (type, index) => {
    if (type === 'dos') {
      setDos(dos.filter((_, i) => i !== index));
    } else {
      setDonts(donts.filter((_, i) => i !== index));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 animate-fadeIn">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center text-gray-900 animate-slideDown">My 2026 Plan</h1>

        <div className="space-y-8">
          {/* Do's Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-900">My Do's for 2026</h2>
            <div className="space-y-3">
              {dos.map((item, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateItem('dos', index, e.target.value)}
                    placeholder="Add a goal..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400"
                  />
                  <button
                    onClick={() => removeItem('dos', index)}
                    className="px-3 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                onClick={() => addItem('dos')}
                className="w-full py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-600 hover:border-blue-500 hover:text-blue-600"
              >
                + Add Do
              </button>
            </div>
          </div>

          {/* Don'ts Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-900">My Don'ts for 2026</h2>
            <div className="space-y-3">
              {donts.map((item, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateItem('donts', index, e.target.value)}
                    placeholder="Add something to avoid..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400"
                  />
                  <button
                    onClick={() => removeItem('donts', index)}
                    className="px-3 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                onClick={() => addItem('donts')}
                className="w-full py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-600 hover:border-blue-500 hover:text-blue-600"
              >
                + Add Don't
              </button>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700 transition font-semibold disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save & Continue'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default YearSetup;

