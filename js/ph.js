// 냉동사이클 계산 (화면 없음). 압력은 MPa 절대압, 엔탈피 kJ/kg, 온도 ℃
import {PH,DS} from './phdata.js';
import {bisect,KCAL} from './engine.js';
export const RFS=Object.keys(PH),ATM=.101325;
const at=(a,x)=>{let i=1;while(i<a.length-1&&a[i]<x)i++;return[i,(x-a[i-1])/(a[i]-a[i-1])]},mixv=(a,b,f)=>a+(b-a)*f;
const C={};const tb=rf=>C[rf]??=(R=>({R,ts:R.map(r=>r[0]),y:R.map(r=>-1/(r[0]+273.15)),lv:R.map(r=>Math.log(r[1])),ll:R.map(r=>Math.log(r[2]))}))(PH[rf].r);
const inT=(c,t)=>t>=c.ts[0]&&t<=c.ts.at(-1);
const pAt=(rf,t,k)=>{const c=tb(rf);if(!inT(c,t))return NaN;const[i,f]=at(c.y,-1/(t+273.15));return Math.exp(mixv(c[k][i-1],c[k][i],f))};
const tAt=(rf,p,k)=>{const c=tb(rf),l=Math.log(p);if(!(l>=c[k][0]-1e-9&&l<=c[k].at(-1)+1e-9))return NaN;const[i,f]=at(c[k],l);return-1/mixv(c.y[i-1],c.y[i],f)-273.15};
export const pDew=(rf,t)=>pAt(rf,t,'lv'),pBub=(rf,t)=>pAt(rf,t,'ll'),tDew=(rf,p)=>tAt(rf,p,'lv'),tBub=(rf,p)=>tAt(rf,p,'ll');
export const range=rf=>{const c=tb(rf);return{t0:c.ts[0],t1:c.ts.at(-1),p0:PH[rf].r[0][1],p1:PH[rf].r.at(-1)[1],tc:PH[rf].tc,pc:PH[rf].pc,dome:PH[rf].d}};
export const hLiq=(rf,t)=>{const c=tb(rf);if(!inT(c,t))return NaN;const[i,f]=at(c.ts,t);return mixv(c.R[i-1][3],c.R[i][3],f)};
// 과열증기: 압력과 과열도로 h, s, v, t
export function gas(rf,p,sh){const c=tb(rf),td=tDew(rf,p);if(!isFinite(td)||!(sh>=-1e-6))return null;const[i,f]=at(c.ts,td),a=c.R[i-1],b=c.R[i],m=Math.min(a[4].length,b[4].length);if(sh>DS[m-1]+1e-6)return null;const[j,g]=at(DS.slice(0,m),Math.max(0,sh)),q=k=>mixv(mixv(a[k][j-1],a[k][j],g),mixv(b[k][j-1],b[k][j],g),f),lv=(r,l)=>Math.log(r[6][l]*r[1]),z=mixv(mixv(lv(a,j-1),lv(a,j),g),mixv(lv(b,j-1),lv(b,j),g),f);return{p,t:td+sh,sh,h:q(4),s:q(5),v:Math.exp(z)/p}}
const shMax=(rf,p)=>{let m=200;while(m>1&&!gas(rf,p,m))m-=1;return m};
const by=(rf,p,k,v)=>{const m=shMax(rf,p),s=bisect(d=>(gas(rf,p,d)?.[k]??NaN)-v,0,m);return isFinite(s)?gas(rf,p,s):null};
export const gasS=(rf,p,s)=>by(rf,p,'s',s),gasH=(rf,p,h)=>by(rf,p,'h',h);
export const gasT=(rf,p,t)=>gas(rf,p,t-tDew(rf,p));
// 습증기·액·과열증기 구분 없이 (p,h)의 상태
export function state(rf,p,h){const td=tDew(rf,p),tb_=tBub(rf,p);if(!isFinite(td)||!isFinite(tb_))return null;const hf=hLiq(rf,tb_),g=gas(rf,p,0);if(h<hf){const t=bisect(t=>hLiq(rf,t)-h,range(rf).t0,tb_);return isFinite(t)?{k:'과냉액',p,h,t,sc:tb_-t}:null}if(h<=g.h){const x=(h-hf)/(g.h-hf);return{k:'습증기',p,h,x,t:tb_+(td-tb_)*x}}const s=gasH(rf,p,h);return s&&{k:'과열증기',...s}}
export const CYC=['1단 압축','2단 압축 (중간냉각)','이코노마이저 (EVI)'],MODE=['설계 조건','현장 측정값'];
const bad=err=>({err});
/* 사이클 계산. i의 수치는 숫자, q는 kcal/h. 반환 P는 상태점, lines는 그릴 순서 */
export function cycle(i){const rf=i.rf,R=range(rf),M=i.mode===MODE[1],rt=`${rf} 물성 범위는 포화온도 ${R.t0}~${R.t1} ℃입니다.`;let pe,pc,p1,p2,te,tc,T1,sh,T3,hev;
 if(!(i.em>0&&i.em<=100))return bad('기계·전동기 효율은 0 초과 100 이하입니다.');
 if(M){p1=pe=i.ps+ATM;p2=pc=i.pd+ATM;te=tDew(rf,pe);tc=tDew(rf,pc);if(!(p2>p1))return bad('고압이 저압보다 높아야 합니다.');if(!isFinite(te)||!isFinite(tc))return bad('압력이 물성 범위를 벗어났습니다. '+rt);T1=i.ts;sh=T1-te;T3=i.tl;if(!isFinite(T1)||!isFinite(T3)||!isFinite(i.td))return bad('흡입, 토출, 액관 온도를 넣으세요.');if(sh<0)return bad(`흡입관 온도가 증발온도 ${te.toFixed(1)} ℃보다 낮습니다. 온도계와 압력계를 확인하세요. 값이 맞다면 액냉매가 돌아오는 상태입니다.`)}
 else{te=i.te;tc=i.tc;if(!(tc>te))return bad('응축온도가 증발온도보다 높아야 합니다.');pe=pDew(rf,te);pc=pDew(rf,tc);p1=pDew(rf,te-i.dpe);p2=pDew(rf,tc+i.dpc);if(![pe,pc,p1,p2].every(isFinite))return bad(rt);if(!(i.she>=0&&i.shp>=0&&i.sc>=0&&i.dpe>=0&&i.dpc>=0))return bad('과열도, 과냉도, 압력손실은 0 이상으로 넣으세요.');if(!(i.q>0))return bad('냉동능력을 넣으세요.');if(!(i.ei>0&&i.ei<=100))return bad('압축 효율은 0 초과 100 이하입니다.');T1=te+i.she+i.shp;sh=i.she+i.shp;T3=tBub(rf,pc)-i.sc}
 const tb3=tBub(rf,pc),sc=tb3-T3;if(M&&sc<-.3)return bad(`액관 온도가 응축압력의 포화온도 ${tb3.toFixed(1)} ℃보다 높습니다. 액관에 기체가 섞였거나 측정값이 어긋난 상태입니다.`);const h3=hLiq(rf,Math.min(T3,tb3));if(!isFinite(h3))return bad('액관 온도가 물성 범위를 벗어났습니다.');
 const s1=gasT(rf,p1,T1);hev=M?s1:gas(rf,pe,i.she);if(!s1||!hev)return bad('흡입 과열이 물성 범위를 벗어났습니다.');
 const hot=bad('토출온도가 물성 범위를 넘었습니다. 2단 압축이나 이코노마이저를 검토하세요.'),out=(a,p,ei)=>{const z=gasS(rf,p,a.s);if(!z)return null;const w=(z.h-a.h)/ei;const d=gasH(rf,p,a.h+w);return d&&{...d,hs:z.h}};
 const A={rf,M,pe,pc,p1,p2,te,tc,sh,sc,pr:p2/p1,hev:hev.h,tb3};let P,br=null,GL,GH,W,d2,hin,ei=M?NaN:i.ei/100,y=1,pm=null,wi;
 if(M||i.cyc===CYC[0]){let b;if(M){b=gasT(rf,p2,i.td);const z=gasS(rf,p2,s1.s);if(!b)return bad('토출온도가 응축온도보다 낮거나 물성 범위를 넘었습니다.');if(!z)return hot;if(!(b.h>s1.h))return bad('토출 엔탈피가 흡입보다 낮습니다. 토출관 온도를 확인하세요.');b.hs=z.h;ei=(z.h-s1.h)/(b.h-s1.h)}else b=out(s1,p2,ei);if(!b)return hot;d2=b;hin=h3;wi=b.h-s1.h;
  P=[['1','압축기 흡입',s1],['2','압축기 토출',b],['3','응축기 출구',{p:pc,h:h3,t:Math.min(T3,tb3)}],['4','증발기 입구',state(rf,pe,h3)||{p:pe,h:h3,t:te}],...(Math.abs(hev.h-s1.h)>.05||p1!==pe?[['5','증발기 출구',hev]]:[])]}
 else{const two=i.cyc===CYC[1];pm=isFinite(i.pm)?i.pm+ATM:Math.sqrt(p1*p2);if(!(pm>p1&&pm<p2))return bad('중간압력은 저압과 고압 사이여야 합니다.');const tm=tDew(rf,pm),a=out(s1,pm,ei),T7=Math.min(tBub(rf,pm)+5,T3),h7=hLiq(rf,T7),inj=gas(rf,pm,two?0:5);if(!a)return hot;if(T7>=T3-.01)return bad('중간온도가 액온도에 가까워 중간냉각 효과가 없습니다. 1단 압축으로 검토하세요.');let m;
  if(two){m=inj;y=(a.h-h7)/(m.h-h3)}else{const u=(h3-h7)/(inj.h-h3);y=1+u;m=gasH(rf,pm,(a.h+u*inj.h)/y)}if(!m||!(y>1))return bad('중간 상태를 구할 수 없습니다. 조건을 확인하세요.');const b=out(m,p2,ei);if(!b)return hot;d2=b;hin=h7;wi=a.h-s1.h+y*(b.h-m.h);A.tm=tm;A.y=y;
  P=[['1','저단 흡입',s1],['2','저단 토출',a],['3','고단 흡입',m],['4','고단 토출',b],['5','응축기 출구',{p:pc,h:h3,t:T3}],['6','중간냉각 후 액',{p:pc,h:h7,t:T7}],['7','증발기 입구',state(rf,pe,h7)||{p:pe,h:h7,t:te}],...(Math.abs(hev.h-s1.h)>.05||p1!==pe?[['8','증발기 출구',hev]]:[])];br=[[h3,pc],[h3,pm],...(two?[]:[[inj.h,pm]]),[m.h,pm]];A.hinj=inj.h}
 const q0=hev.h-hin,has=!M||i.kw>0;GL=M?(i.kw>0?i.kw*i.em/100/wi:NaN):i.q/KCAL/q0;GH=GL*y;W=M?i.kw:GL*wi/(i.em/100);const Q=GL*q0,Qc=GH*(d2.h-h3);
 const ring=[...P.map(x=>[x[2].h,x[2].p]),[s1.h,s1.p]];
 return{...A,pm,P,br,ring,q0,wi,y,ei,has,GL,GH,W,Q,Qc,cop:q0*(i.em/100)/wi,copi:q0/(br?wi*ei:d2.hs-s1.h),cops:q0/wi,hcop:y*(d2.h-h3)*(i.em/100)/wi,td:d2.t,V:GL*s1.v*3600,qv:q0/s1.v,x4:P.find(x=>x[1]==='증발기 입구')[2].x??0,vd:i.ev>0?GL*s1.v*3600/(i.ev/100):NaN}}
// 판정과 현장 진단
export function judge(r,i){const c=[],a=(k,t)=>c.push([k,t]),f=(x,d=1)=>x.toFixed(d),pr=r.pm?Math.max(r.pm/r.p1,r.p2/r.pm):r.pr;
 a(pr>10?'bad':pr>8?'warn':'ok',`압력비 ${f(pr)} (${r.pm?'단별, ':''}통상 8 이하)`);a(r.td>120?'bad':r.td>105?'warn':'ok',`토출온도 ${f(r.td,0)} ℃ (통상 105 ℃ 이하)`);a(r.sh<3?'bad':r.sh>20?'warn':'ok',`흡입 과열도 ${f(r.sh)} K (통상 5~15 K, ${r.sh<3?'액압축 위험':r.sh>20?'토출온도 상승과 능력 저하':'적정'})`);a(r.sc<2?'warn':r.sc>15?'warn':'ok',`과냉도 ${f(r.sc)} K (통상 3~10 K${r.sc<2?', 액관에서 기체가 생길 수 있음':''})`);
 if(r.p1<.1013)a('warn',`저압이 대기압보다 낮습니다 (${f((r.p1-ATM)*1000,0)} kPa(g)). 누설되면 공기가 들어갑니다.`);
 const d=[];if(r.M){const hi=r.sh>15,lo=r.sh<4;
  if(hi&&r.sc<3)d.push('과열도가 높고 과냉도가 낮습니다: 냉매 부족이나 누설');if(hi&&r.sc>=3)d.push('과열도가 높고 과냉도는 있습니다: 팽창밸브 개도 부족, 필터드라이어나 액관 막힘');
  if(lo)d.push('과열도가 낮습니다: 팽창밸브 과다 개방, 증발기 풍량 부족이나 착상, 냉매 과충전');if(r.sc>12)d.push('과냉도가 높습니다: 냉매 과충전, 액관 막힘');
  if(isFinite(i.ta)){const g=r.tc-i.ta;if(g>20)d.push(`응축온도가 응축기 유입온도보다 ${f(g,0)} K 높습니다: 응축기 오염, 풍량·수량 부족, 불응축가스`);else if(g<3)d.push('응축온도와 유입온도 차이가 3 K 미만입니다: 압력계나 온도 측정 위치 확인')}
  if(r.ei<.5)d.push(`압축 효율이 ${f(r.ei*100,0)} %로 낮게 나옵니다: 압축기 내부 누설, 토출밸브 손상`);if(r.ei>.95)d.push(`압축 효율이 ${f(r.ei*100,0)} %로 비현실적으로 높습니다: 토출관 온도를 압축기 가까이에서 단열해 다시 측정`)}
 return{c,d}}
