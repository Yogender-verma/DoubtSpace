const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 8080;
const DB_PATH = path.join(__dirname, 'db.json');

app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));

// Helper to read DB
const readDB = () => {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
};

// Helper to write DB
const writeDB = (data) => {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
};

// Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Teacher Auth (Simplified)
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const db = readDB();
    const teacher = db.teachers.find(t => t.email === email && t.password === password);
    if (teacher) {
        res.json({ success: true, teacher });
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
});

// Classes
app.get('/api/classes/:id', (req, res) => {
    const db = readDB();
    const cls = db.classes.find(c => c.id === req.params.id);
    if (cls) res.json(cls);
    else res.status(404).json({ message: 'Class not found' });
});

app.get('/api/teachers/:id/classes', (req, res) => {
    const db = readDB();
    const classes = db.classes.filter(c => c.teacherId === req.params.id);
    res.json(classes);
});

app.post('/api/classes', (req, res) => {
    const { teacherId, name, subject } = req.body;
    const db = readDB();
    const newClass = {
        id: Math.random().toString(36).substring(2, 8).toUpperCase(),
        teacherId,
        name,
        subject,
        createdAt: new Date().toISOString()
    };
    db.classes.push(newClass);
    writeDB(db);
    res.json(newClass);
});

// Doubts
app.get('/api/doubts/:classId', (req, res) => {
    const db = readDB();
    const doubts = db.doubts
        .filter(d => d.classId === req.params.classId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(doubts);
});

app.post('/api/doubts', (req, res) => {
    const { classId, content } = req.body;
    const db = readDB();
    const newDoubt = {
        id: Date.now().toString(),
        classId,
        content,
        author: 'Anonymous Student',
        upvotes: 0,
        replies: [],
        createdAt: new Date().toISOString()
    };
    db.doubts.push(newDoubt);
    writeDB(db);
    res.json(newDoubt);
});

app.post('/api/doubts/:id/upvote', (req, res) => {
    const db = readDB();
    const doubt = db.doubts.find(d => d.id === req.params.id);
    if (doubt) {
        doubt.upvotes += 1;
        writeDB(db);
        res.json(doubt);
    } else {
        res.status(404).json({ message: 'Doubt not found' });
    }
});

app.post('/api/doubts/:id/reply', (req, res) => {
    const { author, content } = req.body;
    const db = readDB();
    const doubt = db.doubts.find(d => d.id === req.params.id);
    if (doubt) {
        doubt.replies.push({
            id: Date.now().toString(),
            author,
            content,
            createdAt: new Date().toISOString()
        });
        writeDB(db);
        res.json(doubt);
    } else {
        res.status(404).json({ message: 'Doubt not found' });
    }
});

// Notes
app.get('/api/notes/:classId', (req, res) => {
    const db = readDB();
    const notes = db.notes.filter(n => n.classId === req.params.classId);
    res.json(notes);
});

app.post('/api/notes', (req, res) => {
    const { classId, name, type, size, content } = req.body;
    const db = readDB();
    const newNote = {
        id: Date.now().toString(),
        classId,
        name,
        type,
        size,
        content,
        uploadedAt: new Date().toISOString()
    };
    db.notes.push(newNote);
    writeDB(db);
    res.json(newNote);
});

app.delete('/api/notes/:id', (req, res) => {
    const db = readDB();
    db.notes = db.notes.filter(n => n.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
});

app.listen(PORT, () => {
    console.log(`DoubtSpace Backend running on http://localhost:${PORT}`);
});
