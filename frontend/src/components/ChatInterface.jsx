import React, { useState, useRef, useEffect } from 'react';
import { Send, ArrowLeft, Paperclip, Trash2, UserMinus } from 'lucide-react';
import { motion } from 'framer-motion';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { apiFetchChatHistory, apiDeleteMessage, apiRespondRequest } from '../api/client';
import useStore from '../store/useStore';

export default function ChatInterface({ peer, onBack }) {
  const { user, acceptedMatches, fetchAcceptedMatches, setUnreadChatStatus } = useStore();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const chatMediaRef = useRef(null);
  const stompClientRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Map backend ChatMessage shape to our local shape
  const mapServerMsg = (m) => ({
    id: m.id || Date.now(),
    sender: m.senderId === user?.id ? 'me' : peer?.id,
    type: m.type || 'text',
    text: m.type === 'text' ? m.content : undefined,
    src: m.type === 'image' ? m.content : undefined,
  });

  // Load chat history & connect to WebSocket
  useEffect(() => {
    if (!user || !peer) return;

    // 1. Fetch history
    apiFetchChatHistory(user.id, peer.id)
      .then((history) => {
        setMessages(history.map(mapServerMsg));
      })
      .catch(() => {
        // If no history or backend is down, start with welcome message
        setMessages([{ id: 1, sender: peer.id, type: 'text', text: "Hey! Looks like we're a match. Excited to connect!" }]);
      });

    // 2. Connect WebSocket
    const client = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws-chat'),
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe(`/queue/messages-${user.id}`, (frame) => {
          const serverMsg = JSON.parse(frame.body);
          // Only add messages relevant to this conversation
          if (
            (serverMsg.senderId === peer.id && serverMsg.receiverId === user.id) ||
            (serverMsg.senderId === user.id && serverMsg.receiverId === peer.id)
          ) {
            const mapped = mapServerMsg(serverMsg);
            setMessages((prev) => {
              // Deduplicate by id
              if (prev.find((m) => m.id === mapped.id)) return prev;
              return [...prev, mapped];
            });
          }
        });
      },
    });
    client.activate();
    stompClientRef.current = client;

    return () => {
      if (stompClientRef.current) {
        stompClientRef.current.deactivate();
      }
    };
  }, [user, peer]);

  // Auto-scroll to bottom and mark as read natively!
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    
    // Auto-update global read receipts in localStorage 
    if (messages.length > 0 && peer && setUnreadChatStatus) {
       const lastMsg = messages[messages.length - 1];
       if (lastMsg.id) { // ignore optimistic ids
         localStorage.setItem(`read_receipt_${peer.id}`, lastMsg.id.toString());
         setUnreadChatStatus(peer.id, false);
       }
    }
  }, [messages, peer, setUnreadChatStatus]);

  const sendViaWs = (msgPayload) => {
    if (stompClientRef.current?.connected) {
      stompClientRef.current.publish({
        destination: '/app/chat.send',
        body: JSON.stringify(msgPayload),
      });
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || !user) return;
    const payload = { senderId: user.id, receiverId: peer.id, content: input, type: 'text' };
    sendViaWs(payload);
    setInput('');
  };

  const handleMediaUpload = (e) => {
    const file = e.target.files[0];
    if (!file || !user) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const payload = { senderId: user.id, receiverId: peer.id, content: reader.result, type: 'image' };
      sendViaWs(payload);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDeleteMessage = async (msgId) => {
    try {
      await apiDeleteMessage(msgId, user.id);
      setMessages((prev) => prev.filter(m => m.id !== msgId));
    } catch {
      // silent
    }
  };

  const handleUnmatch = async () => {
     const conn = acceptedMatches.find(c => 
       (c.requesterId === user.id && c.receiverId === peer.id) || 
       (c.requesterId === peer.id && c.receiverId === user.id)
     );
     if (!conn) return;

     if (window.confirm(`Are you sure you want to unmatch with ${peer.name}? This will permanently delete your chat history.`)) {
         try {
             await apiRespondRequest(conn.id, 'REJECT'); // Reject cleanly purges it from ACCEPTED matches pool
             await fetchAcceptedMatches();
             onBack(); // bounce back to dashboard list natively
         } catch {
             alert('Failed to unmatch.');
         }
     }
  };

  if (!peer) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="w-full max-w-md h-[550px] sm:h-[600px] flex flex-col bg-slate-900/80 backdrop-blur-2xl rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden relative z-10"
    >
      {/* Hidden media input */}
      <input type="file" accept="image/*" className="hidden" ref={chatMediaRef} onChange={handleMediaUpload} />

      {/* Subtle background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-indigo-600/10 blur-[40px] pointer-events-none" />

      <div className="flex items-center gap-4 p-5 bg-white/5 backdrop-blur-md border-b border-white/10 relative z-10 w-full shadow-lg">
        <button onClick={onBack} className="text-slate-400 hover:text-slate-100 transition-colors">
          <ArrowLeft size={24} />
        </button>
        <div className="relative">
           <img src={peer.profileImage || peer.image || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80'} alt={peer.name} className="w-12 h-12 rounded-full object-cover border-2 border-indigo-500/50 shadow-lg" />
           <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full"></div>
        </div>
        <div>
          <h3 className="text-slate-100 font-bold tracking-wide leading-tight">{peer.name}</h3>
          <p className="text-indigo-400 text-[10px] font-bold uppercase tracking-wider">Online</p>
        </div>
        <div className="ml-auto">
          <button 
             onClick={handleUnmatch} 
             title="Unmatch"
             className="text-rose-400 hover:text-rose-300 transition-colors p-2 rounded-full hover:bg-rose-500/10 flex items-center gap-1.5 text-sm font-bold shadow-sm border border-transparent hover:border-rose-500/20"
          >
            <UserMinus size={18} /> <span className="hidden sm:inline">Unmatch</span>
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-5 space-y-4 relative z-10 custom-scrollbar pb-6">
        {messages.map((msg) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={msg.id} 
            className={`flex group relative ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'me' && (
              <button 
                onClick={() => handleDeleteMessage(msg.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-rose-400 hover:text-rose-300 transition-opacity self-center mr-2"
              >
                <Trash2 size={16} />
              </button>
            )}
            
            {msg.type === 'image' ? (
              <div className={`max-w-[80%] p-1.5 rounded-2xl shadow-md ${msg.sender === 'me' ? 'bg-indigo-600 rounded-tr-sm shadow-[0_0_15px_rgba(79,70,229,0.3)]' : 'bg-slate-800 rounded-tl-sm border border-slate-700'}`}>
                <img src={msg.src} alt="Shared media" className="max-w-xs rounded-xl object-cover" />
              </div>
            ) : (
              <div className={`max-w-[80%] px-5 py-3 rounded-2xl text-[15px] leading-relaxed shadow-md ${msg.sender === 'me' ? 'bg-indigo-600 text-white rounded-tr-sm shadow-[0_0_15px_rgba(79,70,229,0.3)]' : 'bg-slate-700/80 text-slate-100 rounded-tl-sm border border-slate-600/50 backdrop-blur-xl'}`}>
                {msg.text}
              </div>
            )}
          </motion.div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="p-4 bg-slate-900/40 backdrop-blur-xl border-t border-white/10 flex gap-3 relative z-10">
        <button
          type="button"
          onClick={() => chatMediaRef.current.click()}
          className="text-slate-400 hover:text-indigo-400 transition-colors p-2 rounded-full hover:bg-white/5"
        >
          <Paperclip size={22} />
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-black/20 border border-white/10 rounded-full px-5 py-3 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium backdrop-blur-md"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="bg-indigo-600 disabled:bg-indigo-600/50 disabled:cursor-not-allowed text-white p-3 rounded-full hover:bg-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.4)] hover:shadow-[0_0_20px_rgba(79,70,229,0.6)] transition-all flex items-center justify-center transform hover:-translate-y-0.5"
        >
          <Send size={20} className="ml-0.5" />
        </button>
      </form>
    </motion.div>
  );
}
