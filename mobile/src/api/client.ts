import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://10.83.192.243:3012',
  headers: {
    'Content-Type': 'application/json',
  },
});