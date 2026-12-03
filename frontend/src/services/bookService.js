import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Book Service ──────────────────────────────────────────────────────────

export const getBooks = (params = {}) => api.get('/books', { params });
export const getBookById = (id) => api.get(`/books/${id}`);
export const createBook = (bookData) => api.post('/books', bookData);
export const updateBook = (id, bookData) => api.put(`/books/${id}`, bookData);
export const deleteBook = (id) => api.delete(`/books/${id}`);

/**
 * Submit a star rating for a book.
 * @param {string} id     - Book MongoDB _id
 * @param {number} rating - Integer 1-5
 */
export const rateBook = (id, rating) => api.post(`/books/${id}/rate`, { rating });

export default api;
