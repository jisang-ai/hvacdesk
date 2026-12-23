// 저장소: 로그인한 본인 저장소(db)에 두고, 없으면 이 브라우저에만 둔다.
import {hostConnect} from './host.js';
const COL=['projects','calcs','memos','consts','files'],LS='hvnote.';
const ls={get(k,d){try{return JSON.parse(localStorage.getItem(LS+k))??d}catch{return d}},set(k,v){try{localStorage.setItem(LS+k,JSON.stringify(v))}catch{}}};
export const local=ls;
const data={},dirty=ls.get('dirty',{}),subs=new Set();let db=null;
for(const c of COL)data[c]=ls.get('c.'+c,{});
export const state={mode:'local'};
export const onStore=f=>{subs.add(f);return()=>subs.delete(f)};
const tell=(c,remote)=>subs.forEach(f=>f(c,remote));
export const all=c=>Object.entries(data[c]).map(([id,v])=>({id,...v}));
export const get=(c,id)=>data[c][id];
const timers={},busy={};
async function push(c,id){const k=c+'/'+id;if(!db)return;if(busy[k]){busy[k]=2;return}busy[k]=1;const v=data[c][id],s=JSON.stringify(v);
 try{if(v===undefined)await db.doc(k).delete();else await db.doc(k).set(JSON.parse(s));if(JSON.stringify(data[c][id])===s){delete dirty[k];ls.set('dirty',dirty)}state.err=false}catch(e){state.err=true;timers[k]=0;tell('status')}
 const again=busy[k]===2;busy[k]=0;if(again)push(c,id)}
const touch=(c,id,ms)=>{const k=c+'/'+id;dirty[k]=1;ls.set('dirty',dirty);ls.set('c.'+c,data[c]);clearTimeout(timers[k]);timers[k]=setTimeout(()=>push(c,id),ms)};
export function put(c,id,v){data[c][id]=JSON.parse(JSON.stringify(v));touch(c,id,700)}
export function del(c,id){delete data[c][id];touch(c,id,0)}
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let tried=false;
export async function connect(){let d=null;if(window.claude?.use)try{d=await window.claude.use('db')}catch{}else{state.host=await hostConnect(first=>{state.err=true;state.login=true;tell(first?'needlogin':'login')});d=state.host?.db}
 if(!d){if(!window.claude&&!tried){tried=true;addEventListener('online',()=>db||connect())}state.mode='local';tell('status');return}db=d;state.mode='cloud';
 for(const c of COL)try{db.collection(c).onSnapshot(s=>{const r={};s.docs.forEach(x=>{r[x.id]=x.data()});const sure=!s.metadata?.fromCache;
   if(!sure&&!s.docs.length)return;
   for(const id of Object.keys(data[c])){const k=c+'/'+id;if(dirty[k])r[id]=data[c][id]}
   for(const k of Object.keys(dirty))if(k.startsWith(c+'/')&&!(k.slice(c.length+1)in data[c]))delete r[k.slice(c.length+1)];
   const ch=JSON.stringify(r)!==JSON.stringify(data[c]);data[c]=r;ls.set('c.'+c,r);if(ch)tell(c,true);
   if(sure)for(const k of Object.keys(dirty))if(k.startsWith(c+'/')&&!timers[k]){timers[k]=1;push(c,k.slice(c.length+1))}
  },()=>{state.err=true;tell('status')})}catch{state.err=true}
 tell('status')}
