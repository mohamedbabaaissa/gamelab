import {api} from './http';
export const list=()=>api.get('/packs');export const listAll=()=>api.getAll('/packs/all');export const create=data=>api.post('/packs',data);export const update=(id,data)=>api.patch(`/packs/${encodeURIComponent(id)}`,data);export const remove=id=>api.delete(`/packs/${encodeURIComponent(id)}`);
