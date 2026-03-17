// Local storage data helpers with error handling and data validation
const getLocalData = (key) => {
  try {
    const data = localStorage.getItem(key);
    if (!data) return null;
    const parsed = JSON.parse(data);
    // Validate that parsed data is valid (not null, not undefined, is object/array)
    if (parsed === null || parsed === undefined) return null;
    return parsed;
  } catch (error) {
    console.error(`Error reading localStorage key "${key}":`, error);
    // Return appropriate default based on key
    if (key === 'yearSetup') return { dos: [], donts: [] };
    return [];
  }
};

const setLocalData = (key, value) => {
  try {
    // Validate value before storing
    if (value === null || value === undefined) {
      console.warn(`Attempted to store null/undefined for key "${key}"`);
      return;
    }
    
    // Stringify with error handling
    const serialized = JSON.stringify(value);
    localStorage.setItem(key, serialized);
    
    // Verify write was successful
    const verification = localStorage.getItem(key);
    if (!verification) {
      throw new Error(`Failed to verify write for key "${key}"`);
    }
  } catch (error) {
    console.error(`Error writing to localStorage key "${key}":`, error);
    // Try to recover - if storage is full, warn user
    if (error.name === 'QuotaExceededError') {
      alert('Storage is full! Please export your data and clear some space.');
    } else {
      alert(`Failed to save data for "${key}". Please try again or export your data.`);
    }
    throw error;
  }
};

// Local storage API (no backend needed)
const api = {
  get: async (url) => {
    if (url.includes('/user/year-setup')) {
      const data = getLocalData('yearSetup') || { dos: [], donts: [] };
      return { data };
    }
    if (url.includes('/todos')) {
      const todos = getLocalData('todos') || [];
      const params = new URLSearchParams(url.split('?')[1] || '');
      const date = params.get('date');
      const startDate = params.get('startDate');
      const endDate = params.get('endDate');
      
      let filtered = todos;
      if (date) {
        filtered = todos.filter(t => t.date === date);
      } else if (startDate && endDate) {
        filtered = todos.filter(t => t.date >= startDate && t.date <= endDate);
      }
      return { data: filtered };
    }
    if (url.includes('/reflections')) {
      const reflections = getLocalData('reflections') || [];
      const params = new URLSearchParams(url.split('?')[1] || '');
      const date = params.get('date');
      const startDate = params.get('startDate');
      const endDate = params.get('endDate');
      
      let filtered = reflections;
      if (date) {
        filtered = reflections.filter(r => r.date === date);
      } else if (startDate && endDate) {
        filtered = reflections.filter(r => r.date >= startDate && r.date <= endDate);
      }
      return { data: filtered };
    }
    if (url.includes('/habits') && !url.includes('/habits/entries')) {
      const habits = getLocalData('habits') || [];
      return { data: habits };
    }
    if (url.includes('/habits/entries')) {
      const entries = getLocalData('habitEntries') || [];
      const params = new URLSearchParams(url.split('?')[1] || '');
      const date = params.get('date');
      const startDate = params.get('startDate');
      const endDate = params.get('endDate');
      
      let filtered = entries;
      if (date) {
        filtered = entries.filter(e => e.date === date);
      } else if (startDate && endDate) {
        filtered = entries.filter(e => e.date >= startDate && e.date <= endDate);
      }
      return { data: filtered };
    }
    if (url.includes('/distractions') && !url.includes('/distractions/entries')) {
      const distractions = getLocalData('distractions') || [];
      return { data: distractions };
    }
    if (url.includes('/distractions/entries')) {
      const entries = getLocalData('distractionEntries') || [];
      const params = new URLSearchParams(url.split('?')[1] || '');
      const date = params.get('date');
      const startDate = params.get('startDate');
      const endDate = params.get('endDate');
      
      let filtered = entries;
      if (date) {
        filtered = entries.filter(e => e.date === date);
      } else if (startDate && endDate) {
        filtered = entries.filter(e => e.date >= startDate && e.date <= endDate);
      }
      return { data: filtered };
    }
    return { data: null };
  },
  post: async (url, body) => {
    if (url.includes('/todos')) {
      const todos = getLocalData('todos') || [];
      const newTodo = {
        _id: `todo-${Date.now()}`,
        ...body,
        completed: false,
        createdAt: new Date().toISOString(),
        // Support hierarchical structure
        category: body.category || null,
        parentId: body.parentId || null,
        subTasks: body.subTasks || [],
      };
      todos.push(newTodo);
      setLocalData('todos', todos);
      return { data: newTodo };
    }
    if (url.includes('/reflections')) {
      const reflections = getLocalData('reflections') || [];
      const existingIndex = reflections.findIndex(r => r.date === body.date);
      
      if (existingIndex >= 0) {
        // Update existing reflection with smart merge
        const existing = reflections[existingIndex];
        const updated = { ...existing };
        
        // Only update fields that are provided and not empty strings
        Object.keys(body).forEach(key => {
          if (body[key] !== undefined && body[key] !== null && body[key] !== '') {
            updated[key] = body[key];
          }
        });
        
        // Preserve metadata
        updated._id = existing._id;
        updated.date = existing.date;
        updated.createdAt = existing.createdAt || new Date().toISOString();
        updated.updatedAt = new Date().toISOString();
        
        reflections[existingIndex] = updated;
        setLocalData('reflections', reflections);
        return { data: updated };
      } else {
        // Create new reflection
        const newReflection = {
          _id: `reflection-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          ...body,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        reflections.push(newReflection);
        setLocalData('reflections', reflections);
        return { data: newReflection };
      }
    }
    if (url.includes('/habits') && !url.includes('/habits/entries')) {
      const habits = getLocalData('habits') || [];
      const newHabit = {
        _id: `habit-${Date.now()}`,
        name: body.name,
        createdAt: new Date().toISOString(),
        // Support hierarchical structure
        category: body.category || null,
        parentId: body.parentId || null,
      };
      habits.push(newHabit);
      setLocalData('habits', habits);
      return { data: newHabit };
    }
    if (url.includes('/habits/entries')) {
      const entries = getLocalData('habitEntries') || [];
      const existing = entries.findIndex(e => e.date === body.date && e.habitId === body.habitId);
      const newEntry = {
        _id: `habitEntry-${Date.now()}`,
        date: body.date,
        habitId: body.habitId,
        completed: body.completed,
        createdAt: new Date().toISOString(),
      };
      if (existing >= 0) {
        entries[existing] = newEntry;
      } else {
        entries.push(newEntry);
      }
      setLocalData('habitEntries', entries);
      return { data: newEntry };
    }
    if (url.includes('/distractions') && !url.includes('/distractions/entries')) {
      const distractions = getLocalData('distractions') || [];
      const newDistraction = {
        _id: `distraction-${Date.now()}`,
        name: body.name,
        dailyLimit: body.dailyLimit || null,
        createdAt: new Date().toISOString(),
      };
      distractions.push(newDistraction);
      setLocalData('distractions', distractions);
      return { data: newDistraction };
    }
    if (url.includes('/distractions/entries')) {
      const entries = getLocalData('distractionEntries') || [];
      const existing = entries.findIndex(e => e.date === body.date && e.distractionId === body.distractionId);
      const newEntry = {
        _id: `distractionEntry-${Date.now()}`,
        date: body.date,
        distractionId: body.distractionId,
        count: body.count || 0,
        createdAt: new Date().toISOString(),
      };
      if (existing >= 0) {
        entries[existing] = newEntry;
      } else {
        entries.push(newEntry);
      }
      setLocalData('distractionEntries', entries);
      return { data: newEntry };
    }
    if (url.includes('/user/year-setup')) {
      setLocalData('yearSetup', { dos: body.dos || [], donts: body.donts || [] });
      return { data: { dos: body.dos || [], donts: body.donts || [] } };
    }
    return { data: null };
  },
  put: async (url, body) => {
    if (url.includes('/todos/')) {
      const todos = getLocalData('todos') || [];
      const id = url.split('/todos/')[1];
      const index = todos.findIndex(t => t._id === id);
      if (index >= 0) {
        todos[index] = { ...todos[index], ...body };
        setLocalData('todos', todos);
        return { data: todos[index] };
      }
    }
    if (url.includes('/reflections/')) {
      const reflections = getLocalData('reflections') || [];
      const id = url.split('/reflections/')[1];
      const index = reflections.findIndex(r => r._id === id);
      if (index >= 0) {
        // Smart merge: only update fields that are provided and not empty strings
        // Preserve existing values for fields that are not in body or are empty
        const existing = reflections[index];
        const updated = { ...existing };
        
        // Only update fields that are explicitly provided in body
        // If a field is an empty string in body, don't overwrite existing value
        Object.keys(body).forEach(key => {
          if (body[key] !== undefined && body[key] !== null && body[key] !== '') {
            updated[key] = body[key];
          }
          // If field exists in body but is empty string, keep existing value
        });
        
        // Preserve metadata fields
        updated._id = existing._id;
        updated.date = existing.date;
        updated.createdAt = existing.createdAt || new Date().toISOString();
        updated.updatedAt = new Date().toISOString();
        
        reflections[index] = updated;
        setLocalData('reflections', reflections);
        return { data: reflections[index] };
      }
    }
    if (url.includes('/distractions/') && !url.includes('/distractions/entries')) {
      const distractions = getLocalData('distractions') || [];
      const id = url.split('/distractions/')[1];
      const index = distractions.findIndex(d => d._id === id);
      if (index >= 0) {
        distractions[index] = { ...distractions[index], ...body };
        setLocalData('distractions', distractions);
        return { data: distractions[index] };
      }
    }
    if (url.includes('/user/year-setup')) {
      const current = getLocalData('yearSetup') || { dos: [], donts: [] };
      const updated = {
        dos: body.dos !== undefined ? body.dos : current.dos,
        donts: body.donts !== undefined ? body.donts : current.donts,
      };
      setLocalData('yearSetup', updated);
      return { data: updated };
    }
    return { data: null };
  },
  delete: async (url) => {
    if (url.includes('/todos/')) {
      const todos = getLocalData('todos') || [];
      const id = url.split('/todos/')[1];
      const filtered = todos.filter(t => t._id !== id);
      setLocalData('todos', filtered);
      return { data: { message: 'Todo deleted' } };
    }
    if (url.includes('/reflections/')) {
      const reflections = getLocalData('reflections') || [];
      const id = url.split('/reflections/')[1];
      const filtered = reflections.filter(r => r._id !== id);
      setLocalData('reflections', filtered);
      return { data: { message: 'Reflection deleted' } };
    }
    if (url.includes('/habits/') && !url.includes('/habits/entries')) {
      const habits = getLocalData('habits') || [];
      const id = url.split('/habits/')[1];
      
      // Find all sub-habits to delete
      const subHabits = habits.filter(h => h.parentId === id);
      const allIdsToDelete = [id, ...subHabits.map(sh => sh._id)];
      
      // Delete the habit and all sub-habits
      const filtered = habits.filter(h => !allIdsToDelete.includes(h._id));
      setLocalData('habits', filtered);
      
      // Also delete all entries for this habit and all sub-habits
      const entries = getLocalData('habitEntries') || [];
      const filteredEntries = entries.filter(e => !allIdsToDelete.includes(e.habitId));
      setLocalData('habitEntries', filteredEntries);
      
      return { data: { message: 'Habit deleted' } };
    }
    if (url.includes('/distractions/') && !url.includes('/distractions/entries')) {
      const distractions = getLocalData('distractions') || [];
      const id = url.split('/distractions/')[1];
      const filtered = distractions.filter(d => d._id !== id);
      setLocalData('distractions', filtered);
      
      // Also delete all entries for this distraction
      const entries = getLocalData('distractionEntries') || [];
      const filteredEntries = entries.filter(e => e.distractionId !== id);
      setLocalData('distractionEntries', filteredEntries);
      
      return { data: { message: 'Distraction deleted' } };
    }
    return { data: { message: 'Deleted' } };
  },
};

export default api;

