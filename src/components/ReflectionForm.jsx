import { useState, useEffect } from 'react';
import api from '../utils/api.js';

const ReflectionForm = ({ date, reflection, onUpdate }) => {
  // Initialize state - only use non-empty values from reflection
  const getInitialValue = (field) => {
    if (reflection && reflection[field] && reflection[field].trim() !== '') {
      return reflection[field];
    }
    return '';
  };

  const [whatDidYouDo, setWhatDidYouDo] = useState(getInitialValue('whatDidYouDo'));
  const [energyLevel, setEnergyLevel] = useState(reflection?.energyLevel || '');
  const [whatDidWell, setWhatDidWell] = useState(getInitialValue('whatDidWell'));
  const [whatDistracted, setWhatDistracted] = useState(getInitialValue('whatDistracted'));
  const [whatToAvoid, setWhatToAvoid] = useState(getInitialValue('whatToAvoid'));
  const [respectedPlan, setRespectedPlan] = useState(getInitialValue('respectedPlan'));
  const [proof, setProof] = useState(getInitialValue('proof'));
  const [saving, setSaving] = useState(false);

  // Update form fields when reflection prop changes
  // Only update if new value is non-empty (preserves user's current input)
  useEffect(() => {
    if (reflection) {
      if (reflection.whatDidYouDo && reflection.whatDidYouDo.trim()) {
        setWhatDidYouDo(reflection.whatDidYouDo);
      }
      if (reflection.energyLevel) {
        setEnergyLevel(reflection.energyLevel);
      }
      // Only update optional fields if they have non-empty values
      // This prevents overwriting real values with empty strings
      if (reflection.whatDidWell && reflection.whatDidWell.trim()) {
        setWhatDidWell(reflection.whatDidWell);
      }
      if (reflection.whatDistracted && reflection.whatDistracted.trim()) {
        setWhatDistracted(reflection.whatDistracted);
      }
      if (reflection.whatToAvoid && reflection.whatToAvoid.trim()) {
        setWhatToAvoid(reflection.whatToAvoid);
      }
      if (reflection.respectedPlan && reflection.respectedPlan.trim()) {
        setRespectedPlan(reflection.respectedPlan);
      }
      if (reflection.proof && reflection.proof.trim()) {
        setProof(reflection.proof);
      }
    }
  }, [reflection?._id]); // Only update when reflection ID changes (new reflection loaded)

  // Check if date is in the past (not today)
  const isPastDate = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const reflectionDate = new Date(date + 'T00:00:00');
    return reflectionDate < today;
  };

  // Check if reflection already exists for this date
  const canAddReflection = () => {
    // If reflection already exists, allow editing
    if (reflection) return true;
    // If it's today or future, allow adding
    if (!isPastDate()) return true;
    // If it's past and no reflection exists, don't allow
    return false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Prevent adding reflections for past days (unless editing existing)
    if (!canAddReflection()) {
      alert('You cannot add a reflection for a past day. This prevents streak manipulation. You can only add reflections for today or future days.');
      return;
    }
    
    if (!whatDidYouDo.trim() || !energyLevel) {
      alert('Please answer "What did you do today?" and select your energy level');
      return;
    }

    setSaving(true);
    try {
      // Build update object - only include fields that have values
      const updateData = {
        whatDidYouDo: whatDidYouDo.trim(),
        energyLevel,
      };
      
      // Only add optional fields if they have values (not empty strings)
      if (whatDidWell && whatDidWell.trim()) {
        updateData.whatDidWell = whatDidWell.trim();
      }
      if (whatDistracted && whatDistracted.trim()) {
        updateData.whatDistracted = whatDistracted.trim();
      }
      if (whatToAvoid && whatToAvoid.trim()) {
        updateData.whatToAvoid = whatToAvoid.trim();
      }
      if (respectedPlan && respectedPlan.trim()) {
        updateData.respectedPlan = respectedPlan.trim();
      }
      if (proof && proof.trim()) {
        updateData.proof = proof.trim();
      }

      if (reflection) {
        // Update existing reflection - API will merge intelligently
        await api.put(`/reflections/${reflection._id}`, updateData);
      } else {
        // Create new reflection
        await api.post('/reflections', {
          date,
          ...updateData,
        });
      }
      onUpdate();
    } catch (error) {
      console.error('Error saving reflection:', error);
      alert('Failed to save reflection');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!reflection) return;
    if (!confirm('Delete this reflection?')) return;

    try {
      await api.delete(`/reflections/${reflection._id}`);
      setWhatDidYouDo('');
      setEnergyLevel('');
      setWhatDidWell('');
      setWhatDistracted('');
      setWhatToAvoid('');
      setRespectedPlan('');
      setProof('');
      onUpdate();
    } catch (error) {
      console.error('Error deleting reflection:', error);
    }
  };

  const cannotAdd = !canAddReflection();

  return (
    <div>
      <h3 className="text-lg font-semibold mb-3 text-gray-900">End-of-Day Reflection</h3>
      
      {cannotAdd && (
        <div className="mb-4 p-3 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
          <p className="text-sm text-yellow-800">
            <strong>⚠️ Note:</strong> You cannot add a new reflection for a past day. This prevents streak manipulation. 
            You can only add reflections for today or future days.
          </p>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            What did you do today?
          </label>
          <textarea
            value={whatDidYouDo}
            onChange={(e) => setWhatDidYouDo(e.target.value)}
            required
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400"
            placeholder="Describe your day..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Energy Level of the Day
          </label>
          <div className="flex gap-3">
            {['low', 'medium', 'high'].map(level => (
              <button
                key={level}
                type="button"
                onClick={() => setEnergyLevel(level)}
                className={`px-6 py-3 rounded-lg border-2 font-semibold capitalize transition ${
                  energyLevel === level
                    ? level === 'low'
                      ? 'bg-red-100 border-red-500 text-red-700'
                      : level === 'medium'
                      ? 'bg-yellow-100 border-yellow-500 text-yellow-700'
                      : 'bg-green-100 border-green-500 text-green-700'
                    : 'bg-gray-100 border-gray-300 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            What did I do well today?
          </label>
          <textarea
            value={whatDidWell}
            onChange={(e) => setWhatDidWell(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400"
            placeholder="Reflect on what went well..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            What distracted me the most?
          </label>
          <textarea
            value={whatDistracted}
            onChange={(e) => setWhatDistracted(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400"
            placeholder="What pulled your attention away..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            What should I avoid tomorrow?
          </label>
          <textarea
            value={whatToAvoid}
            onChange={(e) => setWhatToAvoid(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400"
            placeholder="Things to avoid or improve..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Did I respect my own plan?
          </label>
          <textarea
            value={respectedPlan}
            onChange={(e) => setRespectedPlan(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400"
            placeholder="Reflect on how well you followed your plan..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Optional Proof / Note
          </label>
          <input
            type="text"
            value={proof}
            onChange={(e) => setProof(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400"
            placeholder="Any proof or note..."
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving || cannotAdd}
            className="flex-1 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : reflection ? 'Update Reflection' : 'Save Reflection'}
          </button>
          {reflection && (
            <button
              type="button"
              onClick={handleDelete}
              className="px-4 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
            >
              Delete
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default ReflectionForm;

