import {api} from './http';
export const login=async(identifier,password)=>{const {user}=await api.post('/auth/login',{email:identifier,password});return {user};};
export const register=async data=>{const {user}=await api.post('/auth/register',data);return {user};};
export const me=async()=>{const {user}=await api.get('/auth/me');return user;};
export const logout=()=>api.post('/auth/logout',{});
export const updateProfile=async data=>(await api.patch('/auth/profile',data)).user;
export const changePassword=data=>api.patch('/auth/password',data);
export const forgotPassword=email=>api.post('/auth/forgot-password',{email});
export const resetPassword=(token,password)=>api.post('/auth/reset-password',{token,password});
