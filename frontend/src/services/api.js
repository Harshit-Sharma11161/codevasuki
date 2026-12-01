import axios from 'axios';
export const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:5000/api'});
api.interceptors.request.use(config=>{const token=localStorage.getItem('cv_token');if(token)config.headers.Authorization=`Bearer ${token}`;return config});
export function saveSession(data){localStorage.setItem('cv_token',data.token);localStorage.setItem('cv_user',JSON.stringify(data.user))}
export function clearSession(){localStorage.removeItem('cv_token');localStorage.removeItem('cv_user')}
