import React, { useState, useEffect } from 'react';
import { LogOut, ShieldCheck, Check, X, AlertTriangle, Image as ImageIcon } from 'lucide-react';
import useStore from '../store/useStore';
import { apiFetchPendingVerifications, apiVerifyUser, apiRejectUser, apiFetchFlaggedChats, apiFetchUserById, apiBanUser, apiFetchChatHistory } from '../api/client';
import ProfileCard from './ProfileCard';

export default function AdminDashboard() {
  const { logout, user } = useStore();
  const [activeTab, setActiveTab] = useState('verifications');
  
  const [pendingVerifications, setPendingVerifications] = useState([]);
  const [flaggedChats, setFlaggedChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userCache, setUserCache] = useState({});
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [selectedChatContext, setSelectedChatContext] = useState(null);
  const [loadingContext, setLoadingContext] = useState(false);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'verifications') {
        const users = await apiFetchPendingVerifications();
        setPendingVerifications(users || []);
      } else {
        const chats = await apiFetchFlaggedChats();
        setFlaggedChats(chats || []);
        
        // Resolve user profiles for chats
        const newCache = { ...userCache };
        for (const chat of (chats || [])) {
          if (!newCache[chat.senderId]) {
            const sender = await apiFetchUserById(chat.senderId).catch(() => ({ name: 'Unknown' }));
            newCache[chat.senderId] = sender;
          }
          if (!newCache[chat.receiverId]) {
            const receiver = await apiFetchUserById(chat.receiverId).catch(() => ({ name: 'Unknown' }));
            newCache[chat.receiverId] = receiver;
          }
        }
        setUserCache(newCache);
      }
    } catch (err) {
      console.error("Failed to fetch admin data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    try {
      await apiVerifyUser(userId);
      setPendingVerifications(prev => prev.filter(u => u.id !== userId));
    } catch (err) {
      console.error("Failed to approve user", err);
    }
  };

  const handleReject = async (userId) => {
    try {
      await apiRejectUser(userId);
      setPendingVerifications(prev => prev.filter(u => u.id !== userId));
    } catch (err) {
      console.error("Failed to reject user ID", err);
    }
  };

  const handleBanUser = async (userId) => {
    if (window.confirm(`Are you sure you want to ban user ${userId}? This action will block them from logging in and sending messages.`)) {
      try {
        await apiBanUser(userId);
        alert(`User ${userId} has been banned.`);
      } catch (err) {
        console.error("Failed to ban user", err);
        alert("Failed to ban user.");
      }
    }
  };

  const handleOpenChatContext = async (chat) => {
    setLoadingContext(true);
    setSelectedChatContext({ senderId: chat.senderId, receiverId: chat.receiverId, messages: [] });
    try {
      const history = await apiFetchChatHistory(chat.senderId, chat.receiverId);
      setSelectedChatContext({ senderId: chat.senderId, receiverId: chat.receiverId, messages: history });
    } catch (err) {
      console.error("Failed to fetch chat history context", err);
    } finally {
      setLoadingContext(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col items-center p-6 relative z-10">
      <nav className="w-full max-w-5xl bg-white/5 backdrop-blur-2xl border border-white/10 px-6 py-4 rounded-2xl flex justify-between items-center shadow-xl mb-8">
        <div className="flex items-center gap-3 text-rose-500 font-bold text-xl tracking-wide">
          <ShieldCheck size={28} className="drop-shadow-[0_0_10px_rgba(244,63,94,0.8)]" />
          <h1 className="text-xl font-light tracking-widest text-slate-100">FSC <span className="text-rose-400 font-bold">ADMIN</span></h1>
        </div>
        
        <button onClick={logout} className="text-slate-400 hover:text-rose-400 transition-colors flex items-center gap-2 font-medium bg-slate-800/50 p-2 sm:px-4 sm:py-2 rounded-lg">
          <span className="text-sm hidden sm:inline">Logout</span>
          <LogOut size={18} />
        </button>
      </nav>

      <main className="w-full max-w-5xl flex-1 flex flex-col">
        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('verifications')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === 'verifications' ? 'bg-rose-600 text-white shadow-[0_0_15px_rgba(225,29,72,0.5)]' : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/10'}`}
          >
            ID Verifications
          </button>
          <button
            onClick={() => setActiveTab('flagged')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === 'flagged' ? 'bg-rose-600 text-white shadow-[0_0_15px_rgba(225,29,72,0.5)]' : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/10'}`}
          >
            Flagged Chats
          </button>
        </div>

        {/* Content Area */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-md shadow-2xl flex-1 max-h-[75vh] overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-rose-500" />
            </div>
          ) : activeTab === 'verifications' ? (
            pendingVerifications.length === 0 ? (
              <div className="text-center text-slate-400 py-20">
                <ShieldCheck size={48} className="mx-auto mb-4 opacity-50" />
                <p>No pending ID verifications.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pendingVerifications.map(u => (
                  <div key={u.id} className="bg-slate-900/60 border border-slate-700 rounded-2xl p-5 flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-200">{u.name}</h3>
                        <p className="text-sm text-slate-400">{u.degree ? `${u.degree} at ${u.college}` : u.college}</p>
                      </div>
                      <span className="text-xs font-bold px-2 py-1 bg-slate-800 text-slate-300 rounded-md border border-slate-700">ID: {u.id}</span>
                    </div>
                    
                    <div className="flex-1 bg-black/40 rounded-xl mb-4 overflow-hidden flex items-center justify-center min-h-[200px] border border-white/5">
                      {u.collegeIdImage ? (
                        <img src={u.collegeIdImage} alt="College ID" className="max-w-full max-h-[300px] object-contain" />
                      ) : (
                        <div className="text-slate-500 flex flex-col items-center">
                          <ImageIcon size={32} className="mb-2" />
                          <span className="text-sm">Image Missing</span>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 mt-auto">
                      <button onClick={() => handleApprove(u.id)} className="flex-1 flex justify-center items-center gap-2 py-3 bg-green-600/20 hover:bg-green-600 border border-green-500/50 hover:border-green-500 text-green-400 hover:text-white rounded-xl transition-all">
                        <Check size={18} /> Approve
                      </button>
                      <button onClick={() => handleReject(u.id)} className="flex-1 flex justify-center items-center gap-2 py-3 bg-rose-600/20 hover:bg-rose-600 border border-rose-500/50 hover:border-rose-500 text-rose-400 hover:text-white rounded-xl transition-all">
                        <X size={18} /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            flaggedChats.length === 0 ? (
              <div className="text-center text-slate-400 py-20">
                <AlertTriangle size={48} className="mx-auto mb-4 opacity-50" />
                <p>No flagged chats to review.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {flaggedChats.map(chat => (
                  <div key={chat.id} className="bg-slate-900/60 border border-rose-500/30 rounded-2xl p-5 shadow-[0_0_15px_rgba(225,29,72,0.05)]">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <AlertTriangle size={18} className="text-rose-400" />
                        <h3 className="font-bold text-slate-200">
                          <span 
                            className="cursor-pointer hover:underline hover:text-indigo-400 transition-colors" 
                            onClick={() => setSelectedProfile(userCache[chat.senderId])}
                          >
                            {userCache[chat.senderId]?.name || `User ${chat.senderId}`}
                          </span> 
                          <span className="text-slate-500 font-normal"> sent to </span> 
                          <span 
                            className="cursor-pointer hover:underline hover:text-indigo-400 transition-colors" 
                            onClick={() => setSelectedProfile(userCache[chat.receiverId])}
                          >
                            {userCache[chat.receiverId]?.name || `User ${chat.receiverId}`}
                          </span>
                        </h3>
                      </div>
                      <span className="text-xs text-slate-500">{new Date(chat.timestamp).toLocaleString()}</span>
                    </div>
                    <div 
                      onClick={() => handleOpenChatContext(chat)}
                      className="bg-rose-950/30 border border-rose-500/20 hover:border-rose-500/50 rounded-xl p-4 text-rose-200 font-mono text-sm leading-relaxed mb-4 cursor-pointer transition-colors shadow-inner"
                      title="Click to view full chat history"
                    >
                      "{chat.content}"
                    </div>
                    <div className="flex gap-3 justify-end">
                      <button 
                        onClick={() => handleBanUser(chat.senderId)}
                        className="text-xs px-4 py-2 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/50 rounded-lg transition-all"
                      >
                        Ban Sender
                      </button>
                      <button 
                        onClick={() => handleBanUser(chat.receiverId)}
                        className="text-xs px-4 py-2 bg-slate-800 hover:bg-rose-600 text-slate-400 hover:text-white border border-slate-700 hover:border-rose-500 rounded-lg transition-all"
                      >
                        Ban Receiver
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </main>

      {/* Profile Modal */}
      {selectedProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative">
            <button 
              onClick={() => setSelectedProfile(null)}
              className="absolute -top-4 -right-4 z-50 p-2 bg-slate-800 hover:bg-rose-600 text-white rounded-full shadow-lg transition-colors border border-slate-700 hover:border-rose-500"
            >
              <X size={20} />
            </button>
            <ProfileCard peer={selectedProfile} isPreviewMode={true} />
          </div>
        </div>
      )}

      {/* Chat Context Modal */}
      {selectedChatContext && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[80vh]">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
              <h3 className="font-bold text-slate-200">Chat Context Review</h3>
              <button 
                onClick={() => setSelectedChatContext(null)}
                className="p-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-full transition-colors"
              >
                <X size={16} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {loadingContext ? (
                <div className="flex justify-center items-center h-full">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
                </div>
              ) : selectedChatContext.messages.length === 0 ? (
                <div className="text-center text-slate-500 py-10">No chat history available.</div>
              ) : (
                selectedChatContext.messages.map((msg, idx) => {
                  const isSender = msg.senderId === selectedChatContext.senderId;
                  return (
                    <div key={idx} className={`flex flex-col ${isSender ? 'items-end' : 'items-start'}`}>
                      <span className="text-[10px] text-slate-500 mb-1 px-1">
                        {userCache[msg.senderId]?.name || `User ${msg.senderId}`} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <div className={`px-4 py-2 rounded-2xl max-w-[80%] ${
                        msg.isFlagged 
                          ? 'bg-rose-950/50 border border-rose-500/50 text-rose-200' 
                          : isSender ? 'bg-indigo-600/20 border border-indigo-500/30 text-indigo-100' : 'bg-slate-800 text-slate-200'
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
