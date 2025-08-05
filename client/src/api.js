import axios from 'axios';

const isDev = import.meta.env.DEV;

const api = axios.create({
  baseURL: isDev
    ? 'http://localhost:5000/api/vocab'  
    : '/api/vocab'                       
});

export default api;
