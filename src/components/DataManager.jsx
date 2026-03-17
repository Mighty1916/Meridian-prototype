import { useState } from 'react';
import api from '../utils/api.js';

const DataManager = () => {
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const exportData = async () => {
    setExporting(true);
    try {
      // Get ALL data from localStorage - comprehensive export
      const todos = JSON.parse(localStorage.getItem('todos') || '[]');
      const reflections = JSON.parse(localStorage.getItem('reflections') || '[]');
      const habits = JSON.parse(localStorage.getItem('habits') || '[]');
      const habitEntries = JSON.parse(localStorage.getItem('habitEntries') || '[]');
      const distractions = JSON.parse(localStorage.getItem('distractions') || '[]');
      const distractionEntries = JSON.parse(localStorage.getItem('distractionEntries') || '[]');
      const yearSetup = JSON.parse(localStorage.getItem('yearSetup') || '{"dos":[],"donts":[]}');

      const exportData = {
        version: '2.0',
        exportDate: new Date().toISOString(),
        data: {
          todos,
          reflections,
          habits,
          habitEntries,
          distractions,
          distractionEntries,
          yearSetup,
        },
      };

      // Create a blob and download
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `2026-calendar-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      alert('Data exported successfully! Save this file in a safe place.');
    } catch (error) {
      console.error('Error exporting data:', error);
      alert('Failed to export data. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const importData = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setImporting(true);
    try {
      const text = await file.text();
      const importData = JSON.parse(text);

      // Validate the import data structure
      if (!importData.data || !importData.version) {
        throw new Error('Invalid backup file format');
      }

      // Confirm before importing (this will overwrite existing data)
      const confirmMessage = `This will replace all your current data with the backup.\n\nBackup date: ${importData.exportDate ? new Date(importData.exportDate).toLocaleString() : 'Unknown'}\nVersion: ${importData.version || '1.0'}\n\nAre you sure you want to continue?`;
      
      if (!confirm(confirmMessage)) {
        setImporting(false);
        return;
      }

      // Smart merge import: For reflections, merge by date instead of replacing
      // This prevents data loss when importing
      if (importData.data.reflections && Array.isArray(importData.data.reflections)) {
        const existingReflections = JSON.parse(localStorage.getItem('reflections') || '[]');
        const reflectionMap = new Map();
        
        // First, add all existing reflections to map
        existingReflections.forEach(r => {
          if (r.date) {
            reflectionMap.set(r.date, r);
          }
        });
        
        // Then, merge imported reflections (imported data takes priority for fields that exist)
        importData.data.reflections.forEach(imported => {
          if (imported.date) {
            const existing = reflectionMap.get(imported.date);
            if (existing) {
              // Merge: keep imported values, but preserve _id and createdAt from existing if they exist
              const merged = {
                ...existing,
                ...imported,
                _id: existing._id, // Keep existing ID
                createdAt: existing.createdAt || imported.createdAt, // Keep original creation time
                updatedAt: new Date().toISOString(), // Update timestamp
              };
              reflectionMap.set(imported.date, merged);
            } else {
              reflectionMap.set(imported.date, imported);
            }
          }
        });
        
        localStorage.setItem('reflections', JSON.stringify(Array.from(reflectionMap.values())));
      } else if (importData.data.reflections) {
        // Fallback for old format
        localStorage.setItem('reflections', JSON.stringify(importData.data.reflections));
      }

      // Import other data types (replace completely)
      if (importData.data.todos) {
        localStorage.setItem('todos', JSON.stringify(importData.data.todos));
      }
      if (importData.data.habits) {
        localStorage.setItem('habits', JSON.stringify(importData.data.habits));
      }
      if (importData.data.habitEntries) {
        localStorage.setItem('habitEntries', JSON.stringify(importData.data.habitEntries));
      }
      if (importData.data.distractions) {
        localStorage.setItem('distractions', JSON.stringify(importData.data.distractions));
      }
      if (importData.data.distractionEntries) {
        localStorage.setItem('distractionEntries', JSON.stringify(importData.data.distractionEntries));
      }
      if (importData.data.yearSetup) {
        localStorage.setItem('yearSetup', JSON.stringify(importData.data.yearSetup));
      }

      alert('Data imported successfully! Please refresh the page to see your restored data.');
      
      // Clear the file input
      event.target.value = '';
      
      // Optionally reload the page
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error('Error importing data:', error);
      alert('Failed to import data. Please make sure the file is a valid backup file.');
    } finally {
      setImporting(false);
    }
  };

  const getDataStats = () => {
    const todos = JSON.parse(localStorage.getItem('todos') || '[]');
    const reflections = JSON.parse(localStorage.getItem('reflections') || '[]');
    const habits = JSON.parse(localStorage.getItem('habits') || '[]');
    const habitEntries = JSON.parse(localStorage.getItem('habitEntries') || '[]');
    const distractions = JSON.parse(localStorage.getItem('distractions') || '[]');
    const distractionEntries = JSON.parse(localStorage.getItem('distractionEntries') || '[]');
    const yearSetup = JSON.parse(localStorage.getItem('yearSetup') || '{"dos":[],"donts":[]}');

    return {
      todos: todos.length,
      reflections: reflections.length,
      habits: habits.length,
      habitEntries: habitEntries.length,
      distractions: distractions.length,
      distractionEntries: distractionEntries.length,
      dos: yearSetup.dos?.length || 0,
      donts: yearSetup.donts?.length || 0,
    };
  };

  const stats = getDataStats();

  return (
    <div>
      <h3 className="text-xl font-semibold text-gray-900 mb-4">Data Backup & Restore</h3>
      <p className="text-sm text-gray-600 mb-4">
        Export your data to a file to keep it safe. You can import it later to restore your data.
      </p>

      {/* Data Statistics */}
      <div className="mb-6 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200">
        <h4 className="text-sm font-semibold text-gray-900 mb-3">Your Data Statistics:</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 text-sm text-gray-700">
          <div className="bg-white p-2 rounded border border-gray-200">
            <div className="text-gray-500 text-xs">Todos</div>
            <div className="font-bold text-lg text-gray-900">{stats.todos}</div>
          </div>
          <div className="bg-white p-2 rounded border border-gray-200">
            <div className="text-gray-500 text-xs">Reflections</div>
            <div className="font-bold text-lg text-gray-900">{stats.reflections}</div>
          </div>
          <div className="bg-white p-2 rounded border border-gray-200">
            <div className="text-gray-500 text-xs">Habits</div>
            <div className="font-bold text-lg text-gray-900">{stats.habits}</div>
          </div>
          <div className="bg-white p-2 rounded border border-gray-200">
            <div className="text-gray-500 text-xs">Habit Entries</div>
            <div className="font-bold text-lg text-gray-900">{stats.habitEntries}</div>
          </div>
          <div className="bg-white p-2 rounded border border-gray-200">
            <div className="text-gray-500 text-xs">Distractions</div>
            <div className="font-bold text-lg text-gray-900">{stats.distractions}</div>
          </div>
          <div className="bg-white p-2 rounded border border-gray-200">
            <div className="text-gray-500 text-xs">Distraction Entries</div>
            <div className="font-bold text-lg text-gray-900">{stats.distractionEntries}</div>
          </div>
          <div className="bg-white p-2 rounded border border-gray-200">
            <div className="text-gray-500 text-xs">Do's</div>
            <div className="font-bold text-lg text-gray-900">{stats.dos}</div>
          </div>
          <div className="bg-white p-2 rounded border border-gray-200">
            <div className="text-gray-500 text-xs">Don'ts</div>
            <div className="font-bold text-lg text-gray-900">{stats.donts}</div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        {/* Export Button */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4 border-2 border-green-200">
          <h4 className="font-semibold text-gray-900 mb-2">Export Data</h4>
          <p className="text-xs text-gray-600 mb-3">
            Download all your data as a JSON file. Save this file in a safe place (cloud storage, external drive, etc.)
          </p>
          <button
            onClick={exportData}
            disabled={exporting}
            className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold transition flex items-center justify-center gap-2"
          >
            {exporting ? (
              <>
                <span className="animate-spin">⏳</span>
                Exporting...
              </>
            ) : (
              <>
                <span>💾</span>
                Export Data to File
              </>
            )}
          </button>
        </div>

        {/* Import Button */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border-2 border-blue-200">
          <h4 className="font-semibold text-gray-900 mb-2">Import Data</h4>
          <p className="text-xs text-gray-600 mb-3">
            Select a backup file to restore your data. This will replace all current data.
          </p>
          <label className="block">
            <div className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition flex items-center justify-center gap-2 cursor-pointer">
              {importing ? (
                <>
                  <span className="animate-spin">⏳</span>
                  Importing...
                </>
              ) : (
                <>
                  <span>📥</span>
                  Import Data from File
                </>
              )}
            </div>
            <input
              type="file"
              accept=".json"
              onChange={importData}
              disabled={importing}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Warning */}
      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-xs text-yellow-800">
          <strong>⚠️ Important:</strong> Regularly export your data to prevent loss. Store backups in multiple safe locations (cloud storage, external drive, email, etc.)
        </p>
      </div>
    </div>
  );
};

export default DataManager;

