const API_BASE_URL = 'http://localhost:8080/api';

const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Network error' }));
    throw new Error(error.message || 'Something went wrong');
  }
  return response.json();
};

export const authService = {
  login: async (email, password) => {
    return handleResponse(await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    }));
  }
};

export const classService = {
  createClass: async (teacherId, className, subject) => {
    return handleResponse(await fetch(`${API_BASE_URL}/classes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacherId, name: className, subject })
    }));
  },

  getClass: async (classId) => {
    return handleResponse(await fetch(`${API_BASE_URL}/classes/${classId}`));
  },

  getTeacherClasses: async (teacherId) => {
    return handleResponse(await fetch(`${API_BASE_URL}/teachers/${teacherId}/classes`));
  }
};

export const doubtService = {
  postDoubt: async (classId, content) => {
    return handleResponse(await fetch(`${API_BASE_URL}/doubts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ classId, content })
    }));
  },

  getDoubts: async (classId) => {
    return handleResponse(await fetch(`${API_BASE_URL}/doubts/${classId}`));
  },

  upvoteDoubt: async (doubtId) => {
    return handleResponse(await fetch(`${API_BASE_URL}/doubts/${doubtId}/upvote`, {
      method: 'POST'
    }));
  },

  replyToDoubt: async (doubtId, teacherName, content) => {
    return handleResponse(await fetch(`${API_BASE_URL}/doubts/${doubtId}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author: teacherName, content })
    }));
  }
};

export const noteService = {
  uploadNote: async (classId, fileName, fileType, fileSize, fileContent = null) => {
    return handleResponse(await fetch(`${API_BASE_URL}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ classId, name: fileName, type: fileType, size: fileSize, content: fileContent })
    }));
  },

  getNotes: async (classId) => {
    return handleResponse(await fetch(`${API_BASE_URL}/notes/${classId}`));
  },

  deleteNote: async (noteId) => {
    return handleResponse(await fetch(`${API_BASE_URL}/notes/${noteId}`, {
      method: 'DELETE'
    }));
  }
};
