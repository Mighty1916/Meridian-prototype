/**
 * Calculate streak information from reflections
 * A day counts as active if it has a reflection (end-of-day review)
 */

export const calculateStreaks = (reflections) => {
  if (!reflections || reflections.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
    };
  }

  // Get today's date in YYYY-MM-DD format
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  
  // Get all active dates (dates with reflections) sorted
  const activeDates = reflections
    .map(r => r.date)
    .filter(date => date <= todayStr) // Only count up to today
    .sort()
    .reverse(); // Most recent first

  if (activeDates.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
    };
  }

  // Calculate current streak (consecutive days ending today or most recent)
  let currentStreak = 0;
  let checkDate = new Date(today);
  
  // If today has a reflection, start from today
  // Otherwise, start from yesterday
  if (!activeDates.includes(todayStr)) {
    checkDate.setDate(checkDate.getDate() - 1);
  }

  while (true) {
    const dateStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;
    
    if (activeDates.includes(dateStr)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  // Calculate longest streak
  let longestStreak = 0;
  let tempStreak = 0;
  let prevDate = null;

  // Sort dates chronologically for longest streak calculation
  const sortedDates = [...activeDates].reverse();

  for (const dateStr of sortedDates) {
    if (prevDate === null) {
      tempStreak = 1;
      prevDate = dateStr;
      continue;
    }

    const prev = new Date(prevDate + 'T00:00:00');
    const curr = new Date(dateStr + 'T00:00:00');
    const daysDiff = Math.floor((prev - curr) / (1000 * 60 * 60 * 24));

    if (daysDiff === 1) {
      // Consecutive day
      tempStreak++;
    } else {
      // Streak broken
      longestStreak = Math.max(longestStreak, tempStreak);
      tempStreak = 1;
    }

    prevDate = dateStr;
  }

  longestStreak = Math.max(longestStreak, tempStreak);

  // Get dates in current streak
  const currentStreakDates = [];
  if (currentStreak > 0) {
    const checkDateForList = new Date(today);
    if (!activeDates.includes(todayStr)) {
      checkDateForList.setDate(checkDateForList.getDate() - 1);
    }
    
    for (let i = 0; i < currentStreak; i++) {
      const dateStr = `${checkDateForList.getFullYear()}-${String(checkDateForList.getMonth() + 1).padStart(2, '0')}-${String(checkDateForList.getDate()).padStart(2, '0')}`;
      if (activeDates.includes(dateStr)) {
        currentStreakDates.push(dateStr);
      }
      checkDateForList.setDate(checkDateForList.getDate() - 1);
    }
  }

  return {
    currentStreak,
    longestStreak,
    lastActiveDate: activeDates[0] || null,
    currentStreakDates,
  };
};

