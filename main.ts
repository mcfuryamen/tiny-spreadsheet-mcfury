import*as fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=c=>({e:c}),J=v=>v&&typeof v=='object'&&typeof v.e=='string',L=Math.floor;
const D=(y,m,d)=>{y-=m<=2?1:0;const a=L(y/400);y-=a*400;return a*146097+y*365+L(y/4)-L(y/100)+L((153*(m+(m>2?-3:9))+2)/5)+d-1-719468};
const V=z=>{z+=719468;const a=L(z/146097);z-=a*146097;const c=L((z-L(z/1460)+L(z/36524)-L(z/146096))/365);z-=365*c+L(c/4)-L(c/100);const e=L((5*z+2)/153),f=e+(e<10?3:-9);return[c+a*400+(f<=2?1:0),f,z-L((153*e+2)/5)+1]};
const P=D(1899,12,30);
const C=s=>s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
function W(t){
const M=new Map(),o=[];
for(const l of t.split('\n')){if(!l)continue;const b=l.indexOf('\t'),r=l.slice(0,b),c=r.charCodeAt(0)-64,n=+r.slice(1),s=l.slice(b+1),x={c,r:n};if(s[0]==='='){x.a=G(s.slice(1));o.push(r)}else x.v=C(s);M.set(n*32+c,x)}
const vis=new Set();
const fn=x=>Number.isFinite(x)?x:E('#NUM!');
const g=(c,r)=>{const x=M.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(x.v!==undefined)return x.v;if(vis.has(x))return E('#CIRC!');vis.add(x);const v=ev(x.a);vis.delete(x);x.v=v===null?0:v;return x.v};
const R=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const A=v=>typeof v==='number'?v:J(v)?v:typeof v==='string'?(m=>m?+m[1]/(m[2]?100:1):E('#VALUE!'))(R.exec(v)):+v;
const S=v=>typeof v==='string'?v:v===null?'':J(v)?v:typeof v==='boolean'?v?'TRUE':'FALSE':+v.toPrecision(15)+'';
const B=v=>typeof v==='boolean'?v:J(v)?v:typeof v==='string'?({TRUE:true,FALSE:false})[v.toUpperCase()]??E('#VALUE!'):!!v;
const K=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const Y=(a,b)=>{
if(a===null)a=[0,'',false][K(b)];if(b===null)b=[0,'',false][K(a)];const x=K(a),y=K(b);if(x!==y)return x<y?-1:1;if(x===1){const l=a.toLowerCase(),u=b.toLowerCase();return l<u?-1:l>u?1:0}const p=Number(a),q=Number(b);return p<q?-1:p>q?1:0;
};
const Z=(a,b)=>a!==null&&b!==null&&!J(a)&&!J(b)&&K(a)===K(b);
const Q=n=>n[0]===2?n:n[0]===1?[2,n[1],n[2],n[1],n[2]]:null;
const U=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(g(c,r));return o};
const H=as=>{const o=[];for(const a of as){const q=Q(a);const vs=q?U(q):[A(ev(a))];for(const v of vs){if(J(v))return v;if(!q||typeof v==='number')o.push(v)}}return o};
const X=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(!Z(x,v))continue;const o=Y(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
const w=v=>J(v)?v:Math.trunc(v);
const CT={IF:[2,3],VLOOKUP:[3,4],INDEX:[2,3],MATCH:[2,3],LEFT:[1,2],RIGHT:[1,2],LEN:[1,1],DATE:[3,3],YEAR:[1,1],MONTH:[1,1],DAY:[1,1]};
const F={
SUM:a=>{const x=H(a);return J(x)?x:fn(x.reduce((s,v)=>s+v,0))},
AVERAGE:a=>{const x=H(a);return J(x)?x:x.length?fn(x.reduce((s,v)=>s+v,0)/x.length):E('#DIV/0!')},
MIN:a=>{const x=H(a);return J(x)?x:x.reduce((m,v)=>v<m?v:m,x.length?x[0]:0)},
MAX:a=>{const x=H(a);return J(x)?x:x.reduce((m,v)=>v>m?v:m,x.length?x[0]:0)},
COUNT:a=>a.reduce((n,x)=>{const q=Q(x);if(q)return n+U(q).filter(v=>typeof v==='number').length;const v=ev(x);return n+(typeof v==='number'||typeof v==='boolean'||typeof v==='string'&&!J(A(v)))},0),
IF:a=>{const c=B(ev(a[0]));if(J(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false},
VLOOKUP:a=>{const v=ev(a[0]),q=Q(a[1]);if(J(v))return v;if(v===null||!q)return E(v===null?'#N/A':'#VALUE!');const c=w(A(ev(a[2])));if(J(c))return c;const p=a.length===4?B(ev(a[3])):true;if(J(p))return p;if(c<1)return E('#VALUE!');if(c>q[3]-q[1]+1)return E('#REF!');const k=X(v,U([2,q[1],q[2],q[1],q[4]]),p?1:0);return k<0?E('#N/A'):g(q[1]+c-1,q[2]+k)},
INDEX:a=>{const q=Q(a[0]);if(!q)return E('#VALUE!');let r=w(A(ev(a[1])));if(J(r))return r;let c=1;if(a.length===3){c=w(A(ev(a[2])));if(J(c))return c}else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return E('#VALUE!');if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return E('#REF!');return g(q[1]+c-1,q[2]+r-1)},
MATCH:a=>{const v=ev(a[0]),q=Q(a[1]);if(J(v))return v;if(v===null||!q)return E(v===null?'#N/A':'#VALUE!');let t=1;if(a.length===3){t=w(A(ev(a[2])));if(J(t))return t;t=Math.sign(t)}if(q[2]!==q[4]&&q[1]!==q[3])return E('#N/A');const k=X(v,U(q),t);return k<0?E('#N/A'):k+1},
CONCAT:a=>{let s='',t;for(const x of a){const q=Q(x);for(const v of q?U(q):[ev(x)]){if(J(t=S(v)))return t;s+=t}}return s},
LEFT:a=>sd(a,1),
RIGHT:a=>sd(a,0),
LEN:a=>{const t=S(ev(a[0]));return J(t)?t:t.length},
DATE:a=>{const p=a.map(x=>w(A(ev(x))));for(const v of p)if(J(v))return v;const[y,m,d]=p;if(y<1900||y>9999)return E('#NUM!');const mo=y*12+m-1,yy=L(mo/12),s=D(yy,mo-yy*12+1,1)+d-1-P;return s<61||s>2958465?E('#NUM!'):s},
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2),
};
function sd(a,l){
const t=S(ev(a[0]));if(J(t))return t;const n=a.length===2?w(A(ev(a[1]))):1;if(J(n))return n;if(n<0)return E('#VALUE!');return l?t.slice(0,n):t.slice(t.length-n);
}
function pt(a,k){
let n=A(ev(a[0]));if(J(n))return n;n=L(n);if(n<61||n>2958465)return E('#NUM!');return V(n+P)[k];
}
function ev(n){
switch(n[0]){
case 0:return n[1];
case 1:return g(n[1],n[2]);
case 2:return E('#VALUE!');
case 3:return E('#NAME?');
case 4:{const v=ev(n[2]),x=A(v);return n[1]==='+'?v:J(x)?x:-x}
case 5:{const x=A(ev(n[1]));return J(x)?x:x/100}
case 7:{if(!Object.hasOwn(F,n[1]))return E('#NAME?');const r=CT[n[1]];if(r&&(n[2].length<r[0]||n[2].length>r[1]))return E('#VALUE!');return F[n[1]](n[2])}
case 6:return bn(n[1],ev(n[2]),ev(n[3]));
}
throw new Error('n'+n[0]);
}
function bn(op,a,b){
if(op==='&'){const s=S(a);if(J(s))return s;const t=S(b);return J(t)?t:s+t}
if('=<>'.includes(op[0])){
if(J(a))return a;
if(J(b))return b;
const o=Y(a,b);
return{'=':o===0,'<>':o!==0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op];
}
const x=A(a);if(J(x))return x;const y=A(b);if(J(y))return y;const r={'+':x+y,'-':x-y,'*':x*y}[op];if(r!==undefined)return fn(r);if(op==='/')return y===0?E('#DIV/0!'):fn(x/y);if(x===0)return y===0?E('#NUM!'):y<0?E('#DIV/0!'):0;const p=Math.pow(x,y);return Number.isNaN(p)?E('#NUM!'):fn(p);
}
const fm=v=>J(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):v===null?'0':String(v===0?0:v);
return o.map(rf=>{const c=rf.charCodeAt(0)-64,r=+rf.slice(1);return rf+'\t'+fm(g(c,r))+'\n'}).join('');
}
const T=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function K(s){
const o=[];let a=0;
while(a<s.length){if(!s.slice(a).trim())break;T.lastIndex=a;const m=T.exec(s);if(!m)throw new Error('t');a=T.lastIndex;let k=1;while(m[k]===undefined)k++;o.push(k<3?[0,k===1?+m[1]:m[2].slice(1,-1).replaceAll('""','"')]:[k-2,k===3?m[3].replaceAll('$',''):k===4?m[4].toUpperCase():m[5]])}
return o;
}
const Y2=s=>({c:s.charCodeAt(0)-64,r:+s.slice(1)});
function G(s){
const t=K(s);let i=0;
const o=v=>t[i]&&t[i][0]===3&&t[i][1]===v;
const x=v=>{if(!o(v))throw new Error('e');i++};
const b=(n,p)=>()=>{let a=n();while(t[i]&&t[i][0]===3&&p.includes(t[i][1])){const q=t[i++][1];a=[6,q,a,n()]}return a};
const p=()=>{
const w=t[i++];if(!w)throw new Error('e');if(w[0]===0)return[0,w[1]];
if(w[0]===1){const z=w[1].split(':'),a=Y2(z[0]);if(z.length<2)return[1,a.c,a.r];const c=Y2(z[1]);return[2,Math.min(a.c,c.c),Math.min(a.r,c.r),Math.max(a.c,c.c),Math.max(a.r,c.r)]}
if(w[0]===2){if(o('(')){i++;const a=[];if(!o(')')){a.push(d());while(o(',')){i++;a.push(d())}}x(')');return[7,w[1],a]}if(w[1]==='TRUE'||w[1]==='FALSE')return[0,w[1]==='TRUE'];return[3,w[1]]}
if(w[1]==='('){const a=d();x(')');return a}
throw new Error('u');
};
const u=()=>o('-')||o('+')?[4,t[i++][1],u()]:p();
const c=()=>{let a=u();while(o('%')){i++;a=[5,a]}return a};
const d=b(b(b(b(b(c,'^'),'*/'),'+-'),'&'),'=<> < > <= >=');
const r=d();
if(t[i]!==undefined)throw new Error('t');
return r;
}
for(const id of fs.readdirSync(I).sort()){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',W(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
