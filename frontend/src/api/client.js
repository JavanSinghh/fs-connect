const BASE_URL = 'http://localhost:8080/api';

async function request(endpoint, options = {}) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(errorBody.error || `Request failed: ${res.status}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// Auth
export const apiRegister = (data) =>
  request('/auth/register', { method: 'POST', body: JSON.stringify(data) });

export const apiLogin = (data) =>
  request('/auth/login', { method: 'POST', body: JSON.stringify(data) });

import axios from 'axios';

// Users
export const apiUpdateProfile = (data) =>
  request('/users/update', { method: 'PUT', body: JSON.stringify(data) });

export const apiUploadId = (userId, collegeIdImage) =>
  request(`/users/${userId}/upload-id`, { method: 'PUT', body: JSON.stringify({ collegeIdImage }) });

export const apiFetchPeers = async (userId, filters = {}) => {
  const res = await axios.get(`${BASE_URL}/users/peers/${userId}`, { params: filters });
  return res.data;
};

export const apiFetchUserById = (id) =>
  request(`/users/${id}`);

// Chat
export const apiFetchChatHistory = (user1, user2) =>
  request(`/chat/history/${user1}/${user2}`);

export const apiSendMessage = (msg) =>
  request('/chat/send', { method: 'POST', body: JSON.stringify(msg) });

export const apiDeleteMessage = (messageId, userId) =>
  request(`/chat/messages/${messageId}?userId=${userId}`, { method: 'DELETE' });

// Connections
export const apiConnect = (requesterId, receiverId, introMessage = '') =>
  request('/peers/connect', { method: 'POST', body: JSON.stringify({ requesterId, receiverId, introMessage }) });

export const apiFetchAcceptedMatches = (userId) =>
  request(`/requests/matches/${userId}`);

export const apiFetchPendingRequests = (userId) =>
  request(`/requests/pending/${userId}`);

export const apiRespondRequest = (connectionId, action) =>
  request('/peers/respond', { method: 'PUT', body: JSON.stringify({ connectionId, action }) });

// Admin
export const apiFetchPendingVerifications = () =>
  request('/admin/pending-verifications');

export const apiVerifyUser = (userId) =>
  request(`/admin/verify/${userId}`, { method: 'PUT' });

export const apiRejectUser = (userId) =>
  request(`/admin/reject-id/${userId}`, { method: 'PUT' });

export const apiFetchFlaggedChats = () =>
  request('/admin/flagged-chats');

export const apiBanUser = (userId) =>
  request(`/admin/ban/${userId}`, { method: 'PUT' });
