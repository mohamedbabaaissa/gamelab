import {api} from './http';
export const list=()=>api.getAll('/categories');export const listAll=()=>api.getAll('/categories/all');export const create=data=>api.post('/categories',data);export const update=(id,data)=>api.patch(`/categories/${encodeURIComponent(id)}`,data);export const remove=id=>api.delete(`/categories/${encodeURIComponent(id)}`);
