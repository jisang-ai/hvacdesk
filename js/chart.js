// 습공기선도: 상태점, 혼합, 공정, SHF 선
import * as E from './engine.js';
import {n} from './tools.js';
import {local,uid} from './store.js';
import {esc,$,$$,copy,save,csv,num,toast} from './ui.js';
const RNG={'표준':[-15,45,28],'냉방':[5,40,24],'고온':[0,80,60],'저습 (드라이룸)':[-10,40,12]};
const pw=(t,rh)=>E.airRH(t,rh).w;
const PRE={
 '여름 냉방':()=>{const o=E.airFrom('db',31.2,'wb',25.5),r=E.airRH(26,50),m=E.mix(o,.25,r,.75),c=E.airRH(14,92);return{pts:[['외기',o],['실내',r],['혼합',m],['급기',c]],pr:[[2,3,10000],[3,1,10000]],mx:[[0,1]]}},
 '겨울 난방·가습':()=>{const o=E.airRH(-11.3,63),r=E.airRH(22,40),m=E.mix(o,.25,r,.75),h=E.air(32,m.w),s=E.air(32,m.w+.0022);return{pts:[['외기',o],['실내',r],['혼합',m],['가열',h],['급기',s]],pr:[[2,3,10000],[3,4,10000],[4,1,10000]],mx:[[0,1]]}},
 '전외기 제습·재열':()=>{const o=E.airFrom('db',31.2,'wb',25.5),c=E.airRH(11,95),h=E.air(18,c.w),r=E.airRH(23,50);return{pts:[['외기',o],['코일출구',c],['재열',h],['실내',r]],pr:[[0,1,5000],[1,2,5000],[2,3,5000]]}},
 '빈 선도':()=>({pts:[['실내',E.airRH(26,50)]],pr:[]})};
const mk=k=>{const p=PRE[k](),ids=p.pts.map(uid);return{r:'표준',alt:0,sel:ids[1]??ids[0],k2:'rh',shf:'',pts:p.pts.map(([nm,a],i)=>({id:ids[i],nm,t:a.t,w:a.w})),mx:(p.mx||[]).map(z=>z.map(i=>ids[i])),pr:p.pr.map(([a,b,q])=>({a:ids[a],b:ids[b],q}))}};
let S=local.get('chart',null);if(!S?.pts?.length)S=mk('여름 냉방');
let undo=[],redo=[],geo,ro;
const P=()=>E.patm(S.alt||0),st=p=>E.air(p.t,p.w,P());
const snap=()=>{undo.push(JSON.stringify(S));if(undo.length>60)undo.shift();redo=[]};
const keep=()=>local.set('chart',S);
const KN={rh:['상대습도','%'],wb:['습구온도','℃'],dp:['이슬점','℃'],w:['절대습도','g/kg'],h:['엔탈피','kJ/kg']};
const kv=(a,k)=>k==='w'?a.w*1000:a[k];
function proc(p){const a=S.pts.find(x=>x.id===p.a),b=S.pts.find(x=>x.id===p.b);if(!a||!b)return null;const A=st(a),B=st(b),m=p.q/3600/A.v,q=m*(B.h-A.h),s=m*(1.006+1.86*Math.min(A.w,B.w))*(B.t-A.t),l=q-s,w=m*(B.w-A.w)*3600;return{a,b,m,q,s,l,w,shf:s/q}}
function draw(){const g=$('#chart');if(!g)return;const w=g.clientWidth,h=g.clientHeight,[t0,t1,wm]=RNG[S.r],L=14,R=52,T=14,B=44,x=t=>L+(t-t0)/(t1-t0)*(w-L-R),y=v=>h-B-v*1000/wm*(h-T-B),p=P(),ws=t=>E.wFromPv(E.pws(t),p);geo={x,y,t:X=>t0+(X-L)/(w-L-R)*(t1-t0),w:Y=>(h-B-Y)*wm/1000/(h-T-B),L,T};
 const line=(a,c,d='',sw=1)=>a.length>1?`<path d="M${a.map(([u,v])=>x(u).toFixed(1)+' '+y(v).toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="${sw}"${d&&` stroke-dasharray="${d}"`}/>`:'',W=wm/1000;let o='';
 const small=w<560,dt=(t1-t0)>70||small?10:5;
 o+=`<defs><clipPath id="cp"><rect x="${L}" y="${T}" width="${w-L-R}" height="${h-T-B}"/></clipPath></defs>`;
 for(let t=Math.ceil(t0/dt)*dt;t<=t1;t+=dt){o+=line([[t,0],[t,Math.min(W,ws(t))]],'var(--line)')+`<text x="${x(t)}" y="${h-B+18}" text-anchor="middle">${t}</text>`}
 const dw=wm>40?10:wm>20?4:2;for(let v=dw;v<=wm;v+=dw){const t=E.dewpoint(E.pvFromW(v/1000,p));o+=line([[Math.max(t,t0),v/1000],[t1,v/1000]],'var(--line)');o+=`<text x="${w-R+7}" y="${y(v/1000)+4}">${v}</text>`}
 let c='';const dh=wm>40?20:10;for(let e=-10;e<=(wm>40?240:120);e+=dh){const a=[];for(let i=0;i<=30;i++){const v=W*i/30,t=E.tFromHW(e,v);if(v<=ws(t)&&t<=t1+5)a.push([t,v])}const f=E.bisect(t=>E.hMoist(t,ws(t))-e,-40,90);if(isFinite(f)&&ws(f)<=W)a.push([f,ws(f)]);if(a.length>1){c+=line(a,'var(--hl)','',.8);if(ws(f)<W*.97&&f>t0+1&&!small)o+=`<text x="${x(f)-7}" y="${y(ws(f))-5}" text-anchor="end" style="fill:var(--hl)">${e}</text>`}}
 for(const rh of [10,20,30,40,50,60,70,80,90]){const a=[];for(let i=0;i<=80;i++){const t=t0+(t1-t0)*i/80,v=E.wFromPv(E.pws(t)*rh/100,p);if(v<=W*1.02&&v>0)a.push([t,v])}c+=line(a,'var(--rh)','',rh===50?1.4:.8);if(rh%20===0){const q=a[Math.floor(a.length*.9)];if(q)c+=`<text x="${x(q[0])}" y="${y(q[1])-4}" text-anchor="middle" style="fill:var(--rh)">${rh}%</text>`}}
 for(let b=Math.ceil(t0/5)*5;b<t1;b+=5){const a=[[b,ws(b)]];const s=E.bisect(t=>{const z=E.airFrom('db',t,'wb',b,p);return z?z.w-1e-6:-1},b+.01,t1+25);const e=isFinite(s)?s:t1;for(let i=1;i<=6;i++){const t=b+(e-b)*i/6,z=E.airFrom('db',t,'wb',b,p);if(z)a.push([t,z.w])}c+=line(a,'var(--wbl)','5 4',.7)}
 const sat=[];for(let i=0;i<=120;i++){const t=t0+(t1-t0)*i/120,v=ws(t);sat.push([t,v]);if(v>W)break}c+=line(sat,'var(--ink)','',2.6);
 const sel=S.pts.find(q=>q.id===S.sel),sh=num(S.shf);if(sel&&sh>0&&sh<=1){const A=st(sel),f=t=>[t,A.w-(A.t-t)*1.006*(1-sh)/sh/(2501+1.86*A.t-0)];const a=[];for(let t=A.t;t>=t0;t-=.25){const z=f(t);if(z[1]<0)break;a.push(z);if(z[1]>=ws(t))break}c+=line(a,'var(--hot)','8 5',2)}
 for(const q of S.pr){const r=proc(q);if(r){const c1=r.q<0?'var(--cold)':'var(--hot)',X1=x(r.a.t),Y1=y(r.a.w),X2=x(r.b.t),Y2=y(r.b.w),an=Math.atan2(Y2-Y1,X2-X1),mx=X1+(X2-X1)*.55,my=Y1+(Y2-Y1)*.55;c+=`<path d="M${X1} ${Y1}L${X2} ${Y2}" stroke="${c1}" stroke-width="3.5" fill="none"/><path d="M-6 -6L6 0L-6 6Z" fill="${c1}" transform="translate(${mx} ${my}) rotate(${an*180/Math.PI})"/>`}}
 for(const q of S.mx||[]){const A=S.pts.find(z=>z.id===q[0]),B2=S.pts.find(z=>z.id===q[1]);if(A&&B2)c+=line([[A.t,A.w],[B2.t,B2.w]],'var(--ink)','3 4',1.4)}
 o+=`<g clip-path="url(#cp)">${c}</g><text x="${(w-R)/2}" y="${h-6}" text-anchor="middle">건구온도 ℃</text><text transform="translate(${w-8} ${h/2}) rotate(-90)" text-anchor="middle">절대습도 g/kg</text>${small?'':`<text x="${L+6}" y="${T+14}" style="fill:var(--hl)">엔탈피 kJ/kg</text>`}`;
 for(const q of S.pts){const X=x(q.t),Y=y(q.w);if(X<L-1||X>w-R+1||Y<T)continue;const s=q.id===S.sel,rt=X>w-R-70;o+=`<g class="pt" data-id="${q.id}"><circle cx="${X}" cy="${Y}" r="20" fill="transparent"/><circle cx="${X}" cy="${Y}" r="${s?9:7}" fill="${s?'var(--hot)':'var(--ink)'}" stroke="var(--bg)" stroke-width="2.5"/><text x="${X+(rt?-13:13)}" y="${Y-9}"${rt?' text-anchor="end"':''}>${esc(q.nm)}</text></g>`}
 g.setAttribute('viewBox',`0 0 ${w} ${h}`);g.innerHTML=o}
const pf=(id,l,v,u)=>`<label class="f" for="${id}"><span>${l}</span><span class="in"><input id="${id}" value="${esc(v)}" autocomplete="off"><b>${u}</b></span></label>`;
const so=(a,v)=>a.map(([k,l])=>`<option value="${esc(k)}"${k===v?' selected':''}>${esc(l)}</option>`).join('');
function panel(){const p=S.pts.find(q=>q.id===S.sel)||S.pts[0];if(p)S.sel=p.id;const O=S.pts.map(q=>[q.id,q.nm]);
 $('#pp').innerHTML=`<div class="pts" role="group" aria-label="상태점">${S.pts.map(q=>`<button data-p="${q.id}" aria-pressed="${q.id===S.sel}">${esc(q.nm)}</button>`).join('')}<button data-act="add">+ 점</button></div>
 ${p?`<div class="form"><label class="f"><span>이름</span><input class="t" id="c-nm" value="${esc(p.nm)}" maxlength="16"></label>${pf('c-t','건구온도',R(p.t,2),'℃')}<label class="f" for="c-k"><span>습도 조건</span><select id="c-k">${so(Object.entries(KN).map(([k,v])=>[k,v[0]]),S.k2)}</select></label>${pf('c-v',KN[S.k2][0],R(kv(st(p),S.k2),2),KN[S.k2][1])}</div><div class="kv" id="c-kv"></div>
 <div class="btns" style="margin-top:12px"><button class="b" data-act="dup">복제</button><button class="b" data-act="del"${S.pts.length<2?' disabled':''}>점 삭제</button></div>`:''}
 <div class="sec"><h2>공정과 열량</h2><div id="c-pr"></div><div class="btns" style="margin-top:10px"><button class="b" data-act="pr"${S.pts.length<2?' disabled':''}>공정 추가</button></div></div>
 <div class="sec"><h2>두 공기 혼합</h2><div class="form"><label class="f" for="m-a"><span>공기 1</span><select id="m-a">${so(O,O[0]?.[0])}</select></label><label class="f" for="m-b"><span>공기 2</span><select id="m-b">${so(O,O[1]?.[0])}</select></label>${pf('m-r','공기 1 비율','25','%')}<div class="f"><span>&nbsp;</span><button class="b p" data-act="mix"${S.pts.length<2?' disabled':''}>혼합점 만들기</button></div></div></div>
 <div class="sec"><h2>현열비 선</h2><div class="form">${pf('c-shf','선택한 점의 SHF',S.shf,'')}<p class="mut" id="c-adp" style="align-self:end;font-size:14px"></p></div></div>`;live(true)}
const R=(v,d)=>isFinite(v)?String(E.R1(v,d)):'';
function live(rows){const p=S.pts.find(q=>q.id===S.sel);if(p){const a=st(p);$('#c-kv').innerHTML=[['상대습도',n(a.rh,1),'%'],['습구온도',n(a.wb,1),'℃'],['이슬점',n(a.dp,1),'℃'],['절대습도',n(a.w*1000,2),'g/kg'],['엔탈피',n(a.h,1),'kJ/kg'],['엔탈피',n(a.h/4.1868,2),'kcal/kg'],['비체적',n(a.v,3),'m³/kg'],['밀도',n(a.rho,3),'kg/m³']].map(([l,v,u])=>`<div><span>${l}</span><b>${v} <i>${u}</i></b></div>`).join('');
  const sh=num(S.shf),el=$('#c-adp');if(sh>0&&sh<=1){let t=a.t;const f=t=>a.w-(a.t-t)*1.006*(1-sh)/sh/(2501+1.86*a.t);while(t>-20&&f(t)<E.wFromPv(E.pws(t),a.P))t-=.05;el.textContent=f(t)>0?`장치노점 약 ${n(t,1)} ℃`:'포화선과 만나지 않습니다.'}else el.textContent='0.6~1.0 값을 넣으면 선도에 표시됩니다.'}
 const O=v=>so(S.pts.map(q=>[q.id,q.nm]),v),box=$('#c-pr');if(rows)box.innerHTML=S.pr.length?S.pr.map((q,i)=>`<div style="border-bottom:1px solid var(--line);padding:10px 0"><div class="form" style="grid-template-columns:1fr 1fr 1.5fr 40px;gap:8px"><select data-pr="${i}" data-k="a" id="pa${i}" aria-label="시작점">${O(q.a)}</select><select data-pr="${i}" data-k="b" id="pb${i}" aria-label="끝점">${O(q.b)}</select><span class="in"><input data-pr="${i}" data-k="q" id="pq${i}" value="${esc(q.q)}" inputmode="decimal" aria-label="풍량 CMH"><b>CMH</b></span><button class="b x" data-act="prx" data-i="${i}" aria-label="공정 삭제">✕</button></div><div class="kv" id="po${i}" style="margin-top:6px"></div></div>`).join(''):'<p class="mut">두 점을 이으면 가열·냉각·가습 열량이 계산됩니다.</p>';
 S.pr.forEach((q,i)=>{const r=proc(q),el=$('#po'+i);if(el)el.innerHTML=r&&isFinite(r.q)?[[r.q<0?'냉각':'가열',n(Math.abs(r.q),1),'kW'],['',n(Math.abs(r.q)*E.KCAL,0),'kcal/h'],['현열 / 잠열',`${n(Math.abs(r.s),1)} / ${n(Math.abs(r.l),1)}`,'kW'],[r.w<0?'제습량':'가습량',n(Math.abs(r.w),1),'kg/h']].map(([l,v,u])=>`<div><span>${l}</span><b>${v} <i>${u}</i></b></div>`).join(''):''})}
const redraw=(full)=>{draw();full?panel():live();keep();const u=$('[data-act=undo]');if(u){u.disabled=!undo.length;$('[data-act=redo]').disabled=!redo.length}};
const sat=q=>{const m=E.wFromPv(E.pws(q.t),P());q.w=Math.max(1e-5,Math.min(m,q.w))};
export function chartPage(el){
 el.innerHTML=`<div class="head"><div><h1>습공기선도</h1></div><div class="btns"><label class="sr" for="c-r">범위</label><select id="c-r" style="width:auto">${so(Object.keys(RNG).map(k=>[k,k+' 범위']),S.r)}</select><label class="sr" for="c-pre">예시 불러오기</label><select id="c-pre" style="width:auto"><option value="">예시 불러오기</option>${so(Object.keys(PRE).map(k=>[k,k]))}</select><button class="b" data-act="undo" disabled>실행 취소</button><button class="b" data-act="redo" disabled>다시 실행</button></div></div>
 <div class="psy"><div><svg id="chart" role="img" aria-label="습공기선도. 상태점 값은 옆의 표에서 볼 수 있습니다."></svg><div class="head" style="margin:10px 0 0;align-items:center"><p style="font-size:14px;margin:0">빈 곳을 누르면 점이 생기고, 점을 끌면 값이 바뀝니다.</p><div class="btns"><label class="in" style="width:150px"><input id="c-alt" value="${esc(S.alt)}" aria-label="고도"><b>고도 m</b></label><button class="b" data-act="copy">표 복사</button><button class="b" data-act="csv">CSV</button><button class="b" data-act="svg">그림 저장</button></div></div></div><div id="pp"></div></div>`;
 ro?.disconnect();ro=new ResizeObserver(draw);ro.observe($('#chart'));panel();draw();
 const g=$('#chart');let drag=null,down=null;
 const at=e=>{const b=g.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
 g.onpointerdown=e=>{const t=e.target.closest('.pt');down=at(e);if(t){e.preventDefault();snap();S.sel=t.dataset.id;drag=S.pts.find(q=>q.id===S.sel);g.setPointerCapture(e.pointerId);redraw(true)}};
 g.onpointermove=e=>{if(!drag)return;const[X,Y]=at(e),[a,b,m]=RNG[S.r];drag.t=E.R1(Math.max(a,Math.min(b,geo.t(X))),1);drag.w=Math.min(m/1000,geo.w(Y));sat(drag);draw();live();const f=$('#c-t');if(f){f.value=R(drag.t,2);$('#c-v').value=R(kv(st(drag),S.k2),2)}};
 g.onpointerup=e=>{if(drag){drag=null;redraw(true);return}if(!down)return;const[X,Y]=at(e);if(Math.hypot(X-down[0],Y-down[1])>6)return;const t=E.R1(geo.t(X),1),w=geo.w(Y);if(w>0&&w<=E.wFromPv(E.pws(t),P())&&t<=RNG[S.r][1]&&t>=RNG[S.r][0]){snap();const id=uid();S.pts.push({id,nm:'점 '+(S.pts.length+1),t,w});S.sel=id;redraw(true)}down=null};
 g.onpointercancel=()=>{drag=null;down=null};
 const list=()=>{const h=['점','건구 ℃','상대습도 %','습구 ℃','이슬점 ℃','절대습도 g/kg','엔탈피 kJ/kg','비체적 m³/kg'];return[h,...S.pts.map(q=>{const a=st(q);return[q.nm,...[a.t,a.rh,a.wb,a.dp,a.w*1000,a.h].map(v=>R(v,2)),R(a.v,3)]}),[],['공정','풍량 CMH','전열 kW','현열 kW','잠열 kW','수분 kg/h'],...S.pr.map(q=>{const r=proc(q);return r?[r.a.nm+' → '+r.b.nm,q.q,...[r.q,r.s,r.l,r.w].map(v=>R(v,2))]:[]})]};
 el.onclick=e=>{const b=e.target.closest('[data-p],[data-act]');if(!b)return;if(b.dataset.p){S.sel=b.dataset.p;return redraw(true)}const a=b.dataset.act,p=S.pts.find(q=>q.id===S.sel);
  if(a==='add'||a==='dup'){snap();const id=uid();S.pts.push({id,nm:a==='dup'?p.nm+' 2':'점 '+(S.pts.length+1),t:a==='dup'?p.t:24,w:a==='dup'?p.w:pw(24,50)});S.sel=id;redraw(true)}
  if(a==='del'){snap();S.pts=S.pts.filter(q=>q.id!==S.sel);S.pr=S.pr.filter(q=>q.a!==S.sel&&q.b!==S.sel);S.sel=S.pts[0].id;redraw(true)}
  if(a==='pr'){snap();const l=S.pr.at(-1);const i=Math.max(0,S.pts.findIndex(q=>q.id===(l?l.b:S.sel)));S.pr.push({a:S.pts[i].id,b:S.pts[(i+1)%S.pts.length].id,q:l?l.q:10000});redraw(true)}
  if(a==='prx'){snap();S.pr.splice(+b.dataset.i,1);redraw(true)}
  if(a==='mix'){const A=S.pts.find(q=>q.id===$('#m-a').value),B=S.pts.find(q=>q.id===$('#m-b').value),r=num($('#m-r').value)/100;if(!(r>=0&&r<=1)||A===B)return toast('서로 다른 두 점과 0~100 % 비율을 넣으세요.');snap();const m=E.mix(st(A),r,st(B),1-r),id=uid();S.pts.push({id,nm:'혼합'+(S.pts.some(q=>q.nm==='혼합')?' 2':''),t:m.t,w:m.w});(S.mx??=[]).push([A.id,B.id]);S.sel=id;redraw(true)}
  if(a==='undo'&&undo.length){redo.push(JSON.stringify(S));S=JSON.parse(undo.pop());redraw(true)}
  if(a==='redo'&&redo.length){undo.push(JSON.stringify(S));S=JSON.parse(redo.pop());redraw(true)}
  if(a==='copy')copy(list().map(r=>r.join('\t')).join('\n'));if(a==='csv')save('습공기선도.csv',csv(list()));
  if(a==='svg'){const c=g.cloneNode(true);c.setAttribute('width',g.clientWidth);c.setAttribute('height',g.clientHeight);let s=new XMLSerializer().serializeToString(c);const res=v=>{const d=document.createElement('i');d.style.color=`var(${v})`;document.body.append(d);const o=getComputedStyle(d).color;d.remove();return o};s=s.replace(/var\((--\w+)\)/g,(m,v)=>res(v)).replace('>',`><style>text{font:12.5px sans-serif;fill:${res('--mut')}}</style><rect width="100%" height="100%" fill="${res('--bg')}"/>`);const w=g.clientWidth,h=g.clientHeight,im=new Image();im.onload=()=>{const k=document.createElement('canvas');k.width=w*2;k.height=h*2;const x=k.getContext('2d');x.drawImage(im,0,0,w*2,h*2);k.toBlob(b=>save('습공기선도.png',b),'image/png')};im.onerror=e=>toast('그림을 만들지 못했습니다.');im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)}};
 let last='';el.oninput=e=>{const i=e.target.id,p=S.pts.find(q=>q.id===S.sel),v=num(e.target.value),d=e.target.dataset;if(last!==i&&/^(c-(nm|t|v|shf|alt)|p[abq])/.test(i)){snap();last=i}
  if(d.pr!==undefined){S.pr[d.pr][d.k]=d.k==='q'?v:e.target.value;return redraw()}
  if(i==='c-nm'){p.nm=e.target.value;$(`[data-p="${p.id}"]`).textContent=p.nm;redraw()}
  if(i==='c-t'||i==='c-v'){const t=num($('#c-t').value),x=num($('#c-v').value),a=isFinite(t)&&isFinite(x)?E.airFrom('db',t,S.k2,x,P()):null;$('#c-v').parentNode.style.borderColor=a?'':'var(--hot)';if(a){p.t=t;p.w=a.w;redraw()}}
  if(i==='c-shf'){S.shf=e.target.value;redraw()}if(i==='c-alt'&&isFinite(v)){S.alt=v;S.pts.forEach(sat);redraw()}};
 el.onchange=e=>{const i=e.target.id;last='';if(i==='c-k'){S.k2=e.target.value;redraw(true);$('#c-k')?.focus()}if(i==='c-r'){S.r=e.target.value;redraw()}if(i==='c-pre'&&e.target.value){snap();S=mk(e.target.value);e.target.value='';$('#c-r').value=S.r;$('#c-alt').value=0;redraw(true)}}}
export const chartState=()=>S;
