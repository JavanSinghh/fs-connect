import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Bell, User } from 'lucide-react';
import { MdVerified } from 'react-icons/md';
import useStore from '../store/useStore';
import ProfileCard from './ProfileCard';

export default function PendingRequests() {
  const { user, pendingRequests, fetchPendingRequests, respondToRequest, peers, userProfiles, fetchUserProfile } = useStore();
  const [loading, setLoading] = useState(true);
  const [previewRequest, setPreviewRequest] = useState(null);

  // Fetch pending requests on mount
  useEffect(() => {
    fetchPendingRequests().finally(() => setLoading(false));
  }, []);

  // Hydrate missing peer details dynamically
  useEffect(() => {
    pendingRequests.forEach(async (req) => {
      // If peer is not in global slice and not yet cached, fetch them directly
      if (!peers.find(p => p.id === req.requesterId) && !userProfiles[req.requesterId]) {
         await fetchUserProfile(req.requesterId);
      }
    });
  }, [pendingRequests, peers, userProfiles, fetchUserProfile]);

  const getPeerDetail = (requesterId) => {
    const peerFromStore = peers.find(p => p.id === requesterId);
    if (peerFromStore) return peerFromStore;
    
    // Check our localized cache for explicitly fetched details
    if (userProfiles[requesterId]) return userProfiles[requesterId];

    // Fallback stub for missing peer details
    return {
      id: requesterId,
      name: `Loading User...`,
      college: 'Unknown College',
      degree: 'Degree not listed',
      profileImage: null,
    };
  };

  const handleRespond = (connectionId, action, requesterId) => {
    const peerData = getPeerDetail(requesterId);
    respondToRequest(connectionId, action, peerData);
    if (previewRequest && previewRequest.reqId === connectionId) {
       setPreviewRequest(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full w-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500" />
      </div>
    );
  }

  if (pendingRequests.length === 0) {
    return (
      <motion.div 
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         className="text-slate-400 text-lg font-medium text-center bg-white/5 px-8 py-10 rounded-3xl border border-white/10 backdrop-blur-2xl shadow-[0_0_15px_rgba(79,70,229,0.1)] relative z-10 w-full max-w-lg mx-auto"
      >
         <Bell size={48} className="mx-auto mb-4 text-slate-600 opacity-50" />
         <p>No pending connection requests.</p>
         <p className="text-sm text-slate-500 mt-2">When someone wants to connect, you'll see them here.</p>
      </motion.div>
    );
  }

  return (
    <>
      {/* List View */}
      <div className="w-full max-w-2xl mx-auto space-y-6 relative z-10 h-[80vh] overflow-y-auto custom-scrollbar px-2">
        <div className="flex items-center gap-3 mb-8">
          <Bell className="text-indigo-400" size={28} />
          <h2 className="text-2xl font-bold text-slate-100 tracking-tight">Incoming Requests</h2>
          <span className="bg-indigo-600 px-3 py-1 rounded-full text-xs font-bold text-white ml-2 shadow-[0_0_10px_rgba(79,70,229,0.5)]">
            {pendingRequests.length}
          </span>
        </div>

        <AnimatePresence>
          {pendingRequests.map((req) => {
            const peer = getPeerDetail(req.requesterId);
            return (
              <motion.div
                key={req.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20, scale: 0.95 }}
                className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-[2rem] p-5 shadow-lg relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-[40px] rounded-full pointer-events-none" />

                <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center relative z-10">
                  <div 
                    className="flex-shrink-0 relative cursor-pointer"
                    onClick={() => setPreviewRequest({ peer, reqId: req.id, requesterId: req.requesterId })}
                  >
                    <img src={peer.profileImage || peer.image || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80'} 
                         alt={peer.name} 
                         className="w-20 h-20 rounded-full object-cover border-2 border-indigo-500/30 shadow-[0_0_15px_rgba(79,70,229,0.2)] hover:border-indigo-400 transition-colors" />
                  </div>
                  
                  <div 
                     className="flex-1 min-w-0 cursor-pointer"
                     onClick={() => setPreviewRequest({ peer, reqId: req.id, requesterId: req.requesterId })}
                  >
                    <h3 className="text-lg font-bold text-slate-100 hover:text-indigo-300 transition-colors truncate flex items-center gap-1.5">
                      {peer.name}
                      {peer.isVerified && <MdVerified className="text-blue-500 flex-shrink-0" title="Verified Student" />}
                    </h3>
                    <p className="text-sm text-indigo-300 font-medium truncate mb-2">{peer.degree ? `${peer.degree} at ${peer.college}` : peer.college}</p>
                    
                    {req.introMessage && (
                      <div className="relative bg-white/5 border border-white/10 rounded-2xl rounded-tl-sm p-3 shadow-inner mt-1">
                        <p className="text-sm text-slate-300 italic leading-relaxed">
                          "{req.introMessage}"
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col gap-2 mt-4 sm:mt-0 w-full sm:w-auto relative z-20">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleRespond(req.id, 'ACCEPT', req.requesterId); }}
                      className="flex-1 sm:flex-none flex items-center justify-center gap-2 p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-[0_0_15px_rgba(79,70,229,0.3)] transition-all transform hover:-translate-y-0.5"
                    >
                      <Check size={18} strokeWidth={3} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleRespond(req.id, 'REJECT', req.requesterId); }}
                      className="flex-1 sm:flex-none flex items-center justify-center gap-2 p-3 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-red-400 border border-slate-700 rounded-xl transition-all"
                    >
                      <X size={18} strokeWidth={3} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Profile Preview Modal */}
      <AnimatePresence>
        {previewRequest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 overflow-y-auto"
            onClick={() => setPreviewRequest(null)}
          >
            <div 
               className="w-full max-w-xl relative my-auto py-20 outline-none" 
               onClick={(e) => e.stopPropagation()}
            >
              <ProfileCard 
                peer={previewRequest.peer} 
                isPreviewMode={true} 
              />
              
              <motion.div 
                 initial={{ y: 20, opacity: 0 }}  
                 animate={{ y: 0, opacity: 1 }}
                 transition={{ delay: 0.2 }}
                 className="absolute bottom-6 left-0 right-0 flex justify-center gap-6"
              >
                <button
                  onClick={() => handleRespond(previewRequest.reqId, 'REJECT', previewRequest.requesterId)}
                  className="w-16 h-16 rounded-full flex items-center justify-center bg-slate-800/90 backdrop-blur border border-slate-700 shadow-2xl text-red-400 hover:text-red-300 hover:bg-slate-700 transition-all transform hover:scale-110"
                >
                  <X size={32} strokeWidth={3} />
                </button>
                <button
                  onClick={() => handleRespond(previewRequest.reqId, 'ACCEPT', previewRequest.requesterId)}
                  className="w-16 h-16 rounded-full flex items-center justify-center bg-indigo-600 text-white shadow-[0_0_30px_rgba(79,70,229,0.5)] border border-indigo-400 hover:bg-indigo-500 transition-all transform hover:scale-110"
                >
                  <Check size={32} strokeWidth={3} />
                </button>
              </motion.div>
              
              <button 
                 onClick={() => setPreviewRequest(null)}
                 className="absolute top-12 right-0 p-2 bg-slate-800/80 rounded-full text-slate-400 hover:text-white backdrop-blur transition-colors shadow-lg z-50 transform hover:rotate-90 duration-200"
              >
                 <X size={24} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
