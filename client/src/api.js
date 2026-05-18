import axios from 'axios';

const API = axios.create({ baseURL: '/api/notes' });

export const getNotes = (params) => API.get('/', { params });

export const createNote = (formData) =>
  API.post('/', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

export const updateNote = (id, formData) =>
  API.put(`/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });

export const deleteNote = (id) => API.delete(`/${id}`);
