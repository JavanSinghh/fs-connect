import React, { useState, useEffect } from 'react';
import { LogOut, Globe, MessageSquare, User, Users, Bell, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';
import ProfileCard from './ProfileCard';
import ChatInterface from './ChatInterface';
import ChatList from './ChatList';
import MyProfile from './MyProfile';
import PendingRequests from './PendingRequests';
import FilterPanel from './FilterPanel';
import { apiFetchChatHistory } from '../api/client';

export default function Dashboard() {
  const { user, logout, peers, fetchPeers, acceptedMatches, pendingRequests, addConnection, fetchPendingRequests, fetchAcceptedMatches, unreadInboxCount, setUnreadChatStatus, refreshCurrentUser } = useStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMatch, setIsMatch] = useState(false);
  const [activeChat, setActiveChat] = useState(false);
  const [selectedChatPeer, setSelectedChatPeer] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  
  const [viewMode, setViewMode] = useState('peers');

  // Fetch peers and connections from backend on mount
  useEffect(() => {
    if (user) {
        fetchPeers();
        fetchPendingRequests();
        fetchAcceptedMatches();
    }
  }, [user]);

  // Global unread message scanner (checks localStorage read receipts vs newest chat ID)
  useEffect(() => {
    if (user && acceptedMatches.length > 0) {
      acceptedMatches.forEach(async (m) => {
        const otherId = m.requesterId === user.id ? m.receiverId : m.requesterId;
        try {
           const history = await apiFetchChatHistory(user.id, otherId);
           if (history && history.length > 0) {
              const lastMsg = history[history.length - 1];
              if (lastMsg.senderId !== user.id) {
                 const localReceipt = localStorage.getItem(`read_receipt_${otherId}`);
                 if (!localReceipt || Number(localReceipt) < lastMsg.id) {
                    setUnreadChatStatus(otherId, true);
                 } else {
                    setUnreadChatStatus(otherId, false);
                 }
              } else {
                 setUnreadChatStatus(otherId, false);
              }
           }
        } catch { } // silent fallback
      });
    }
  }, [acceptedMatches, user]);

  // Filter out any peers we have already accepted, sent requests to, or received requests from
  const activePeers = peers.filter(p => 
      !acceptedMatches.some(c => c.requesterId === p.id || c.receiverId === p.id) &&
      !pendingRequests.some(c => c.requesterId === p.id || c.receiverId === p.id)
  );

  const currentPeer = currentIndex < activePeers.length ? activePeers[currentIndex] : null;

  const handlePass = () => {
    setCurrentIndex((prev) => prev + 1);
  };

  const handleConnect = (introMessage) => {
    if (currentPeer && !acceptedMatches.find(c => c.requesterId === currentPeer.id || c.receiverId === currentPeer.id)) {
      addConnection(currentPeer, introMessage);
    }
    setIsMatch(false);
    handlePass();
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col items-center selection:bg-indigo-500/30">
      <nav className="w-full bg-white/5 backdrop-blur-2xl border-b border-white/10 px-4 sm:px-6 py-4 flex flex-col sm:flex-row justify-between items-center sticky top-0 z-50 gap-5 sm:gap-0">
        <div className="flex items-center gap-3 text-indigo-500 font-bold text-xl tracking-wide w-full sm:w-auto justify-center sm:justify-start">
          <Globe size={28} className="drop-shadow-[0_0_10px_rgba(79,70,229,0.8)]" />
          <h1 className="text-xl font-light tracking-widest text-slate-100">FS <span className="text-indigo-400 font-bold">CONNECT</span></h1>
        </div>
        
        <div className="flex bg-slate-800/80 p-1.5 rounded-[14px] border border-slate-700/80 relative shadow-inner overflow-x-auto">
          <div className="flex min-w-max relative">
            <button 
              onClick={() => { setViewMode('peers'); setIsMatch(false); setActiveChat(false); setSelectedChatPeer(null); }}
              className={`flex items-center justify-center w-28 sm:w-32 py-2 rounded-[10px] text-sm font-semibold transition-all z-10 ${viewMode === 'peers' ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Users size={16} className="mr-1.5" /> Peers
            </button>
            <button 
              onClick={() => { setViewMode('requests'); setIsMatch(false); setActiveChat(false); setSelectedChatPeer(null); }}
              className={`flex items-center justify-center w-28 sm:w-32 py-2 rounded-[10px] text-sm font-semibold transition-all z-10 ${viewMode === 'requests' ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Bell size={16} className="mr-1.5" />
              Requests
              {pendingRequests.length > 0 && <span className="ml-1.5 bg-rose-500 text-white text-[10px] leading-none font-bold px-1.5 py-1 rounded-full shadow-lg">{pendingRequests.length}</span>}
            </button>
            <button 
              onClick={() => { setViewMode('chats'); setIsMatch(false); setActiveChat(false); setSelectedChatPeer(null); }}
              className={`flex items-center justify-center w-28 sm:w-32 py-2 rounded-[10px] text-sm font-semibold transition-all z-10 ${viewMode === 'chats' ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <MessageSquare size={16} className="mr-1.5" />
              Inbox
              {unreadInboxCount > 0 && <span className="ml-1.5 bg-rose-500 text-white text-[10px] leading-none font-bold px-1.5 py-1 rounded-full shadow-lg">{unreadInboxCount}</span>}
            </button>
            <button 
              onClick={() => { setViewMode('profile'); setIsMatch(false); setActiveChat(false); setSelectedChatPeer(null); }}
              className={`flex items-center justify-center w-28 sm:w-32 py-2 rounded-[10px] text-sm font-semibold transition-all z-10 ${viewMode === 'profile' ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <User size={16} className="mr-1.5" /> Profile
            </button>
            
            <div className={`absolute top-0 bottom-0 w-28 sm:w-32 bg-indigo-600 rounded-[10px] transition-transform duration-300 ease-in-out shadow-[0_0_15px_rgba(79,70,229,0.5)] z-0`}
                 style={{ transform: `translateX(${viewMode === 'peers' ? 0 : viewMode === 'requests' ? 100 : viewMode === 'chats' ? 200 : 300}%)` }} 
            />
          </div>
        </div>

        <div className="flex items-center gap-6 absolute sm:static right-4 top-4 sm:right-auto sm:top-auto">
           {viewMode === 'peers' && (
             <button onClick={() => setShowFilters(true)} className="text-slate-400 hover:text-indigo-400 transition-colors flex items-center gap-2 font-medium bg-slate-800/50 sm:bg-transparent p-2 sm:p-0 rounded-lg sm:rounded-none">
                <span className="text-sm hidden lg:inline">Filter</span>
                <Filter size={20} />
             </button>
           )}
           <button onClick={handleLogout} className="text-slate-400 hover:text-indigo-400 transition-colors flex items-center gap-2 font-medium bg-slate-800/50 sm:bg-transparent p-2 sm:p-0 rounded-lg sm:rounded-none">
            <span className="text-sm hidden lg:inline">Logout</span>
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center w-full p-4 sm:p-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

        <AnimatePresence mode="wait">
          {viewMode === 'profile' ? (
            <MyProfile key="profile" />
          ) : viewMode === 'requests' ? (
            <PendingRequests key="requests" />
          ) : viewMode === 'chats' ? (
            selectedChatPeer ? (
              <ChatInterface 
                key={`chat-${selectedChatPeer.id}`} 
                peer={selectedChatPeer} 
                onBack={() => setSelectedChatPeer(null)} 
              />
            ) : (
              <ChatList key="chatlist" onSelectChat={(peer) => setSelectedChatPeer(peer)} />
            )
          ) : activeChat ? (
            <ChatInterface 
              key="chat" 
              peer={currentPeer} 
              onBack={() => { setActiveChat(false); setIsMatch(false); handlePass(); }} 
            />
          ) : isMatch ? (
            <motion.div
              key="match"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="text-center flex flex-col items-center w-full max-w-sm p-10 bg-white/5 backdrop-blur-2xl border border-white/10 shadow-[0_0_15px_rgba(79,70,229,0.1)] rounded-[2rem] shadow-2xl relative z-10"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/10 to-transparent rounded-[2rem] pointer-events-none" />
              <div className="w-24 h-24 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-8 ring-4 ring-indigo-500/30 shadow-[0_0_30px_rgba(79,70,229,0.3)]">
                <MessageSquare size={44} />
              </div>
              <h2 className="text-3xl font-bold text-slate-100 mb-3 tracking-tight">Request Sent!</h2>
              <p className="text-slate-400 mb-10 text-lg">We've notified <strong className="text-slate-200 font-semibold">{currentPeer?.name}</strong>.</p>
              
              <button
                onClick={() => { setIsMatch(false); handlePass(); }}
                className="w-full py-4 bg-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800 font-medium rounded-xl transition-all"
              >
                Keep Browsing
              </button>
            </motion.div>
          ) : currentPeer ? (
            <ProfileCard 
              key={`card-${currentPeer.id}`} 
              peer={currentPeer} 
              onPass={handlePass} 
              onConnect={handleConnect} 
            />
          ) : (
            <motion.div 
               key="empty"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="text-slate-400 text-lg font-medium text-center bg-white/5 px-8 py-10 rounded-3xl border border-white/10 backdrop-blur-2xl shadow-[0_0_15px_rgba(79,70,229,0.1)] relative z-10"
            >
               <Globe size={48} className="mx-auto mb-4 text-slate-600" />
               <p>No more peers from {user?.homeCountry} in {user?.currentCountry}.</p>
               <p className="text-sm text-slate-500 mt-2">Check back later for new people.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {showFilters && <FilterPanel onClose={() => setShowFilters(false)} />}
      </AnimatePresence>
    </div>
  );
}
