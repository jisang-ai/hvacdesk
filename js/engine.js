// 계산 엔진: 화면과 무관한 순수 함수만 둔다. 단위는 함수 이름/주석에 적은 SI 기준.
import {WATER,REFR,SHGRID} from './props.js';
export const G0=9.80665, MMAQ=9.80665, KCAL=859.845, USRT=3.51685, JRT=3.86116;
export const R1=(x,n=0)=>Math.round(x*10**n)/10**n;
export function bisect(f,a,b,n=70){let fa=f(a),fb=f(b);if(!isFinite(fa)||!isFinite(fb)||fa*fb>0)return NaN;
  for(let i=0;i<n;i++){const m=(a+b)/2,fm=f(m);if(fa*fm<=0){b=m}else{a=m;fa=fm}}return(a+b)/2}
export const lerp=(xs,ys,x)=>{if(!(x>=xs[0]&&x<=xs[xs.length-1]))return NaN;let i=1;while(i<xs.length-1&&x>xs[i])i++;
  return ys[i-1]+(ys[i]-ys[i-1])*(x-xs[i-1])/(xs[i]-xs[i-1])};
export const patm=z=>101.325*(1-2.25577e-5*z)**5.2559;

/* ── 습공기 (kPa, ℃, kg/kg, kJ/kg) ── */
export function pws(t){const T=t+273.15,L=Math.log(T);
  return Math.exp(t<0?-5674.5359/T+6.3925247-9.677843e-3*T+6.2215701e-7*T*T+2.0747825e-9*T**3-9.484024e-13*T**4+4.1635019*L
    :-5800.2206/T+1.3914993-4.8640239e-2*T+4.1764768e-5*T*T-1.4452093e-8*T**3+6.5459673*L)/1000}
export const wFromPv=(pv,P)=>0.621945*pv/(P-pv);
export const pvFromW=(w,P)=>P*w/(0.621945+w);
export const hMoist=(t,w)=>1.006*t+w*(2501+1.86*t);
export const tFromHW=(h,w)=>(h-2501*w)/(1.006+1.86*w);
export const dewpoint=pv=>pv>0?bisect(t=>pws(t)-pv,-80,120):NaN;
function wFromWb(t,wb,P){const ws=wFromPv(pws(wb),P);
  return wb>=0?((2501-2.326*wb)*ws-1.006*(t-wb))/(2501+1.86*t-4.186*wb):((2830-0.24*wb)*ws-1.006*(t-wb))/(2830+1.86*t-2.1*wb)}
export function air(t,w,P=101.325){const pv=pvFromW(w,P),ps=pws(t),v=0.287042*(t+273.15)*(1+1.607858*w)/P;
  return{t,w,P,pv,rh:pv/ps*100,h:hMoist(t,w),dp:w>0?dewpoint(pv):NaN,wb:bisect(b=>wFromWb(t,b,P)-w,-60,t+1e-6),v,rho:(1+w)/v,
    vpd:ps-pv,ah:pv*1000/(0.461523*(t+273.15)),hd:(ps-pv)*1000/(0.461523*(t+273.15))}}
export const airRH=(t,rh,P=101.325)=>air(t,wFromPv(pws(t)*rh/100,P),P);
// 두 값으로 상태 결정. a,b = 'db','rh','wb','dp','w'(g/kg),'h'
export function airFrom(a,va,b,vb,P=101.325){if(b==='db')[a,va,b,vb]=[b,vb,a,va];
  const byDb=(t,k,x)=>k==='rh'?wFromPv(pws(t)*x/100,P):k==='wb'?wFromWb(t,x,P):k==='dp'?wFromPv(pws(x),P):k==='w'?x/1000:(x-1.006*t)/(2501+1.86*t);
  let t=va;if(a!=='db'){const f=T=>byDb(T,a,va)-byDb(T,b,vb);t=NaN;let p=-40,fp=f(p);for(let T=-39;T<=100;T++){const y=f(T);if(isFinite(fp)&&fp*y<=0){t=bisect(f,T-1,T);break}fp=y}}
  const w=byDb(t,b,vb);if(!(w>=0))return null;const s=air(t,w,P);return s.rh>100.05?null:s}
export function mix(a,ma,b,mb){const m=ma+mb;const w=(a.w*ma+b.w*mb)/m,h=(a.h*ma+b.h*mb)/m;return air(tFromHW(h,w),w,a.P)}
export const di=(t,wb)=>0.72*(t+wb)+40.6;
export const airRho=(t,P=101.325)=>P/(0.287042*(t+273.15));
export const airMu=t=>1.458e-6*(t+273.15)**1.5/(t+273.15+110.4);
export const airK=t=>0.0241+7.2e-5*t;

/* ── 마찰손실 ── */
export function fric(Re,rr){if(Re<2300)return 64/Re;let f=0.25/Math.log10(rr/3.7+5.74/Re**0.9)**2;
  for(let i=0;i<12;i++)f=1/(-2*Math.log10(rr/3.7+2.51/(Re*Math.sqrt(f))))**2;return f}
// 관·덕트 단위마찰. Q m3/s, D m, eps m → {v,Re,f,R(Pa/m)}
export function drop(Q,D,eps,rho,mu,A=Math.PI*D*D/4){const v=Q/A,Re=rho*v*D/mu,f=fric(Re,eps/D);return{v,Re,f,R:f/D*rho*v*v/2,pd:rho*v*v/2}}
export const diaForR=(Q,R,eps,rho,mu)=>bisect(D=>Math.log(drop(Q,D,eps,rho,mu).R/R),0.005,6);
export const deRect=(a,b)=>1.3*(a*b)**0.625/(a+b)**0.25;
export const hazenR=(Q,D,C)=>10.67*Q**1.852/(C**1.852*D**4.8704)*1000*G0;

/* ── 물·증기 ── */
const col=i=>WATER.map(r=>r[i]),WT=col(0);
const wl=(i,t)=>lerp(WT,col(i),t),wlog=(i,t)=>Math.exp(lerp(WT,col(i).map(Math.log),t));
// 포화압: ln P 를 1/T 로 보간(오차 < 0.02 %)
const iT=WT.map(t=>-1/(t+273.15)),lnP=col(1).map(Math.log);
export const psat=t=>Math.exp(lerp(iT,lnP,-1/(t+273.15)));
export const tsat=p=>{const y=lerp(lnP,iT,Math.log(p));return -1/y-273.15};
export function steamT(t){const p=psat(t);const vg=Math.exp(lerp(lnP,col(3).map(Math.log),Math.log(p)));
  return{t,p,vf:wl(2,t),vg,hf:wl(4,t),hg:wl(5,t),hfg:wl(5,t)-wl(4,t),sf:wl(6,t),sg:wl(7,t),muf:wlog(9,t),mug:wl(10,t)}}
export const steamP=p=>steamT(tsat(p));
export const water=t=>{const x=Math.max(0.01,t);return{rho:1/wl(2,x),cp:wl(8,x),mu:wlog(9,x),pv:psat(x)}};

/* ── 냉매 ── */
const rc=n=>{const T=REFR[n];return{T,ts:T.map(r=>r[0])}};
export function refSat(n,t){const{T,ts}=rc(n);if(!(t>=ts[0]&&t<=ts.at(-1)))return null;const inv=ts.map(x=>-1/(x+273.15)),y=-1/(t+273.15);
  return{t,p:Math.exp(lerp(inv,T.map(r=>Math.log(r[1])),y)),pl:Math.exp(lerp(inv,T.map(r=>Math.log(r[2])),y)),hf:lerp(ts,T.map(r=>r[3]),t),hg:lerp(ts,T.map(r=>r[4][0]),t)}}
export const refTsat=(n,p)=>{const{ts}=rc(n);return bisect(t=>refSat(n,t).p-p,ts[0],ts.at(-1))};
export function refGas(n,t,sh){const{T,ts}=rc(n);const at=k=>lerp(ts,T.map(r=>lerp(SHGRID,k===6?r[6].map(Math.log):r[k],sh)),t);return{t:t+sh,h:at(4),s:at(5),v:Math.exp(at(6))}}
// 등엔트로피 압축 → 토출 상태
export function refIsen(n,s,tc){const sh=bisect(d=>refGas(n,tc,d).s-s,0,110);return isFinite(sh)?{sh,...refGas(n,tc,sh)}:null}

/* ── 열교환 ── */
export const lmtd=(a,b)=>a<=0||b<=0?NaN:Math.abs(a-b)<1e-6?a:(a-b)/Math.log(a/b);
/* ── 누기 ── */
export const leak=(A,dP,Cd=0.65,rho=1.204)=>Cd*A*Math.sqrt(2*Math.abs(dP)/rho); // m3/s

/* ── 보온 표면온도. 반환 {ts,q,h} q=W/m(원통) 또는 W/m2(평면) ── */
export function insul({tf,ta,k,eps,wind,thk,od}){const cyl=od>0,D=od+2*thk;
  const hse=ts=>{const Tm=(ts+ta)/2+273.15,hr=eps*5.670374e-8*4*Tm**3,dT=Math.max(Math.abs(ta-ts),0.05);
    const hn=cyl?1.32*(dT/D)**0.25:1.31*dT**(1/3);let hf=0;
    if(wind>0){const L=cyl?D:1,nu=airMu(ta)/airRho(ta),Re=wind*L/nu;
      const Nu=cyl?0.3+0.62*Re**.5*0.71**(1/3)/(1+(0.4/0.71)**(2/3))**.25*(1+(Re/282000)**.625)**.8:(Re<5e5?0.664*Re**.5:0.037*Re**.8)*0.71**(1/3);hf=Nu*airK(ta)/L}
    return hr+(hn**3+hf**3)**(1/3)};
  let ts=ta-1,h=8;for(let i=0;i<200;i++){h=hse(ts);const Ri=cyl?Math.log(D/od)/(2*Math.PI*k):thk/k,Ro=cyl?1/(h*Math.PI*D):1/h;const n=ta-(ta-tf)*Ro/(Ri+Ro);if(Math.abs(n-ts)<1e-6)break;ts=(ts+n)/2}
  const Ri=cyl?Math.log(D/od)/(2*Math.PI*k):thk/k,Ro=cyl?1/(h*Math.PI*D):1/h;return{ts,h,q:(ta-tf)/(Ri+Ro),D}}

/* ── 표준 전동기 ── */
export const MOTORS=[0.2,0.4,0.75,1.5,2.2,3.7,5.5,7.5,11,15,18.5,22,30,37,45,55,75,90,110,132,160,200,250,315];
export const motor=kw=>MOTORS.find(m=>m>=kw)??NaN;
