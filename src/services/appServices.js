import { getDB, saveDB } from './db';

export const classService = {
  createClass: (teacherId, className, subject) => {
    const db = getDB();
    const newClass = {
      id: Math.random().toString(36).substring(2, 8).toUpperCase(),
      teacherId,
      name: className,
      subject,
      createdAt: new Date().toISOString()
    };
    db.classes.push(newClass);
    saveDB(db);
    return newClass;
  },

  getClass: (classId) => {
    const db = getDB();
    return db.classes.find(c => c.id === classId);
  },

  getTeacherClasses: (teacherId) => {
    const db = getDB();
    return db.classes.filter(c => c.teacherId === teacherId);
  }
};

export const doubtService = {
  postDoubt: (classId, content) => {
    const db = getDB();
    const newDoubt = {
      id: Date.now().toString(),
      classId,
      content,
      author: 'Anonymous Student',
      upvotes: 0,
      replies: [],
      isUrgent: false,
      createdAt: new Date().toISOString()
    };
    db.doubts.push(newDoubt);
    saveDB(db);
    return newDoubt;
  },

  getDoubts: (classId) => {
    const db = getDB();
    return db.doubts
      .filter(d => d.classId === classId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  upvoteDoubt: (doubtId) => {
    const db = getDB();
    const doubt = db.doubts.find(d => d.id === doubtId);
    if (doubt) {
      doubt.upvotes += 1;
      saveDB(db);
    }
    return doubt;
  },

  replyToDoubt: (doubtId, teacherName, content) => {
    const db = getDB();
    const doubt = db.doubts.find(d => d.id === doubtId);
    if (doubt) {
      doubt.replies.push({
        id: Date.now().toString(),
        author: teacherName,
        content,
        createdAt: new Date().toISOString()
      });
      saveDB(db);
    }
    return doubt;
  }
};

export const noteService = {
  uploadNote: (classId, fileName, fileType, fileSize, fileContent = null) => {
    const db = getDB();
    const newNote = {
      id: Date.now().toString(),
      classId,
      name: fileName,
      type: fileType,
      size: fileSize,
      content: fileContent, // Base64 or null
      uploadedAt: new Date().toISOString()
    };
    db.notes.push(newNote);
    saveDB(db);
    return newNote;
  },

  getNotes: (classId) => {
    const db = getDB();
    return db.notes.filter(n => n.classId === classId);
  },

  deleteNote: (noteId) => {
    const db = getDB();
    db.notes = db.notes.filter(n => n.id !== noteId);
    saveDB(db);
  }
};
