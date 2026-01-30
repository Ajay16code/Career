import { post } from './api';

export async function login(email, password) {
  return post('/auth/login', { email, password });
}

export async function register(name, email, password) {
  return post('/auth/register', { name, email, password });
}

export function logout() {
  // client-side logout placeholder
  localStorage.removeItem('token');
}
