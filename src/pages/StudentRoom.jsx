import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, Send, ThumbsUp, ChevronLeft, Sparkles, 
  MessageCircle, FileText, Download, File, Image as ImageIcon,
  Volume2, Maximize2, X, BrainCircuit, Loader2, Languages
} from 'lucide-react';
import { Button, Card } from '../components/UI';
import { doubtService, noteService } from '../services/appServices';
import { aiService } from '../services/aiService';

export default function StudentRoom({ activeClass, onBack }) {
  const [doubts, setDoubts] = useState([]);
  const [newDoubt, setNewDoubt] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('doubts'); // 'doubts' or 'materials'
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [summary, setSummary] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedLang, setSelectedLang] = useState('en-US');
  const [previewUrl, setPreviewUrl] = useState(null);

  const languages = [
    { name: 'English', code: 'en-US' },
    { name: 'Hindi', code: 'hi-IN' },
    { name: 'Telugu', code: 'te-IN' }
  ];

  useEffect(() => {
    loadDoubts();
    loadNotes();
  }, [activeClass.id]);

  useEffect(() => {
    let currentUrl = null;

    if (selectedNote && selectedNote.content) {
      fetch(selectedNote.content)
        .then(res => res.blob())
        .then(blob => {
          const type = selectedNote.type.toLowerCase() === 'pdf' ? 'application/pdf' : blob.type;
          const blobWithCorrectType = new Blob([blob], { type });
          currentUrl = URL.createObjectURL(blobWithCorrectType);
          setPreviewUrl(currentUrl);
        })
        .catch(err => {
          console.error("Preview creation error:", err);
          setPreviewUrl('error');
        });
    } else {
      setPreviewUrl(null);
    }

    return () => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
    };
  }, [selectedNote]);

  const loadNotes = async () => {
    try {
      const data = await noteService.getNotes(activeClass.id);
      setNotes(data);
    } catch (err) {
      console.error("Failed to load notes", err);
    }
  };

  const loadDoubts = async () => {
    try {
      const data = await doubtService.getDoubts(activeClass.id);
      setDoubts(data);
    } catch (err) {
      console.error("Failed to load doubts", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newDoubt.trim()) return;

    setIsSubmitting(true);
    try {
      await doubtService.postDoubt(activeClass.id, newDoubt);
      setNewDoubt('');
      await loadDoubts();
    } catch (err) {
      alert("Failed to post doubt. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpvote = async (id) => {
    try {
      await doubtService.upvoteDoubt(id);
      await loadDoubts();
    } catch (err) {
      console.error("Failed to upvote", err);
    }
  };

  const getFileIcon = (type) => {
    if (['jpg', 'jpeg', 'png', 'gif'].includes(type)) return <ImageIcon className="w-5 h-5 text-pink-400" />;
    if (type === 'pdf') return <FileText className="w-5 h-5 text-red-400" />;
    if (['doc', 'docx'].includes(type)) return <FileText className="w-5 h-5 text-blue-500" />;
    if (['xls', 'xlsx'].includes(type)) return <FileText className="w-5 h-5 text-green-500" />;
    if (['ppt', 'pptx'].includes(type)) return <FileText className="w-5 h-5 text-orange-500" />;
    return <File className="w-5 h-5 text-slate-400" />;
  };

  const handleSummarize = async (note) => {
    setSelectedNote(note);
    setIsSummarizing(true);
    setSummary('');
    try {
      const result = await aiService.summarizeNotes(note);
      setSummary(result);
    } catch (err) {
      setSummary("Failed to generate summary. Please try again.");
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleSpeak = () => {
    if (summary) {
      setIsSpeaking(true);
      
      // Use real completion detection
      aiService.speakText(summary, selectedLang, () => {
        setIsSpeaking(false);
      });
    }
  };

  const handleDownload = (note) => {
    if (!note.content) {
      alert("This file is too large for local storage preview/download in this demo.");
      return;
    }

    try {
      const link = document.createElement('a');
      link.href = note.content;
      link.download = note.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Download error:", err);
      alert("Failed to download file.");
    }
  };

  const handleViewFull = (note) => {
    if (!note.content) {
      alert("Full view is not available for this file.");
      return;
    }
    
    try {
      // Convert Data URL to Blob for better browser compatibility in new tabs
      fetch(note.content)
        .then(res => res.blob())
        .then(blob => {
          // Explicitly set type for PDF if needed
          const type = note.type.toLowerCase() === 'pdf' ? 'application/pdf' : blob.type;
          const blobWithCorrectType = new Blob([blob], { type });
          const blobUrl = URL.createObjectURL(blobWithCorrectType);
          window.open(blobUrl, '_blank');
          // Clean up URL after some time
          setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
        });
    } catch (err) {
      console.error("View error:", err);
      // Fallback to simple window.open
      const newWindow = window.open();
      if (newWindow) {
        newWindow.document.write(`<iframe src="${note.content}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
        newWindow.document.title = note.name;
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Header */}
      <header className="glass-morphism sticky top-0 z-20 border-b border-white/5 px-6 py-4">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg transition-colors">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-xl font-bold">{activeClass.name}</h1>
              <p className="text-sm text-slate-400">{activeClass.subject} • <span className="text-primary-400">Class ID: {activeClass.id}</span></p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full bg-slate-800 border-2 border-slate-950 flex items-center justify-center text-[10px] font-bold">
                  S{i}
                </div>
              ))}
            </div>
            <span className="text-xs text-slate-500 ml-2">24 Students Online</span>
          </div>
        </div>
      </header>

      {/* Tab Navigation (Mobile/Tablet focus) */}
      <div className="md:hidden glass-morphism flex border-b border-white/5">
        <button
          onClick={() => setActiveTab('doubts')}
          className={`flex-1 py-4 text-sm font-bold transition-all border-b-2 ${
            activeTab === 'doubts' ? 'text-primary-500 border-primary-500' : 'text-slate-500 border-transparent'
          }`}
        >
          DOUBTS
        </button>
        <button
          onClick={() => setActiveTab('materials')}
          className={`flex-1 py-4 text-sm font-bold transition-all border-b-2 ${
            activeTab === 'materials' ? 'text-primary-500 border-primary-500' : 'text-slate-500 border-transparent'
          }`}
        >
          MATERIALS
        </button>
      </div>

      <main className="flex-1 container mx-auto px-6 py-8 max-w-4xl grid md:grid-cols-12 gap-8">
        {/* Doubts List */}
        <div className={`md:col-span-8 space-y-6 ${activeTab === 'doubts' ? 'block' : 'hidden md:block'}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Class Doubts</h2>
            <div className="text-sm text-slate-500">Sorted by Latest</div>
          </div>

          <AnimatePresence mode="popLayout">
            {doubts.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800"
              >
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="text-slate-600 w-8 h-8" />
                </div>
                <h3 className="text-lg font-medium text-slate-300">No doubts yet!</h3>
                <p className="text-slate-500 text-sm">Be the first to ask something anonymously.</p>
              </motion.div>
            ) : (
              doubts.map((doubt) => (
                <motion.div
                  key={doubt.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <Card className="hover:border-primary-500/20 transition-colors">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-xs border border-white/5">
                          👤
                        </div>
                        <div>
                          <p className="font-medium text-slate-200">{doubt.author}</p>
                          <p className="text-xs text-slate-500">{new Date(doubt.createdAt).toLocaleTimeString()}</p>
                        </div>
                      </div>
                      <Button 
                        variant="secondary" 
                        size="sm" 
                        className="rounded-full"
                        onClick={() => handleUpvote(doubt.id)}
                      >
                        <ThumbsUp className="w-4 h-4 mr-2" /> {doubt.upvotes}
                      </Button>
                    </div>
                    
                    <p className="text-slate-300 leading-relaxed text-lg mb-6">
                      {doubt.content}
                    </p>

                    {/* Replies */}
                    <div className="space-y-4">
                      {doubt.replies.map(reply => (
                        <div key={reply.id} className="bg-primary-500/5 border border-primary-500/10 rounded-xl p-4">
                          <div className="flex items-center space-x-2 mb-2">
                            <Sparkles className="w-4 h-4 text-primary-400" />
                            <span className="text-sm font-bold text-primary-400">{reply.author} (Teacher)</span>
                            <span className="text-xs text-slate-500">• {new Date(reply.createdAt).toLocaleTimeString()}</span>
                          </div>
                          <p className="text-sm text-slate-300 leading-relaxed">{reply.content}</p>
                        </div>
                      ))}
                    </div>
                  </Card>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar / Desktop Sidebar */}
        <div className={`md:col-span-4 space-y-6 ${activeTab === 'doubts' ? 'block md:block' : 'hidden md:block'}`}>
          <Card className="border-primary-500/20 bg-primary-500/5">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <Send className="w-5 h-5 mr-2 text-primary-500" /> Ask a Doubt
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <textarea
                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all placeholder:text-slate-600 min-h-[120px] resize-none"
                placeholder="What's on your mind? Don't worry, it's 100% anonymous."
                value={newDoubt}
                onChange={(e) => setNewDoubt(e.target.value)}
              />
              <Button 
                className="w-full py-3" 
                disabled={!newDoubt.trim() || isSubmitting}
              >
                {isSubmitting ? 'Posting...' : 'Post Anonymously'}
              </Button>
            </form>
          </Card>

          <Card className="bg-slate-900/50">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center">
              <FileText className="w-4 h-4 mr-2" /> Study Materials
            </h3>
            <div className="space-y-3">
              {notes.length === 0 ? (
                <p className="text-sm text-slate-400 italic">No notes uploaded yet.</p>
              ) : (
                notes.map(note => (
                  <div key={note.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-white/5 hover:border-primary-500/20 transition-all group">
                    <div className="flex items-center space-x-3 overflow-hidden">
                      <div className="flex-shrink-0">
                        {getFileIcon(note.type)}
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-xs font-bold text-slate-200 truncate pr-2">{note.name}</p>
                        <p className="text-[10px] text-slate-500">{note.size}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button 
                        onClick={() => { setSelectedNote(note); setSummary(''); }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-all"
                        title="Preview"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleSummarize(note)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-primary-400 hover:bg-primary-400/10 transition-all"
                        title="AI Summarize"
                      >
                        <BrainCircuit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDownload(note)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-primary-400 hover:bg-primary-400/10 transition-all"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Mobile Materials View */}
        {activeTab === 'materials' && (
          <div className="md:hidden col-span-12 space-y-6">
            <h2 className="text-2xl font-bold">Study Materials</h2>
            <div className="grid gap-4">
              {notes.length === 0 ? (
                <p className="text-center py-10 text-slate-500">No materials yet.</p>
              ) : (
                notes.map(note => (
                  <Card key={note.id} className="flex items-center justify-between p-4 group">
                    <div className="flex items-center space-x-4 overflow-hidden">
                      <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
                        {getFileIcon(note.type)}
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="font-bold text-slate-200 truncate pr-2">{note.name}</h4>
                        <p className="text-xs text-slate-500">{note.size} • {new Date(note.uploadedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="sm" onClick={() => { setSelectedNote(note); setSummary(''); }}>
                        <Maximize2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleSummarize(note)}>
                        <BrainCircuit className="w-4 h-4" />
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => handleDownload(note)}>
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {/* AI Summary / Preview Modal */}
      <AnimatePresence>
        {selectedNote && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
              onClick={() => setSelectedNote(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-3xl"
            >
              <Card className="p-0 overflow-hidden border-white/10 shadow-2xl">
                <div className="flex justify-between items-center p-6 border-b border-white/5 bg-slate-900/50">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400">
                      {getFileIcon(selectedNote.type)}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">Document View</h3>
                      <p className="text-xs text-slate-500 truncate max-w-[200px]">{selectedNote.name}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setSelectedNote(null);
                      window.speechSynthesis.cancel();
                    }}
                    className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                  >
                    <X className="w-6 h-6 text-slate-400" />
                  </button>
                </div>

                <div className="p-8">
                  <div className="space-y-6">
                    {/* Original File Preview Section */}
                    <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center">
                          <FileText className="w-4 h-4 mr-2" /> Original File
                        </h4>
                        <div className="flex space-x-2">
                          <Button variant="ghost" size="sm" onClick={() => handleDownload(selectedNote)}>
                            <Download className="w-4 h-4 mr-2" /> Download
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleViewFull(selectedNote)}>
                            <Maximize2 className="w-4 h-4 mr-2" /> View Full
                          </Button>
                        </div>
                      </div>

                      {selectedNote.type.toLowerCase().match(/(jpg|jpeg|png|gif)/) ? (
                        <div className="rounded-xl overflow-hidden border border-white/5 bg-slate-950">
                          <img src={selectedNote.content} alt="Preview" className="w-full h-auto max-h-[300px] object-contain" />
                        </div>
                      ) : selectedNote.type.toLowerCase() === 'pdf' ? (
                        previewUrl === 'error' ? (
                          <div className="py-20 text-center bg-red-500/5 rounded-xl border border-dashed border-red-500/20">
                            <p className="text-red-400 mb-2 font-medium">Failed to load PDF.</p>
                            <p className="text-xs text-slate-500 mb-4">The file might be too large or corrupted.</p>
                            <Button size="sm" variant="secondary" onClick={() => handleDownload(selectedNote)}>
                              <Download className="w-4 h-4 mr-2" /> Download Manually
                            </Button>
                          </div>
                        ) : previewUrl ? (
                          <div className="rounded-xl overflow-hidden border border-white/5 bg-slate-900 h-[450px]">
                            <iframe 
                              src={`${previewUrl}#toolbar=0&navpanes=0&scrollbar=1`} 
                              className="w-full h-full border-none"
                              title="PDF Preview"
                            />
                          </div>
                        ) : (
                          <div className="py-20 flex flex-col items-center justify-center space-y-4 bg-slate-950/30 rounded-xl border border-dashed border-white/5">
                            <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
                            <p className="text-sm text-slate-500">Processing PDF Pages...</p>
                          </div>
                        )
                      ) : (
                        <div className="py-8 text-center bg-slate-950/30 rounded-xl border border-dashed border-white/5">
                          <p className="text-sm text-slate-500">Document ready for viewing and download.</p>
                        </div>
                      )}
                    </div>

                    {/* AI Learning Tools Section */}
                    <div className="border-t border-white/5 pt-6 space-y-6">
                      {isSummarizing ? (
                        <div className="py-12 flex flex-col items-center justify-center space-y-4 bg-primary-500/5 rounded-2xl border border-primary-500/10 border-dashed">
                          <div className="w-10 h-10 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
                          <p className="text-primary-400 text-sm font-medium animate-pulse">AI is analyzing document text...</p>
                        </div>
                      ) : summary ? (
                        <div className="bg-primary-500/5 rounded-2xl p-6 border border-primary-500/10">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="text-xs font-bold text-primary-400 uppercase tracking-widest flex items-center">
                              <BrainCircuit className="w-4 h-4 mr-2" /> AI Summary
                            </h4>
                            <div className="flex items-center bg-slate-900 rounded-lg p-0.5 border border-white/5">
                              {languages.map((lang) => (
                                <button
                                  key={lang.code}
                                  onClick={() => setSelectedLang(lang.code)}
                                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                                    selectedLang === lang.code 
                                    ? 'bg-primary-600 text-white shadow-lg' 
                                    : 'text-slate-500 hover:text-slate-300'
                                  }`}
                                >
                                  {lang.name}
                                </button>
                              ))}
                            </div>
                          </div>
                          <p className="text-slate-200 leading-relaxed italic mb-6">
                            "{summary}"
                          </p>
                          <Button 
                            onClick={handleSpeak} 
                            className="w-full py-3"
                            disabled={isSpeaking}
                          >
                            <Volume2 className={`w-5 h-5 mr-2 ${isSpeaking ? 'animate-pulse' : ''}`} /> 
                            {isSpeaking ? 'Speaking...' : 'Listen Summary'}
                          </Button>
                        </div>
                      ) : (
                        <div className="py-6 text-center bg-primary-500/5 rounded-2xl border border-primary-500/10 border-dashed">
                          <p className="text-slate-400 text-sm mb-4 font-medium">Want a quick overview? Use our AI assistant.</p>
                          <Button size="sm" onClick={() => handleSummarize(selectedNote)}>
                            <Sparkles className="w-4 h-4 mr-2" /> Summarize PDF with AI
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
