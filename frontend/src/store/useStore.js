import { create } from 'zustand';
import { apiRegister, apiLogin, apiUpdateProfile, apiUploadId, apiFetchPeers, apiConnect, apiFetchAcceptedMatches, apiFetchPendingRequests, apiRespondRequest, apiFetchUserById } from '../api/client';

const useStore = create((set, get) => ({
  // State
  user: null,
  peers: [],
  userProfiles: {},
  acceptedMatches: [],
  pendingRequests: [],
  unreadInboxCount: 0,
  unreadChats: {},
  loading: false,
  error: null,

  // Auth
  register: async (data) => {
    set({ loading: true, error: null });
    try {
      const user = await apiRegister(data);
      set({ user, loading: false });
      return user;
    } catch (err) {
      set({ loading: false, error: err.message });
      throw err;
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const user = await apiLogin({ email, password });
      set({ user, loading: false });
      return user;
    } catch (err) {
      set({ loading: false, error: err.message });
      throw err;
    }
  },

  logout: () => set({ user: null, peers: [], userProfiles: {}, acceptedMatches: [], pendingRequests: [], unreadInboxCount: 0, unreadChats: {}, error: null }),

  setUnreadChatStatus: (peerId, isUnread) => set((state) => {
    const nextUnread = { ...state.unreadChats };
    if (isUnread) nextUnread[peerId] = true;
    else delete nextUnread[peerId];
    return { unreadChats: nextUnread, unreadInboxCount: Object.keys(nextUnread).length };
  }),

  // Profile Lookup
  fetchUserProfile: async (id) => {
    const { userProfiles, peers } = get();
    if (userProfiles[id]) return userProfiles[id];
    
    const preExisting = peers.find(p => p.id === id);
    if (preExisting) {
       set((state) => ({ userProfiles: { ...state.userProfiles, [id]: preExisting } }));
       return preExisting;
    }
    
    try {
      const fetchedUser = await apiFetchUserById(id);
      set((state) => ({ userProfiles: { ...state.userProfiles, [id]: fetchedUser } }));
      return fetchedUser;
    } catch {
      return null;
    }
  },

  refreshCurrentUser: async () => {
    const { user } = get();
    if (!user) return;
    try {
      const refreshedUser = await apiFetchUserById(user.id);
      if (refreshedUser) {
        set({ user: refreshedUser });
      }
    } catch {
      // silent fail
    }
  },

  // Profile
  updateUser: async (updates) => {
    const { user } = get();
    if (!user) return;
    try {
      const updated = await apiUpdateProfile({ id: user.id, ...updates });
      set({ user: updated });
    } catch (err) {
      // Fallback: update local state even if server fails
      set((state) => ({ user: { ...state.user, ...updates } }));
    }
  },

  uploadId: async (base64Image) => {
    const { user } = get();
    if (!user) return;
    try {
      const updated = await apiUploadId(user.id, base64Image);
      set({ user: updated });
    } catch (err) {
      console.error("Failed to upload ID", err);
    }
  },

  // Peers
  fetchPeers: async (filters = {}) => {
    const { user } = get();
    if (!user) return;
    set({ loading: true });
    try {
      const peers = await apiFetchPeers(user.id, filters);
      set({ peers, loading: false });
    } catch (err) {
      set({ loading: false, error: err.message });
    }
  },

  // Connections
  addConnection: async (peer, introMessage = '') => {
    const { user, peers } = get();
    if (!user) return;
    try {
      await apiConnect(user.id, peer.id, introMessage);
      set({ peers: peers.filter(p => p.id !== peer.id) });
    } catch (err) {
      // silent
    }
  },

  fetchAcceptedMatches: async () => {
    const { user } = get();
    if (!user) return;
    try {
      const matches = await apiFetchAcceptedMatches(user.id);
      set({ acceptedMatches: matches });
    } catch {
      // silent fail
    }
  },

  fetchPendingRequests: async () => {
    const { user } = get();
    if (!user) return;
    try {
      const pending = await apiFetchPendingRequests(user.id);
      set({ pendingRequests: pending });
    } catch {
      // silent
    }
  },

  respondToRequest: async (connectionId, action, peerData) => {
    try {
      await apiRespondRequest(connectionId, action);
      const { fetchPendingRequests, fetchAcceptedMatches } = get();
      await fetchPendingRequests();
      await fetchAcceptedMatches();
    } catch {
      // silent
    }
  },

  // Direct setters (for legacy compatibility)
  setUser: (user) => set({ user }),
}));

export default useStore;
