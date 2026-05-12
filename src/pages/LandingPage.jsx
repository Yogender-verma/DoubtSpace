import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Users, Shield, Sparkles, ArrowRight } from 'lucide-react';
import { Button, Input, Card } from '../components/UI';

export default function LandingPage({ onJoinClass, onTeacherLogin }) {
  const [classId, setClassId] = useState('');

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-950">
      {/* Background Orbs */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-primary-600/20 rounded-full blur-[128px] animate-pulse-slow" />
      <div className="absolute bottom-0 -right-4 w-96 h-96 bg-blue-600/10 rounded-full blur-[128px] animate-pulse-slow" />

      {/* Navbar */}
      <nav className="relative z-10 container mx-auto px-6 py-8 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-600/30">
            <MessageSquare className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-bold tracking-tight">Doubt<span className="text-primary-500">Space</span></span>
        </div>
        <Button variant="ghost" onClick={onTeacherLogin}>Teacher Login</Button>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 container mx-auto px-6 pt-20 pb-32">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="px-4 py-1.5 rounded-full bg-primary-500/10 text-primary-400 text-sm font-medium border border-primary-500/20 mb-6 inline-block">
              ✨ Empowering College Classrooms
            </span>
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight mb-6">
              Ask Anything. <br />
              <span className="text-gradient">Anonymously.</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
              DoubtSpace helps students bridge the gap between confusion and clarity. 
              Join your classroom instantly and ask doubts without hesitation.
            </p>
          </motion.div>

          {/* Join Class Action */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="max-w-md mx-auto"
          >
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                onJoinClass(classId.trim().toUpperCase());
              }}
            >
              <Card className="p-2 flex items-center space-x-2 border-white/10 shadow-2xl focus-within:border-primary-500/50 transition-all">
                <input
                  type="text"
                  placeholder="Enter Class ID (e.g. AB1234)"
                  className="flex-1 bg-transparent border-none outline-none px-4 text-lg font-medium placeholder:text-slate-600 uppercase"
                  value={classId}
                  onChange={(e) => setClassId(e.target.value.toUpperCase())}
                  autoComplete="off"
                />
                <Button 
                  type="submit"
                  className="rounded-xl px-6 py-3"
                  disabled={!classId.trim()}
                >
                  Join Now <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Card>
            </form>
          </motion.div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 pt-24 text-left">
            {[
              {
                icon: <Shield className="w-6 h-6 text-primary-400" />,
                title: "Fully Anonymous",
                desc: "Ask doubts without revealing your identity. No sign-up required for students."
              },
              {
                icon: <Users className="w-6 h-6 text-primary-400" />,
                title: "Peer Learning",
                desc: "Upvote common doubts to let teachers know what needs more attention."
              },
              {
                icon: <Sparkles className="w-6 h-6 text-primary-400" />,
                title: "AI Powered",
                desc: "Smart grouping of similar doubts and AI-generated summaries of class materials."
              }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + (idx * 0.1) }}
              >
                <Card className="h-full hover:border-primary-500/30 transition-all cursor-default group">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center mb-6 group-hover:bg-primary-500/20 transition-colors">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
