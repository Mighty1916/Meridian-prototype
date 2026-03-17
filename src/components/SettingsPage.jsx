import { useNavigate } from 'react-router-dom';
import DataManager from './DataManager.jsx';

const SettingsPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50 to-indigo-50 py-8 px-4 animate-fadeIn">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100 animate-slideUp">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
            <p className="text-gray-600">Manage your app settings and data</p>
          </div>

          {/* Data Manager */}
          <div className="mb-6">
            <DataManager />
          </div>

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

export default SettingsPage;

