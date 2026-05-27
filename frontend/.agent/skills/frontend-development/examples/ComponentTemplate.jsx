import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import useStore from '../store/useStore';

/**
 * Replace this template when constructing new views or modals.
 */
export default function ComponentTemplate() {
  const { user } = useStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-lg bg-slate-800/40 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl relative overflow-hidden"
    >
      {/* Decorative Blur Blob */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-600/20 blur-[60px] rounded-full pointer-events-none" />

      <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-3 mb-4">
        <Sparkles className="text-indigo-400" />
        New Component
      </h2>
      
      <p className="text-slate-400 leading-relaxed">
        Hello {user ? user.name : 'Guest'}, this is a standardized boilerplate for FSC components.
      </p>

      <button className="mt-8 w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:shadow-[0_0_30px_rgba(79,70,229,0.6)] transition-all transform hover:-translate-y-0.5">
        Action
      </button>
    </motion.div>
  );
}
