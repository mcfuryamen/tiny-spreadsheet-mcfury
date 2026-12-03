import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const E=c=>({e:c}),J=v=>typeof v?.e=='string',L=Math.floor;
const D=(y,m,d)=>{y-=m<3?1:0;const a=L(y/400);y-=a*400;return a*146097+y*365+L(y/4)-L(y/100)+L((153*(m<3?m+9:m-3)+2)/5)+d-1-719468};
const V=z=>{z+=719468;const a=L(z/146097);z-=a*146097;const c=L((z-L(z/1460)+L(z/36524)-L(z/146096))/365);z-=365*c+L(c/4)-L(c/100);const e=L((5*z+2)/153),f=e<10?e+3:e-9;return[c+a*400+(f<3?1:0),f,z-L((153*e+2)/5)+1]};
const P=D(1899,12,30);
const C=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
const W=t=>{const M=new Map(),o=[];
for(const l of t.split('\n')){if(l){const[r,s]=l.split('\t'),c=r.charCodeAt(0)-64,n=+r.slice(1),x={c,r:n,k:n*32+c};if(s[0]=='='){x.a=G(s.slice(1));o.push([r,c,n])}else x.v=C(s);M.set(x.k,x)}}
const u=new Set();
const f=x=>isFinite(x)?x:E('#NUM!');
const g=(c,r)=>{const x=M.get(r*32+c);if(!x)return null;if(x.a&&x.v===undefined){if(u.has(x))return E('#CIRC!');u.add(x);const v=ev(x.a);u.delete(x);x.v=v??0}return x.v};
const R=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const A=v=>typeof v=='number'?v:J(v)?v:typeof v=='string'?(m=>m?+m[1]/100**!!m[2]:E('#VALUE!'))(R.exec(v)):+v;
const S=v=>typeof v=='string'?v:v==null?'':J(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':+v.toPrecision(15)+'';
const B=v=>typeof v=='boolean'?v:J(v)?v:typeof v=='string'?({TRUE:1,FALSE:0})[v.toUpperCase()]??E('#VALUE!'):!!v;
const K=v=>({number:0,string:1})[typeof v]??2;
const Y=(a,b)=>{if(a==null)a=[0,'',false][K(b)];if(b==null)b=[0,'',false][K(a)];const x=K(a),y=K(b);if(x!=y)return x<y?-1:1;if(x==1){const l=a.toLowerCase(),u=b.toLowerCase();return(l>u)-(l<u)}return(a>b)-(a<b)};
const Z=(a,b)=>a!=null&b!=null&!J(a)&!J(b)&K(a)==K(b);
const Q=n=>n[0]==2?n:n[0]==1?[2,n[1],n[2],n[1],n[2]]:null;
const U=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(g(c,r));return o};
const H=as=>{const o=[];for(const a of as){const q=Q(a);for(const v of q?U(q):[A(ev(a))]){if(J(v))return v;if(!q|typeof v=='number')o.push(v)}}return o};
const X=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(!Z(x,v))continue;const o=Y(x,v);if(t==0){if(o==0)return k}else if(t==1?o<=0:o>=0)f=k;else break}return f};
const w=v=>J(v)?v:Math.trunc(v);
const CT={IF:'23',VLOOKUP:'34',INDEX:'23',MATCH:'23',LEFT:'12',RIGHT:'12',LEN:'11',DATE:'33',YEAR:'11',MONTH:'11',DAY:'11'};
const N=f=>a=>{const x=H(a);return J(x)?x:f(x)};
const F={
SUM:N(x=>f(x.reduce((s,v)=>s+v,0))),
AVERAGE:N(x=>x.length?f(x.reduce((s,v)=>s+v,0)/x.length):E('#DIV/0!')),
MIN:N(x=>x.length?Math.min(...x):0),
MAX:N(x=>x.length?Math.max(...x):0),
COUNT:a=>a.reduce((n,x)=>{const q=Q(x);if(q)return n+U(q).reduce((n,v)=>n+(typeof v=='number'),0);const v=ev(x);return n+(!J(v)&&v!=null&&typeof v!='string'|!J(A(v)))},0),
IF:a=>{const c=B(ev(a[0]));if(J(c))return c;return c?ev(a[1]):a[2]?ev(a[2]):false},
VLOOKUP:a=>{const v=ev(a[0]),q=Q(a[1]);if(J(v))return v;if(v==null|!q)return E(v==null?'#N/A':'#VALUE!');const c=w(A(ev(a[2])));if(J(c))return c;const p=a[3]?B(ev(a[3])):true;if(J(p))return p;if(c<1|c>q[3]-q[1]+1)return E(c<1?'#VALUE!':'#REF!');const k=X(v,U((q[3]=q[1],q)),p?1:0);return k<0?E('#N/A'):g(q[1]+c-1,q[2]+k)},
INDEX:a=>{const q=Q(a[0]);if(!q)return E('#VALUE!');let r=w(A(ev(a[1]))),c=1;if(J(r))return r;if(a[2]){c=w(A(ev(a[2])));if(J(c))return c}else if(q[2]==q[4]&q[3]>q[1])c=r,r=1;if(r<1|c<1|r>q[4]-q[2]+1|c>q[3]-q[1]+1)return E(r<1|c<1?'#VALUE!':'#REF!');return g(q[1]+c-1,q[2]+r-1)},
MATCH:a=>{const v=ev(a[0]),q=Q(a[1]);if(J(v))return v;if(v==null|!q)return E(v==null?'#N/A':'#VALUE!');let t=1;if(a[2]){t=w(A(ev(a[2])));if(J(t))return t;t=(t>0)-(t<0)}if(q[2]!=q[4]&q[1]!=q[3])return E('#N/A');const k=X(v,U(q),t);return k<0?E('#N/A'):k+1},
CONCAT:a=>{let s='',t;for(const x of a){const q=Q(x);for(const v of q?U(q):[ev(x)]){if(J(t=S(v)))return t;s+=t}}return s},
LEFT:a=>sd(a,1),
RIGHT:a=>sd(a,0),
LEN:a=>{const t=S(ev(a[0]));return J(t)?t:t.length},
DATE:a=>{const p=a.map(x=>w(A(ev(x))));for(const v of p)if(J(v))return v;const[y,m,d]=p;if(y<1900|y>9999)return E('#NUM!');const mo=y*12+m-1,yy=L(mo/12),s=D(yy,mo-yy*12+1,1)+d-1-P;return s<61|s>2958465?E('#NUM!'):s},
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2),
};
function sd(a,l){const t=S(ev(a[0]));if(J(t))return t;const n=a[1]?w(A(ev(a[1]))):1;if(J(n))return n;if(n<0)return E('#VALUE!');return l?t.slice(0,n):n?t.slice(-n):'';}
function pt(a,k){let n=A(ev(a[0]));if(J(n))return n;if((n=L(n))<61|n>2958465)return E('#NUM!');return V(n+P)[k];}
const ev=n=>{switch(n[0]){case 0:return n[1];case 1:return g(n[1],n[2]);case 2:return E('#VALUE!');case 3:return E('#NAME?');case 4:{const v=ev(n[2]),x=A(v);return n[1]=='+'?v:J(x)?x:-x}case 5:{const x=A(ev(n[1]));return J(x)?x:x/100}case 7:{if(!F[n[1]])return E('#NAME?');const r=CT[n[1]];if(r&&(n[2].length<r[0]|n[2].length>r[1]))return E('#VALUE!');return F[n[1]](n[2])}case 6:return bn(n[1],ev(n[2]),ev(n[3]));}throw'n'+n[0];}
function bn(op,a,b){if(op=='&'){const s=S(a);if(J(s))return s;const t=S(b);return J(t)?t:s+t}if(op<'A'&&op>'/'){if(J(a))return a;if(J(b))return b;const o=Y(a,b);return{'=':o==0,'<>':o!=0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]}const x=A(a);if(J(x))return x;const y=A(b);if(J(y))return y;const r={'+':x+y,'-':x-y,'*':x*y}[op];if(r!=null)return f(r);if(op=='/')return y==0?E('#DIV/0!'):f(x/y);if(x==0)return y==0?E('#NUM!'):y<0?E('#DIV/0!'):0;return f(x**y);}
const m=v=>J(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v==null?'0':''+v;
const j=(n,a)=>{const q=Q(n);if(q)for(let r=q[2],c,k;r<=q[4];r++)for(c=q[1];c<=q[3];c++)M.get(k=r*32+c)?.a&&a.push(k);else for(const x of n)x?.map&&j(x,a);return a},r=(t,k,v)=>j(M.get(t).a,[]).some(p=>p==k||!v.has(p)&&v.add(p)&&r(p,k,v));
for(const x of M.values())if(x.a&&r(x.k,x.k,new Set()))x.v=E('#CIRC!');
return o.map(a=>a[0]+'\t'+m(g(a[1],a[2]))+'\n').join('');
}
const T=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const K=s=>{const o=[];let a=0;while(a<s.length){T.lastIndex=a;const m=T.exec(s);if(!m)break;a=T.lastIndex;let k=1;while(!m[k])k++;o.push(k<3?[0,k==1?+m[1]:m[2].slice(1,-1).replaceAll('""','"')]:[k-2,k==3?m[3].replaceAll('$',''):k==4?m[4].toUpperCase():m[5]])}return o;}
const y=s=>({c:s.charCodeAt(0)-64,r:+s.slice(1)});
const G=s=>{const t=K(s);let i=0;const o=v=>t[i]?.[0]==3&&t[i][1]==v;const x=v=>{if(!o(v))throw'e';i++};const b=(n,p)=>()=>{let a=n();while(t[i]?.[0]==3&&p.includes(t[i][1]))a=[6,t[i++][1],a,n()];return a};const p=()=>{const w=t[i++];if(!w)throw'e';if(w[0]==0)return[0,w[1]];if(w[0]==1){const z=w[1].split(':'),a=y(z[0]),c=z[1]&&y(z[1]);if(!c)return[1,a.c,a.r];return[2,a.c<c.c?a.c:c.c,a.r<c.r?a.r:c.r,a.c>c.c?a.c:c.c,a.r>c.r?a.r:c.r]}if(w[0]==2){if(o('(')){i++;const a=[];if(!o(')')){a.push(d());while(o(','))i++,a.push(d())}x(')');return[7,w[1],a]}if(w[1]=='TRUE'|w[1]=='FALSE')return[0,w[1]=='TRUE'];return[3,w[1]]}if(w[1]=='('){const a=d();x(')');return a}throw'u';};const u=()=>o('-')|o('+')?[4,t[i++][1],u()]:p();const c=()=>{let a=u();while(o('%'))i++,a=[5,a];return a};const d=b(b(b(b(b(c,'^'),'*/'),'+-'),'&'),'=<> < > <= >=');const r=d();if(t[i])throw't';return r;}
for(const id of fs.readdirSync(I).sort()){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',W(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
