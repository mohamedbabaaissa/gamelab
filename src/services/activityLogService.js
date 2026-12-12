import {api} from './http';
export const list=()=>api.getAll('/logs');
