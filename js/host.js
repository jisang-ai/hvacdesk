// 독립 주소(자체 서버) 연결. claude.ai 페이지에서는 아무 일도 하지 않는다.
const api=async(path,o={})=>{const r=await fetch('/api/'+path,{redirect:'manual',credentials:'same-origin',...o});if(r.type==='opaqueredirect'||r.status===401){const e=new Error('login');e.login=true;throw e}if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||'서버 오류 '+r.status);return r.status===204?null:r.json()};
// 저장 서버가 없는 주소(GitHub Pages)에서는 기기에만 저장한다
export const STATIC=!!document.querySelector('meta[name="site-host"][content="static"]');
export async function hostConnect(onLogin){if(STATIC){navigator.storage?.persist?.().catch(()=>{});return null}let me;try{me=await api('me')}catch(e){if(e.login)onLogin(true);return null}
 const L=[];let busy=false;const pull=async()=>{if(busy||!L.length)return;busy=true;try{const all=await api('docs');for(const{c,ok}of L){const D=all[c]||{};ok({metadata:{fromCache:false},docs:Object.entries(D).map(([id,v])=>({id,data:()=>v}))})}}catch(e){if(e.login)onLogin();else L[0]?.bad?.(e)}finally{busy=false}};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull()});addEventListener('online',pull);setInterval(()=>{if(!document.hidden)pull()},60000);
 const J={'content-type':'application/json'};let pend;
 const db={doc:k=>({set:v=>api('docs/'+k,{method:'PUT',headers:J,body:JSON.stringify(v)}),delete:()=>api('docs/'+k,{method:'DELETE'})}),collection:c=>({onSnapshot:(ok,bad)=>{L.push({c,ok,bad});clearTimeout(pend);pend=setTimeout(pull,0)}})};
 const CH=4*1048576,assets=me.files?{async upload(f){const id=crypto.randomUUID().replace(/-/g,''),n=Math.ceil(f.size/CH);for(let i=0;i<n;i++)await api(`files/${id}/${i}`,{method:'PUT',body:f.slice(i*CH,(i+1)*CH)});await api('files/'+id,{method:'POST',headers:J,body:JSON.stringify({name:f.name,size:f.size,n,chunk:CH})});return{id,url:'/_blob/'+id}},delete:id=>api('files/'+id,{method:'DELETE'})}:null;
 return{db,assets,me}}
// 홈 화면 설치와 오프라인 실행
export function pwa(){if(window.claude||location.protocol!=='https:'&&location.hostname!=='127.0.0.1')return;
 for(const[rel,href]of[['manifest','manifest.webmanifest'],['apple-touch-icon','icons/180.png'],['icon','icons/192.png']]){const l=document.createElement('link');l.rel=rel;l.href=href;if(rel==='manifest')l.crossOrigin='use-credentials';document.head.append(l)}
 navigator.serviceWorker?.register('sw.js').catch(()=>{})}
