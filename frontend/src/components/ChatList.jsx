import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import useStore from '../store/useStore';
import { MessageSquare } from 'lucide-react';
import { apiFetchChatHistory } from '../api/client';

export default function ChatList({ onSelectChat }) {
  const { user, acceptedMatches, userProfiles, fetchUserProfile, unreadChats } = useStore();
  const [lastMessages, setLastMessages] = useState({});

  useEffect(() => {
    if (!user || !acceptedMatches) return;
    acceptedMatches.forEach(async (m) => {
      const otherId = m.requesterId === user.id ? m.receiverId : m.requesterId;
      
      if (!userProfiles[otherId]) {
        await fetchUserProfile(otherId);
      }
      
      if (lastMessages[otherId] === undefined) {
         try {
           const history = await apiFetchChatHistory(user.id, otherId);
           if (history && history.length > 0) {
             const lastMsg = history[history.length - 1]; // Assume last fetched message is latest
             const text = lastMsg.type === 'image' ? '🖼️ Sent an image' : lastMsg.content;
             setLastMessages(prev => ({ ...prev, [otherId]: text }));
           } else {
             setLastMessages(prev => ({ ...prev, [otherId]: null }));
           }
         } catch {
           setLastMessages(prev => ({ ...prev, [otherId]: null }));
         }
      }
    });
  }, [acceptedMatches, user, userProfiles, fetchUserProfile]);

  if (!acceptedMatches || acceptedMatches.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-2xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-[0_0_15px_rgba(79,70,229,0.1)] rounded-3xl p-10 mt-8 text-center"
      >
        <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <MessageSquare size={32} className="text-indigo-400" />
        </div>
        <h3 className="text-2xl font-bold text-slate-100 mb-2">Your Inbox is Empty</h3>
        <p className="text-slate-400">Match with peers to start a conversation and see them here.</p>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.45 }}
      className="w-full max-w-2xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-[0_0_15px_rgba(79,70,229,0.1)] rounded-3xl overflow-hidden mt-8 shadow-2xl relative z-10"
    >
      <div className="p-6 border-b border-white/10 bg-white/5">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-3">
          <MessageSquare className="text-indigo-400" />
          Messages
        </h2>
      </div>
      <div className="divide-y divide-slate-700/50 max-h-[60vh] overflow-y-auto custom-scrollbar">
        {acceptedMatches.map((match, idx) => {
          const otherId = match.requesterId === user.id ? match.receiverId : match.requesterId;
          const peer = userProfiles[otherId];
          
          if (!peer) return null; // Skip rendering until hydrated
          
          const isUnread = unreadChats[otherId];
          
          return (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              key={match.id}
              onClick={() => onSelectChat(peer)}
              className="flex items-center gap-5 p-5 hover:bg-slate-700/40 cursor-pointer transition-colors group relative"
            >
              <div className="relative">
                <img src={peer.profileImage || peer.image || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80'} 
                     alt={peer.name} 
                     className="w-16 h-16 rounded-full object-cover border-2 border-transparent group-hover:border-indigo-500 transition-colors" />
                {isUnread && <div className="absolute top-0 -left-1 w-4 h-4 bg-rose-500 border-2 border-slate-800 rounded-full animate-pulse shadow-[0_0_10px_rgba(244,63,94,0.6)]"></div>}
                <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-slate-800 rounded-full"></div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className={`text-lg font-semibold truncate ${isUnread ? 'text-white' : 'text-slate-100'}`}>{peer.name}</h3>
                  <span className={`text-xs font-medium ${isUnread ? 'text-indigo-400' : 'text-slate-500'}`}>Just now</span>
                </div>
                <p className={`truncate text-sm ${isUnread ? 'text-slate-200 font-medium' : 'text-slate-400'}`}>
                  {lastMessages[otherId] !== undefined ? (lastMessages[otherId] || 'Looking forward to connecting!') : 'Loading...'}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
