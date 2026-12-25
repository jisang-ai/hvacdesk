// 화면 전환과 도구·기준값·자료실·기록 화면
import {CATS,K0,NOTES,LOG,VERSION} from './data.js';
import {TOOLS,range,refOf} from './tools.js';
import {LAW,PAPER} from './climate.js';
import * as E from './engine.js';
import {REFR} from './props.js';
import {pwa,STATIC} from './host.js';
import {local,all,get,put,del,uid,onStore,connect,state} from './store.js';
import {en,eng} from './terms.js';
import {esc,$,$$,W,today,toast,copy,save,csv,table,num} from './ui.js';
import {chartPage,openChart} from './chart.js';
import {toolBook,book,c,grid,autoW,isNum} from './xls.js';
import {toKcal} from './modules.js';
import {reviewList,reviewPage} from './review.js';

/* 기준값 = 기본값 + 내가 고친 값 */
export const K={};
function loadK(){const o=Object.fromEntries(all('consts').map(c=>[c.id,c]));for(const[id,g,name,lo,hi,unit,kind,memo]of K0){const c=o[id]||(id==='q_m2'&&o.w_m2?{lo:toKcal(o.w_m2.lo,.859845),hi:toKcal(o.w_m2.hi,.859845)}:null);K[id]={id,g,name,lo:c?c.lo:lo,hi:c?c.hi:hi,unit,kind,memo,lo0:lo,hi0:hi,mod:!!c}}}
loadK();
const main=$('#main');

/* 메뉴 */
const TOP=[['home','처음'],['chart','습공기선도'],['tools','전체 도구'],['review','설계검토'],['saved','기록·메모'],['base','기준값']];
function nav(q=''){const cur=location.hash.slice(1)||'home',on=h=>cur===h||(h==='review'&&cur.startsWith('review'))||(h==='tools'&&cur.startsWith('c-'))?' aria-current="page"':'';q=q.trim().toLowerCase();
 const hit=t=>!q||q.split(/\s+/).every(w=>(t.name+eng(t.name)+t.desc+CATS.find(c=>c[0]===t.cat).slice(1).map(x=>x+eng(x)).join(' ')).toLowerCase().includes(w));
 $('#links').innerHTML=(q?'':`<div class="top">${TOP.map(([h,l])=>`<a href="#${h}"${on(h)}>${en(l)}</a>`).join('')}${state.login?'<a href="/login">동기화 로그인</a>':''}</div>`)+(CATS.map(([id,l])=>{const T=TOOLS.filter(t=>t.cat===id&&hit(t));return T.length?`<details class="grp"${q||T.some(t=>cur==='t-'+t.id)||local.get('g.'+id,false)?' open':''} data-g="${id}"><summary>${en(l)}</summary>${T.map(t=>`<a href="#t-${t.id}"${on('t-'+t.id)} title="${esc(t.name)}">${esc(en(t.name))}</a>`).join('')}</details>`:''}).join('')||'<p style="padding:10px">맞는 도구가 없습니다.</p>')}
$('#find').oninput=e=>nav(e.target.value);
$('#find').onkeydown=e=>{if(e.key==='Enter'){const a=$('#links a');if(a){location.hash=a.getAttribute('href');e.target.value='';nav()}}};
$('#links').addEventListener('click',e=>{const s=e.target.closest('summary');if(s&&!$('#find').value){const d=s.parentNode;local.set('g.'+d.dataset.g,!d.open)}if(e.target.closest('a'))$('#find').value=''});
const drawer=o=>{$('#nav').classList.toggle('on',o);$('#menu').setAttribute('aria-expanded',o)};
$('#menu').onclick=()=>drawer(!$('#nav').classList.contains('on'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')drawer(false)});
main.addEventListener('pointerdown',()=>drawer(false));

/* 도구 화면 */
const defs=t=>{const i={};for(const[k,,,d,o]of t.in)i[k]=o?.rows?o.init.map(r=>Object.fromEntries(o.rows.map((c,j)=>[c[0],r[j]]))):d;i._u=1;if(t.id==='ehp')i.hk=K.hp_c.lo;return i};
// _u가 없는 입력은 v2.4까지 kW로 저장한 것이라 kcal/h로 바꾼다. 링크에는 처음 값이 빠져 있어 예전 처음 값(was)을 채운다
const up=(t,s,all)=>{if(s._u)return s;const o={...s,_u:1};for(const[k,,,,p]of t.in){if(all&&p?.was!=null&&!(k in o))o[k]=p.was;if(p?.h&&k in o)o[k]=toKcal(o[k],p.h)}
 if(t.id==='ehp'&&s.by==='kW'&&'l'in s){o.lw=s.l;o.l=toKcal(s.l)}return o};
const stored=t=>{const s=local.get('t.'+t.id,null);return s?up(t,s):{}};
const refTx=(v,u)=>refOf(v,u)?.join(' ')||'';
const refRows=a=>a.flatMap(x=>{const r=refOf(x[1],x[2]);return r?[x,['',r[0],r[1]+' (참고)']]:[x]});
const opts=(a,v,ph='')=>a.map(x=>`<option value="${esc(x)}"${x===v?' selected':''}>${esc(en(x)||ph)}</option>`).join('');
// 결과 칸 안에 판정 개수를 한 줄로 보인다. 휴대폰에서는 판정 내용이 입력칸 아래에 있어서 필요하다
const sum=c=>{const n=k=>(c||[]).filter(x=>x&&x[0]===k).length,t=['bad','warn','ok'].filter(n).map(k=>`${W[k]} ${n(k)}`).join(', ');return t?`<p class="sm">판정: ${t}</p>`:''};
export const chkList=c=>(c=(c||[]).filter(Boolean)).length?`<ul class="chk">${c.map(([l,m])=>`<li><span class="tag ${l}">${en(W[l])}</span><span>${esc(m)}</span></li>`).join('')}</ul>`:'';
function field([k,l,u,d,o={}],s){const id='i-'+k,v=s[k];
 if(o.rows)return`<div class="w"><h3 style="margin-bottom:6px">${esc(en(l))}</h3><div class="scroll rows"><table><thead><tr>${o.rows.map(c=>`<th scope="col">${esc(en(c[1]))}</th>`).join('')}<th><span class="sr">삭제</span></th></tr></thead><tbody>${v.map((r,i)=>`<tr>${o.rows.map(c=>`<td data-l="${esc(en(c[1]))}">${c[3]?`<select id="${id}-${i}-${c[0]}" data-r="${k}" data-i="${i}" data-c="${c[0]}" aria-label="${esc(en(c[1]))}">${opts(c[3],String(r[c[0]]))}</select>`:`<input id="${id}-${i}-${c[0]}" data-r="${k}" data-i="${i}" data-c="${c[0]}" value="${esc(r[c[0]])}" class="${typeof c[2]==='string'?'tx':''}"${typeof c[2]==='string'?'':' inputmode="decimal"'} autocomplete="off" aria-label="${esc(en(c[1]))}">`}</td>`).join('')}<td class="bt"><button class="del" data-x="${k}" data-i="${i}" aria-label="${i+1}행 삭제">✕</button></td></tr>`).join('')}</tbody></table></div><button class="b" data-add="${k}" style="margin-top:6px">행 추가</button></div>`;
 if(o.seg)return`<fieldset class="f w"><legend>${esc(en(l))}</legend><div class="seg">${o.opt.map((x,j)=>`<label><input type="radio" name="${id}" id="${id}-${j}" data-k="${k}" value="${esc(x)}"${x===v?' checked':''}><span>${esc(en(x))}</span></label>`).join('')}</div></fieldset>`;
 if(o.opt)return`<label class="f" for="${id}"><span>${esc(en(l))}</span><select id="${id}" data-k="${k}">${opts(typeof o.opt==='function'?o.opt(s):o.opt,v,o.ph)}</select></label>`;
 return`<label class="f" for="${id}"><span title="${esc(l)}">${esc(en(l))}${o.hint?` <i>(${esc(en(o.hint))})</i>`:''}</span><span class="in"><input id="${id}" data-k="${k}" value="${esc(v)}" autocomplete="off"${/℃|^m$|mm$/.test(u)?'':' inputmode="decimal"'}>${u?`<b>${esc(en(u))}</b>`:''}</span>${refOf(1,u)?`<small class="ref" id="${id}-r">${refTx(num(v),u)}</small>`:''}</label>`}
const parse=(t,s)=>{const i={};for(const[k,,,,o]of t.in){const v=s[k];i[k]=o?.opt?v:o?.rows?v.map(r=>Object.fromEntries(o.rows.map(c=>[c[0],c[3]||typeof c[2]==='string'?r[c[0]]:num(r[c[0]])]))):num(v)/(o?.h||1)}return i};
export function runTool(t,s){try{const i=parse(t,s),miss=t.in.filter(([k,,,,o])=>!o?.opt&&!o?.rows&&!(o?.when&&!o.when(i))&&!isFinite(i[k])).map(x=>en(x[1]));const neg=t.in.filter(([k,,u,,o])=>!o?.opt&&!o?.rows&&!(o?.when&&!o.when(i))&&i[k]<0&&u&&!/℃|Pa|^m$|^K$/.test(u)).map(x=>en(x[1]));
 const r=JSON.parse(JSON.stringify(t.run(i,K)).replace(/NaN|undefined|-?Infinity/g,'–'));if(neg.length)r.chk=[['bad','0보다 작은 값: '+neg.join(', ')],...(r.chk||[])];
 if(!miss.length&&r.main.some(m=>/–/.test(m[1]))&&!(r.chk||[]).some(c=>c?.[0]==='bad'))r.chk=[['bad','이 입력으로는 결과가 나오지 않습니다. 값이 0이거나 범위를 벗어난 칸이 있는지 확인하세요.'],...(r.chk||[])];if(miss.length)r.chk=[['warn','빈 칸이나 숫자가 아닌 값: '+miss.join(', ')],...(r.chk||[])];return r}catch(e){return{main:[['결과','–','']],chk:[['bad','입력값으로는 계산할 수 없습니다. 값의 범위를 확인하세요.']]}}}
function phChart({rf,pts}){const D=REFR[rf].filter(r=>r[4][0]),w=460,h=250,hs=[...D.map(r=>r[3]),...D.map(r=>r[4][0]),...pts.map(p=>p[0])],a=Math.min(...hs)-10,b=Math.max(...hs)+15,ps=D.map(r=>r[1]),lo=Math.log(Math.min(ps[0],pts[0][1]*.8)),hi=Math.log(Math.max(ps.at(-1),pts[1][1]*1.2)),x=v=>14+(v-a)/(b-a)*(w-28),y=p=>h-26-(Math.log(p)-lo)/(hi-lo)*(h-40),L=q=>'M'+q.map(z=>x(z[0]).toFixed(1)+' '+y(z[1]).toFixed(1)).join('L');
 return`<div class="sec"><h2>P-h Diagram</h2><svg viewBox="0 0 ${w} ${h}" style="width:100%;display:block" role="img" aria-label="${esc(rf)} P-h 선도의 냉동사이클"><path d="${L(D.map(r=>[r[3],r[2]]))}" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="${L(D.map(r=>[r[4][0],r[1]]))}" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="${L([...pts,pts[0]])}Z" fill="none" stroke="var(--hot)" stroke-width="3" stroke-linejoin="round"/>${pts.map((p,i)=>`<circle cx="${x(p[0])}" cy="${y(p[1])}" r="4.5" fill="var(--hot)"/><text x="${x(p[0])+(i===0||i===1?9:-9)}" y="${y(p[1])+(i===0||i===3?16:-8)}" text-anchor="${i<2?'start':'end'}" font-size="17" font-weight="700" fill="var(--ink)">${i+1}</text>`).join('')}<text x="${w/2}" y="${h-4}" text-anchor="middle" font-size="15" font-weight="500" fill="var(--mut)">엔탈피 kJ/kg (압력은 로그 눈금)</text></svg></div>`}
function result(r){const mx=Math.max(...(r.bars||[]).map(b=>Math.max(0,b[1])),1e-9);
 return`<div class="field" aria-live="polite">${r.main.map(([l,v,u])=>`<div><small>${esc(en(l))||'&nbsp;'}</small><strong>${esc(en(v))}<em>${esc(en(u))}</em></strong>${refOf(v,u)?`<i class="ref">${refTx(v,u)}</i>`:''}</div>`).join('')}${sum(r.chk)}</div>${chkList(r.chk)}<!--next-->
 ${r.rows?.length?`<div class="kv">${r.rows.map(([l,v,u])=>`<div><span title="${esc(l)}">${esc(en(l))}</span><b>${esc(en(v))} <i>${esc(en(u))}</i>${refOf(v,u)?` <small class="ref">${refTx(v,u)}</small>`:''}</b></div>`).join('')}</div>`:''}
 ${r.bars?`<div class="sec"><h2>${en('부하 구성')}</h2><div class="bars">${r.bars.map(([l,v,t])=>`<div><span>${esc(en(l))}</span><u style="width:${Math.max(0,v)/mx*100}%"></u><b>${esc(t)}</b></div>`).join('')}</div></div>`:''}${r.ph?phChart(r.ph):''}
 ${r.tbl?`<div class="sec"><h2>${esc(r.tbl.name||'비교표')}</h2>${table(r.tbl)}</div>`:''}${r.steps?.length?`<div class="sec"><h2>${en('계산 과정')}</h2><ol class="steps">${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div>`:''}`}
// 도구 사이 값 넘기기와 함께 쓰는 도구
const A1=x=>({q:x.q,qu:'CMH'});
const kcalOf=x=>Number.isFinite(x.kw)?Math.round(x.kw*E.KCAL):null;
const GO={dryroom:[['duct','덕트 치수로',A1]],'dry-coil':[['pipe','냉수 배관으로',x=>({by:'부하',kw:kcalOf(x)})]],'dry-moist':[['dry-people','허용 인원으로',x=>({q:x.q})]],load:[['duct','덕트 치수로',A1],['ehp','실외기 용량으로',x=>({by:'kcal/h',l:kcalOf(x)}),s=>s.mode==='냉방']],ventilation:[['duct','덕트 치수로',A1]],mixing:[['coil','코일 능력으로',x=>({...A1(x),at:x.t,ak:'상대습도 %',ax:x.rh})]],coil:[['pipe','냉수 배관으로',x=>({by:'부하',kw:kcalOf(x)})]],fan:[['current','전동기 전류로',x=>({by:'전동기 출력',kw:x.kw})]],head:[['current','전동기 전류로',x=>({by:'전동기 출력',kw:x.kw})]],current:[['cable','케이블 선정으로',x=>({I:x.I,V:x.V,ph:x.ph,pf:x.pf})],['vdrop','전압강하로',x=>({I:x.I,V:x.V,ph:x.ph,pf:x.pf})]],demand:[['energy','전기요금으로',x=>({kw:x.kw})]],'cooling-tower':[['pipe','냉각수 배관으로',x=>({by:'유량',q:x.lpm,qu:'LPM'})]]};
const REL={dryroom:['dry-moist','dry-people','dry-rotor','dry-coil'],'dry-moist':['dryroom','dry-people','dry-dp','pressure'],'dry-people':['dry-moist','dryroom'],'dry-rotor':['dry-coil','dryroom','steam'],'dry-coil':['dry-rotor','ehp','pipe'],'dry-dp':['dry-moist','humidity'],enthalpy:['humidity','mixing','coil'],humidity:['enthalpy','dewpoint','vpd'],mixing:['coil','economizer','heat-recovery'],vpd:['humidity','humidifier','dewpoint'],climate:['load','humidifier','insulation'],load:['climate','ventilation','duct','ehp'],ventilation:['load','duct','hood'],hood:['duct','fan','ventilation'],coil:['mixing','pipe','humidifier'],humidifier:['climate','coil','steam'],economizer:['mixing','heat-recovery','coil'],'heat-recovery':['economizer','ventilation','load'],'heat-exchanger':['pipe','cooling-tower','boiler'],duct:['fan','ventilation','insulation'],fan:['duct','affinity','current'],current:['cable','vdrop','demand'],cable:['breaker','vdrop','current'],breaker:['cable','wire-color'],vdrop:['cable','current'],'wire-color':['breaker','cable'],demand:['current','energy'],energy:['demand','affinity'],affinity:['fan','head'],pipe:['head','pipe-spec','expansion-tank'],head:['pipe','npsh','affinity','current'],npsh:['head','cooling-tower'],'pipe-spec':['pipe','insulation'],'expansion-tank':['pipe','boiler'],ehp:['load','refrigeration'],refrigeration:['ehp','cooling-tower'],'cooling-tower':['pipe','npsh'],boiler:['steam','expansion-tank'],steam:['condensate','steam-table','boiler'],condensate:['steam','steam-table'],'steam-table':['steam','boiler'],dewpoint:['insulation','u-value'],insulation:['dewpoint','pipe-spec'],'u-value':['dewpoint','load'],pressure:['cleanroom','duct'],cleanroom:['pressure','fan'],'units-rt':['units-flow','units-static','units-pressure','units'],'units-flow':['units-rt','units-static','units-pressure','units'],'units-static':['units-flow','units-pressure','units'],'units-pressure':['units-static','units-rt','units'],units:['units-rt','units-flow','units-static']};
// 입력칸이 많은 도구는 묶음 제목을 붙인다: 도구 id → [[묶음 이름, 칸 키들], ...]
const GRP={dryroom:[['실 조건','A H t dp'],['외기조건','bz city ot owb wt'],['수분 발생','N act ad adp door pm etc'],['현열과 환기횟수','env eq ts nm'],['배기와 양압','ex dP lk fa'],['제습기 조건','sdp way tp rc pg rr tr cy v mg']],
 'dry-moist':[['목표 조건','dp sdp V'],['사람','N mo act g'],['도어','ad adp dP door'],['공정과 여유','pm etc']],
 'dry-rotor':[['로터','mode q v D sec'],['공기 상태','ti xi xo ts'],['재생','cy rr tr ta tw mg']],
 'dry-coil':[['외기 예냉','bz city ot owb oa tp rh nc'],['환기 예냉','ra rt rp'],['후냉각','sq to ts mg']],
 load:[['기본 조건','mode use bz city A H'],['실내·외기 조건','rt rrh ht hrh ot owb wt wrh'],['내부 발열과 외피','den act lt eq U Ae sol'],['외기량과 여유','rp ra inf dt mg']],
 cable:[['부하와 차단기','ph V I mg pf'],['포설 조건','L ly ta gr pl lim']],
 humidifier:[['외기조건','bz city q qu'],['공기 상태','at ak ax bt bk bx'],['장비 조건','mg eff alt']],
 ehp:[['부하','by A u l lw'],['능력 보정','hk fl ft mg'],['실내기와 냉매','idu ref rv']],
 insulation:[['보온 대상','sh pp nm tf'],['주위 조건','ta rh'],['보온재','m k em wv mg thk']],
 'heat-exchanger':[['계산 방식','un fl'],['고온측','h1 h2 gh'],['저온측','c1 c2 gc'],['비열과 전열면','cph cpc uo U Ar ff']]};
const grouped=(t,F,f)=>{const g=GRP[t.id];if(!g)return F.map(f).join('');let last='';return F.map(x=>{const h=g.find(q=>q[1].split(' ').includes(x[0]))?.[0]||last,o=h!==last?`<h3 class="gh w">${h}</h3>`:'';last=h;return o+f(x)}).join('')};
const tool=id=>TOOLS.find(t=>t.id===id);
// 다른 도구나 링크에서 받은 값 가운데 이 도구에 있는 칸만 받아들인다
function take(t,q){const o={};if(!q||typeof q!=='object')return o;for(const[k,,,,p]of t.in){const v=q[k];if(v==null)continue;if(p?.rows){if(Array.isArray(v)&&v.length&&v.length<=60)o[k]=v.map(r=>Object.fromEntries(p.rows.map(c=>[c[0],String(r?.[c[0]]??'').slice(0,60)])))}else if(typeof v!=='object')o[k]=typeof v==='number'?v:String(v).slice(0,60)}
 for(const[k,,,d,p]of t.in)if(Array.isArray(p?.opt)&&k in o&&!p.opt.includes(o[k]))o[k]=d;return o}
export const openTool=(id,q)=>{const t=tool(id);local.set('t.'+id,{...defs(t),...stored(t),...take(t,q)});location.hash='t-'+id};
let cur=null;
function toolPage(t,q){if(q){let v=null;try{v=JSON.parse(q)}catch{}if(v)local.set('t.'+t.id,{...defs(t),...up(t,{...take(t,v),...(v._u?{_u:1}:{})},true)});history.replaceState(null,'','#t-'+t.id)}
 const s=cur={t,s:{...defs(t),...stored(t)}}.s,nt=NOTES.filter(x=>x[3].includes(t.id)),cat=CATS.find(c=>c[0]===t.cat);
 const vis=()=>{const i=parse(t,s);return t.in.filter(([,,,,o])=>!(o?.when&&!o.when(i)))};
 const flat=r=>[[t.name,today()],[],['입력'],...vis().flatMap(([k,l,u,,o])=>o?.rows?[[l],o.rows.map(c=>c[1]),...s[k].map(q=>o.rows.map(c=>q[c[0]]))]:[[l,s[k],u]]),[],['결과'],...refRows([...r.main,...(r.rows||[])]),[],['계산 과정'],...(r.steps||[]).map(x=>[x]),...(r.tbl?[[],r.tbl.head,...r.tbl.rows]:[])];
 const srcs=r=>r.src||r.x?.src||[];
 const xl=()=>{const r=runTool(t,s),V=vis();save(t.name.replace(/[^\w가-힣]+/g,'_').replace(/_$/,'')+'_계산서.xlsx',toolBook({title:t.name+' 계산서',desc:t.desc,date:today(),inputs:V.filter(x=>!x[4]?.rows).map(([k,l,u])=>[l,s[k],u]),result:fill(refRows([...r.main.map(m=>[...m,1]),...(r.rows||[])])),checks:(r.chk||[]).filter(Boolean),steps:r.steps||[],src:srcs(r),lists:V.filter(x=>x[4]?.rows).map(([k,l,,,o])=>({name:l,head:o.rows.map(c=>c[1]),rows:s[k].map(q=>o.rows.map(c=>q[c[0]]))})),tbl:r.tbl}))};
 // 이름이 빈 결과는 바로 위 항목의 단위만 다른 값이다
 const fill=a=>{let p='';return a.map(x=>{if(x[0])p=x[0];return[x[0]||p,...x.slice(1)]})};
 main.innerHTML=`<p class="crumb"><a href="#tools">${en('전체 도구')}</a><span><a href="#c-${cat[0]}">${esc(en(cat[1]))}</a></span></p><div class="head"><div><h1>${esc(en(t.name))}</h1><p>${esc(t.desc)}</p></div><div class="btns"><button class="b p" data-a="xlsx">Excel 저장</button><button class="b" data-a="save">기록 저장</button></div></div><div class="tool"><div><form class="form" id="form"></form><div class="btns sub"><button class="b" data-a="reset">처음 값으로</button><button class="b" data-a="link">링크 복사</button><button class="b" data-a="copy">표 복사</button></div>${t.tip?`<p class="sec mut">${esc(t.tip)}</p>`:''}</div><div class="res" id="res"></div></div>
 ${nt.length?`<section class="sec more"><h2>${en('실무 확인사항')}</h2>${nt.map(x=>`<div><h3>${esc(x[1])}</h3><ul>${x[2].map(y=>`<li>${esc(y)}</li>`).join('')}</ul></div>`).join('')}</section>`:''}
 <section class="sec"><h2>${en('함께 쓰는 도구')}</h2><div class="cards">${(REL[t.id]||[]).map(tool).map(card).join('')}</div></section>`;
 const form=()=>{const i=parse(t,s);$('#form').innerHTML=grouped(t,t.in.filter(x=>!(x[4]?.when&&!x[4].when(i))),x=>field(x,s))},out=()=>{const r=runTool(t,s),g=(GO[t.id]||[]).filter(x=>r.x&&Object.values(x[2](r.x)).every(v=>v!=null&&v!=='')&&(!x[3]||x[3](s))),S=srcs(r),num1=x=>typeof x==='number'&&isFinite(x),ok=r.x?.pts?.length&&r.x.pts.every(p=>num1(p[1])&&num1(p[2]));$('#res').innerHTML=result(r).replace('<!--next-->',(ok||g.length)?`<div class="btns nx">${ok?`<button class="b" data-ch="1">→ ${en('습공기선도')}</button>`:''}${g.map((x,i)=>`<button class="b" data-go="${i}">→ ${en(tool(x[0]).name)}</button>`).join('')}</div>`:'')+(S.length?`<div class="sec src"><h2>${en('근거')}</h2>${S.map(x=>`<p>${esc(x)}</p>`).join('')}${/고시|TAC/.test(S[0])?`<p><a href="${LAW.url}" target="_blank" rel="noopener">고시 원문</a><a href="${PAPER.url}" target="_blank" rel="noopener">TAC 자료 원문</a></p>`:''}</div>`:'');local.set('t.'+t.id,s)};
 form();out();$('#form').onsubmit=e=>e.preventDefault();
 main.oninput=e=>{const d=e.target.dataset;if(d.r){s[d.r][d.i][d.c]=e.target.value;return out()}if(!d.k)return;const o=t.in.find(x=>x[0]===d.k)[4];s[d.k]=e.target.value;if(o?.opt){o.fill?.(e.target.value,s);const f=e.target.id;form();$('#'+f)?.focus()}const w=$('#i-'+d.k+'-r');if(w)w.textContent=refTx(num(s[d.k]),t.in.find(x=>x[0]===d.k)[2]);out()};
 main.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.add){const o=t.in.find(x=>x[0]===d.add)[4];s[d.add].push(s[d.add].length?{...s[d.add].at(-1)}:Object.fromEntries(o.rows.map((c,j)=>[c[0],o.init[0][j]])));form();out()}if(d.x){s[d.x].splice(+d.i,1);form();out()}
  if(d.ch){openChart(runTool(t,s).x);location.hash='chart';toast('선도에 표시했습니다. 실행 취소로 이전 선도로 돌아갑니다.')}
  if(d.go){const X=runTool(t,s).x,g=GO[t.id].filter(x=>Object.values(x[2](X)).every(v=>v!=null&&v!=='')&&(!x[3]||x[3](s)))[+d.go];openTool(g[0],g[2](X))}
  if(d.a==='reset'){Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,JSON.parse(JSON.stringify(defs(t))));form();out();toast('처음 값으로 되돌렸습니다.')}
  if(d.a==='copy')copy(flat(runTool(t,s)).map(r=>r.join('\t')).join('\n'));if(d.a==='xlsx')xl();
  if(d.a==='link'){const f=defs(t),o=Object.fromEntries(Object.entries(s).filter(([k,v])=>k==='_u'||JSON.stringify(v)!==JSON.stringify(f[k])));copy((window.claude||location.protocol==='file:'?'https://jisang-ai.github.io/hvacdesk/':location.href.split('#')[0])+'#t-'+t.id+'?'+encodeURIComponent(JSON.stringify(o)),'입력값이 담긴 링크를 복사했습니다. 다른 기기에서 열면 같은 값이 나옵니다.')}
  if(d.a==='save'){const r=runTool(t,s);put('calcs',uid(),{tool:t.id,name:t.name,memo:'',at:today(),ts:Date.now(),s,out:r.main.map(m=>m.filter(x=>typeof x==='string'&&x).join(' ')).join(', ')});toast('기록에 저장했습니다.')}}}

/* 첫 화면: 메뉴만 보인다 */
const tile=(h,l,d)=>`<a class="card tile" href="#${h}"><b>${en(l)}</b><span>${d}</span></a>`;
function homePage(){main.innerHTML=`<div class="head"><div><h1>설비 설계검토 노트</h1><p>필요한 메뉴를 골라 들어가세요.</p></div></div>
 <section><h2>계산 도구</h2><div class="cards">${tile('chart','습공기선도','공기 상태점과 공정을 선도에 그리기')}${CATS.map(([id,l,d])=>tile('c-'+id,l,d)).join('')}</div></section>
 <section class="sec"><h2>검토와 기록</h2><div class="cards">${tile('review','설계검토','프로젝트별 점검표와 검토의견서')}${tile('saved','기록·메모','저장한 계산, 현장 메모, 백업')}${tile('base','기준값','판정 기준과 상수 고치기')}${tile('tools','전체 도구','이름으로 찾기, 한눈에 보기')}</div></section>`}
function catPage([id,l,d]){main.innerHTML=`<p class="crumb"><a href="#home">처음</a></p><div class="head"><div><h1>${en(l)}</h1><p>${d}</p></div></div><div class="cards">${id==='air'?tile('chart','습공기선도','공기 상태점과 공정을 선도에 그리기'):''}${TOOLS.filter(t=>t.cat===id).map(card).join('')}</div>`}

/* 전체 도구 */
const card=t=>`<a class="card" href="#t-${t.id}"><b>${esc(en(t.name))}</b><span>${esc(t.desc)}</span></a>`;
function toolsPage(){main.innerHTML=`<div class="head"><div><h1>${en('전체 도구')}</h1><p>설계 순서대로 묶었습니다. 결과는 다음 도구나 습공기선도로 바로 넘길 수 있습니다.</p></div></div><label class="f" style="max-width:420px"><span>도구 찾기</span><input class="t" type="search" id="tq" placeholder="예: 덕트, duct, NPSH, 양정" autocomplete="off"></label><div id="tl"></div>`;
 const L=q=>{const w=q.trim().toLowerCase().split(/\s+/),h=CATS.map(([id,l,d])=>{const T=TOOLS.filter(t=>t.cat===id&&w.every(x=>(t.name+eng(t.name)+t.desc+l+eng(l)).toLowerCase().includes(x)));return T.length?`<section class="sec"><h2>${en(l)}</h2><p class="mut" style="margin:-6px 0 12px">${d}</p><div class="cards">${T.map(card).join('')}</div></section>`:''}).join('');$('#tl').innerHTML=h||'<p class="sec">맞는 도구가 없습니다. 다른 낱말로 찾아보세요.</p>'};L('');main.oninput=e=>{if(e.target.id==='tq')L(e.target.value)}}

/* 기준값 */
function basePage(){const g=[...new Set(K0.map(k=>k[1]))],pc=k=>k.unit==='비율'?100:1,sh=(k,v)=>v==null?'':E.R1(v*pc(k),6);
 main.innerHTML=`<div class="head"><div><h1>${en('기준값')}</h1><p>도구와 설계검토의 판정이 모두 이 값을 씁니다. 고치면 바로 반영됩니다. 기준을 벗어나면 부적합, 참고를 벗어나면 확인으로 표시됩니다.</p></div><button class="b p" data-a="xlsx">Excel 저장</button></div>${g.map(x=>`<section class="sec"><h2>${en(x)}</h2><div class="scroll rows"><table><thead><tr>${['항목','값·하한','상한','단위','성격','메모'].map(x=>`<th scope="col">${en(x)}</th>`).join('')}<th><span class="sr">되돌리기</span></th></tr></thead><tbody>${Object.values(K).filter(k=>k.g===x).map(k=>`<tr id="k-${k.id}"><td class="wide" style="min-width:210px;padding:6px 8px">${esc(en(k.name))}</td><td data-l="값·하한" style="width:110px"><input id="lo-${k.id}" data-id="${k.id}" data-w="lo" value="${sh(k,k.lo)}" aria-label="${esc(k.name)} 하한"></td><td data-l="상한" style="width:110px">${k.kind==='상수'?'':`<input id="hi-${k.id}" data-id="${k.id}" data-w="hi" value="${sh(k,k.hi)}" aria-label="${esc(k.name)} 상한">`}</td><td style="text-align:left;padding:6px 8px;white-space:nowrap">${k.unit==='비율'?'%':esc(en(k.unit))}</td><td style="text-align:left;padding:6px 8px;white-space:nowrap">${k.kind}</td><td style="text-align:left;padding:6px 8px;min-width:220px;font-size:13px" class="mut wide">${esc(k.memo)}</td><td class="bt">${k.mod?`<button class="b x" data-r="${k.id}">되돌리기</button>`:''}</td></tr>`).join('')}</tbody></table></div></section>`).join('')}<section class="sec"><h2>업데이트 기록</h2><div class="list">${LOG.map(l=>`<div><b>v${l[0]}</b><span class="mut">${l[1]}</span><span style="flex:1 1 300px">${esc(l[2])}</span></div>`).join('')}</div></section>`;
 main.onchange=e=>{const{id,w}=e.target.dataset;if(!id)return;const k=K[id],v=e.target.value.trim()===''?null:num(e.target.value)/pc(k);if((v!==null&&!isFinite(v))||(k.kind==='상수'&&!(v>0))){toast('숫자를 넣으세요.');e.target.value=sh(k,k[w]);return}put('consts',id,{lo:w==='lo'?v:k.lo,hi:w==='hi'?v:k.hi});loadK();const y=scrollY;basePage();scrollTo(0,y);toast('기준값을 바꿨습니다.')};
 main.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.r){del('consts',b.dataset.r);if(b.dataset.r==='q_m2')del('consts','w_m2');loadK();const y=scrollY;basePage();scrollTo(0,y)}if(b.dataset.a){const h=['분류','항목','하한','상한','단위','성격','메모'].map(en),R=Object.values(K).map(k=>[en(k.g),en(k.name),sh(k,k.lo),sh(k,k.hi),k.unit==='비율'?'%':en(k.unit),k.kind,k.memo]);save('기준값.xlsx',book([{name:en('기준값'),land:true,head:4,cols:[16,46,11,11,13,12,52],rows:[[c('설계검토 기준값','title',7)],[c('저장일 '+today(),'note',7)],[],...grid(h,R)]}]))}}}

let edit=null;
export function armed(b){if(b.dataset.y)return true;b.dataset.y=1;const t=b.textContent;b.textContent='한 번 더 누르면 삭제';b.classList.add('bad');setTimeout(()=>{delete b.dataset.y;b.textContent=t;b.classList.remove('bad')},3000);return false}

/* 계산 기록 */
const BK=['projects','calcs','memos','consts'];
function savedPage(){const L=all('calcs').sort((a,b)=>b.ts-a.ts),M=all('memos').sort((a,b)=>b.ts-a.ts);main.innerHTML=`<div class="head"><div><h1>${en('기록·메모')}</h1><p>도구에서 저장한 입력과 결과입니다. 열면 그때 입력으로 다시 계산합니다.${STATIC?' 기록은 이 기기에만 남으니 가끔 전체 백업을 받아 두고, 다른 기기로는 그 파일로 옮기세요.':''}</p></div><div class="btns">${state.login?'<a class="b p" href="/login">동기화 로그인</a>':''}<button class="b" data-bk="1">전체 백업</button><label class="b" for="bkf">백업 불러오기</label><input type="file" id="bkf" class="sr" accept=".json,application/json"></div></div><div class="list">${L.map(c=>`<div><div style="flex:1 1 340px"><h3>${esc(en(c.name))}</h3><p class="num">${esc(c.out)}</p><p class="mut" style="font-size:13px">${esc(c.at)}</p></div><label class="f" style="flex:0 1 240px"><span class="sr">메모</span><input class="t" id="cm-${c.id}" data-m="${c.id}" value="${esc(c.memo)}" placeholder="현장·계통 이름"></label><div class="btns"><button class="b" data-o="${c.id}">열기</button><button class="b x" data-d="${c.id}">삭제</button></div></div>`).join('')||'<p class="mut">아직 저장한 계산이 없습니다. 도구에서 기록 저장을 누르면 여기에 모입니다.</p>'}</div>
 <section class="sec"><h2>메모</h2><form id="mf" class="form"><label class="f"><span>제목</span><input class="t" id="m-t" maxlength="80"></label><label class="f"><span>분류</span><select id="m-c">${opts([...CATS.map(c=>c[1]),'기타'],'')}</select></label><label class="f w"><span>내용</span><textarea class="t" id="m-b"></textarea></label><div class="w btns"><button class="b p" type="submit">메모 저장</button>${edit?'<button class="b" type="button" data-a="mc">취소</button>':''}</div></form><div class="list" style="margin-top:14px">${M.map(m=>`<div><div style="flex:1 1 320px"><h3>${esc(m.t)}</h3><p class="mut" style="font-size:13px">${esc(en(m.c))}, ${esc(m.at)}</p><p class="pre">${esc(m.b)}</p></div><div class="btns"><button class="b" data-e="${m.id}">고치기</button><button class="b x" data-dm="${m.id}">삭제</button></div></div>`).join('')||'<p class="mut">저장한 메모가 없습니다. 현장에서 확인한 값이나 회의 결정사항을 적어 두세요.</p>'}</div></section>`;
 const dr=edit?{...get('memos',edit),id:edit}:local.get('draft',{});if(dr){$('#m-t').value=dr.t||'';$('#m-b').value=dr.b||'';if(dr.c)$('#m-c').value=dr.c}
 $('#mf').onsubmit=e=>{e.preventDefault();const t=$('#m-t').value.trim(),b=$('#m-b').value.trim();if(!t&&!b)return toast('제목이나 내용을 넣으세요.');put('memos',edit||uid(),{t:t||'제목 없음',c:$('#m-c').value,b,at:today(),ts:Date.now()});edit=null;local.set('draft',{});savedPage();toast('메모를 저장했습니다.')};
 main.oninput=e=>{if(/^m-/.test(e.target.id)&&!edit)local.set('draft',{t:$('#m-t').value,b:$('#m-b').value,c:$('#m-c').value});const m=e.target.dataset.m;if(m)put('calcs',m,{...get('calcs',m),memo:e.target.value})};
 $('#bkf').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());if(j.app!=='hvnote')throw 0;let n=0;for(const c of BK)for(const[id,v]of Object.entries(j[c]||{}))if(/^[\w-]{1,64}$/.test(id)&&v&&typeof v==='object'&&!get(c,id)){put(c,id,v);n++}loadK();savedPage();toast(n?`${n}건을 불러왔습니다.`:'새로 불러올 기록이 없습니다.')}catch{toast('백업 파일을 읽지 못했습니다.')}};
 main.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.a==='mc'){edit=null;savedPage()}if(d.e){edit=d.e;savedPage();$('#mf').scrollIntoView();$('#m-b').focus()}if(d.dm&&armed(b)){del('memos',d.dm);savedPage()}if(b.dataset.bk){const o={app:'hvnote'};for(const c of BK)o[c]=Object.fromEntries(all(c).map(({id,...v})=>[id,v]));save(`설계검토노트_백업_${today()}.json`,new Blob([JSON.stringify(o)],{type:'application/json'}));return}if(b.dataset.o){const c=get('calcs',b.dataset.o);local.set('t.'+c.tool,c.s);location.hash='t-'+c.tool}if(b.dataset.d&&armed(b)){del('calcs',b.dataset.d);savedPage()}}}

/* 라우터 */
let lastH=null;
function go(){let[h,...qq]=location.hash.slice(1).split('?');h||='home';if(h==='library')h='saved';let q=qq.join('?');try{q=decodeURIComponent(q)}catch{q=''}main.oninput=main.onclick=main.onchange=null;main.onpointerup=null;
 if(h.startsWith('t-')){const t=TOOLS.find(t=>t.id===h.slice(2));t?toolPage(t,q):toolsPage()}else if(h.startsWith('c-')&&CATS.some(c=>c[0]===h.slice(2)))catPage(CATS.find(c=>c[0]===h.slice(2)));else if(h==='tools')toolsPage();else if(h==='review')reviewList(main,K);else if(h.startsWith('review-'))reviewPage(main,K,h.slice(7));else if(h==='base')basePage();else if(h==='saved')savedPage();else if(h==='chart')chartPage(main);else homePage();
 nav($('#find').value);drawer(false);const tb=h.startsWith('review')?'review':/^[tc]-/.test(h)?'tools':h;$$('#tab>*').forEach(a=>{const on=a.getAttribute('href')==='#'+tb;on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});if(lastH!==null&&lastH!==h&&!(lastH.startsWith('review-')&&h.startsWith('review-')&&lastH.split('-')[1]===h.split('-')[1])){scrollTo(0,0);main.tabIndex=-1;main.focus({preventScroll:true})}lastH=h}
addEventListener('hashchange',go);
onStore((c,remote)=>{if(c==='needlogin'){nav($('#find').value);if(location.hash==='#saved')savedPage();return}if(c==='login'){toast('로그인이 만료되었습니다. 메뉴에서 동기화 로그인을 누르세요.');nav($('#find').value);return}if(c==='status'){if(state.err)toast('저장소에 연결하지 못해 이 브라우저에 보관 중입니다.');return}if(c==='consts')loadK();const h=location.hash.slice(1)||'home',a=document.activeElement,typing=a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&main.contains(a);if(remote&&!typing&&((c==='projects'&&h.startsWith('review'))||(/calcs|memos/.test(c)&&h==='saved')||(c==='consts'&&!/^(home|chart|tools|saved|c-)/.test(h))))go()});
// 새 버전 게시 때 입력 유지: 모든 입력은 바뀌는 즉시 local 저장소에 적고, 스크롤만 넘긴다
pwa();const hot=window.claude?.hot;hot?.snapshot?.(()=>({y:scrollY}));
go();
hot?.ready?.(d=>{if(d?.y)scrollTo(0,d.y)});
connect();
