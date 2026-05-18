import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://192.168.1.8:3012',
  headers: {
    'Content-Type': 'application/json',
  },
});