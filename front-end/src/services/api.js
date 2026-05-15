import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:3000/api' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authService = {
  register: data => api.post('/auth/register', data),
  login:    data => api.post('/auth/login', data),
};

export const voteService = {
  getCandidates: ()            => api.get('/votes/candidates'),
  castVote:      candidateId  => api.post('/votes/cast', { candidateId }),
  getResults:    ()            => api.get('/votes/results'),
  getBlockchain: ()            => api.get('/votes/blockchain'),
};

export default api;
