const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.fieldErrors = data?.fieldErrors || null;
    throw error;
  }

  return data;
}

export const api = {
  getDashboard: () => request('/dashboard'),

  // Books
  getBooks: (params = {}) => {
    const search = new URLSearchParams();
    if (params.q) search.set('q', params.q);
    if (params.availableOnly) search.set('availableOnly', 'true');
    if (params.category && params.category !== 'ALL') search.set('category', params.category);
    const qs = search.toString();
    return request(`/books${qs ? `?${qs}` : ''}`);
  },
  getBookCategories: () => request('/books/categories'),
  getBookAvailability: (id) => request(`/books/${id}/availability`),
  createBook: (payload) => request('/books', { method: 'POST', body: JSON.stringify(payload) }),
  updateBook: (id, payload) => request(`/books/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBook: (id) => request(`/books/${id}`, { method: 'DELETE' }),

  // Students
  getStudents: (q = '') => {
    const qs = q ? `?q=${encodeURIComponent(q)}` : '';
    return request(`/students${qs}`);
  },
  getStudentDetails: (id) => request(`/students/${id}`),
  createStudent: (payload) => request('/students', { method: 'POST', body: JSON.stringify(payload) }),
  updateStudent: (id, payload) => request(`/students/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteStudent: (id) => request(`/students/${id}`, { method: 'DELETE' }),

  // Issues & Returns
  getIssues: (status = 'ALL', q = '') => {
    const search = new URLSearchParams();
    if (status) search.set('status', status);
    if (q) search.set('q', q);
    return request(`/issues?${search.toString()}`);
  },
  getPendingReturns: () => request('/issues/pending'),
  issueBook: (payload) => request('/issues', { method: 'POST', body: JSON.stringify(payload) }),
  returnBook: (id, payload) => request(`/issues/${id}/return`, { method: 'POST', body: JSON.stringify(payload) }),
};
