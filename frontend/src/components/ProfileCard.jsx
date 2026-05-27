import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Send } from 'lucide-react';
import { MdVerified } from 'react-icons/md';

export default function ProfileCard({ peer, onPass, onConnect, isPreviewMode = false }) {
  const [showIntroInput, setShowIntroInput] = useState(false);
  const [introMessage, setIntroMessage] = useState('');

  const handleConnectClick = () => setShowIntroInput(true);
  const submitConnection = () => {
    onConnect(introMessage);
    setShowIntroInput(false);
    setIntroMessage('');
  };

  if (!peer) return null;

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0, y: 24 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.95, opacity: 0, y: -20 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="w-full max-w-xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-[0_0_15px_rgba(79,70,229,0.1)] rounded-[2rem] overflow-hidden shadow-2xl relative"
    >
      <div className="h-[28rem] overflow-hidden relative">
        <img
          src={peer.profileImage || peer.image || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80'}
          alt={peer.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <h3 className="text-3xl font-bold text-white mb-1 flex items-center gap-3">
            <span className="flex items-center gap-2">
              {peer.name}
              {peer.isVerified && <MdVerified className="text-blue-500 text-2xl" title="Verified Student" />}
            </span>
            {peer.age && <span className="text-xl font-semibold text-slate-300">{peer.age} • {peer.gender}</span>}
          </h3>
          <p className="text-slate-200 font-medium opacity-90 mb-1">
            {peer.degree ? `${peer.degree} at ${peer.college}` : peer.college}
          </p>
          <p className="text-indigo-300 font-medium text-sm">
            {peer.homeCountry} → {peer.currentCountry}
          </p>
        </div>
      </div>
      <div className="p-6 bg-slate-900/40 backdrop-blur-xl">
        <p className="text-slate-300 mb-8 font-medium leading-relaxed min-h-[6rem]">
          {peer.bio || (isPreviewMode && "Tell your story! Your bio will appear here...")}
        </p>
        
        {!isPreviewMode && (
          <div className="min-h-[80px]">
            <AnimatePresence mode="wait">
              {showIntroInput ? (
                <motion.div
                  key="intro"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col gap-3"
                >
                  <textarea
                    placeholder="Send an intro message (optional)..."
                    value={introMessage}
                    onChange={(e) => setIntroMessage(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm min-h-[60px] resize-y"
                  />
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowIntroInput(false)}
                      className="flex-1 py-3 bg-slate-800 text-slate-300 font-medium rounded-xl hover:bg-slate-700 transition"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={submitConnection}
                      className="flex-[2] flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-[0_0_15px_rgba(79,70,229,0.4)] hover:shadow-[0_0_20px_rgba(79,70,229,0.6)] transition-all"
                    >
                      <Send size={18} /> Send Request
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="buttons"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex items-center justify-between gap-4"
                >
                  <button
                    onClick={onPass}
                    className="flex-1 flex items-center justify-center py-4 rounded-2xl border-2 border-slate-700 text-slate-400 hover:text-slate-200 hover:bg-slate-800 hover:border-slate-600 transition-colors"
                  >
                    <X size={28} strokeWidth={2.5} />
                  </button>
                  <button
                    onClick={handleConnectClick}
                    className="flex-1 flex items-center justify-center py-4 rounded-2xl bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:shadow-[0_0_30px_rgba(79,70,229,0.6)] transition-all transform hover:-translate-y-1"
                  >
                    <Check size={28} strokeWidth={2.5} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
}
