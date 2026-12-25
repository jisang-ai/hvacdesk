// 드라이룸 도구. 표준공기 기준 풍량(CMH)과 SI 단위로 계산한다.
import * as E from './engine.js';
import {ACT} from './data.js';
const HV=2450;                                   // 상온 수증기 증발잠열 kJ/kg
const ks=o=>Object.keys(o),round=(x,k)=>Math.ceil(x/k-1e-9)*k;
export const xdp=t=>E.wFromPv(E.pws(t),101.325); // 노점 → 절대습도 kg/kg
export const dpx=x=>x>0?E.dewpoint(E.pvFromW(x,101.325)):NaN;
export const manG=a=>ACT[a][1]*3600/HV;          // 1인 수분 발생량 g/h
const OUT={'건조 에어락 (노점 −20 ℃)':-20,'에어락 (노점 0 ℃)':0,'일반 복도 (23 ℃, 50 %)':12,'일반 복도 (26 ℃, 60 %)':17.6,'직접 입력':null};
const cap=(kw,K)=>[kw,kw*E.KCAL,kw*E.KCAL/K.hp_c.lo];

// 실내 수분부하 kg/h. 문은 차압 ΔP로 생기는 오리피스 유량이 열려 있는 동안 들어온다고 본다
export function moist({N,g,doors,x,xa,dP,pm=0,etc=0},K){
 const v=Math.sqrt(2*dP/K.rho_a.lo),man=N*g/1000,qd=doors.reduce((a,d)=>a+K.cd.lo*d.w*d.h*v*d.s*d.c*d.n,0),dr=Math.max(0,qd*K.rho_a.lo*(xa-x)),ot=(man+dr+pm)*etc/100;
 return{man,dr,pm,ot,qd,sum:man+dr+pm+ot}}
// 필요 건조공기량 CMH
export const dryQ=(W,x,xs,K)=>x>xs?W/(K.rho_a.lo*(x-xs)):Infinity;
// 로터 입구 혼합과 출구 온도. 출구 온도 = 입구 + 응축잠열 승온 + 재생열이 로터에 묻어 넘어오는 승온(cy, 개략 8 K)
export function rotorIn({oa,ra,tp,xp,tr,xr}){const q=oa+ra;return{q,t:(oa*tp+ra*tr)/q,x:(oa*xp+ra*xr)/q}}
export const rotorOut=(t,dx,cy)=>t+2501*Math.max(0,dx)/1.006+cy;
export const rotorD=(q,v,f)=>Math.sqrt(4*q/3600/v/f/Math.PI);
export const regen=(q,t,tr,K)=>K.rho_a.lo*K.cp_a.lo*q/3600*(tr-t);
const cool=(q,h1,h2,K)=>K.rho_a.lo*q/3600*Math.max(0,h1-h2);

export function addDry({T,n,clim,basis,lowH,H,hk,kc}){
 const x3=x=>n(x*1000,x<.001?4:x<.01?3:2),adj=[['ad','도어 바깥 공기','',ks(OUT)[0],{opt:ks(OUT),fill:(v,s)=>{if(OUT[v]!=null)s.adp=OUT[v]}}],['adp','도어 바깥 노점','℃',-20]];
 const doorRows=init=>['door','도어','',null,{rows:[['w','폭 m',.9],['h','높이 m',2.1],['n','개수',1],['c','1개당 개폐 회/h',2],['s','1회 열림 초',10]],init:[init]}];
 const DR=['warn','도어 침입량은 차압만큼의 바람이 열린 시간 동안 들어온다고 본 시간평균값입니다. 문을 여는 순간에는 노점이 더 올라갑니다.'];
 const low=dp=>dp<-60?['warn',`공급 노점 ${n(dp,0)} ℃는 1단 로터로 어려운 범위입니다. 2단 로터나 퍼지 구성을 제조사와 확인하세요.`]:dp<-40?['warn',`공급 노점 ${n(dp,0)} ℃는 퍼지와 재생온도에 크게 좌우됩니다. 로터 제조사 선정표로 확인하세요.`]:null;
 const CO={name:'장비 용량',head:['장비','풍량 CMH','kcal/h','kW','직팽 HP']};
 const line=(l,q,kw,K,dx=true)=>{const[a,b,c]=cap(kw,K);return[l,n(q,0),n(b,0),n(a,1),dx?n(c,1):'–']};

 T('dryroom','dry','드라이룸 종합 설계','실 조건과 목표 노점으로 수분부하, 제습풍량, 외기량, 로터와 코일 용량을 한 번에 잡습니다.',[
  ['A','바닥면적','m²',80],['H','천장고','m',3],['t','실내 온도','℃',23],['dp','실내 노점','℃',-40],
  ...clim((s,c)=>{s.ot=c.db;s.owb=c.wb;s.wt=c.h}),['ot','여름 외기 건구','℃',31.2],['owb','여름 외기 습구','℃',25.5],['wt','겨울 외기 건구','℃',-11.3],
  ['N','작업인원','인',4],['act','활동','','가벼운 작업대 작업',{opt:ks(ACT)}],...adj,doorRows([.9,2.1,1,2,10]),['pm','제품·공정 수분','kg/h',0],['etc','기타 수분 여유','%',10],
  H('env','외피·조명','kcal/h·m²',52,60),H('eq','실내 장비 발열','kcal/h',4300,5),['ts','급기 온도','℃',15],['nm','최소 환기횟수','회/h',15],
  ['ex','공정 배기','CMH',500],['dP','목표 차압','Pa',10],['lk','틈새 누기면적','cm²',150,{hint:'문틈, 관통부, 판넬'}],['fa','1인 외기량','CMH/인',35],
  ['sdp','제습기 출구 노점','℃',-60],['way','급기 방식','','전량 로터',{opt:['전량 로터','로터 + 순환기'],seg:1}],['tp','예냉 출구 온도','℃',12],['rc','환기 예냉','','있음',{opt:['있음','없음'],seg:1}],['pg','퍼지 풍량비','%',10],['rr','재생 풍량비','%',33],['tr','재생 온도','℃',140],['cy','재생열 전달 승온','K',8,{hint:'제조사 값'}],['v','로터 면풍속','m/s',2.5],['mg','장비 여유율','%',10]],(i,K)=>{
  const V=i.A*i.H,x=xdp(i.dp),xs=xdp(i.sdp),o=E.airFrom('db',i.ot,'wb',i.owb),rho=K.rho_a.lo,cp=K.cp_a.lo;
  if(!o||!(x>0)||!(xs>0))return{main:[['결과','–','']],chk:[['bad','외기조건이나 노점을 확인하세요.']]};
  if(xs>=x)return{main:[['결과','–','']],chk:[['bad','제습기 출구 노점은 실내 노점보다 낮아야 합니다.']]};
  if(i.ts>=i.t)return{main:[['결과','–','']],chk:[['bad','급기 온도는 실내 온도보다 낮아야 합니다.']]};
  const g=manG(i.act),m=moist({N:i.N,g,doors:i.door,x,xa:xdp(i.adp),dP:i.dP,pm:i.pm,etc:i.etc},K),S=(i.env*i.A+i.N*ACT[i.act][0])/1000+i.eq;
  const q1=S/(rho*cp*(i.t-i.ts))*3600,q2=V*i.nm,q3=dryQ(m.sum,x,xs,K),leak=E.leak(i.lk/1e4,i.dP,K.cd.lo,rho)*3600,o1=i.N*i.fa,oa0=Math.max(o1,i.ex+leak);
  const all=i.way==='전량 로터',Qr=round(all?Math.max(q1,q2,q3,oa0):Math.max(q3,oa0),100),SA=Math.max(Qr,round(Math.max(q1,q2),100)),cir=SA-Qr,pu=Qr*i.pg/(100-i.pg),QP=Qr+pu,OA=oa0+pu,RA=Math.max(0,QP-OA);
  const names=[[q1,'현열부하'],[q2,'환기횟수'],[q3,'수분부하'],[oa0,'배기·양압 외기']],gov=names.reduce((a,b)=>b[0]>a[0]?b:a)[1];
  const xp=Math.min(o.w,E.airRH(i.tp,95).w),P=E.air(i.tp,xp),R=E.air(i.t,x),trc=i.rc==='있음'?Math.min(i.tp,i.t):i.t,I=rotorIn({oa:OA,ra:RA,tp:i.tp,xp,tr:trc,xr:x});
  const to=rotorOut(I.t,I.x-xs,i.cy),f=1+i.mg/100,Qg=QP*i.rr/100;
  const pc=cool(OA,o.h,P.h,K)*f,rc=rho*cp*RA/3600*(i.t-trc)*f,ac=rho*cp*Qr/3600*Math.max(0,to-i.ts)*f,rgS=regen(Qg,i.ot,i.tr,K)*f,rgW=regen(Qg,i.wt,i.tr,K)*f,rg=Math.max(rgS,rgW),bc=rho*cp*cir/3600*(i.t-i.ts)*f,co=pc+rc+ac+bc;
  const xr=xs+m.sum/(rho*Qr),dpr=dpx(xr),D=round(rotorD(QP,i.v,i.pg>0?2/3:3/4)*1000,50),st=E.steamP(601.3);
  return{x:{q:SA,src:basis(i,{db:i.ot,wb:i.owb,h:i.wt})},main:[['제습기 급기풍량',n(Qr,0),'CMH'],['실내 수분부하',n(m.sum,2),'kg/h'],['냉각 합계',hk(co),'kcal/h'],['재생 가열',hk(rg),'kcal/h']],
  rows:[['지배 조건',gov,''],['환기횟수',n(SA/V,1),'회/h'],...(cir>0?[['순환기 풍량',n(cir,0),'CMH']]:[]),['외기량 (퍼지 보충 포함)',n(OA,0),'CMH'],['환기 풍량',n(RA,0),'CMH'],['로터 처리풍량',n(QP,0),'CMH'],['재생풍량',n(Qg,0),'CMH'],['로터 지름 (개략)',n(D,0),'mm'],['이 풍량에서 예상 실내 노점',n(dpr,1),'℃'],['로터 입구 / 출구 습도',`${x3(I.x)} / ${x3(xs)}`,'g/kg'],['로터 출구 온도 (개략)',n(to,0),'℃'],['직팽식 실외기 합계',n(co*E.KCAL/K.hp_c.lo,1),'HP'],['재생 증기 (0.5 MPa 게이지)',n(rg*3600/st.hfg,0),'kg/h']],
  bars:[['인체',m.man],['도어',m.dr],['제품·공정',m.pm],['기타 여유',m.ot]].map(([l,v])=>[l,v,n(v,3)+' kg/h']),
  tbl:{...CO,rows:[line('외기 예냉',OA,pc,K),...(rc>0?[line('환기 예냉',RA,rc,K)]:[]),line('후냉각',Qr,ac,K),...(cir>0?[line('순환기 냉각',cir,bc,K)]:[]),line('재생 가열 (여름)',Qg,rgS,K,false),line('재생 가열 (겨울)',Qg,rgW,K,false)]},
  steps:[`실내 절대습도 x = ${x3(x)} g/kg (노점 ${i.dp} ℃), 제습기 출구 x = ${x3(xs)} g/kg (노점 ${i.sdp} ℃)`,`인체 수분 = ${i.N}인×${n(g,0)} g/h = ${n(m.man,3)} kg/h`,`도어 침입 = Cd·A·√(2ΔP/ρ)×열린 시간 = ${n(m.qd,1)} m³/h, 수분 = ${n(m.dr,3)} kg/h`,`현열 제거 풍량 = q/(${n(rho*cp*E.KCAL/3600,3)}×ΔT) = ${hk(S)}/(${n(rho*cp*E.KCAL/3600,3)}×${n(i.t-i.ts,1)}) = ${n(q1,0)} CMH`,`환기횟수 풍량 = ${n(V,0)}×${i.nm} = ${n(q2,0)} CMH`,`수분 제거 풍량 = W/(ρ(x−xs)) = ${n(m.sum,3)}/(${rho}×${n((x-xs)*1000,4)}/1000) = ${n(q3,0)} CMH`,`외기 = max(인원 ${n(o1,0)}, 배기 ${n(i.ex,0)}+누기 ${n(leak,0)}) + 퍼지 ${n(pu,0)} = ${n(OA,0)} CMH`,`외기 예냉 = ρ·Q·(h₁−h₂)/4.187 = ${rho}×${n(OA,0)}×(${n(o.h,1)}−${n(P.h,1)})/4.187×${n(f,2)} = ${kc(pc)}`,`후냉각 = ${n(rho*cp*E.KCAL/3600,3)}×${n(Qr,0)}×(${n(to,0)}−${i.ts})×${n(f,2)} = ${kc(ac)}`,`재생 = ${n(rho*cp*E.KCAL/3600,3)}×${n(Qg,0)}×(${i.tr}−(${rgW>=rgS?i.wt:i.ot}))×${n(f,2)} = ${kc(rg)}`],
  chk:[[dpr<=i.dp+.05?'ok':'bad',`예상 실내 노점 ${n(dpr,1)} ℃ (목표 ${i.dp} ℃ 이하)`],[I.x>xs?'ok':'bad',`로터 제습 폭 ${x3(I.x-xs)} g/kg, 입구 습도 ${x3(I.x)} g/kg 이내`],low(i.sdp),QP<OA-1?['bad','외기가 로터 처리풍량보다 많습니다.']:null,OA>Qr*.5?['warn',`외기 비율 ${n(OA/QP*100,0)} %로 전외기에 가깝습니다. 배기 재사용이나 배기량 축소를 검토하세요.`]:null,rgW>rgS?['warn',`재생 히터는 겨울 외기 기준이 여름보다 ${n((rgW/rgS-1)*100,0)} % 큽니다. 겨울에 재생온도를 낮출 수 있는지 제조사와 확인하세요.`]:null,m.dr>m.sum*.4?['warn','도어 침입이 수분부하의 40 %를 넘습니다. 건조 에어락과 개폐 횟수를 먼저 검토하세요.']:null,DR,lowH(i,o.h)]}},
  '개략 설계용입니다. 로터 출구 노점, 출구 온도, 지름, 재생열은 로터 제조사 선정표로 확정하세요.');

 T('dry-moist','dry','드라이룸 수분부하','인원, 도어, 공정 수분을 더해 실내 수분부하와 필요한 건조공기량을 구합니다.',[['dp','실내 노점','℃',-40],['sdp','공급 노점','℃',-60],['N','작업인원','인',4],['mo','1인 수분 기준','','활동으로',{opt:['활동으로','직접 입력'],seg:1}],['act','활동','','가벼운 작업대 작업',{opt:ks(ACT),when:i=>i.mo==='활동으로'}],['g','1인 수분 발생','g/h',150,{when:i=>i.mo!=='활동으로'}],...adj,['dP','실 차압','Pa',10],doorRows([.9,2.1,1,2,10]),['pm','제품·공정 수분','kg/h',0],['etc','기타 여유','%',10,{hint:'투습, 틈새'}],['V','실 체적','m³',240]],(i,K)=>{
  const x=xdp(i.dp),xs=xdp(i.sdp),g=i.mo==='활동으로'?manG(i.act):i.g,m=moist({N:i.N,g,doors:i.door,x,xa:xdp(i.adp),dP:i.dP,pm:i.pm,etc:i.etc},K),q=dryQ(m.sum,x,xs,K);
  const S=[...new Set([-20,-30,-40,-50,-60,-70,i.sdp])].filter(d=>d<i.dp).sort((a,b)=>b-a);
  return{x:{q:Math.round(q)},main:[['실내 수분부하',n(m.sum,3),'kg/h'],['필요 건조공기량',n(q,0),'CMH']],rows:[['환기횟수',n(q/i.V,1),'회/h'],['1인 수분 발생',n(g,0),'g/h'],['도어 침입풍량 (시간평균)',n(m.qd,1),'m³/h'],['실내 / 공급 절대습도',`${x3(x)} / ${x3(xs)}`,'g/kg']],bars:[['인체',m.man],['도어',m.dr],['제품·공정',m.pm],['기타 여유',m.ot]].map(([l,v])=>[l,v,n(v,3)+' kg/h']),
  tbl:{name:'공급 노점별 필요 풍량',head:['공급 노점 ℃','절대습도 g/kg','필요 풍량 CMH','환기횟수 회/h'],rows:S.map(d=>{const z=dryQ(m.sum,x,xdp(d),K);return[n(d,0),x3(xdp(d)),n(z,0),n(z/i.V,1)]})},
  steps:[`인체 = ${i.N}×${n(g,0)}/1000 = ${n(m.man,3)} kg/h`,`도어 풍량 = Cd·A·√(2ΔP/ρ)×열린 시간 = ${n(m.qd,1)} m³/h`,`도어 수분 = ρ·Q·(x₁−x₂) = ${n(m.dr,3)} kg/h`,`건조공기량 = W/(ρ(x−xs)) = ${n(m.sum,3)}/(${K.rho_a.lo}×${n((x-xs)*1000,4)}/1000) = ${n(q,0)} CMH`],
  chk:[xs<x?null:['bad','공급 노점은 실내 노점보다 낮아야 합니다.'],low(i.sdp),m.man>m.sum*.6?['warn','수분부하 대부분이 사람입니다. 동시 작업인원 제한이 풍량을 줄이는 가장 큰 방법입니다.']:null,DR]}},'공급 노점을 실내보다 10~20 ℃ 낮게 잡으면 풍량 증가가 완만해집니다. 표에서 줄어드는 폭을 비교하세요.');

 T('dry-people','dry','드라이룸 허용 인원','정해진 풍량과 공급 노점으로 목표 노점을 지키며 들어갈 수 있는 인원을 구합니다.',[['q','제습기 급기풍량','CMH',6000],['dp','실내 노점','℃',-40],['sdp','공급 노점','℃',-60],['act','활동','','가벼운 작업대 작업',{opt:ks(ACT)}],['w0','인체 외 수분부하','kg/h',.1,{hint:'도어, 공정, 투습'}],['mg','풍량 여유','%',50]],(i,K)=>{
  const x=xdp(i.dp),xs=xdp(i.sdp),g=manG(i.act),q1=dryQ(g/1000,x,xs,K),rm=K.rho_a.lo*i.q*(x-xs)-i.w0,N=Math.max(0,Math.floor(rm*1000/g/(1+i.mg/100)+1e-9)),mx=Math.max(0,Math.floor(rm*1000/g+1e-9));
  return{main:[['허용 인원',n(N,0),'인'],['1인당 필요 풍량',n(q1*(1+i.mg/100),0),'CMH/인']],rows:[['여유 없는 한계 인원',n(mx,0),'인'],['1인당 최소 풍량',n(q1,0),'CMH/인'],['1인 수분 발생',n(g,0),'g/h'],['사람에 쓸 수 있는 제습량',n(Math.max(0,rm),3),'kg/h']],
  tbl:{name:'인원별 예상 노점',head:['인원','수분부하 kg/h','예상 실내 노점 ℃','판정'],rows:Array.from({length:Math.min(12,Math.max(6,mx+3))},(_,k)=>{const W=i.w0+k*g/1000,d=dpx(xs+W/(K.rho_a.lo*i.q));return[k,n(W,3),n(d,1),d<=i.dp+.05?'가능':'초과']})},
  steps:[`1인당 풍량 = g/(ρ(x−xs)) = ${n(g/1000,3)}/(${K.rho_a.lo}×${n((x-xs)*1000,4)}/1000) = ${n(q1,0)} CMH`,`사람에 쓸 수 있는 제습량 = ρ·Q·(x−xs) − ${i.w0} = ${n(rm,3)} kg/h`],
  chk:[xs<x?null:['bad','공급 노점은 실내 노점보다 낮아야 합니다.'],N<1?['bad','이 조건에서는 상주 작업이 어렵습니다. 풍량을 늘리거나 공급 노점을 낮추세요.']:['ok',`여유 ${i.mg} %를 두고 ${N}인까지`],low(i.sdp)]}},'실내 전체가 고르게 섞인다고 본 값입니다. 작업 위치 노점은 기류에 따라 다르므로 노점계 위치를 같이 정하세요.');

 T('dry-rotor','dry','제습로터·재생열량','처리풍량과 면풍속으로 로터 지름을 잡고 재생풍량과 재생 히터 용량을 구합니다.',[['mode','방식','','지름 구하기',{opt:['지름 구하기','기존 로터 검토'],seg:1}],['q','로터 처리풍량','CMH',6000],['v','면풍속','m/s',2.5,{when:i=>i.mode[0]==='지'}],['D','로터 지름','mm',1200,{when:i=>i.mode[0]==='기'}],['sec','로터 구획','','처리 3/4, 재생 1/4',{opt:['처리 3/4, 재생 1/4','처리 2/3, 퍼지 1/12, 재생 1/4']}],['ti','입구 온도','℃',12],['xi','입구 습도','g/kg',4],['xo','출구 습도','g/kg',.1],['ts','후냉각 온도','℃',15],['cy','재생열 전달 승온','K',8,{hint:'제조사 값'}],['rr','재생 풍량비','%',33],['tr','재생 온도','℃',140],['ta','재생 외기 (여름)','℃',34],['tw','재생 외기 (겨울)','℃',-11],['mg','여유율','%',10]],(i,K)=>{
  const fr=i.sec.includes('2/3')?2/3:3/4,f=1+i.mg/100,D=i.mode[0]==='지'?round(rotorD(i.q,i.v,fr)*1000,50):i.D,v=i.q/3600/(Math.PI*(D/1000)**2/4*fr),dx=(i.xi-i.xo)/1000,W=K.rho_a.lo*i.q*dx,to=rotorOut(i.ti,dx,i.cy),Qg=i.q*i.rr/100,a=regen(Qg,i.ta,i.tr,K)*f,b=regen(Qg,i.tw,i.tr,K)*f,m=Math.max(a,b),ac=K.rho_a.lo*K.cp_a.lo*i.q/3600*Math.max(0,to-i.ts)*f,st=E.steamP(601.3);
  return{main:[['로터 지름',n(D,0),'mm'],['재생 가열',hk(m),'kcal/h'],['제습량',n(W,1),'kg/h']],rows:[['실제 면풍속',n(v,2),'m/s'],['재생풍량',n(Qg,0),'CMH'],['재생 가열 여름 / 겨울',`${hk(a)} / ${hk(b)}`,'kcal/h'],['재생 증기 (0.5 MPa 게이지)',n(m*3600/st.hfg,0),'kg/h'],['로터 출구 온도 (개략)',n(to,0),'℃'],['출구 노점',n(dpx(i.xo/1000),1),'℃'],['후냉각',hk(ac),'kcal/h'],['제습 1 kg당 재생열',W>0?hk(m/W):'–','kcal/kg']],
  tbl:{name:'면풍속별 지름',head:['면풍속 m/s','필요 지름 mm'],rows:[1.5,2,2.5,3].map(u=>[n(u,1),n(rotorD(i.q,u,fr)*1000,0)])},
  steps:[`D = √(4Q/(π·v·구획비)) = √(4×${n(i.q/3600,3)}/(π×${n(v,2)}×${n(fr,2)})) → ${n(D,0)} mm`,`제습량 = ρ·Q·Δx = ${K.rho_a.lo}×${n(i.q,0)}×${n(dx*1000,2)}/1000 = ${n(W,1)} kg/h`,`출구 온도 = ${i.ti} + 2501×Δx/1.006 + ${i.cy} = ${n(to,1)} ℃ (개략)`,`재생 = ${n(K.rho_a.lo*K.cp_a.lo*E.KCAL/3600,3)}×Q×ΔT×${n(f,2)} = ${kc(m)}`],
  chk:[i.xo<i.xi&&i.xo>0?null:['bad','출구 습도는 0보다 크고 입구 습도보다 작아야 합니다. 제습 폭은 입구 습도를 넘을 수 없습니다.'],[v<=2.55?'ok':v<=3?'warn':'bad',`면풍속 ${n(v,2)} m/s (통상 2.5 이하, 최대 3.0)`],b>a?['warn','히터는 겨울 외기에서 더 큽니다. 겨울 재생온도를 낮출 수 있으면 여름 값으로 줄일 수 있는지 확인하세요.']:null,low(dpx(i.xo/1000))]}},'지름은 허브와 케이싱을 뺀 유효면적 개략값입니다. 제조사 표준 지름과 200/400 mm 깊이별 성능표로 확정하세요.');

 T('dry-coil','dry','제습기 냉각코일','외기 예냉, 환기 예냉, 후냉각 코일 용량과 실외기, 냉수량을 구합니다.',[...clim((s,c)=>{s.ot=c.db;s.owb=c.wb}),['ot','외기 건구','℃',31.2],['owb','외기 습구','℃',25.5],['oa','외기량','CMH',1500],['tp','예냉 출구 온도','℃',12],['rh','예냉 출구 습도','%',95],['nc','예냉 단수','','2단',{opt:['1단','2단'],seg:1}],['ra','환기 풍량','CMH',4500],['rt','실내 온도','℃',23],['rp','환기 예냉 출구','℃',12,{hint:'없으면 실내 온도'}],['sq','후냉각 풍량','CMH',6000],['to','로터 출구 온도','℃',34],['ts','후냉각 출구 온도','℃',15],['mg','여유율','%',10]],(i,K)=>{
  const o=E.airFrom('db',i.ot,'wb',i.owb),p0=E.airRH(i.tp,i.rh);if(!o)return{main:[['결과','–','']],chk:[['bad','외기조건을 확인하세요.']]};const p=o.w<p0.w?E.air(i.tp,o.w):p0,f=1+i.mg/100,c=K.rho_a.lo*K.cp_a.lo/3600,pc=cool(i.oa,o.h,p.h,K)*f,two=i.nc==='2단',rc=c*i.ra*Math.max(0,i.rt-i.rp)*f,ac=c*i.sq*Math.max(0,i.to-i.ts)*f,s=pc+rc+ac,w=k=>n(k/(4.186*5)*60,0),row=(l,q,k)=>[...line(l,q,k,K),w(k)];
  return{x:{kw:s,src:basis(i,{db:i.ot,wb:i.owb})},main:[['냉각 합계',hk(s),'kcal/h'],['직팽식 실외기',n(s*E.KCAL/K.hp_c.lo,1),'HP']],rows:[['외기 예냉 제습량',n(K.rho_a.lo*i.oa*Math.max(0,o.w-p.w),1),'kg/h'],['예냉 출구 절대습도',x3(p.w),'g/kg'],...(two?[['1단 출구 엔탈피 (중간점)',n((o.h+p.h)/2,1),'kJ/kg']]:[]),['냉수량 합계 (5 ℃차)',w(s),'LPM']],
  tbl:{...CO,head:[...CO.head,'냉수 LPM'],rows:[...(two?[row('외기 예냉 1단',i.oa,pc/2),row('외기 예냉 2단',i.oa,pc/2)]:[row('외기 예냉',i.oa,pc)]),row('환기 예냉',i.ra,rc),row('후냉각',i.sq,ac)]},
  steps:[`외기 예냉 = ρ·Q·(h₁−h₂)/4.187×${n(f,2)} = ${K.rho_a.lo}×${n(i.oa,0)}×(${n(o.h,1)}−${n(p.h,1)})/4.187×${n(f,2)} = ${kc(pc)}`,`환기 예냉 = ${n(c*E.KCAL,3)}×${n(i.ra,0)}×(${i.rt}−${i.rp})×${n(f,2)} = ${kc(rc)}`,`후냉각 = ${n(c*E.KCAL,3)}×${n(i.sq,0)}×(${i.to}−${i.ts})×${n(f,2)} = ${kc(ac)}`],
  chk:[i.tp<=7?['warn','예냉 출구 7 ℃ 이하는 코일 동결과 제상을 확인하세요.']:null,i.rp<i.rt?['ok','환기 예냉 용량을 합계에 넣었습니다.']:null,['warn','직팽 HP는 1HP당 개산 능력입니다. 실외기는 증발온도와 배관 길이 보정으로 확정하세요.'],lowH(i,o.h)]}});

 T('dry-dp','dry','저노점 환산표','노점, 절대습도, ppm, 상대습도를 서로 바꾸고 드라이룸에서 쓰는 노점을 표로 봅니다.',[['by','아는 값','','노점',{opt:['노점','절대습도','ppm (부피)'],seg:1}],['d','노점','℃',-40,{when:i=>i.by==='노점'}],['w','절대습도','g/kg',.1,{when:i=>i.by==='절대습도'}],['pp','수분 농도','ppmv',150,{when:i=>i.by[0]==='p'}],['t','실내 온도','℃',23]],i=>{
  const X=i.by==='노점'?xdp(i.d):i.by==='절대습도'?i.w/1000:E.wFromPv(101.325*i.pp/1e6/(1+i.pp/1e6),101.325),d=dpx(X),pv=E.pvFromW(X,101.325),rh=pv/E.pws(i.t)*100,ppm=z=>z/(101.325-z)*1e6,f=p=>n(p,p<100?1:0);
  if(!isFinite(d))return{main:[['결과','–','']],chk:[['bad','노점 −80 ℃부터 계산합니다.']]};
  return{main:[['노점',n(d,1),'℃'],['절대습도',x3(X),'g/kg'],['수분 농도',f(ppm(pv)),'ppmv']],rows:[['상대습도',n(rh,rh<1?3:1),'%'],['수증기 분압',n(pv*1000,2),'Pa'],['용적 절대습도',n(pv*1000/(461.5*(i.t+273.15))*1000,4),'g/m³']],
  tbl:{name:`노점별 습도 (실내 ${i.t} ℃)`,head:['노점 ℃','절대습도 g/kg','ppmv','상대습도 %'],rows:[0,-5,-10,-15,-20,-25,-30,-35,-40,-45,-50,-55,-60,-65,-70].map(z=>{const v=E.pws(z),r=v/E.pws(i.t)*100;return[z,x3(xdp(z)),f(ppm(v)),n(r,r<1?3:1)]})},steps:['0 ℃ 아래는 얼음 위 포화수증기압(서리점)으로 계산합니다.',`x = 0.622·Pv/(P−Pv) = ${x3(X)} g/kg, ppmv = Pv/(P−Pv)×10⁶ = ${f(ppm(pv))}`],chk:[rh>100?['bad','실내 온도보다 노점이 높습니다.']:null]}},'노점계가 서리점 기준인지 이슬점 기준인지 확인하세요. 영하에서는 두 값이 다릅니다.');
}
