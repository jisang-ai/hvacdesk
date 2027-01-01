// 설계 계산서 계산부. 화면(designui.js)과 분리해 두어 이 파일만으로 검산할 수 있다.
// 입력 열량은 kcal/h, 내부 계산은 kW, 풍량은 표준공기 CMH.
import * as E from './engine.js';
import {ACT,USE} from './data.js';

export const TYPES=['공조기 (AHU)','에어컨 (EHP)','FFU + 외조기','유니트쿨러'];
const[AH,EH,FF,UC]=TYPES;
export const PARTS=['외벽','지붕','유리창','비공조 인접'];
export const DIRS=['북','북동','동','남동','남','남서','서','북서'];
const AZ={북:180,북동:-135,동:-90,남동:-45,남:0,남서:45,서:90,북서:135};
// 난방 방위계수 (통상값)
const DF={북:1.2,북동:1.15,동:1.1,남동:1.05,남:1,남서:1.05,서:1.1,북서:1.15};
// 구조별 [감쇠율, 시간지연 h] (개략값)
export const MASS={'경량 (판넬)':[.95,1],'중간 (조적·ALC)':[.6,5],'중량 (콘크리트)':[.4,8]};
// 일사 계산 위도·경도. 목록에 없는 도시는 서울 값
const LL={서울:[37.57,126.97],인천:[37.48,126.62],수원:[37.27,126.99],춘천:[37.9,127.74],강릉:[37.75,128.89],대전:[36.37,127.37],청주:[36.64,127.44],전주:[35.82,127.15],서산:[36.78,126.49],광주:[35.17,126.89],대구:[35.89,128.62],부산:[35.1,129.03],진주:[35.16,128.04],울산:[35.56,129.32],포항:[36.03,129.38],목포:[34.82,126.38],제주:[33.51,126.53]};
// 맑은 날 일사 계수 [A W/m², B, C, 적위 °, 균시차 분] (매월 21일)
const SUN={7:[1085,.207,.136,20.6,-6.2],8:[1107,.201,.122,12.3,-2.4],9:[1151,.177,.092,0,7.5]};
// 외기온 일변화: 최고기온에서 일교차의 몇 배를 빼는지 (1시~24시, 최고 15시)
const DR=[.87,.92,.96,.99,1,.98,.93,.84,.71,.56,.39,.23,.11,.03,0,.03,.1,.21,.34,.47,.58,.68,.76,.82];
const rad=Math.PI/180,N=v=>Number.isFinite(v)?v:0,up=(x,k)=>Math.ceil(x/k-1e-9)*k,sum=(a,f)=>a.reduce((s,x)=>s+f(x),0),k0=v=>Math.round(v).toLocaleString('ko-KR');

// 가장 큰 시각. 값이 같으면 15시를 고른다
const top=(a,f)=>a.reduce((m,x)=>f(x)>f(m)+1e-9?x:m,a.find(x=>x.h===15)||a[0]);
export const tOut=(tx,dr,h)=>tx-dr*DR[(((h-1)%24)+24)%24];
/* 한 시각(시계시각)의 면별 일사량 W/m². dir이 없으면 수평면 */
export function solar(lat,lon,mon,h,dir){const[A,B,C,dec,et]=SUN[mon],H=15*(h+et/60+(lon-135)/15-12)*rad,L=lat*rad,d=dec*rad,sb=Math.cos(L)*Math.cos(d)*Math.cos(H)+Math.sin(L)*Math.sin(d);
 if(sb<=.02)return{D:0,d:0,I:0};
 const b=Math.asin(sb),Dn=A/Math.exp(B/sb);if(!dir)return{D:Dn*sb,d:Dn*C,I:Dn*(sb+C)};
 const cphi=Math.max(-1,Math.min(1,(sb*Math.sin(L)-Math.sin(d))/(Math.cos(b)*Math.cos(L)))),phi=Math.acos(cphi)*Math.sign(H||1),c=Math.cos(b)*Math.cos(phi-AZ[dir]*rad),Y=c>-.2?.55+.437*c+.313*c*c:.45;
 const D=Dn*Math.max(0,c),f=C*Y*Dn+.2*Dn*(C+sb)/2;return{D,d:f,I:D+f}}

/* 계통별 기본 설정 */
const fan=(q,pa,ef)=>q/3600*pa*E.MMAQ/1000/(ef/100);
// 간이 정압표 항목: [이름, 단위 손실 mmAq, m이면 길이에 곱한다]. 실무에서 개략으로 잡는 값이고 필터는 교환 직전 값
export const LOSS=[['외기·배기 루버',5],['프리필터',8],['미디엄필터',24],['헤파필터',30],['냉각코일',13],['가열코일',7],['엘리미네이터',5],['케이싱',3],['급기챔버',5],['모터댐퍼 (M.D)',3],['풍량조절댐퍼 (V.D)',3],['방화댐퍼 (F.D)',3],['급기덕트 (S.A)',.15,'m'],['환기·배기덕트 (R.A)',.1,'m'],['덕트 부속 (엘보·분기)',.05,'m'],['소음기',5],['풍량계',3],['취출구·그릴',3],['기타',5]];
const lossOf=nm=>LOSS.find(x=>x[0]===nm);
export const lossRow=(nm,q=1)=>{const x=lossOf(nm);return{nm,p:x[1],q,un:x[2]||'개'}};
// 정압 합계: 단위 손실 × 수량(길이). 예전에 저장한 행은 수량이 없어 1로 본다
export const rowLoss=x=>N(x.p)*(x.q==null||x.q===''?1:N(x.q));
export const sumLoss=(rows,fs)=>{const t=rows.reduce((a,x)=>a+rowLoss(x),0);return{t,P:up(t*(1+N(fs)/100),1)}};
export const FAN={
 [AH]:[['외기·배기 루버'],['프리필터'],['미디엄필터'],['냉각코일'],['가열코일'],['엘리미네이터'],['케이싱'],['모터댐퍼 (M.D)'],['풍량조절댐퍼 (V.D)',3],['급기덕트 (S.A)',50],['덕트 부속 (엘보·분기)',50],['취출구·그릴']],
 [FF]:[['외기·배기 루버'],['프리필터'],['미디엄필터'],['헤파필터'],['냉각코일'],['가열코일'],['엘리미네이터'],['케이싱'],['풍량조절댐퍼 (V.D)',2],['급기덕트 (S.A)',40],['덕트 부속 (엘보·분기)',40]]};
// 계통 공통 칸과 방식별 칸: [키, 이름, 단위, 처음 값, {opt, hint, h(kcal/h 입력), when}]
const DT=[['dw','냉수 온도차','℃',5],['dh','온수 온도차','℃',10]];
export const EQ={
 '공조기 (AHU)':[['ccr','코일 출구 습도','%',95],['src','냉열원','','냉수',{opt:['냉수','직팽 (DX)']}],['rhc','재열 제습','','없음',{opt:['없음','있음']}],['hum','가습','','있음',{opt:['있음','없음']}],['hsrc','온열원','','온수',{opt:['온수','증기','전기히터']}],...DT,['ret','환기팬 정압','mmAq',30,{hint:'없으면 0'}],['ef','팬 효율','%',60],['fsf','정압 여유','%',10],['fv','코일 면풍속','m/s',2.5]],
 '에어컨 (EHP)':[['iu','실내기 1대 능력','kcal/h',6200,{hint:'정격 냉방'}],['fl','배관 길이 보정','',.95],['fh','난방 저온 보정','',.85],['erv','전열교환기','','있음',{opt:['있음','없음']}],['ees','전열교환 온도효율','%',70],['eeh','전열교환 엔탈피효율','%',50]],
 'FFU + 외조기':[['q1','FFU 1대 풍량','CMH',900],['w1','FFU 1대 소비전력','W',120],['toa','외조기 급기온도','℃',16],['dc','건코일 입출구 온도차','K',7],...DT,['ef','외조기 팬 효율','%',60],['fsf','정압 여유','%',10]],
 '유니트쿨러':[['uc','유니트쿨러 1대 능력','kcal/h',6000,{hint:'설계 온도차 기준'}],['ua','유니트쿨러 1대 풍량','CMH',6000],['td','설계 온도차 TD','K',8,{hint:'고내 − 증발'}],['run','하루 냉각 운전','h',18,{hint:'제상 제외'}],['fd','팬·제상열','%',15],['m','하루 입고량','kg/일',2000],['t1','입고 온도','℃',10],['ch','냉각 시간','h',24],['c1','비열 (동결 전)','kcal/kg℃',.85],['tf','동결점','℃',-2],['lf','동결잠열','kcal/kg',55],['c2','비열 (동결 후)','kcal/kg℃',.45]]};
// 에너지 칸. 성적계수와 부하율은 방식별 처음 값이 다르다
export const EN=[['cd','냉방 일수','일/년',120],['cl','냉방 평균 부하율','%',55],['cop','냉방 COP (열원 전체)','',3.5],['hd','난방 일수','일/년',110],['hl','난방 평균 부하율','%',50],['hs','난방 열원','','히트펌프',{opt:['히트펌프','가스 보일러','증기','전기히터']}],['hc','난방 COP·효율','',3],['fd2','송풍 일수','일/년',250]];
const EV={'유니트쿨러':{cd:365,cl:70,cop:2,hd:0,fd2:365},'FFU + 외조기':{cd:200,cl:60,cop:3.5,fd2:365,hs:'가스 보일러',hc:.85},'공조기 (AHU)':{hs:'가스 보일러',hc:.85}};
export const enDef=ty=>({...Object.fromEntries(EN.map(x=>[x[0],x[3]])),...EV[ty]});
// 업체 견적이나 카탈로그에서 고른 장비의 능력. 비워 두면 비교하지 않는다
export const PICK=[['xc','선정 냉방능력','kcal/h',''],['xh','선정 난방능력','kcal/h',''],['xq','선정 팬 풍량','CMH',''],['xp','선정 팬 정압','mmAq',''],['xm','선정 전동기','kW','']];
export const eqDef=ty=>({xc:'',xh:'',xq:'',xp:'',xm:'',...Object.fromEntries(EQ[ty].map(x=>[x[0],x[3]])),fan:(FAN[ty]||[]).map(([nm,q])=>lossRow(nm,q))});
export const sysDef=(nm,type=AH)=>({nm,type,ts:15,h0:type==='공조기 (AHU)'||type==='에어컨 (EHP)'?8:0,h1:type==='공조기 (AHU)'||type==='에어컨 (EHP)'?19:24,mg:10,eq:{[type]:eqDef(type)},en:{[type]:enDef(type)}});
export const roomDef=(nm,sys,use='사무실')=>{const u=USE[use];return{id:Math.random().toString(36).slice(2,8),nm,sys,use,A:100,H:2.7,ti:26,rh:50,tw:22,rw:40,P:Math.round(u[0]*100)||0,act:'보통 사무',lt:u[1],eq:Math.round(u[2]*100*.859845/100)*100,uc:80,uh:40,inf:.3,wx:0,ach:6,oap:29,ex:0,pr:0,man:'',fb:FB[0],tv:2,...FZ,...EZ}};
export const wallDef=rid=>({rid,part:'외벽',dir:'남',A:20,U:.24,sc:.4,ms:'중량 (콘크리트)'});

/* 외피 간편 선택: 고른 조건으로 벽·유리·지붕을 만들어 벽체별 계산에 넘긴다 */
export const EASY='간편 선택';
export const FACE=['없음 (내부 실)','1면','2면 (모서리)','3면','4면'];
export const GLASS={'창 없음':0,'작음 (20 %)':.2,'보통 (40 %)':.4,'큼 (60 %)':.6};
// 단열 시기별 [외벽, 지붕, 유리창 열관류율 W/m²K, 일사취득계수, 구조]. 시기별 값은 중부지역 법정 기준, 일사취득계수와 아래 두 줄은 개략값
export const AGE={'2018년 이후':[.24,.15,1.5,.4],'2010년대':[.36,.2,2.1,.45],'2000년대':[.47,.29,3.84,.5],'2000년 이전':[.58,.41,3.37,.6],'단열 없음·단창':[2.5,2,5.8,.7],'판넬 (공장·창고)':[.35,.25,3,.5,'경량 (판넬)']};
// 기밀 수준별 침입외기 회/h: [외벽 없음, 1면, 2면, 3면, 4면]. 나쁨은 면수별 환기횟수 통상값, 보통은 기밀창 기준(절반, 0.5 이상)
export const TIGHT={'양압 (없음)':[0,0,0,0,0],'좋음 (기밀창)':[0,.3,.4,.5,.5],'보통':[.25,.5,.75,1,1],'나쁨 (틈새창)':[.5,1,1.5,2,2]};
export const EZ={fx:FACE[1],fd:'남',fg:'보통 (40 %)',fr:'아니오',fu:'2018년 이후',ft:'좋음 (기밀창)'};
export function easy(r0){const r={...EZ,...r0},k=Math.max(0,FACE.indexOf(r.fx)),u=AGE[r.fu]||AGE[EZ.fu],g=GLASS[r.fg]??.4,a=Math.sqrt(N(r.A))*N(r.H),i=Math.max(0,DIRS.indexOf(r.fd)),ms=u[4]||'중량 (콘크리트)',W=[];
 for(const d of[0,2,6,4].slice(0,k)){const dir=DIRS[(i+d)%8];if(a*(1-g)>0)W.push({rid:r.id,part:'외벽',dir,A:E.R1(a*(1-g),1),U:u[0],sc:.4,ms});if(a*g>0)W.push({rid:r.id,part:'유리창',dir,A:E.R1(a*g,1),U:u[2],sc:u[3],ms})}
 if(r.fr==='예')W.push({rid:r.id,part:'지붕',dir:'남',A:N(r.A),U:u[1],sc:.4,ms});return{W,inf:(TIGHT[r.ft]||TIGHT[EZ.ft])[k]}}

/* 방 하나의 상태와 부하 (kW) */
function room(r,D,S,wl,K){const b=D.b,V=r.A*r.H,rho=K.rho_a.lo,cp=K.cp_a.lo,cold=S.type===UC,byW=D.env==='벽체·유리별'||(D.env===EASY&&!cold);
 const st=E.airRH(r.ti,r.rh),wi=E.airRH(r.tw,r.rw),o=E.airFrom('db',b.ot,'wb',b.owb),ow=E.airRH(b.wt,Number.isFinite(b.wrh)?b.wrh:60),[lat,lon]=LL[b.city]||LL.서울,[qs,ql]=ACT[r.act];
 const W=byW?wl.filter(w=>w.rid===r.id&&w.A>0):[],unit=byW?0:r.uc*r.A/E.KCAL,ab=b.col==='어두운 색'?.052:.026,mon=+b.mon[0],qi=N(r.inf)*V/3600;
 // 벽체 한 면의 시각별 취득열: 상당외기온도의 일평균 + 감쇠·지연된 변동분
 const sa=(w,h)=>{const I=w.part==='지붕'?solar(lat,lon,mon,h).I:solar(lat,lon,mon,h,w.dir).I;return tOut(b.ot,b.dr,h)+ab*I-(w.part==='지붕'?3.9:0)};
 const avg=new Map(W.filter(w=>w.part==='외벽'||w.part==='지붕').map(w=>[w,Array.from({length:24},(_,h)=>sa(w,h+1)).reduce((a,x)=>a+x,0)/24]));
 const wall=(w,h)=>{if(w.part==='유리창')return[w.U*w.A*(tOut(b.ot,b.dr,h)-r.ti)/1000,w.A*w.sc*solar(lat,lon,mon,h,w.dir).I/1000];if(w.part==='비공조 인접')return[w.U*w.A*(b.ot-r.ti)*.5/1000,0];const[f,l]=MASS[w.ms]||MASS['중량 (콘크리트)'];return[w.U*w.A*(avg.get(w)+f*(sa(w,h-l)-avg.get(w))-r.ti)/1000,0]};
 const ppl=r.P*qs/1000,pl=r.P*ql/1000,lt=r.lt*r.A/1000,ev=N(r.eq)/E.KCAL,il=Math.max(0,rho*(r.ti<=0?2834:2501)*qi*(o.w-st.w)),ot=N(r.wx)*2501/3600;
 const hr=Array.from({length:24},(_,k)=>{const h=k+1,t=tOut(b.ot,b.dr,h),w=W.map(x=>wall(x,h)),env=unit+sum(w,x=>x[0]),sun=sum(w,x=>x[1]),inf=rho*cp*qi*(t-r.ti);return{h,t,env,sun,inf,S:env+sun+inf+ppl+lt+ev}}),L=pl+il+ot;
 const on=hr.filter(x=>x.h>S.h0&&x.h<=S.h1),pk=top(on.length?on:hr,x=>x.S);
 // 난방은 내부발열을 빼지 않는다
 const htr=W.length?sum(W,w=>w.U*w.A*(r.tw-b.wt)*(w.part==='비공조 인접'?.5:w.part==='지붕'?1.2:DF[w.dir]||1)/1000):byW?0:r.uh*r.A/E.KCAL,hin=rho*cp*qi*(r.tw-b.wt),Qh=cold?0:Math.max(0,htr+hin);
 return{r,byW,wallQ:W.map(w=>({w,q:wall(w,pk.h)})),V,st,wi,o,ow,hr,pk,L,parts:{외피:pk.env,일사:pk.sun,조명:lt,기기:ev,인체현열:ppl,침입현열:pk.inf,인체잠열:pl,침입잠열:il,기타잠열:ot},S:pk.S,Qh,htr,hin,W:L*3600/2501}}
/* 풍량 선정 기준과 실내온도 허용편차별 [환기횟수 회/h, 취출온도차 상한 K]. 환기횟수 = 30 ÷ 편차 (실무 식), 취출온도차는 개략값. 화면에서 고칠 수 있다 */
export const FB=['가장 큰 값 (자동)','현열 제거','환기횟수','온도편차','직접 지정'];
export const TOL={'관리 안 함':[0,0],'±3 ℃':[10,10],'±2 ℃':[15,10],'±1 ℃':[30,9],'±0.5 ℃':[60,6],'±0.2 ℃':[150,3]};
// v3.4에서 저장한 편차 이름과 처음 값을 새 식으로 바꾼다
export const tolFix=r=>{const o={'±2 ℃ (일반 냉방)':['±2 ℃',5],'±1 ℃':['±1 ℃',5],'±0.5 ℃':['±0.5 ℃',8],'±0.1~0.2 ℃':['±0.2 ℃',12]}[r.tol];if(!o||r.tv===2)return;r.tol=o[0];if(Number(r.tach)===o[1])r.tach=TOL[o[0]][0]};
export const FZ={tol:'관리 안 함',tach:0,tdt:0};
export const fbOf=r=>r.fb??(Number(String(r.man??'').replace(/,/g,''))>0?FB[4]:FB[0]);
/* 풍량과 외기량. 기준을 고르면 그 풍량을, 고르지 않으면 가장 큰 풍량을 쓴다. 외기량은 항상 넘긴다 */
function flow(m,D,S,K){const r=m.r,rho=K.rho_a.lo,cp=K.cp_a.lo,ty=S.type,dT=r.ti-S.ts,oa=up(Math.max(r.P*N(r.oap),N(r.ex)+N(r.pr)*m.V),10);
 if(ty===UC)return{q1:0,q2:0,oa:0,SA:0,gov:'유니트쿨러 풍량'};
 const kq=Math.max(0,m.S)/(rho*cp)*3600,q1=dT>0?kq/dT:Infinity,q2=N(r.ach)*m.V,on=(r.tol??FZ.tol)!==FZ.tol,qa=on?N(r.tach)*m.V:0,qd=on&&ty!==FF&&N(r.tdt)>0?kq/N(r.tdt):0,q3=Math.max(qa,qd),fb=fbOf(r),
  P=[[q1,'현열 제거'],[q2,'환기횟수'],[q3,'온도편차'],[oa,'외기·배기']],big=a=>a.reduce((a,x)=>x[0]>a[0]?x:a),all=big(ty===FF?P.slice(1):P),man=fb===FB[4]&&Number.isFinite(r.man)&&r.man>0,g=man?[r.man,'직접 지정']:fb===FB[0]||fb===FB[4]?all:big([P.find(x=>x[1]===fb),P[3]]),SA=man?r.man:up(g[0],g[0]>=1000?100:10);
 return{q1,q2,q3,qa,qd,oa,SA,need:all[0],gov:g[1],fb,dts:SA>0?kq/SA:NaN}}
const lpm=(kw,dt)=>kw*E.KCAL/60/dt;
const fanSel=(nm,q,p,ef)=>{const bk=fan(q,p,ef);return{nm,q,p,bk,mt:p>0?E.motor(bk*1.15):0}};
/* 계통 하나의 장비 선정 */
function select(S,R,D,K){const ty=S.type,eq=S.eq[ty],b=D.b,rho=K.rho_a.lo,cp=K.cp_a.lo,f=1+N(S.mg)/100,o=R[0].o,ow=R[0].ow,A=sum(R,m=>m.r.A),V=sum(R,m=>m.V),SA=sum(R,m=>m.f.SA),OA=Math.min(ty===UC?0:SA,sum(R,m=>m.f.oa)),L=sum(R,m=>m.L),Qh=sum(R,m=>m.Qh);
 // 계통 최대부하는 실별 최대의 합이 아니라 같은 시각의 합
 const hs=Array.from({length:24},(_,k)=>({h:k+1,t:tOut(b.ot,b.dr,k+1),S:sum(R,m=>m.hr[k].S)})),on=hs.filter(x=>x.h>S.h0&&x.h<=S.h1),run=on.length?on:hs,pk=top(run,x=>x.S);
 const wt=(k,g)=>sum(R,m=>g(m)*(m.f.SA||m.V))/sum(R,m=>m.f.SA||m.V),ra=E.air(wt(0,m=>m.st.t),wt(0,m=>m.st.w)),rw=E.air(wt(0,m=>m.wi.t),wt(0,m=>m.wi.w)),oh=t=>E.air(t,o.w).h,X={f,hs,pk,A,V,SA,OA,L,Qh,ra,rw,Ssum:sum(R,m=>m.S),coil:[],fans:[],eqp:[],util:{kw:0,cw:0,hw:0,st:0},chk:[]};
 const G=SA/3600*rho,oaS=(h,x=OA)=>Math.max(0,rho*x/3600*(oh(tOut(b.ot,b.dr,h))-ra.h)),steam=k=>k*3600/E.steamP(300).hfg,C=(nm,kw,q,k='냉각',by=null)=>{X.coil.push({nm,kw,q,k,by});return kw};
 X.oaMax=Math.max(...run.map(x=>oaS(x.h)));X.block=Math.max(...run.map(x=>x.S+L+oaS(x.h)));
 const addFan=(nm,q,p,ef,r1=0)=>{const x=fanSel(nm,q,p,ef);X.fans.push(x);X.util.kw+=x.mt;return x},fanP=()=>{const z=sumLoss(eq.fan,eq.fsf);X.sp={rows:eq.fan,fs:eq.fsf,...z};return z.P};
 if(ty===AH){
  addFan('급기팬',SA,fanP(),eq.ef);if(eq.ret>0)addFan('환기팬',SA-OA,eq.ret,eq.ef);const dtf=G>0?X.fans.reduce((a,x)=>a+x.bk,0)/(G*cp):0;
  // 코일을 나온 공기의 습도에 실내 잠열을 더하면 그 풍량에서 실제로 유지되는 실내 습도가 된다
  const dw=L/(2501*G),cy=t=>E.airRH(t,eq.ccr),td=ra.w>dw?E.bisect(t=>cy(t).w-(ra.w-dw),-10,40):NaN,dry=OA>0?o.w+L/(2501*rho*OA/3600)-dw:Infinity,rows=run.map(x=>{const ts=ra.t-x.S/(G*cp)-dtf,tc=eq.rhc==='있음'&&td<ts?td:ts,lv=E.air(tc,Math.min(cy(tc).w,dry)),rm=E.air(ra.t,lv.w+dw),mix=E.mix(E.air(x.t,o.w),OA,rm,SA-OA);return{h:x.h,mix,lv,ts,rm,q:Math.max(0,G*(mix.h-lv.h)),rq:Math.max(0,G*cp*(ts-tc))}}),c=top(rows,x=>x.q);
  X.psy={oa:E.air(tOut(b.ot,b.dr,c.h),o.w),mix:c.mix,lv:c.lv,sa:E.air(c.ts+dtf,c.lv.w),rm:c.rm};X.pts=[['외기',X.psy.oa],['실내',c.rm],['혼합',c.mix],['코일출구',c.lv],['급기',X.psy.sa]];X.prs=[[2,3,SA],[3,4,SA],[4,1,SA]];X.mxs=OA>0&&OA<SA?[[0,1]]:[];if(!X.mxs.length)X.pts[2][0]='코일입구';X.cool=c.q*f;X.reheat=c.rq*f;X.ch=c.h;X.rh=c.rm.rh;
  const mw=E.mix(ow,OA,rw,SA-OA),hq=Math.max(0,G*cp*(rw.t-mw.t)+Qh);X.heat=Math.max(hq*f,X.reheat);X.th=rw.t+Qh/(G*cp);X.hum=eq.hum==='있음'?Math.max(0,rho*(OA+sum(R,m=>N(m.r.inf)*m.V))*(rw.w-ow.w))*f:0;
  C('냉각코일',X.cool,SA,'냉각',['h',c.mix.h,c.lv.h]);C('가열코일',X.heat,SA,'가열',X.reheat>hq*f?null:['t',X.th,mw.t]);X.face=SA/3600/eq.fv;X.util.cw=lpm(X.cool,eq.dw);X.util.st=X.hum;if(eq.hsrc==='온수')X.util.hw=lpm(X.heat,eq.dh);else if(eq.hsrc==='증기')X.util.st+=steam(X.heat);else X.util.kw+=X.heat;
  X.eqp.push(['공조기','1대',`급기 ${k0(SA)} CMH`]);if(eq.src==='직팽 (DX)'){X.hp=X.cool*E.KCAL/K.hp_c.lo;X.util.cw=0}else X.rt=X.cool/E.USRT;
  X.chk.push([X.rh<=wt(0,m=>m.r.rh)+5?'ok':'warn',`최대부하 때 예상 실내 습도 ${X.rh.toFixed(0)} % (목표 ${wt(0,m=>m.r.rh).toFixed(0)} %)${X.rh>wt(0,m=>m.r.rh)+5?'. 풍량을 줄여 취출온도를 낮추거나 재열 제습을 쓰세요.':''}`]);if(!(td>-10)&&eq.rhc==='있음')X.chk.push(['bad','풍량에 비해 잠열이 커서 급기 절대습도가 0 이하입니다. 풍량이나 잠열을 확인하세요.']);if(X.th>45)X.chk.push(['warn',`난방 급기온도가 ${X.th.toFixed(0)} ℃로 높습니다. 풍량을 늘리거나 방열기를 병용하세요.`]);
 }else if(ty===EH){const e=eq.erv==='있음',ec=e?1-eq.eeh/100:1,eh=e?1-eq.ees/100:1,oq=h=>oaS(h)*ec;const c=top(run.map(x=>({h:x.h,q:x.S+L+oq(x.h)})),x=>x.q);X.ch=c.h;X.cool=c.q*f;X.oaMax=oq(c.h);X.oah=rho*cp*OA/3600*Math.max(0,rw.t-b.wt)*eh;X.heat=(Qh+rho*cp*OA/3600*Math.max(0,rw.t-b.wt)*eh)*f;
  X.hpc=X.cool*E.KCAL/K.hp_c.lo/eq.fl;X.hph=X.heat*E.KCAL/K.hp_h.lo/(eq.fl*eq.fh);X.hp=Math.max(X.hpc,X.hph);X.sel=up(X.hp,2);
  X.iu=R.map(m=>{const q=(m.S+m.L+Math.max(...run.map(x=>oaS(x.h,m.f.oa)))*ec)*f,h=(m.Qh+rho*cp*m.f.oa/3600*Math.max(0,m.r.tw-b.wt)*eh)*f,c=Math.max(1,Math.ceil(Math.max(q*E.KCAL/eq.iu,h*E.KCAL/(eq.iu*1.12))-1e-9));return{nm:m.r.nm,q,h,c}});X.cr=sum(X.iu,x=>x.c)*eq.iu/(X.sel*K.hp_c.lo);X.util.kw+=X.sel*K.hp_kw.lo;C('실외기 냉방',X.cool,0);C('실외기 난방',X.heat,0,'가열');
  X.eqp.push(['실외기',`${X.sel} HP`,`냉방 ${X.hpc.toFixed(1)}, 난방 ${X.hph.toFixed(1)} HP 중 큰 값`],['실내기',`${sum(X.iu,x=>x.c)}대`,`1대 ${Math.round(eq.iu).toLocaleString('ko-KR')} kcal/h`]);if(e&&OA>0)X.eqp.push(['전열교환기',`${Math.round(OA).toLocaleString('ko-KR')} CMH`,`온도 ${eq.ees} %, 엔탈피 ${eq.eeh} %`]);
  X.chk.push([X.cr>=K.cr.lo&&X.cr<=K.cr.hi?'ok':'warn',`실내기 조합비 ${(X.cr*100).toFixed(0)} % (통상 50~130 %)`]);
 }else if(ty===FF){const N1=R.map(m=>({nm:m.r.nm,c:Math.ceil(m.f.SA/eq.q1-1e-9)})),cnt=sum(N1,x=>x.c),fq=cnt*eq.w1/1000,Go=rho*OA/3600,wo=Go>0?ra.w-L/(2501*Go):NaN,td=wo>0?E.bisect(t=>E.airRH(t,95).w-wo,-10,40):NaN,wet=o.w>wo,lv=wet?E.air(Math.min(eq.toa,td),wo):E.air(Math.min(eq.toa,b.ot),o.w);
  if(wo>0&&OA>0&&isFinite(lv.w)){const sa=E.air(eq.toa,lv.w);X.pts=[['외기',o],['코일출구',lv],['외조기 급기',sa],['실내',ra]];X.prs=[[0,1,OA],[1,2,OA],[2,3,OA]];X.mxs=[]}X.ffu=N1;X.cnt=cnt;X.cir=cnt*eq.q1;X.td=td;X.oac=C('외조기 냉각코일',wo>0?Math.max(0,Go*(o.h-lv.h))*f:NaN,OA,'냉각',['h',o.h,lv.h]);const rq=wet?Math.max(0,Go*cp*(eq.toa-lv.t)):0;X.reheat=rq*f;const cr=Go*cp*(ra.t-eq.toa);X.dcc=C('건코일 (DCC)',Math.max(0,pk.S+fq-cr)*f,X.cir,'냉각',['t',ra.t,ra.t-Math.max(0,pk.S+fq-cr)/(rho*cp*X.cir/3600)]);X.ch=pk.h;X.cool=X.oac+X.dcc;const ho=Go*cp*Math.max(0,eq.toa-b.wt);X.heat=C('외조기 가열코일',Math.max(ho+Math.max(0,Go*cp*(rw.t-eq.toa)+Qh-fq),rq)*f,OA,'가열');X.hum=Math.max(0,rho*OA*(rw.w-ow.w))*f;
  X.rt=X.cool/E.USRT;X.util.cw=lpm(X.oac,eq.dw)+lpm(X.dcc,eq.dw);X.util.hw=lpm(X.heat,eq.dh);X.util.st=X.hum;X.util.kw+=fq;addFan('외조기 팬',OA,fanP(),eq.ef);X.ffuKw=fq;
  X.dccT=ra.t-X.dcc/f/(rho*cp*X.cir/3600);X.eqp.push(['FFU',`${cnt}대`,`순환 ${k0(X.cir)} CMH, ${fq.toFixed(1)} kW`],['외조기','1대',`외기 ${k0(OA)} CMH`],['건코일',`${Math.round(X.dcc*E.KCAL).toLocaleString('ko-KR')} kcal/h`,`순환풍량 전체 통과 시 출구 ${X.dccT.toFixed(1)} ℃`]);
  X.chk.push(!(wo>0)||!(td>2)?['bad','외기량만으로는 실내 잠열을 없앨 수 없습니다. 외기량을 늘리거나 외조기에 제습기를 붙이세요.']:['ok',`외조기 코일 출구 노점 ${td.toFixed(1)} ℃로 실내 잠열 처리`],X.dccT<ra.dp?['bad',`건코일 출구 ${X.dccT.toFixed(1)} ℃가 실내 노점 ${ra.dp.toFixed(1)} ℃보다 낮아 결로가 생깁니다.`]:null,ra.t-X.dccT>eq.dc+.05?['warn',`건코일 온도차 ${(ra.t-X.dccT).toFixed(1)} K가 설정 ${eq.dc} K를 넘습니다. 순환풍량을 늘리세요.`]:null);
 }else{const m0=R[0],t2=ra.t,k=eq.m/eq.ch/E.KCAL,pq=eq.t1<=t2?0:t2>=eq.tf?k*eq.c1*(eq.t1-t2):k*(eq.c1*Math.max(0,eq.t1-eq.tf)+eq.lf+eq.c2*(Math.min(eq.t1,eq.tf)-t2)),q=(pk.S+L+pq)*(1+eq.fd/100);X.prod=pq;X.day=q*24;X.cool=C('유니트쿨러',q*24/eq.run*f,0);X.heat=0;X.ch=pk.h;X.cnt=Math.max(1,Math.ceil(X.cool*E.KCAL/eq.uc-1e-9));X.te=t2-eq.td;X.SA=X.cnt*eq.ua;X.ach=X.SA/V;X.rej=X.cool*1.35;
  X.util.kw+=X.cool/enN(S,'cop');X.eqp.push(['유니트쿨러',`${X.cnt}대`,`1대 ${Math.round(eq.uc).toLocaleString('ko-KR')} kcal/h, 증발 ${X.te.toFixed(0)} ℃`],['응축기 방열량 (개략)',`${Math.round(X.rej*E.KCAL).toLocaleString('ko-KR')} kcal/h`,'냉동능력의 1.35배']);X.chk.push([X.ach>=20&&X.ach<=120?'ok':'warn',`고내 순환 ${X.ach.toFixed(0)} 회/h (경험치 20~120)`],t2<=0&&eq.run>20?['warn','영하 고내는 제상 시간을 빼면 하루 운전이 18~20시간을 넘기 어렵습니다.']:null,R.some(m=>m.r.ti!==t2)?['warn','한 계통에 고내 온도가 다른 실이 있습니다. 계통을 나누세요.']:null)}
 // 코일마다 열원별 필요량을 함께 낸다: 직팽 HP, 냉수·온수 LPM, 전기히터 kW, 증기 kg/h
 for(const x of X.coil)if(x.q>0&&isFinite(x.kw)){if(x.k==='냉각'){x.hp=x.kw*E.KCAL/K.hp_c.lo;x.cw=lpm(x.kw,eq.dw)}else{x.hw=lpm(x.kw,eq.dh);x.eh=x.kw;x.st=steam(x.kw)}}
 if(X.sp){const s=X.sp,m=X.fans[0];if(s.P<40)X.chk.push(['warn',`팬 정압 ${s.P} mmAq가 낮습니다. 필터, 코일, 덕트가 모두 들어갔는지 확인하세요.`]);else if(s.P>200)X.chk.push(['warn',`팬 정압 ${s.P} mmAq가 높습니다. 덕트 길이와 수량을 확인하고 덕트 치수나 경로를 조정하세요.`]);
  if(eq.xp>0)X.chk.push([eq.xp<s.P?'bad':eq.xp>s.P*1.3?'warn':'ok',`선정 팬 정압 ${eq.xp} mmAq, 필요 정압 ${s.P} mmAq${eq.xp<s.P?'. 부족합니다.':eq.xp>s.P*1.3?'. 여유가 큽니다.':''}`]);if(eq.xm>0&&isFinite(m.bk))X.chk.push([eq.xm<m.bk?'bad':eq.xm<m.bk*1.1?'warn':'ok',`선정 전동기 ${eq.xm} kW, 축동력 ${m.bk.toFixed(2)} kW${eq.xm<m.bk?'. 부족합니다.':eq.xm<m.bk*1.1?'. 여유가 10 %보다 작습니다.':''}`])}
 X.chk=X.chk.filter(Boolean);if(ty!==UC&&S.ts>=ra.t)X.chk.unshift(['bad','취출온도는 실내 온도보다 낮아야 합니다.']);
 if(ty!==UC)for(const m of R)for(const[q,k,l,t]of[[ty===FF?0:m.f.q1,'bad','현열 제거',' 최대부하 때 설정한 취출온도로는 실내온도가 유지되지 않습니다.'],[m.f.oa,'bad','외기·배기',''],[m.f.q2,'warn','환기횟수',''],[m.f.q3,'warn','온도편차',' 실내 온도 분포가 허용편차를 벗어날 수 있습니다.']])if(m.f.SA<q-1)X.chk.push([k,`${m.r.nm}: 선정 급기량 ${Math.round(m.f.SA).toLocaleString('ko-KR')} CMH가 ${l} 풍량 ${Math.round(q).toLocaleString('ko-KR')} CMH보다 적습니다.${t}`]);
 for(const[k,l,v]of[['xc','냉방능력',X.cool],['xh','난방능력',X.heat]])if(eq[k]>0&&v>0){const g=eq[k]/(v*E.KCAL);X.chk.push([g<1?'bad':g>1.3?'warn':'ok',`선정 장비 ${l}은 필요 용량의 ${(g*100).toFixed(0)} %입니다.${g<1?' 부족합니다.':g>1.3?' 과대 선정인지 확인하세요.':''}`])}
 if(eq.xq>0&&SA>0){const g=eq.xq/(ty===FF?OA:SA);X.chk.push([g<1?'bad':g>1.2?'warn':'ok',`선정 팬 풍량은 필요 풍량의 ${(g*100).toFixed(0)} %입니다.`])}
 X.shf=pk.S/(pk.S+L);X.wm=X.cool*E.KCAL/A;if(ty===AH||ty===EH)X.chk.push([X.wm>=K.q_m2.lo&&X.wm<=K.q_m2.hi?'ok':'warn',`냉방능력 ${X.wm.toFixed(0)} kcal/h·m² (일반 건물 경험치 ${K.q_m2.lo}~${K.q_m2.hi})`]);return X}
const enN=(S,k)=>S.en[S.type][k];
/* 연간 에너지 개산: 선정용량에서 여유율을 뺀 값 × 운전시간 × 평균 부하율 */
function energy(S,X,T){const e=S.en[S.type],f=1+N(S.mg)/100,h=S.type===UC?S.eq[S.type].run:Math.max(0,S.h1-S.h0),o={h},gas=k=>k*E.KCAL/T.gh,add=(q,src,ef)=>{if(src==='가스 보일러'||src==='가스')o.gas=(o.gas||0)+gas(q)/ef;else if(src==='증기')o.st=(o.st||0)+q*3600/E.steamP(601.3).hfg/ef;else o.ht=(o.ht||0)+q/ef};
 o.cq=X.cool/f*h*e.cd*e.cl/100;o.ce=o.cq/e.cop;o.hq=X.heat/f*h*e.hd*e.hl/100;if(o.hq>0)add(o.hq,e.hs,e.hc);
 o.fe=(sum(X.fans,x=>x.bk/.88)+(X.ffuKw||0))*h*e.fd2;o.kwh=o.ce+(o.ht||0)+o.fe;o.won=o.kwh*T.we+(o.gas||0)*T.wg+(o.st||0)*T.ws;return o}

/* 문자열로 저장된 입력을 숫자로 바꾼다 */
const num=v=>typeof v==='number'?v:String(v??'').trim()===''?NaN:+String(v).replace(/,/g,'').replace(/−/g,'-');
const TXT=new Set(['id','nm','sys','use','act','rid','part','dir','ms','type','fb','tol','fx','fd','fg','fr','fu','ft','name','by','date','bz','city','mon','col','site']);
const conv=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,TXT.has(k)||typeof v==='object'&&v!==null?v:typeof v==='string'&&!isFinite(num(v))&&v.trim()!==''?v:num(v)]));
export function calcDesign(D0,K){const D={...D0,b:conv(D0.b),e:conv(D0.e)},sys=D0.sys.map(s=>({...conv(s),eq:Object.fromEntries(Object.entries(s.eq).map(([k,v])=>[k,{...(EQ[k]?eqDef(k):{}),...conv(v),fan:(v.fan||[]).map(x=>({nm:x.nm,p:num(x.p),q:x.q==null?1:num(x.q),un:x.un||'개'}))}])),en:Object.fromEntries(Object.entries(s.en).map(([k,v])=>[k,conv(v)]))})),wl=D0.env===EASY?[]:D0.walls.map(conv),miss=[];
 for(const[k,l]of[['ot','여름 건구'],['owb','여름 습구'],['wt','겨울 건구'],['dr','일교차']])if(!isFinite(D.b[k]))miss.push(l);
 const out=[];for(const S of sys){const R=D0.rooms.filter(r=>r.sys===S.nm&&String(r.nm).trim()!=='').map(r=>{const x=conv(r);for(const[k,l]of[['A','면적'],['H','층고'],['ti','냉방 온도'],['rh','냉방 습도'],['tw','난방 온도'],['rw','난방 습도']])if(!isFinite(x[k]))miss.push(`${r.nm} ${l}`);x.P=N(x.P);x.lt=N(x.lt);x.uc=N(x.uc);x.uh=N(x.uh);if(D.env===EASY&&S.type!==UC){const z=easy(x);x.inf=z.inf;wl.push(...z.W)}return x});
  if(!R.length||miss.length)continue;const M=R.map(r=>room(r,D,S,wl,K));for(const m of M)m.f=flow(m,D,S,K);const X=select(S,M,D,K);X.e=energy(S,X,D.e);out.push({S,R:M,X})}
 const T=f=>sum(out,x=>N(f(x.X)));return{walls:wl,sys:out,miss:[...new Set(miss)],tot:{A:T(x=>x.A),cool:T(x=>x.cool),heat:T(x=>N(x.heat)),SA:T(x=>x.SA),OA:T(x=>x.OA),kw:T(x=>x.util.kw),cw:T(x=>x.util.cw),hw:T(x=>x.util.hw),st:T(x=>x.util.st),kwh:T(x=>x.e.kwh),gas:T(x=>x.e.gas),stm:T(x=>x.e.st),won:T(x=>x.e.won)}}}
/* 외벽 면수만 바꿨을 때 이 실의 m²당 외피부하 (외피 + 일사 + 침입외기, kcal/h·m²) */
export function faceTable(D,rid,K){return FACE.map(fx=>{const R=calcDesign({...D,rooms:D.rooms.map(r=>r.id===rid?{...r,fx}:r)},K),m=R.sys.flatMap(x=>x.R).find(x=>x.r.id===rid);return m&&{fx,...perArea(m)}}).filter(Boolean)}
export const perArea=m=>{const k=E.KCAL/m.r.A,p=f=>m.wallQ.filter(f).reduce((a,x)=>a+x.q[0]+x.q[1],0)*k,wall=p(x=>x.w.part==='외벽'),glass=p(x=>x.w.part==='유리창'),roof=p(x=>x.w.part==='지붕'),inf=(m.parts.침입현열+m.parts.침입잠열)*k;return{wall,glass,roof,inf,c:wall+glass+roof+inf,hs:m.htr*k,hi:m.hin*k,h:(m.htr+m.hin)*k}};
