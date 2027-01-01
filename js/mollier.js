// 몰리에르(P-h) 선도: 냉동사이클 그리기, 현장 측정값 진단, 기준 조건·냉매별 비교
import * as F from './ph.js';
import {n} from './tools.js';
import {KCAL} from './engine.js';
import {local} from './store.js';
import {esc,$,save,num,toast,today} from './ui.js';
import {svgPng} from './chart.js';
import {book,c as cl,grid} from './xls.js';
const D0={mode:F.MODE[0],cyc:F.CYC[0],rf:'R410A',te:7,tc:47,she:5,shp:3,sc:5,dpe:1,dpc:1,pm:'',q:24000,ei:70,em:90,ev:85,ps:.85,pd:2.7,ts:12,td:80,tl:38,ta:33,kw:'',ln:{t:true,s:true,x:true,v:false}};
const PRE={'에어컨 (R410A)':{},'냉장 (R404A, 증발 −10 ℃)':{rf:'R404A',te:-10,tc:45,q:10000},'냉동 (R404A, 증발 −35 ℃, 이코노마이저)':{rf:'R404A',te:-35,tc:42,q:10000,cyc:F.CYC[2]},'칠러 (R134a)':{rf:'R134a',te:3,tc:38,q:300000,ei:78,shp:0},'히트펌프 난방 (R32)':{rf:'R32',te:-5,tc:45,q:20000},'암모니아 냉동 (2단)':{rf:'R717 (암모니아)',te:-35,tc:35,q:200000,cyc:F.CYC[1],shp:0,ei:75},'현장 측정 점검 (R410A)':{mode:F.MODE[1]}};
let S={...D0,...local.get('ph',{})};if(!F.RFS.includes(S.rf))S=D0;
const TX=new Set(['mode','cyc','rf','ln','base','open']),I=s=>Object.fromEntries(Object.entries(s).map(([k,v])=>[k,TX.has(k)?v:num(v)])),keep=()=>local.set('ph',S);
const MD=()=>S.mode===F.MODE[1],G=p=>p-F.ATM,mp=p=>n(G(p),3);
let ro,geo,probe=null,R,B;
const run=()=>{R=F.cycle(I(S));B=S.base?F.cycle(I(S.base)):null;if(B?.err)B=null};
/* ── 선도 ── */
const nice=(r,a)=>a.find(s=>r/s<=8)??a.at(-1);
function body(w,h,cp='pc',r=R,b=B){const rg=F.range(S.rf),small=w<560,ok=r&&!r.err,P=ok?r.P.map(x=>x[2]):[],all=[...P,...(b&&S.base.rf===S.rf?b.P.map(x=>x[2]):[])];
 const sat0=F.hLiq(S.rf,-20),hg=F.gas(S.rf,F.pDew(S.rf,0),0).h;const H=all.length?all.map(x=>x.h):[sat0,hg+60],pr=all.length?all.map(x=>x.p):[F.pDew(S.rf,-20),F.pDew(S.rf,45)],sp=Math.max(...H)-Math.min(...H);
 const hs=nice(sp*1.45,[20,50,100,200,500]),h0=Math.floor((Math.min(...H)-sp*.24)/hs)*hs,h1=Math.ceil((Math.max(...H)+sp*.14)/hs)*hs,pa=Math.max(rg.p0,Math.min(...pr)*.55),pb=Math.max(rg.pc*1.12,Math.max(...pr)*1.3);
 const L=small?40:58,Rr=14,T=small?22:16,Bm=42,x=v=>L+(v-h0)/(h1-h0)*(w-L-Rr),y=p=>T+(Math.log(pb/p))/Math.log(pb/pa)*(h-T-Bm);geo={h:X=>h0+(X-L)/(w-L-Rr)*(h1-h0),p:Y=>pb*Math.exp(-(Y-T)/(h-T-Bm)*Math.log(pb/pa)),x,y,L,T,w:w-Rr,b:h-Bm};
 const path=(a,c,sw=1,d='')=>{a=a.filter(q=>isFinite(q[0])&&isFinite(q[1]));return a.length>1?`<path d="M${a.map(([u,v])=>x(u).toFixed(1)+' '+y(v).toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"${d&&` stroke-dasharray="${d}"`}/>`:''};
 const used=(ok?r.P:[]).map(z=>[x(z[2].h)-16,y(z[2].p)-24,x(z[2].h)+16,y(z[2].p)+24]);
 const tx=(u,v,s,c,an='middle')=>{const X=x(u),Y=y(v),q=String(s).length*3.6+3,b=[X-q,Y-12,X+q,Y+4],free=X>L+14&&X<w-Rr-14&&Y>T+10&&Y<h-Bm-4&&!used.some(z=>z[0]<b[2]&&z[2]>b[0]&&z[1]<b[3]&&z[3]>b[1]);if(free)used.push(b);return free?`<text class="hl" x="${X.toFixed(1)}" y="${Y.toFixed(1)}" text-anchor="${an}" style="fill:${c}">${s}</text>`:''};
 let o=`<defs><clipPath id="${cp}"><rect x="${L}" y="${T}" width="${w-L-Rr}" height="${h-T-Bm}"/></clipPath></defs>`,c='',t='';
 for(let v=h0;v<=h1;v+=hs)o+=path([[v,pa],[v,pb]],'var(--line)')+`<text class="ax" x="${x(v)}" y="${h-Bm+17}" text-anchor="middle">${v}</text>`;
 for(const k of[.01,.1,1,10])for(const m of[1,2,3,5,7]){const v=k*m;if(v<pa||v>pb)continue;const lab=m<3||m===5||pb/pa<12;o+=path([[h0,v],[h1,v]],'var(--line)',lab?1:.5)+(lab?`<text class="ax" x="${L-6}" y="${y(v)+4}" text-anchor="end">${+v.toFixed(3)}</text>`:'')}
 // 압력 눈금 사이를 따라 포화선
 const Tt=[];for(let q=rg.t0;q<=rg.t1;q+=1)Tt.push(q);const lq=[...Tt.map(q=>[F.hLiq(S.rf,q),F.pBub(S.rf,q)]),...rg.dome.map(d=>[d[2],d[1]])],vp=[...Tt.map(q=>{const p=F.pDew(S.rf,q);return[F.gas(S.rf,p,0)?.h,p]}),...rg.dome.map(d=>[d[3],d[0]])];
 const ps=[];for(let i=0;i<=36;i++)ps.push(pa*Math.pow(Math.min(pb,rg.p1)/pa,i/36));const on={...D0.ln,...S.ln};
 if(on.x)for(let q=.2;q<.9;q+=.2){const a=Tt.map(z=>{const p=F.pDew(S.rf,z),tb=F.tBub(S.rf,p),hf=F.hLiq(S.rf,tb),g=F.gas(S.rf,p,0)?.h;return[hf+(g-hf)*q,p]});c+=path(a,'var(--wbl)',.8,'5 4');const m=a.find(z=>z[1]>pa*1.18);if(m&&isFinite(m[0]))t+=tx(m[0],m[1],'x '+q.toFixed(1),'var(--wbl)')}
 const top=F.range(S.rf).t1,dt=small?40:20;
 if(on.t)for(let q=Math.ceil(rg.t0/dt)*dt;q<=200;q+=dt){if(q<=top){const pd=F.pDew(S.rf,q),pb_=F.pBub(S.rf,q),hl=F.hLiq(S.rf,q),g=F.gas(S.rf,pd,0)?.h;c+=path([[hl,pb],[hl,pb_],[g,pd]],'var(--hl)',.8);t+=tx(hl,pb*.9,q+'°','var(--hl)')}
  const a=ps.map(p=>{const z=F.gasT(S.rf,p,q);return[z?.h??NaN,p]}).filter(z=>isFinite(z[0]));if(q<=top&&a.length)a.push([F.gas(S.rf,F.pDew(S.rf,q),0)?.h,F.pDew(S.rf,q)]);c+=path(a,'var(--hl)',.8);if(a.length>2){const m=a.find(z=>z[1]>pa*1.1)||a[0];if(q>top||x(m[0])>x(hg))t+=tx(m[0],m[1],q+'°','var(--hl)')}}
 const g0=F.gas(S.rf,F.pDew(S.rf,Math.max(rg.t0,-40)),0).s,ds=S.rf.startsWith('R717')?.4:S.rf.startsWith('R290')?.2:.1;
 if(on.s)for(let q=Math.floor((g0-1)/ds)*ds;q<g0+3;q+=ds){const a=ps.map(p=>{const z=F.gasS(S.rf,p,q);return[z?.h??NaN,p]}).filter(z=>isFinite(z[0])&&z[0]<h1+sp);if(a.length<3)continue;c+=path(a,'var(--rh)',.8);const m=a.filter(z=>z[1]<pb*.5&&z[0]<h1-(h1-h0)*.03).at(-1);if(m)t+=tx(m[0],m[1],'s '+q.toFixed(1),'var(--rh)')}
 if(on.v)for(const v of[.005,.01,.02,.05,.1,.2,.5,1]){const a=ps.map(p=>{const g=F.gas(S.rf,p,0);if(!g||g.v>v)return[NaN,p];let u=0,k=200;if((F.gas(S.rf,p,k)?.v??9)<v)return[NaN,p];for(let i=0;i<24;i++){const m=(u+k)/2;(F.gas(S.rf,p,m)?.v??9)<v?u=m:k=m}return[F.gas(S.rf,p,u)?.h??NaN,p]}).filter(z=>isFinite(z[0]));c+=path(a,'var(--vl)',1,'2 4');const m=a.filter(z=>z[0]<h1-(h1-h0)*.06).at(0);if(m&&a.length>2)t+=tx(m[0],m[1]*1.02,'v '+v,'var(--vl)')}
 c+=path([...lq,...vp.reverse()],'var(--ink)',small?2.6:2.2);
 if(b&&S.base.rf===S.rf){c+=path(b.ring,'var(--mut)',2.4,'7 5');if(b.br)c+=path(b.br,'var(--mut)',1.6,'7 5')}
 if(ok){if(r.br)c+=path(r.br,'var(--cold)',2,'6 4');const col=['var(--hot)','var(--hot)'];for(let i=0;i<r.ring.length-1;i++){const[u,v]=[r.ring[i],r.ring[i+1]],up=v[1]>u[1]*1.02&&v[0]>u[0],cd=Math.abs(Math.log(v[1]/u[1]))<.15&&v[0]<u[0];c+=path([u,v],up||cd?'var(--hot)':'var(--cold)',small?4:3.4)}}
 o+=`<g clip-path="url(#${cp})">${c}</g>${t}`;
 o+=`<text x="${(L+w-Rr)/2}" y="${h-6}" text-anchor="middle">엔탈피 kJ/kg</text><text x="4" y="13">압력 MPa (절대)</text>`;
 if(ok){const box=[];for(const[k,,z]of r.P){const X=x(z.h),Y=y(z.p),rt=X>(L+w)/2,dup=box.some(q=>Math.hypot(q[0]-X,q[1]-Y)<15);box.push([X,Y]);const hi=z.p>Math.sqrt(r.p1*r.p2);o+=`<g class="pt"><circle cx="${X}" cy="${Y}" r="${small?6:5.5}" fill="var(--ink)" stroke="var(--bg)" stroke-width="2"/><text x="${X+(dup?(rt?-10:10):0)}" y="${Y+(hi?-11:21)}" text-anchor="${dup?(rt?'end':'start'):'middle'}">${k}</text></g>`}}
 if(probe&&cp==='pc')o+=`<path d="M${x(probe.h)-9} ${y(probe.p)}h18M${x(probe.h)} ${y(probe.p)-9}v18" stroke="var(--ink)" stroke-width="1.6"/>`;
 return o}
function draw(){const g=$('#ph');if(!g)return;const w=g.clientWidth,h=g.clientHeight;if(!w)return;g.setAttribute('viewBox',`0 0 ${w} ${h}`);g.innerHTML=body(w,h)}
function now(){const e=$('#ph-now');if(!e)return;if(!probe){e.innerHTML='<span class="mut">선도를 누르면 그 자리의 냉매 상태가 나옵니다.</span>';return}const z=F.state(S.rf,probe.p,probe.h);e.innerHTML=z?`<b>${z.k}</b><span>${n(z.t,1)} ℃</span><span>${mp(z.p)} MPa(g)</span><span>${n(z.h,1)} kJ/kg</span>${z.k==='습증기'?`<span>건도 ${n(z.x,2)}</span>`:z.k==='과열증기'?`<span>과열도 ${n(z.sh,1)} K</span><span>s ${n(z.s,3)} kJ/kgK</span><span>v ${n(z.v,4)} m³/kg</span>`:`<span>과냉도 ${n(z.sc,1)} K</span>`}`:`<b>범위 밖</b><span>물성표 범위를 벗어난 자리입니다.</span>`}
/* ── 결과 ── */
const H=v=>[n(v*KCAL,0)+' kcal/h',n(v,1)+' kW'];
// [이름, 값, 보조값, 비교용 숫자]
const rows=(r,m=r.M)=>{const q=r.has,k=(l,v,u,d)=>[l,n(v,d)+(u?' '+u:''),'',v];return[
 ['COP (냉방)',n(r.cop,2),'이론 '+n(r.copi,2),r.cop],...(m?[]:[['COP (난방)',n(r.hcop,2),'',r.hcop]]),...(q?[['냉동능력',...H(r.Q),r.Q],[m?'소비전력':'압축기 소비전력',n(r.W,2)+' kW','',r.W],['응축열량',...H(r.Qc),r.Qc],[r.pm?'저단 / 고단 순환량':'냉매 순환량',(r.pm?n(r.GL*3600,0)+' / ':'')+n(r.GH*3600,0)+' kg/h','',r.GH]]:[]),
 ['저압 / 고압',`${mp(r.pe)} / ${mp(r.pc)} MPa(g)`,`${n(r.te,1)} / ${n(r.tc,1)} ℃`,NaN],...(r.pm?[['중간압력',mp(r.pm)+' MPa(g)',n(r.tm,1)+' ℃',r.pm]]:[]),k('압력비',r.pr,'',2),k('토출온도',r.td,'℃',0),['냉동효과',n(r.q0/4.1868,1)+' kcal/kg',n(r.q0,1)+' kJ/kg',r.q0],k('흡입 과열도',r.sh,'K',1),k('과냉도',r.sc,'K',1),k('팽창 후 건도',r.x4,'',2),...(m?[k('압축 효율 (추정)',r.ei*100,'%',0)]:[]),...(q?[['흡입 체적유량',n(r.V,1)+' m³/h',isFinite(r.vd)?'필요 배제량 '+n(r.vd,1)+' m³/h':'',r.V]]:[]),['체적 냉동능력',n(r.qv/4.1868,0)+' kcal/m³','',r.qv]]};
const CMP=/^(COP|냉동능력|압축기 소비전력|소비전력|응축열량|냉매 순환량|저단|압력비|토출온도|흡입 체적유량)/;
const W={ok:'적합',warn:'확인',bad:'부적합'};
const stTab=r=>[['점','위치','압력 MPa(g)','온도 ℃','엔탈피 kJ/kg','엔트로피 kJ/kgK','비체적 m³/kg'],r.P.map(([k,l,z])=>[k,l,mp(z.p),n(z.t,1),n(z.h,1),z.s?n(z.s,3):z.x!=null?`건도 ${n(z.x,2)}`:'–',z.v?n(z.v,4):'–'])];
const tb=([h,a])=>`<div class="scroll"><table><thead><tr>${h.map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${a.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const cond=s=>s.mode===F.MODE[1]?`${s.rf}, 저압 ${s.ps} / 고압 ${s.pd} MPa(g)`:`${s.rf}, ${s.cyc.split(' ')[0]==='이코노마이저'?'이코노마이저':s.cyc.slice(0,2)}, 증발 ${s.te} ℃, 응축 ${s.tc} ℃`;
const diff=(a,b)=>isFinite(a)&&isFinite(b)&&Math.abs(b)>1e-9?(Math.abs(a/b-1)<5e-4?'같음':`${a>b?'+':'−'}${n(Math.abs(a/b-1)*100,1)} %`):'';
const dif=(x,y)=>/온도/.test(x[0])?(x[3]-y[3]>=0?'+':'−')+n(Math.abs(x[3]-y[3]),1)+' K':diff(x[3],y[3]);
const rfTab=()=>[['냉매','COP','토출 ℃','저압 MPa(g)','고압 MPa(g)','압력비','흡입 m³/h'],F.RFS.map(rf=>{const r=F.cycle(I({...S,rf}));return r.err?[rf,'–','범위 밖','–','–','–','–']:[rf,n(r.cop,2),n(r.td,0),mp(r.pe),mp(r.pc),n(r.pr,1),n(r.V,1)]})];
const steps=r=>{const P=Object.fromEntries(r.P.map(x=>[x[0],x[2]])),h=x=>n(x,1),q=r.Q*KCAL,hin=r.pm?P[7].h:P[4].h;return[`냉동효과 q = h(증발기 출구) − h(증발기 입구) = ${h(r.hev)} − ${h(hin)} = ${h(r.q0)} kJ/kg`,...(r.pm?[`중간압력 Pm = ${S.pm===''?'√(저압 × 고압)':'입력값'} = ${n(r.pm,3)} MPa(abs)`,`고단/저단 순환량비 = ${S.cyc===F.CYC[1]?`(h₂−h₆)/(h₃−h₅) = (${h(P[2].h)}−${h(P[6].h)})/(${h(P[3].h)}−${h(P[5].h)})`:`1 + (h₅−h₆)/(h인젝션−h₅) = 1 + (${h(P[5].h)}−${h(P[6].h)})/(${h(r.hinj)}−${h(P[5].h)})`} = ${n(r.y,3)}`,`압축일 w = (h₂−h₁) + ${n(r.y,3)}×(h₄−h₃) = ${h(r.wi)} kJ/kg`]:[r.M?`압축 효율 = (등엔트로피 h₂ − h₁)/(실측 h₂ − h₁) = (${h(P[2].hs)}−${h(P[1].h)})/(${h(P[2].h)}−${h(P[1].h)}) = ${n(r.ei*100,0)} %`:`토출 h₂ = h₁ + (등엔트로피 h₂ − h₁)/압축 효율 = ${h(P[1].h)} + (${h(P[2].hs)}−${h(P[1].h)})/${n(r.ei,2)} = ${h(P[2].h)} kJ/kg`]),...(r.has?[r.M?`순환량 G = 소비전력 × 효율 × 3,600/(h₂−h₁) = ${n(r.W,2)}×${n(num(S.em)/100,2)}×3,600/${h(r.wi)} = ${n(r.GL*3600,0)} kg/h`:`순환량 G = Q × 4.1868/q = ${n(q,0)}×4.1868/${h(r.q0)} = ${n(r.GL*3600,0)} kg/h`,...(r.M?[`냉동능력 Q = G × q/4.1868 = ${n(q,0)} kcal/h`]:[`압축기 소비전력 = G × w/(3,600 × 효율) = ${n(r.GL*3600,0)}×${h(r.wi)}/(3,600×${n(num(S.em)/100,2)}) = ${n(r.W,2)} kW`])]:[]),`COP = q × 효율/w = ${h(r.q0)}×${n(num(S.em)/100,2)}/${h(r.wi)} = ${n(r.cop,2)}`]};
function live(){run();draw();now();const e=$('#ph-o');if(!e)return;$('[data-m=xlsx]').disabled=$('[data-m=base]').disabled=!!R.err;
 const hi=$('#ph-h');if(hi){const q=num(S.q);hi.textContent=MD()?'':isFinite(q)?`냉동능력 ${n(q/KCAL,1)} kW, ${n(q/3024,1)} USRT`:''}
 if(R.err){e.innerHTML=`<p class="bad" style="font-weight:600;margin:10px 0">${esc(R.err)}</p>`;return}
 const J=F.judge(R,I(S)),a=rows(R),b=B?rows(B):null;
 e.innerHTML=`${b?`<div class="sec"><h2>기준 조건과 비교</h2><p class="mut" style="margin-bottom:6px">기준: ${esc(cond(S.base))}${S.base.rf===S.rf?' (선도의 회색 점선)':''}</p>${tb([['항목','기준','지금','차이'],a.filter(x=>CMP.test(x[0])&&isFinite(x[3])).map(x=>{const y=b.find(z=>z[0]===x[0]||(/순환량/.test(z[0])&&/순환량/.test(x[0]))||(/소비전력/.test(z[0])&&/소비전력/.test(x[0])));return y&&[x[0],y[1],x[1],dif(x,y)]}).filter(Boolean)])}</div>`:''}
 <div class="sec"><h2>결과</h2><div class="kv">${a.map(([l,v,u])=>`<div><span>${l}</span><b>${v}${u?` <small class="ref">${u}</small>`:''}</b></div>`).join('')}</div></div>
 <div class="sec"><h2>판정</h2><ul class="phj">${J.c.map(([k,t])=>`<li><b class="${k}">${W[k]}</b> ${esc(t)}</li>`).join('')}</ul></div>
 ${R.M?`<div class="sec"><h2>가능한 원인 (추정)</h2>${J.d.length?`<ul class="phj">${J.d.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'<p>통상 범위를 벗어난 값이 없습니다.</p>'}<p class="mut" style="margin-top:6px">운전이 안정된 뒤 잰 값이어야 합니다. 원인은 현장에서 하나씩 확인하세요.</p></div>`:''}`;
 $('#ph-w').innerHTML=`<div class="sec"><h2>상태점</h2>${tb(stTab(R))}</div>${R.M?'':`<details class="sec" data-o="rf"${S.open?.rf?' open':''}><summary>같은 조건에서 냉매별 비교</summary>${S.open?.rf?tb(rfTab()):''}</details>`}<details class="sec" data-o="st"${S.open?.st?' open':''}><summary>계산식</summary><ol class="steps">${steps(R).map(x=>`<li>${esc(x)}</li>`).join('')}</ol></details>`}
/* ── 입력 ── */
const so=(a,v)=>a.map(k=>`<option${k===v?' selected':''}>${esc(k)}</option>`).join(''),sl=(k,l,a)=>`<label class="f" for="ph-${k}"><span>${l}</span><select id="ph-${k}" data-k="${k}">${so(a,S[k])}</select></label>`,f=(k,l,u,t='')=>`<label class="f" for="ph-${k}"><span>${l}${t?` <small>${t}</small>`:''}</span><span class="in"><input id="ph-${k}" data-k="${k}" value="${esc(S[k])}" autocomplete="off" inputmode="${/^(te|ts|ps|ta|tl)$/.test(k)?'text':'decimal'}"><b>${u}</b></span></label>`;
function panel(){const m=MD(),two=!m&&S.cyc!==F.CYC[0];$('#ph-in').innerHTML=`<div class="form">${sl('mode','입력 방식',F.MODE)}${sl('rf','냉매',F.RFS)}${m?f('ps','저압 게이지','MPa')+f('pd','고압 게이지','MPa')+f('ts','흡입관 온도','℃')+f('td','토출관 온도','℃')+f('tl','액관 온도','℃')+f('ta','응축기 유입온도','℃','(선택)')+f('kw','압축기 소비전력','kW','(선택)')+f('em','기계·전동기 효율','%'):sl('cyc','사이클',F.CYC)+f('q','냉동능력','kcal/h')+f('te','증발온도','℃')+f('tc','응축온도','℃')+f('she','증발기 과열도','K')+f('sc','과냉도','K')+f('ei','압축 효율','%','(단열)')+f('em','기계·전동기 효율','%')}</div><p class="mut" id="ph-h" style="font-size:12.5px;margin-top:6px"></p>${m?'<p class="mut" style="font-size:12.5px;margin-top:6px">소비전력을 넣으면 순환량과 실제 냉동능력까지 추정합니다.</p>':`<details class="adv" data-o="ad"${S.open?.ad?' open':''}><summary>상세 조건</summary><div class="form">${f('shp','흡입배관 과열','K')}${f('dpe','흡입배관 손실','K','(포화온도)')}${f('dpc','토출배관 손실','K','(포화온도)')}${f('ev','체적 효율','%')}${two?f('pm','중간압력','MPa(g)','비우면 자동'):''}</div></details>`}<div class="btns" style="margin-top:12px"><button class="b" data-m="base">기준 조건으로 두기</button>${S.base?'<button class="b" data-m="nobase">비교 끝내기</button>':''}</div>`}
const svg=(w,h)=>`<svg viewBox="0 0 ${w} ${h}">${body(w,h,'pcx')}</svg>`;
/* ── Excel: 상태점은 값, 순환량·전력·COP는 수식 ── */
function xls(png){const N=8,r=R,A=[],row=()=>A.length+1,V=(v,n)=>({v:+v.toFixed(4),s:'inp',d:n}),fx=(f,v,d)=>({f,v,s:'res',d});
 A.push([cl('몰리에르 선도 냉동사이클 계산서','title',N)],[],[cl('프로젝트','lb'),cl('','tx',3),cl('작성일','lb'),cl(today(),'c',3,{t:1})],[cl('조건','lb'),cl(cond(S),'tx',7)],[],[cl('몰리에르 선도','sec',N)]);const at=A.length,iw=640,ih=420;for(let i=0;i<Math.ceil(ih/26)+1;i++)A.push([]);
 A.push([cl('상태점','sec',N)],[cl('점','th'),cl('위치','th'),cl('압력 MPa(g)','th'),cl('온도 ℃','th'),cl('엔탈피 kJ/kg','th'),cl('엔탈피 kcal/kg','th'),cl('엔트로피 kJ/kgK','th'),cl('비체적 m³/kg','th')]);
 const at2={};for(const[k,l,z]of r.P){const q=row();at2[k]=q;A.push([cl(k,'c',1,{t:1}),cl(l,'lb'),{v:+G(z.p).toFixed(3),s:'num',d:3},{v:+z.t.toFixed(1),s:'num',d:1},V(z.h,1),fx(`E${q}/4.1868`,z.h/4.1868,1),z.s?{v:+z.s.toFixed(3),s:'num',d:3}:cl('–','c'),z.v?{v:+z.v.toFixed(4),s:'num',d:4}:cl('–','c')])}
 const e=k=>`E${at2[k]}`,out=at2[r.pm?8:5]?e(r.pm?8:5):e(1),inn=e(r.pm?7:4);
 A.push([],[cl('계산','sec',N)],[cl('항목','th',3),cl('값','th'),cl('단위','th'),cl('계산식','th',3)]);
 const ad=(l,c,u,t)=>{const q=row();A.push([cl(l,'lb',3),c,cl(u,'c'),cl(t,'tx',3)]);return`D${q}`};
 const em=ad('기계·전동기 효율',V(num(S.em),0),'%','입력');let Gc,Qc_,W_;
 const q0=ad('냉동효과',fx(`${out}-${inn}`,r.q0,1),'kJ/kg','증발기 출구 h − 입구 h');let y=null;if(r.pm)y=ad('고단/저단 순환량비',V(r.y,3),'','중간냉각 열수지');
 const w=ad('압축일',fx(r.pm?`(${e(2)}-${e(1)})+${y}*(${e(4)}-${e(3)})`:`${e(2)}-${e(1)}`,r.wi,1),'kJ/kg',r.pm?'저단 + 순환량비 × 고단':'h₂ − h₁');
 if(r.has){if(r.M){W_=ad('압축기 소비전력',V(r.W,2),'kW','측정값');Gc=ad('냉매 순환량',fx(`${W_}*3600*${em}/100/${w}`,r.GL*3600,0),'kg/h','전력 × 효율 ÷ 압축일');Qc_=ad('냉동능력',fx(`${Gc}*${q0}/4.1868`,r.Q*KCAL,0),'kcal/h','순환량 × 냉동효과')}
  else{Qc_=ad('냉동능력',V(num(S.q),0),'kcal/h','입력');Gc=ad(r.pm?'저단 순환량':'냉매 순환량',fx(`${Qc_}*4.1868/${q0}`,r.GL*3600,0),'kg/h','능력 ÷ 냉동효과');W_=ad('압축기 소비전력',fx(`${Gc}*${w}/3600/(${em}/100)`,r.W,2),'kW','순환량 × 압축일 ÷ 효율')}
  ad('응축열량',fx(`${Gc}${y?'*'+y:''}*(${e(r.pm?4:2)}-${e(r.pm?5:3)})/4.1868`,r.Qc*KCAL,0),'kcal/h','고단 순환량 × (토출 h − 응축기 출구 h)');ad('흡입 체적유량',fx(`${Gc}*H${at2[1]}`,r.V,1),'m³/h','순환량 × 흡입 비체적')}
 ad('COP (냉방)',fx(`${q0}*${em}/100/${w}`,r.cop,2),'','냉동효과 × 효율 ÷ 압축일');ad('압력비',{v:+r.pr.toFixed(2),s:'num',d:2},'','절대압 기준');ad('흡입 과열도 / 과냉도',cl(`${n(r.sh,1)} / ${n(r.sc,1)}`,'num'),'K','');if(r.M)ad('압축 효율 (추정)',{v:+(r.ei*100).toFixed(0),s:'num',d:0},'%','등엔트로피 압축일 ÷ 실측 압축일');
 const J=F.judge(r,I(S));A.push([],[cl('판정','sec',N)],...J.c.map(([k,t])=>[cl(W[k],k),cl(t,'tx',7)]),...J.d.map(t=>[cl('추정 원인','lb'),cl(t,'tx',7)]));
 if(B){A.push([],[cl(`기준 조건과 비교 (기준: ${cond(S.base)})`,'sec',N)],...[['항목','기준','지금','차이'].map(x=>cl(x,'th',2))],...rows(r).filter(x=>CMP.test(x[0])&&isFinite(x[3])).flatMap(x=>{const z=rows(B).find(q=>q[0]===x[0]);return z?[[cl(x[0],'lb',2),cl(z[1],'num',2),cl(x[1],'num',2),cl(dif(x,z),'num',2)]]:[]}))}
 A.push([],[cl('엔탈피 기준은 0 ℃ 포화액 200 kJ/kg입니다. 상태점은 사이트에서 계산한 값이라 온도 조건을 바꾸면 다시 저장하세요. 팬·펌프 동력은 빠져 있습니다.','note',N)]);
 return book([{name:'몰리에르 선도',cols:[11,20,13,13,14,14,15,14],rh:20,rows:A,img:{png,w:iw,h:ih,row:at}}])}
export const openPh=i=>{S={...D0,...S,...i,mode:F.MODE[0],cyc:i.two?F.CYC[1]:F.CYC[0]};delete S.two;keep()};
export function mollierPage(el,tabs=''){document.body.style.overflow='';
 el.innerHTML=`${tabs}<div class="head"><div><h1>몰리에르 선도</h1><p>냉동사이클을 P-h 선도에 그리고 능력, 전력, COP를 계산합니다. 현장에서 잰 압력과 온도로 점검할 수도 있습니다.</p></div><div class="btns"><label class="sr" for="ph-pre">예시 불러오기</label><select id="ph-pre" style="width:auto;max-width:210px"><option value="">예시 불러오기</option>${Object.keys(PRE).map(k=>`<option>${k}</option>`).join('')}</select><button class="b p" data-m="xlsx">Excel 저장</button></div></div>
 <div class="psy mo"><div id="pw"><svg id="ph" role="img" aria-label="몰리에르 선도. 상태점 값은 아래 표에서 볼 수 있습니다."></svg><div class="now" id="ph-now" aria-live="polite"></div><div class="ln" role="group" aria-label="선 표시">${[['t','온도선 ℃'],['s','엔트로피선'],['x','건도선'],['v','비체적선']].map(([k,l])=>`<label><input type="checkbox" data-ln="${k}"${{...D0.ln,...S.ln}[k]?' checked':''}>${l}</label>`).join('')}</div></div><div><div id="ph-in"></div><div id="ph-o"></div></div><div id="ph-w"></div></div>
 <p class="mut" style="font-size:12.5px;margin-top:18px">증발온도와 응축온도는 이슬점 기준, 과냉도는 기포점 기준입니다 (R407C처럼 온도 구배가 있는 냉매에서 차이가 납니다). 엔탈피는 0 ℃ 포화액을 200 kJ/kg으로 둔 값이라 다른 선도와는 차이값으로 비교하세요. COP에는 팬·펌프 동력이 빠져 있습니다.</p>`;
 panel();ro?.disconnect();ro=new ResizeObserver(draw);ro.observe($('#ph'));live();
 const re=()=>{panel();live();keep()};
 el.oninput=e=>{const k=e.target.dataset.k;if(!k||e.target.tagName==='SELECT')return;S[k]=e.target.value;keep();live()};
 el.onchange=e=>{const t=e.target,k=t.dataset.k;if(t.id==='ph-pre'){if(t.value){S={...D0,ln:S.ln,open:S.open,base:S.base,...PRE[t.value]};probe=null;t.value='';re()}return}if(t.dataset.ln){S.ln={...D0.ln,...S.ln,[t.dataset.ln]:t.checked};keep();draw();return}if(k&&t.tagName==='SELECT'){S[k]=t.value;if(k==='rf')probe=null;re();$('#ph-'+k)?.focus()}};
 el.onclick=e=>{const s=e.target.closest('summary'),d=s?.parentNode.dataset.o;if(d){S.open={...S.open,[d]:!s.parentNode.open};keep();if(d==='rf'&&S.open.rf)setTimeout(live);return}
  if(e.target.closest('#ph')){const b=$('#ph').getBoundingClientRect(),X=e.clientX-b.left,Y=e.clientY-b.top;if(X>geo.L&&X<geo.w&&Y>geo.T&&Y<geo.b){probe={h:geo.h(X),p:geo.p(Y)};draw();now()}return}
  const a=e.target.closest('[data-m]')?.dataset.m;if(a==='base'){const{base,ln,open,...o}=S;S.base=o;re();toast('지금 조건을 기준으로 두었습니다. 값을 바꾸면 차이가 나옵니다.')}if(a==='nobase'){delete S.base;re()}
  if(a==='xlsx')svgPng(svg(820,538),820,538).then(b=>save('몰리에르선도_계산서.xlsx',xls(b)),()=>toast('그림을 만들지 못했습니다.'))}}
