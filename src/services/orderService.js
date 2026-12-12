import {api} from './http';
export const ORDER_STATUS_LIST=['Processing','Shipped','Completed','Cancelled'];
export const listAll=()=>api.getAll('/orders');export const listMine=()=>api.getAll('/orders/mine');export const updateStatus=(id,status)=>api.patch(`/orders/${encodeURIComponent(id)}/status`,{status});export const placeOrder=data=>api.post('/orders',data);
