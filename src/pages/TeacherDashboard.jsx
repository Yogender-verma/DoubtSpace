import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, MessageSquare, BookOpen, Users, LogOut, 
  CheckCircle, Clock, Sparkles, Send, FileText,
  AlertCircle, LayoutDashboard, Search, Upload, File, 
  Image as ImageIcon, Trash2, Download
} from 'lucide-react';
import { Button, Card, Input } from '../components/UI';
import { classService, doubtService, noteService } from '../services/appServices';
import { aiService } from '../services/aiService';

export default function TeacherDashboard({ teacher, onLogout }) {
  const [classes, setClasses] = useState([]);
  const [activeClass, setActiveClass] = useState(null);
  const [doubts, setDoubts] = useState([]);
  const [replyText, setReplyText] = useState({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newClass, setNewClass] = useState({ name: '', subject: '' });
  const [activeTab, setActiveTab] = useState('doubts'); // 'doubts' or 'materials'
  const [notes, setNotes] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [aiInsights, setAiInsights] = useState([]);

  useEffect(() => {
    loadClasses();
  }, [teacher.id]);

  useEffect(() => {
    if (activeClass) {
      loadDoubts();
      loadNotes();
    }
  }, [activeClass]);

  const loadNotes = async () => {
    try {
      const data = await noteService.getNotes(activeClass.id);
      setNotes(data);
    } catch (err) {
      console.error("Failed to load notes", err);
    }
  };

  const loadClasses = async () => {
    try {
      const list = await classService.getTeacherClasses(teacher.id);
      setClasses(list);
      if (list.length > 0 && !activeClass) {
        setActiveClass(list[0]);
      }
    } catch (err) {
      console.error("Failed to load classes", err);
    }
  };

  const loadDoubts = async () => {
    try {
      let list = await doubtService.getDoubts(activeClass.id);
      // Apply AI Urgency Detection
      list = aiService.detectUrgency(list);
      setDoubts(list);
      
      // Get AI Grouping Insights
      setAiInsights(aiService.groupDoubts(list));
    } catch (err) {
      console.error("Failed to load doubts", err);
    }
  };

  const handleCreateClass = async (e) => {
    e.preventDefault();
    try {
      const created = await classService.createClass(teacher.id, newClass.name, newClass.subject);
      setClasses([...classes, created]);
      setActiveClass(created);
      setShowCreateModal(false);
      setNewClass({ name: '', subject: '' });
    } catch (err) {
      alert("Failed to create class.");
    }
  };

  const handleReply = async (doubtId) => {
    if (!replyText[doubtId]) return;
    try {
      await doubtService.replyToDoubt(doubtId, teacher.name, replyText[doubtId]);
      setReplyText({ ...replyText, [doubtId]: '' });
      await loadDoubts();
    } catch (err) {
      alert("Failed to send reply.");
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const fileSize = (file.size / 1024).toFixed(1) + ' KB';
        const fileType = file.name.split('.').pop().toLowerCase();
        
        await noteService.uploadNote(
          activeClass.id, 
          file.name, 
          fileType, 
          fileSize, 
          reader.result
        );
        
        await loadNotes();
      } catch (error) {
        console.error("File upload error:", error);
        alert("Upload failed.");
      } finally {
        setIsUploading(false);
        e.target.value = ''; // Reset input
      }
    };
    reader.onerror = () => {
      alert("Failed to read file.");
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteNote = async (id) => {
    try {
      await noteService.deleteNote(id);
      await loadNotes();
    } catch (err) {
      alert("Failed to delete note.");
    }
  };

  const getFileIcon = (type) => {
    if (['jpg', 'jpeg', 'png', 'gif'].includes(type)) return <ImageIcon className="w-6 h-6 text-pink-400" />;
    if (type === 'pdf') return <FileText className="w-6 h-6 text-red-400" />;
    return <File className="w-6 h-6 text-blue-400" />;
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-slate-900/50 border-r border-white/5 flex flex-col">
        <div className="p-8 flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-600/30">
            <MessageSquare className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight">Doubt<span className="text-primary-500">Space</span></span>
        </div>

        <div className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          <p className="px-4 text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Your Classes</p>
          {classes.map((cls) => (
            <button
              key={cls.id}
              onClick={() => setActiveClass(cls)}
              className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${
                activeClass?.id === cls.id 
                ? 'bg-primary-600/10 text-primary-400 border border-primary-500/20' 
                : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-5 h-5 mr-3" />
              <div className="text-left">
                <p className="text-sm font-semibold truncate max-w-[140px]">{cls.name}</p>
                <p className="text-[10px] opacity-60 uppercase">{cls.id}</p>
              </div>
            </button>
          ))}
          
          <button 
            onClick={() => setShowCreateModal(true)}
            className="w-full flex items-center px-4 py-3 rounded-xl border border-dashed border-slate-700 text-slate-500 hover:text-white hover:border-slate-500 transition-all mt-4"
          >
            <Plus className="w-5 h-5 mr-3" />
            <span className="text-sm font-medium">Create New Class</span>
          </button>
        </div>

        <div className="p-6 border-t border-white/5">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-xl">
              👨‍🏫
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold truncate">{teacher.name}</p>
              <p className="text-xs text-slate-500 truncate">{teacher.email}</p>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={onLogout}>
            <LogOut className="w-4 h-4 mr-3" /> Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {activeClass ? (
          <>
            {/* Header */}
            <header className="px-10 py-8 border-b border-white/5 bg-slate-950/50 backdrop-blur-sm flex justify-between items-center">
              <div>
                <div className="flex items-center space-x-3 mb-1">
                  <h1 className="text-3xl font-bold">{activeClass.name}</h1>
                  <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-400 text-xs font-mono">ID: {activeClass.id}</span>
                </div>
                <p className="text-slate-400">{activeClass.subject}</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary-500">{doubts.length}</p>
                  <p className="text-xs text-slate-500 uppercase font-bold tracking-tighter">Total Doubts</p>
                </div>
                <div className="h-10 w-[1px] bg-white/10 mx-2" />
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-500">{doubts.filter(d => d.replies.length > 0).length}</p>
                  <p className="text-xs text-slate-500 uppercase font-bold tracking-tighter">Resolved</p>
                </div>
              </div>
            </header>

            {/* Tab Navigation */}
            <div className="px-10 pt-6 flex border-b border-white/5 bg-slate-950/30">
              <button
                onClick={() => setActiveTab('doubts')}
                className={`pb-4 px-6 text-sm font-bold tracking-wide transition-all border-b-2 ${
                  activeTab === 'doubts' ? 'text-primary-500 border-primary-500' : 'text-slate-500 border-transparent hover:text-slate-300'
                }`}
              >
                CLASS DOUBTS
              </button>
              <button
                onClick={() => setActiveTab('materials')}
                className={`pb-4 px-6 text-sm font-bold tracking-wide transition-all border-b-2 ${
                  activeTab === 'materials' ? 'text-primary-500 border-primary-500' : 'text-slate-500 border-transparent hover:text-slate-300'
                }`}
              >
                STUDY MATERIALS
              </button>
            </div>

            {/* Dashboard Content */}
            <div className="flex-1 overflow-y-auto p-10 space-y-10">
              
              {/* Doubts Section */}
              {activeTab === 'doubts' && (
                <div className="space-y-10">
                  {/* AI Insights Bar */}
                  {aiInsights.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-primary-600/10 border border-primary-500/20 rounded-2xl p-6 flex items-start space-x-4"
                    >
                      <div className="w-12 h-12 rounded-xl bg-primary-600/20 flex items-center justify-center flex-shrink-0">
                        <Sparkles className="text-primary-400 w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-primary-400 flex items-center">
                          AI Class Insight
                        </h3>
                        {aiInsights.map((insight, idx) => (
                          <p key={idx} className="text-slate-300 mt-1">
                            <span className="font-bold text-white">[{insight.category}]</span> {insight.insight}
                          </p>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Doubts Grid/List */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-2xl font-bold flex items-center">
                        <Clock className="w-6 h-6 mr-3 text-slate-500" /> Recent Doubts
                      </h2>
                      <div className="flex space-x-2">
                        <Button variant="secondary" size="sm">Filter: All</Button>
                        <Button variant="secondary" size="sm">Sort: Upvotes</Button>
                      </div>
                    </div>

                    {doubts.length === 0 ? (
                      <div className="py-20 text-center bg-slate-900/20 rounded-3xl border border-dashed border-slate-800">
                        <p className="text-slate-500">Waiting for students to join and ask doubts...</p>
                      </div>
                    ) : (
                      <div className="grid gap-6">
                        {doubts.map((doubt) => (
                          <Card key={doubt.id} className={`transition-all hover:translate-x-1 ${doubt.isUrgent ? 'border-red-500/30 bg-red-500/5' : ''}`}>
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center space-x-3 mb-4">
                                  <span className="text-sm font-medium text-slate-500">{doubt.author}</span>
                                  <span className="text-xs text-slate-700">• {new Date(doubt.createdAt).toLocaleString()}</span>
                                  {doubt.isUrgent && (
                                    <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-500 text-[10px] font-bold flex items-center">
                                      <AlertCircle className="w-3 h-3 mr-1" /> URGENT
                                    </span>
                                  )}
                                  {doubt.upvotes > 0 && (
                                    <span className="px-2 py-0.5 rounded bg-primary-500/10 text-primary-500 text-[10px] font-bold">
                                      {doubt.upvotes} UPVOTES
                                    </span>
                                  )}
                                </div>
                                <p className="text-lg text-slate-200 mb-6">{doubt.content}</p>
                                
                                {/* Existing Replies */}
                                <div className="space-y-3 mb-6">
                                  {doubt.replies.map(r => (
                                    <div key={r.id} className="bg-slate-800/50 rounded-lg p-3 text-sm border border-white/5">
                                      <p className="text-primary-400 font-bold mb-1">You replied:</p>
                                      <p className="text-slate-300">{r.content}</p>
                                    </div>
                                  ))}
                                </div>

                                {/* Reply Input */}
                                <div className="flex items-center space-x-2">
                                  <input 
                                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary-500"
                                    placeholder="Write your reply..."
                                    value={replyText[doubt.id] || ''}
                                    onChange={(e) => setReplyText({...replyText, [doubt.id]: e.target.value})}
                                  />
                                  <Button size="sm" onClick={() => handleReply(doubt.id)}>
                                    <Send className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Materials Section */}
              {activeTab === 'materials' && (
                <div className="space-y-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold flex items-center">
                        <FileText className="w-6 h-6 mr-3 text-slate-500" /> Uploaded Materials
                      </h2>
                      <p className="text-slate-500 text-sm mt-1">Manage documents, PDFs, and presentations for this class.</p>
                    </div>
                    <div className="relative">
                      <input 
                        type="file" 
                        id="file-upload" 
                        className="hidden" 
                        onChange={handleFileUpload}
                        accept=".pdf,.docx,.doc,.ppt,.pptx,.jpg,.jpeg,.png"
                      />
                      <label htmlFor="file-upload">
                        <Button as="span" className="cursor-pointer" disabled={isUploading}>
                          {isUploading ? (
                            <div className="flex items-center">
                              <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin mr-2" />
                              Uploading...
                            </div>
                          ) : (
                            <><Upload className="w-4 h-4 mr-2" /> Upload Material</>
                          )}
                        </Button>
                      </label>
                    </div>
                  </div>

                  {notes.length === 0 ? (
                    <div className="py-20 text-center bg-slate-900/20 rounded-3xl border border-dashed border-slate-800">
                      <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Upload className="text-slate-700 w-8 h-8" />
                      </div>
                      <p className="text-slate-500">No materials uploaded yet. Start sharing notes with your students.</p>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-4">
                      {notes.map((note) => (
                        <Card key={note.id} className="group hover:border-primary-500/30 transition-all p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4 overflow-hidden">
                              <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center flex-shrink-0 group-hover:bg-primary-500/10 transition-colors">
                                {getFileIcon(note.type)}
                              </div>
                              <div className="overflow-hidden">
                                <h4 className="font-bold text-slate-200 truncate pr-4">{note.name}</h4>
                                <p className="text-xs text-slate-500">
                                  {note.size} • {new Date(note.uploadedAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Button variant="ghost" size="sm" className="h-9 w-9 p-0 rounded-lg text-slate-400 hover:text-white" onClick={() => {
                                // Mock Download
                                alert(`Downloading ${note.name}...`);
                              }}>
                                <Download className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm" className="h-9 w-9 p-0 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => handleDeleteNote(note.id)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
            <div className="w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center mb-6">
              <LayoutDashboard className="w-10 h-10 text-slate-700" />
            </div>
            <h2 className="text-2xl font-bold mb-2">No Class Selected</h2>
            <p className="text-slate-500 max-w-sm mb-8">Select a classroom from the sidebar or create a new one to start answering doubts.</p>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="w-5 h-5 mr-2" /> Create First Class
            </Button>
          </div>
        )}
      </main>

      {/* Create Class Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
              onClick={() => setShowCreateModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md"
            >
              <Card className="p-8 border-white/10 shadow-2xl">
                <h3 className="text-2xl font-bold mb-6">Create New Class</h3>
                <form onSubmit={handleCreateClass} className="space-y-4">
                  <Input 
                    label="Class Name" 
                    placeholder="e.g. Computer Science 101" 
                    value={newClass.name}
                    onChange={(e) => setNewClass({...newClass, name: e.target.value})}
                    required
                  />
                  <Input 
                    label="Subject" 
                    placeholder="e.g. Data Structures" 
                    value={newClass.subject}
                    onChange={(e) => setNewClass({...newClass, subject: e.target.value})}
                    required
                  />
                  <div className="pt-4 flex space-x-3">
                    <Button variant="secondary" className="flex-1" type="button" onClick={() => setShowCreateModal(false)}>Cancel</Button>
                    <Button className="flex-1" type="submit">Create Class</Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
