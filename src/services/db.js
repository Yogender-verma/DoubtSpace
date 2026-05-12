const DB_KEY = 'doubtspace_db';

const defaultData = {
  teachers: [
    { id: 't1', name: 'Dr. Smith', email: 'teacher@college.edu', password: 'password123' }
  ],
  classes: [],
  doubts: [],
  notes: []
};

export const getDB = () => {
  const data = localStorage.getItem(DB_KEY);
  return data ? JSON.parse(data) : defaultData;
};

export const saveDB = (data) => {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
};

export const resetDB = () => {
  saveDB(defaultData);
};
