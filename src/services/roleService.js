import {api} from './http';
export const list=()=>api.getAll('/roles');export const create=data=>api.post('/roles',data);export const update=(id,data)=>api.patch(`/roles/${encodeURIComponent(id)}`,data);export const remove=id=>api.delete(`/roles/${encodeURIComponent(id)}`);
