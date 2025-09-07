import axios from 'axios'
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1/'
export function api(token?: string){ const i = axios.create({ baseURL: API }); i.interceptors.request.use(cfg=>{ if(token) cfg.headers.Authorization=`Bearer ${token}`; return cfg }); return i }
export async function login(korisnickoIme:string, lozinka:string){ const {data}=await api().post('auth/login',{korisnickoIme,lozinka}); return data }
export async function register(korisnickoIme:string, lozinka:string, uloga:'ADMIN'|'KORISNIK'){ const {data}=await api().post('auth/register',{korisnickoIme,lozinka,uloga}); return data }
export async function getMe(token:string){ const {data}=await api(token).get('users/me'); return data }
export async function updateMe(token:string,p:any){ const {data}=await api(token).put('users/me',p); return data }
export async function getContacts(token:string){ const {data}=await api(token).get('users/contacts'); return data }
export async function getConversations(token:string){ const {data}=await api(token).get('conversations'); return data }
export async function getMessages(token:string, id:number){ const {data}=await api(token).get(`conversations/${id}/messages`); return data }
export async function sendMessage(token:string, toUserId:number, content:string){ const {data}=await api(token).post('messages',{toUserId,content}); return data }
export async function markRead(token:string, id:number){ const {data}=await api(token).post(`conversations/${id}/read`,{}); return data }
