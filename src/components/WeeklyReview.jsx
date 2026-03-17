import { useState, useEffect } from 'react';
import api from '../utils/api.js';

const WeeklyReview = ({ date, onClose }) => {
  const [reviewData, setReviewData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWeeklyData();
  }, [date]);

  const loadWeeklyData = async () => {
    try {
      // Get the start of the week (Sunday)
      const dateObj = new Date(date + 'T00:00:00');
      const dayOfWeek = dateObj.getDay();
      const diff = dateObj.getDate() - dayOfWeek; // Get to Sunday
      const sunday = new Date(dateObj);
      sunday.setDate(diff);
      const startDate = `${sunday.getFullYear()}-${String(sunday.getMonth() + 1).padStart(2, '0')}-${String(sunday.getDate()).padStart(2, '0')}`;
      
      // Get end of week (Saturday)
      const saturday = new Date(sunday);
      saturday.setDate(sunday.getDate() + 6);
      const endDate = `${saturday.getFullYear()}-${String(saturday.getMonth() + 1).padStart(2, '0')}-${String(saturday.getDate()).padStart(2, '0')}`;

      // Load all data for the week
      const [reflectionsRes, habitsRes, habitEntriesRes, todosRes, distractionsRes, distractionEntriesRes] = await Promise.all([
        api.get(`/reflections?startDate=${startDate}&endDate=${endDate}`),
        api.get('/habits'),
        api.get(`/habits/entries?startDate=${startDate}&endDate=${endDate}`),
        api.get(`/todos?startDate=${startDate}&endDate=${endDate}`),
        api.get('/distractions'),
        api.get(`/distractions/entries?startDate=${startDate}&endDate=${endDate}`),
      ]);

      const reflections = reflectionsRes.data || [];
      const habits = habitsRes.data || [];
      const habitEntries = habitEntriesRes.data || [];
      const todos = todosRes.data || [];
      const distractions = distractionsRes.data || [];
      const distractionEntries = distractionEntriesRes.data || [];

      // Calculate average energy level
      const energyLevels = reflections
        .filter(r => r.energyLevel)
        .map(r => {
          if (r.energyLevel === 'high') return 3;
          if (r.energyLevel === 'medium') return 2;
          if (r.energyLevel === 'low') return 1;
          return 0;
        });

      const avgEnergy = energyLevels.length > 0
        ? energyLevels.reduce((a, b) => a + b, 0) / energyLevels.length
        : 0;

      let avgEnergyLabel = 'N/A';
      if (avgEnergy >= 2.5) avgEnergyLabel = 'High';
      else if (avgEnergy >= 1.5) avgEnergyLabel = 'Medium';
      else if (avgEnergy > 0) avgEnergyLabel = 'Low';

      // Calculate habit consistency (only top-level habits, not sub-habits)
      const topLevelHabits = habits.filter(h => !h.parentId);
      const habitConsistency = {};
      topLevelHabits.forEach(habit => {
        const entries = habitEntries.filter(e => e.habitId === habit._id);
        const completed = entries.filter(e => e.completed).length;
        const total = entries.length;
        habitConsistency[habit._id] = {
          name: habit.name,
          percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
          completed,
          total,
        };
      });

      // Calculate todo statistics
      const topLevelTodos = todos.filter(t => !t.parentId);
      const totalTodos = topLevelTodos.length;
      const completedTodos = topLevelTodos.filter(t => t.completed).length;
      const todoCompletionRate = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

      // Calculate distraction statistics
      const distractionStats = {};
      distractions.forEach(distraction => {
        const entries = distractionEntries.filter(e => e.distractionId === distraction._id);
        const totalCount = entries.reduce((sum, e) => sum + (e.count || 0), 0);
        const avgPerDay = entries.length > 0 ? (totalCount / entries.length).toFixed(1) : 0;
        const daysTracked = entries.length;
        const limit = distraction.dailyLimit;
        
        distractionStats[distraction._id] = {
          name: distraction.name,
          totalCount,
          avgPerDay: parseFloat(avgPerDay),
          daysTracked,
          limit,
          overLimit: limit && totalCount > (limit * daysTracked),
        };
      });

      // Compare with previous week for distractions
      const prevWeekSunday = new Date(sunday);
      prevWeekSunday.setDate(sunday.getDate() - 7);
      const prevStartDate = `${prevWeekSunday.getFullYear()}-${String(prevWeekSunday.getMonth() + 1).padStart(2, '0')}-${String(prevWeekSunday.getDate()).padStart(2, '0')}`;
      const prevWeekSaturday = new Date(prevWeekSunday);
      prevWeekSaturday.setDate(prevWeekSunday.getDate() + 6);
      const prevEndDate = `${prevWeekSaturday.getFullYear()}-${String(prevWeekSaturday.getMonth() + 1).padStart(2, '0')}-${String(prevWeekSaturday.getDate()).padStart(2, '0')}`;

      const prevDistractionEntriesRes = await api.get(`/distractions/entries?startDate=${prevStartDate}&endDate=${prevEndDate}`);
      const prevDistractionEntries = prevDistractionEntriesRes.data || [];
      
      const distractionComparison = {};
      distractions.forEach(distraction => {
        const prevEntries = prevDistractionEntries.filter(e => e.distractionId === distraction._id);
        const prevTotal = prevEntries.reduce((sum, e) => sum + (e.count || 0), 0);
        const currentTotal = distractionStats[distraction._id]?.totalCount || 0;
        const change = currentTotal - prevTotal;
        const changePercent = prevTotal > 0 ? Math.round((change / prevTotal) * 100) : (currentTotal > 0 ? 100 : 0);
        
        distractionComparison[distraction._id] = {
          change,
          changePercent,
          trend: change > 0 ? 'up' : change < 0 ? 'down' : 'same',
        };
      });

      // Find best and worst days
      let bestDay = null;
      let worstDay = null;
      let bestScore = -1;
      let worstScore = 999;

      reflections.forEach(reflection => {
        let score = 0;
        if (reflection.energyLevel === 'high') score = 3;
        else if (reflection.energyLevel === 'medium') score = 2;
        else if (reflection.energyLevel === 'low') score = 1;

        if (score > bestScore) {
          bestScore = score;
          bestDay = reflection;
        }
        if (score < worstScore && score > 0) {
          worstScore = score;
          worstDay = reflection;
        }
      });

      // Days with reflections
      const daysWithReflections = reflections.length;
      const totalDaysInWeek = 7;

      setReviewData({
        startDate,
        endDate,
        avgEnergyLabel,
        avgEnergy,
        habitConsistency,
        bestDay,
        worstDay,
        todoStats: {
          total: totalTodos,
          completed: completedTodos,
          completionRate: todoCompletionRate,
        },
        distractionStats,
        distractionComparison,
        daysWithReflections,
        totalDaysInWeek,
      });
    } catch (error) {
      console.error('Error loading weekly data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">Loading weekly review...</div>
      </div>
    );
  }

  if (!reviewData) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto animate-scaleIn">
        <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center shadow-sm">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Weekly Review</h2>
            <p className="text-sm text-gray-500 mt-1">
              {formatDate(reviewData.startDate)} - {formatDate(reviewData.endDate)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border-2 border-blue-200">
              <div className="text-sm text-gray-600 mb-1">Reflection Days</div>
              <div className="text-2xl font-bold text-blue-600">
                {reviewData.daysWithReflections}/{reviewData.totalDaysInWeek}
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4 border-2 border-green-200">
              <div className="text-sm text-gray-600 mb-1">Todos Completed</div>
              <div className="text-2xl font-bold text-green-600">
                {reviewData.todoStats.completed}/{reviewData.todoStats.total}
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-lg p-4 border-2 border-purple-200">
              <div className="text-sm text-gray-600 mb-1">Todo Rate</div>
              <div className="text-2xl font-bold text-purple-600">
                {reviewData.todoStats.completionRate}%
              </div>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg p-4 border-2 border-orange-200">
              <div className="text-sm text-gray-600 mb-1">Avg Energy</div>
              <div className={`text-2xl font-bold ${
                reviewData.avgEnergyLabel === 'High' ? 'text-green-600' :
                reviewData.avgEnergyLabel === 'Medium' ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {reviewData.avgEnergyLabel}
              </div>
            </div>
          </div>

          {/* Todo Statistics */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-5 border-2 border-blue-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">📝 Todo Completion</h3>
            {reviewData.todoStats.total === 0 ? (
              <p className="text-gray-500 text-sm">No todos this week</p>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">
                    From {reviewData.todoStats.total} todos, you completed {reviewData.todoStats.completed}
                  </span>
                  <span className={`text-lg font-bold ${
                    reviewData.todoStats.completionRate >= 80 ? 'text-green-600' :
                    reviewData.todoStats.completionRate >= 50 ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {reviewData.todoStats.completionRate}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      reviewData.todoStats.completionRate >= 80 ? 'bg-green-500' :
                      reviewData.todoStats.completionRate >= 50 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${reviewData.todoStats.completionRate}%` }}
                  ></div>
                </div>
                {reviewData.todoStats.completionRate < 50 && (
                  <p className="text-sm text-orange-600 font-medium">
                    💡 Tip: Try breaking down large todos into smaller sub-tasks using categories!
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Distraction Statistics */}
          {Object.keys(reviewData.distractionStats).length > 0 && (
            <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-lg p-5 border-2 border-red-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">🚫 Distraction Tracking</h3>
              <div className="space-y-4">
                {Object.values(reviewData.distractionStats).map((distraction, idx) => {
                  const comparison = reviewData.distractionComparison[Object.keys(reviewData.distractionStats)[idx]];
                  const trendIcon = comparison?.trend === 'up' ? '📈' : comparison?.trend === 'down' ? '📉' : '➡️';
                  const trendColor = comparison?.trend === 'up' ? 'text-red-600' : comparison?.trend === 'down' ? 'text-green-600' : 'text-gray-600';
                  
                  return (
                    <div key={idx} className="bg-white/80 rounded-lg p-4 border border-red-200">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-semibold text-gray-900">{distraction.name}</span>
                          {distraction.limit && (
                            <span className="ml-2 text-sm text-gray-600">(Limit: {distraction.limit}h/day)</span>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-gray-900">{distraction.totalCount}</div>
                          <div className="text-xs text-gray-500">total this week</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-gray-600">Avg per day:</span>
                          <span className="ml-2 font-semibold text-gray-900">{distraction.avgPerDay}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Days tracked:</span>
                          <span className="ml-2 font-semibold text-gray-900">{distraction.daysTracked}</span>
                        </div>
                      </div>
                      {comparison && (
                        <div className={`mt-2 text-sm font-medium ${trendColor}`}>
                          {trendIcon} {Math.abs(comparison.changePercent)}% {comparison.trend === 'up' ? 'increase' : comparison.trend === 'down' ? 'decrease' : 'same'} from last week
                        </div>
                      )}
                      {distraction.overLimit && (
                        <div className="mt-2 text-sm text-red-600 font-medium">
                          ⚠️ You exceeded your limit this week!
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Average Energy Level */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-5 border-2 border-blue-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">⚡ Average Day Energy</h3>
            <div className="flex items-center gap-4">
              <div className={`text-4xl font-bold ${
                reviewData.avgEnergyLabel === 'High' ? 'text-green-600' :
                reviewData.avgEnergyLabel === 'Medium' ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {reviewData.avgEnergyLabel}
              </div>
              <div className="text-sm text-gray-600">
                {reviewData.avgEnergy > 0 ? `Average: ${reviewData.avgEnergy.toFixed(1)}/3` : 'No data for this week'}
              </div>
            </div>
          </div>

          {/* Habit Consistency */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-5 border-2 border-green-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">✅ Habit Consistency</h3>
            {Object.keys(reviewData.habitConsistency).length === 0 ? (
              <p className="text-gray-500 text-sm">No habits tracked this week</p>
            ) : (
              <div className="space-y-3">
                {Object.values(reviewData.habitConsistency).map((habit, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-gray-900">{habit.name}</span>
                      <span className="text-sm text-gray-600">
                        {habit.completed}/{habit.total} days ({habit.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          habit.percentage >= 80 ? 'bg-green-500' :
                          habit.percentage >= 50 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${habit.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Best Day / Worst Day */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-5 border-2 border-green-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">🌟 Best Day</h3>
              {reviewData.bestDay ? (
                <div>
                  <div className="font-medium text-gray-900 mb-1">
                    {formatDate(reviewData.bestDay.date)}
                  </div>
                  <div className="text-sm text-gray-600 capitalize">
                    Energy: {reviewData.bestDay.energyLevel}
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No data</p>
              )}
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-lg p-5 border-2 border-orange-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">📉 Worst Day</h3>
              {reviewData.worstDay ? (
                <div>
                  <div className="font-medium text-gray-900 mb-1">
                    {formatDate(reviewData.worstDay.date)}
                  </div>
                  <div className="text-sm text-gray-600 capitalize">
                    Energy: {reviewData.worstDay.energyLevel}
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No data</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyReview;
