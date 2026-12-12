import {api} from './http';
const keys=['instagram','youtube','x','discord','tiktok','facebook'];export const cleanUrl=value=>{const v=String(value||'').trim();if(!v)return '';try{const u=new URL(/^https?:\/\//i.test(v)?v:`https://${v}`);return u.hostname.includes('.')?u.href:'';}catch{return '';}};
export async function get(){return api.get('/settings');}
export async function updateSection(section,values){const next={...values};if(section==='storefront'){for(const key of ['logo','heroImage'])if(next[key]?.startsWith('data:image/')){const blob=await (await fetch(next[key])).blob();const form=new FormData();form.append('image',blob,key==='logo'?'logo.png':'background.png');const {url}=await api.post(`/settings/upload/${key==='logo'?'logo':'background'}`,form);next[key]=url;}}return api.patch(`/settings/${section}`,next);}
export async function getPublicSocial(){const x=await api.get('/settings/public');return Object.fromEntries(keys.map(k=>[k,cleanUrl(x.social?.[k])]).filter(([,v])=>v));}
export async function getPublicStorefront(){const x=await api.get('/settings/public');return {name:x.store?.name||'GameLab',...x.storefront};}
