// 화면 공통 조각
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
export const W={ok:'적합',warn:'확인',bad:'부적합'};
export const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
let tt;export function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}
export async function copy(s){try{await navigator.clipboard.writeText(s);toast('복사했습니다. 엑셀에 붙여넣으면 칸이 나뉩니다.')}catch{toast('이 화면에서는 복사가 막혀 있습니다.')}}
let dl;export async function save(filename,data){dl??=window.claude?.use?window.claude.use('downloads').catch(()=>null):Promise.resolve(null);const d=await dl;
 if(!d&&!window.claude){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);return}
 if(!d){toast('이 화면에서는 파일 저장을 쓸 수 없습니다.');return}try{await d.save({filename,data});}catch{toast('저장하지 않았습니다.')}}
export const csv=R=>new Blob(['\ufeff'+R.map(r=>r.map(c=>{c=String(c??'');return/[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(',')).join('\r\n')],{type:'text/csv'});
export const table=(t,hit)=>`<div class="scroll"><table><thead><tr>${t.head.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r=>`<tr${r.includes('선정')?' class="hit"':''}>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
export const num=v=>{if(typeof v==='number')return v;v=String(v??'').replace(/,/g,'').replace(/−/g,'-').trim();return v===''?NaN:Number(v)};
export const lib=(src,ok)=>ok()?Promise.resolve():new Promise((a,b)=>{const s=document.createElement('script');s.src=src;s.onload=a;s.onerror=b;document.head.append(s)});
