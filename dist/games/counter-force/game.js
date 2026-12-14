(function(){
'use strict';
const $=id=>document.getElementById(id);
const MOBILE=matchMedia('(pointer:coarse)').matches;
const DEBUG=/[?&]debug/.test(location.search);
const PI=Math.PI,TAU=PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[Math.random()*a.length|0];
const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d;};
const yawTo=(dx,dz)=>Math.atan2(-dx,-dz);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
if(MOBILE)document.body.classList.add('touch');

// ---------- armas ----------
// cat: pistol smg heavy rifle sniper knife zeus | side: T, CT ou '' (os dois) | spd = velocidade/250 | rm = perda de dano a cada 12,7 m
const W={};
function def(id,name,cat,side,price,dmg,rpm,mag,res,rel,o){
  W[id]=Object.assign({id,name,cat,side,price,dmg,rpm,mag,res,rel,spread:.006,move:.04,recoil:.012,pen:.7,rm:.9,auto:false,pel:1,scope:0,unsc:0,spd:1,reward:300,col:0x2c2c2c,wood:0,sil:false,shell:false},o||{});
}
def('glock','Glock-18','pistol','T',200,30,400,20,120,2.2,{spread:.009,pen:.47,rm:.85,spd:.96,recoil:.02});
def('usp','USP-S','pistol','CT',200,35,352,12,24,2.2,{spread:.006,pen:.505,rm:.91,spd:.96,recoil:.022,sil:true});
def('p2000','P2000','pistol','CT',200,35,352,13,52,2.2,{spread:.007,pen:.505,rm:.91,spd:.96,recoil:.022});
def('dual','Dual Berettas','pistol','',300,38,500,30,120,3.8,{spread:.011,pen:.575,rm:.79,spd:.96,recoil:.022,col:0x9a9a9a});
def('p250','P250','pistol','',300,38,400,13,26,2.2,{spread:.008,pen:.64,rm:.85,spd:.96,recoil:.026});
def('tec9','Tec-9','pistol','T',500,33,500,18,90,2.5,{spread:.011,pen:.905,rm:.79,spd:.96,recoil:.022,col:0x4a4a3a});
def('five','Five-SeveN','pistol','CT',500,32,400,20,100,2.2,{spread:.008,pen:.911,rm:.81,spd:.96,recoil:.022});
def('cz','CZ75-Auto','pistol','',500,31,600,12,24,2.7,{spread:.011,pen:.776,rm:.85,auto:true,spd:.96,recoil:.02});
def('deagle','Desert Eagle','pistol','',700,53,267,7,35,2.2,{spread:.012,pen:.932,rm:.81,spd:.92,recoil:.06,col:0x8a8a8a});
def('r8','R8 Revolver','pistol','',600,86,120,8,8,2.3,{spread:.009,pen:.932,rm:.94,spd:.88,recoil:.07,col:0x777777});
def('mac10','MAC-10','smg','T',1050,29,800,30,100,3.2,{auto:true,spread:.012,move:.02,pen:.575,rm:.8,reward:600,spd:.96,recoil:.009});
def('mp9','MP9','smg','CT',1250,26,857,30,120,2.1,{auto:true,spread:.01,move:.02,pen:.6,rm:.87,reward:600,spd:.96,recoil:.008});
def('mp7','MP7','smg','',1500,29,750,30,120,3.1,{auto:true,spread:.009,move:.025,pen:.625,rm:.85,reward:600,spd:.88,recoil:.008});
def('mp5','MP5-SD','smg','',1500,27,750,30,120,2.6,{auto:true,spread:.009,move:.025,pen:.625,rm:.85,reward:600,spd:.94,recoil:.007,sil:true});
def('ump','UMP-45','smg','',1200,35,666,25,100,3.5,{auto:true,spread:.01,move:.03,pen:.65,rm:.75,reward:600,spd:.92,recoil:.01});
def('p90','P90','smg','',2350,26,857,50,100,3.3,{auto:true,spread:.01,move:.025,pen:.69,rm:.86,reward:300,spd:.92,recoil:.007});
def('bizon','PP-Bizon','smg','',1400,27,750,64,120,2.4,{auto:true,spread:.011,move:.025,pen:.575,rm:.8,reward:600,spd:.96,recoil:.007});
def('nova','Nova','heavy','',1050,26,68,8,32,.5,{pel:9,spread:.05,move:.02,pen:.5,rm:.7,reward:900,spd:.88,recoil:.06,shell:true,wood:1});
def('xm','XM1014','heavy','',2000,20,240,7,32,.45,{pel:6,auto:true,spread:.055,move:.02,pen:.8,rm:.7,reward:900,spd:.86,recoil:.04,shell:true});
def('sawed','Sawed-Off','heavy','T',1100,32,71,7,32,.5,{pel:8,spread:.07,move:.02,pen:.75,rm:.45,reward:900,spd:.84,recoil:.06,shell:true,wood:1});
def('mag7','MAG-7','heavy','CT',1300,30,71,5,32,2.5,{pel:8,spread:.045,move:.02,pen:.75,rm:.45,reward:900,spd:.9,recoil:.06});
def('m249','M249','heavy','',5200,32,750,100,200,5.7,{auto:true,spread:.009,move:.12,pen:.8,rm:.97,spd:.78,recoil:.008});
def('negev','Negev','heavy','',1700,35,800,150,300,5.7,{auto:true,spread:.012,move:.12,pen:.71,rm:.97,spd:.78,recoil:.007});
def('galil','Galil AR','rifle','T',1800,30,666,35,90,3,{auto:true,spread:.005,move:.09,pen:.775,rm:.98,spd:.86,recoil:.012});
def('famas','FAMAS','rifle','CT',2050,30,666,25,90,3.3,{auto:true,spread:.005,move:.09,pen:.7,rm:.96,spd:.88,recoil:.012});
def('ak47','AK-47','rifle','T',2700,36,600,30,90,2.5,{auto:true,spread:.004,move:.1,pen:.775,rm:.98,spd:.86,recoil:.016,wood:1});
def('m4a4','M4A4','rifle','CT',3100,33,666,30,90,3.1,{auto:true,spread:.0035,move:.09,pen:.7,rm:.97,spd:.9,recoil:.013});
def('m4a1s','M4A1-S','rifle','CT',2900,38,600,20,80,3.1,{auto:true,spread:.003,move:.09,pen:.7,rm:.99,spd:.9,recoil:.012,sil:true});
def('sg553','SG 553','rifle','T',3000,30,666,30,90,2.8,{auto:true,spread:.004,move:.1,pen:1,rm:.98,spd:.84,recoil:.014,scope:1});
def('aug','AUG','rifle','CT',3300,28,666,30,90,3.8,{auto:true,spread:.004,move:.1,pen:.9,rm:.98,spd:.88,recoil:.012,scope:1,col:0x3d4a3a});
def('ssg08','SSG 08','sniper','',1700,88,48,10,90,3.7,{spread:.001,unsc:.04,move:.06,pen:.85,rm:.99,spd:.92,recoil:.05,scope:2});
def('awp','AWP','sniper','',4750,115,41,5,30,3.7,{spread:.0007,unsc:.09,move:.2,pen:.975,rm:.99,spd:.8,recoil:.08,scope:2,reward:100,col:0x3c4f35});
def('g3sg1','G3SG1','sniper','T',5000,80,240,20,90,4.7,{auto:true,spread:.0015,unsc:.05,move:.15,pen:.825,rm:.99,spd:.86,recoil:.03,scope:2});
def('scar20','SCAR-20','sniper','CT',5000,80,240,20,90,3.1,{auto:true,spread:.0015,unsc:.05,move:.15,pen:.825,rm:.99,spd:.86,recoil:.03,scope:2});
def('knife','Faca','knife','',0,40,150,0,0,0,{reward:1500,pen:.85});
def('zeus','Zeus x27','zeus','',200,500,60,1,0,0,{reward:0,pen:1,col:0xd8c23a});
// causas de dano que não são armas de mão
def('x_he','Granada HE','nade','',0,0,0,0,0,0,{pen:.5});
def('x_fire','Fogo','nade','',0,0,0,0,0,0,{pen:1});
def('x_bomb','C4','nade','',0,0,0,0,0,0,{pen:.5,reward:0});
const NADES={he:{name:'Granada HE',price:300,col:0x4a5a36},flash:{name:'Granada de luz',price:200,max:2,col:0x9aa6b4},smoke:{name:'Granada de fumaça',price:300,col:0x6c7a88},
  molotov:{name:'Molotov',price:400,side:'T',col:0x6a8a3a},inc:{name:'Incendiária',price:500,side:'CT',col:0x8a5a33},decoy:{name:'Chamariz',price:50,col:0x8a8a66}};
const GEAR={vest:{name:'Colete',price:650},vesthelm:{name:'Colete + capacete',price:1000},kit:{name:'Kit de desarme',price:400,side:'CT'}};
const itemName=id=>id==='c4'?'C4':NADES[id]?NADES[id].name:W[id]?W[id].name:id;
const DEFPISTOL={T:'glock',CT:'usp'};

// ---------- mapa ----------
// grade N×N de células CS metros: 0 chão, 1 parede, 2 caixa
const N=40,CS=2.5,WALLH=5,CRATEH=1.8,SIZE=N*CS;
const G=[];for(let z=0;z<N;z++)G.push(new Array(N).fill(1));
function carve(x0,z0,x1,z1){for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)G[z][x]=0;}
carve(2,2,12,11);   // bomb B
carve(16,2,23,7);   // base CT
carve(27,2,37,11);  // bomb A
carve(13,4,15,6);carve(24,4,26,6); // CT -> B / CT -> A
carve(18,8,21,29);  // meio
carve(4,12,7,31);   // túnel B
carve(32,12,35,31); // longo A
carve(14,30,25,37); // base TR
carve(8,29,13,31);carve(26,29,31,31); // saídas da base TR
carve(8,16,17,18);  // conector meio -> B
carve(22,20,31,22); // conector meio -> longo
carve(26,12,28,19); // curto A
[[6,5],[7,5],[9,8],[4,9],[31,5],[32,5],[34,8],[30,9],[19,14],[20,24],[5,20],[34,18],[33,26],[16,31],[23,31],[10,17],[27,15],[13,5],[25,5]].forEach(([x,z])=>G[z][x]=2);
const cell=(cx,cz)=>(cx<0||cz<0||cx>=N||cz>=N)?1:G[cz][cx];
const solidAt=(x,z)=>cell(Math.floor(x/CS),Math.floor(z/CS))!==0;
const SITES={A:[29,3,36,10],B:[3,3,11,10]};
const SPAWN={T:[15,33,24,36],CT:[17,3,22,6]};
const HOLD={A:[29,3,36,10],B:[3,3,11,10],mid:[18,8,21,11]};
const inRect=(x,z,r)=>{const cx=Math.floor(x/CS),cz=Math.floor(z/CS);return cx>=r[0]&&cx<=r[2]&&cz>=r[1]&&cz<=r[3];};
const siteAt=(x,z)=>inRect(x,z,SITES.A)?'A':inRect(x,z,SITES.B)?'B':null;
function randCell(r){
  for(let i=0;i<300;i++){const cx=r[0]+(Math.random()*(r[2]-r[0]+1)|0),cz=r[1]+(Math.random()*(r[3]-r[1]+1)|0);if(cell(cx,cz)===0)return{x:(cx+.5)*CS,z:(cz+.5)*CS};}
  return{x:(r[0]+.5)*CS,z:(r[1]+.5)*CS};
}
// autoteste: todo chão é alcançável a partir da base TR
(function(){const seen=new Uint8Array(N*N),q=[34*N+20];seen[q[0]]=1;let n=0;
  while(q.length){const k=q.pop();n++;const x=k%N,z=k/N|0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const k2=(z+b)*N+x+a;if(!cell(x+a,z+b)&&!seen[k2]){seen[k2]=1;q.push(k2);}});}
  let f=0;for(let z=0;z<N;z++)for(let x=0;x<N;x++)if(!G[z][x])f++;
  console.assert(n===f,'mapa com áreas isoladas',n,f);})();

// raio na grade: devolve distância até parede/caixa/chão e a normal
function rayWorld(ox,oy,oz,dx,dy,dz,max){
  let t=max,n=null;
  if(dy<-1e-6){const tf=-oy/dy;if(tf<t){t=tf;n=[0,1,0];}}
  if(Math.abs(dx)<1e-9&&Math.abs(dz)<1e-9)return{t,n};
  let cx=Math.floor(ox/CS),cz=Math.floor(oz/CS);
  const sx=dx>0?1:-1,sz=dz>0?1:-1;
  const tdx=dx?Math.abs(CS/dx):Infinity,tdz=dz?Math.abs(CS/dz):Infinity;
  let tmx=dx?((dx>0?(cx+1)*CS-ox:ox-cx*CS)/Math.abs(dx)):Infinity;
  let tmz=dz?((dz>0?(cz+1)*CS-oz:oz-cz*CS)/Math.abs(dz)):Infinity;
  for(let i=0;i<200;i++){
    let tc,ax;
    if(tmx<tmz){cx+=sx;tc=tmx;tmx+=tdx;ax=0;}else{cz+=sz;tc=tmz;tmz+=tdz;ax=1;}
    if(tc>=t)break;
    const c=cell(cx,cz);if(!c)continue;
    const out=cx<0||cz<0||cx>=N||cz>=N,h=c===1?WALLH:CRATEH,y=oy+dy*tc;
    if(out||y<h)return{t:tc,n:ax?[0,0,-sz]:[-sx,0,0]};
    const te=Math.min(tmx,tmz);
    if(dy<0&&oy+dy*te<h){const th=(h-oy)/dy;if(th<t)return{t:th,n:[0,1,0]};}
  }
  return{t,n};
}
const smokes=[];
function smokeBlocks(ax,ay,az,bx,by,bz){
  for(const s of smokes){if(s.r<1.5)continue;
    const dx=bx-ax,dy=by-ay,dz=bz-az,l2=dx*dx+dy*dy+dz*dz||1;
    const u=clamp(((s.x-ax)*dx+(1.4-ay)*dy+(s.z-az)*dz)/l2,0,1);
    if(Math.hypot(ax+dx*u-s.x,ay+dy*u-1.4,az+dz*u-s.z)<s.r)return true;}
  return false;
}
function los(ax,ay,az,bx,by,bz){
  const dx=bx-ax,dy=by-ay,dz=bz-az,d=Math.hypot(dx,dy,dz);if(d<.01)return true;
  return rayWorld(ax,ay,az,dx/d,dy/d,dz/d,d).t>=d-.05&&!smokeBlocks(ax,ay,az,bx,by,bz);
}
const blocked=(x,z,r)=>solidAt(x-r,z-r)||solidAt(x+r,z-r)||solidAt(x-r,z+r)||solidAt(x+r,z+r);
function moveAgent(a,dx,dz){const r=.35;if(!blocked(a.x+dx,a.z,r))a.x+=dx;if(!blocked(a.x,a.z+dz,r))a.z+=dz;}
function clearWalk(a,b){
  const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.3);
  for(let i=1;i<=n;i++){const u=i/n;if(blocked(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u,.42))return false;}
  return true;
}
// A* em 8 direções sem cortar quina, depois puxa o fio para cortar os zigue-zagues
function findPath(sx,sz,tx,tz){
  const s=Math.floor(sz/CS)*N+Math.floor(sx/CS);let g=Math.floor(tz/CS)*N+Math.floor(tx/CS);
  if(cell(g%N,g/N|0))return null;
  const gs=new Float32Array(N*N).fill(Infinity),f=new Float32Array(N*N).fill(Infinity),came=new Int32Array(N*N).fill(-1),closed=new Uint8Array(N*N);
  const gx=g%N,gz=g/N|0,h=k=>Math.hypot(k%N-gx,(k/N|0)-gz);
  const open=[s];gs[s]=0;f[s]=h(s);
  while(open.length){
    let bi=0;for(let i=1;i<open.length;i++)if(f[open[i]]<f[open[bi]])bi=i;
    const cur=open[bi];open[bi]=open[open.length-1];open.pop();
    if(cur===g)break;if(closed[cur])continue;closed[cur]=1;
    const cx=cur%N,cz=cur/N|0;
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
      if(!dx&&!dz)continue;const nx=cx+dx,nz=cz+dz;if(cell(nx,nz))continue;
      if(dx&&dz&&(cell(cx+dx,cz)||cell(cx,cz+dz)))continue;
      const k=nz*N+nx,ng=gs[cur]+(dx&&dz?1.414:1);
      if(ng<gs[k]){gs[k]=ng;came[k]=cur;f[k]=ng+h(k);open.push(k);}
    }
  }
  if(g!==s&&came[g]<0)return null;
  const pts=[];for(let k=g;k!==s&&k>=0;k=came[k])pts.unshift({x:(k%N+.5)*CS,z:((k/N|0)+.5)*CS});
  pts.push({x:tx,z:tz});
  const out=[];let cur={x:sx,z:sz},i=0;
  while(i<pts.length){let far=i;for(let j=pts.length-1;j>i;j--)if(clearWalk(cur,pts[j])){far=j;break;}out.push(pts[far]);cur=pts[far];i=far+1;}
  return out;
}

// ---------- three.js ----------
const renderer=new THREE.WebGLRenderer({antialias:!MOBILE,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,MOBILE?1.5:2));
renderer.autoClear=false;
$('game').appendChild(renderer.domElement);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9fc2de);
scene.fog=new THREE.Fog(0xc9d3d8,40,140);
const camera=new THREE.PerspectiveCamera(70,1,.05,300);camera.rotation.order='YXZ';scene.add(camera);
scene.add(new THREE.HemisphereLight(0xe6f0ff,0x8a6e4b,.8));
const sun=new THREE.DirectionalLight(0xfff0d0,.8);sun.position.set(30,60,20);scene.add(sun);
// viewmodel numa cena própria para não atravessar paredes
const vmScene=new THREE.Scene(),vmCam=new THREE.PerspectiveCamera(60,1,.01,10);
vmScene.add(new THREE.HemisphereLight(0xffffff,0x665544,.9));
const vmSun=new THREE.DirectionalLight(0xffffff,.6);vmSun.position.set(1,2,1);vmScene.add(vmSun);
const vmRoot=new THREE.Group();vmCam.add(vmRoot);vmScene.add(vmCam);

function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}
const speck=(g,w,h,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${Math.random()*a})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*3);}};
const wallTex=canvasTex(256,512,(g,w,h)=>{
  g.fillStyle='#cbb089';g.fillRect(0,0,w,h);const rows=10,bh=h/rows;
  for(let r=0;r<rows;r++){const off=r%2?w/4:0;for(let x=-off;x<w;x+=w/2){
    const l=rnd(-14,10);g.fillStyle=`hsl(36,${rnd(28,38)}%,${62+l*.4}%)`;g.fillRect(x+2,r*bh+2,w/2-4,bh-4);}}
  speck(g,w,h,2500,.12);
  const gr=g.createLinearGradient(0,h*.75,0,h);gr.addColorStop(0,'rgba(60,40,20,0)');gr.addColorStop(1,'rgba(60,40,20,.45)');g.fillStyle=gr;g.fillRect(0,0,w,h);
});
const crateTex=canvasTex(256,256,(g,w)=>{
  g.fillStyle='#8a6236';g.fillRect(0,0,w,w);
  for(let i=0;i<6;i++){g.fillStyle=`hsl(30,${rnd(35,45)}%,${rnd(30,40)}%)`;g.fillRect(0,i*w/6+1,w,w/6-2);}
  g.strokeStyle='#4a3218';g.lineWidth=22;g.strokeRect(11,11,w-22,w-22);
  g.lineWidth=18;g.beginPath();g.moveTo(16,16);g.lineTo(w-16,w-16);g.stroke();speck(g,w,w,900,.15);
});
const floorTex=canvasTex(MOBILE?1024:2048,MOBILE?1024:2048,(g,S)=>{
  const p=S/N;g.fillStyle='#3a3226';g.fillRect(0,0,S,S);
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){if(G[z][x]===1)continue;
    const wx=(x+.5)*CS,wz=(z+.5)*CS,site=siteAt(wx,wz),ts=inRect(wx,wz,[14,30,25,37]),ct=inRect(wx,wz,[16,2,23,7]);
    const hue=site?28:ts?34:ct?40:36,sat=site?18:ct?12:28,lig=site?55:ct?57:60;
    for(let ty=0;ty<2;ty++)for(let tx=0;tx<2;tx++){g.fillStyle=`hsl(${hue},${sat+rnd(-4,4)}%,${lig+rnd(-4,3)}%)`;g.fillRect(x*p+tx*p/2,z*p+ty*p/2,p/2,p/2);}
    g.strokeStyle='rgba(60,40,20,.25)';g.lineWidth=Math.max(1,p*.03);
    for(let k=0;k<2;k++){g.strokeRect(x*p+k*p/2,z*p,p/2,p);g.strokeRect(x*p,z*p+k*p/2,p,p/2);}
  }
  speck(g,S,S,S*12,.1);
  // sombra de contato junto às paredes
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){if(G[z][x])continue;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{if(!cell(x+a,z+b))return;
      const x0=x*p+(a>0?p:0),z0=z*p+(b>0?p:0),gr=a?g.createLinearGradient(x0,0,x0-a*p*.45,0):g.createLinearGradient(0,z0,0,z0-b*p*.45);
      gr.addColorStop(0,'rgba(30,20,10,.45)');gr.addColorStop(1,'rgba(30,20,10,0)');g.fillStyle=gr;g.fillRect(x*p,z*p,p,p);});}
  for(const s of ['A','B']){const r=SITES[s];
    g.setLineDash([p*.4,p*.25]);g.strokeStyle='rgba(230,180,40,.7)';g.lineWidth=p*.08;g.strokeRect(r[0]*p+p*.1,r[1]*p+p*.1,(r[2]-r[0]+1)*p-p*.2,(r[3]-r[1]+1)*p-p*.2);g.setLineDash([]);
    g.fillStyle='rgba(170,40,25,.35)';g.font=`900 ${p*3}px Arial`;g.textAlign='center';g.textBaseline='middle';
    g.fillText(s,(r[0]+r[2]+1)/2*p,(r[1]+r[3]+1)/2*p);}
});
function buildWorld(){
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(SIZE,SIZE),new THREE.MeshLambertMaterial({map:floorTex}));
  floor.rotation.x=-PI/2;floor.position.set(SIZE/2,0,SIZE/2);scene.add(floor);
  const walls=[],crates=[];
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){
    if(G[z][x]===2)crates.push([x,z]);
    else if(G[z][x]===1&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>cell(x+a,z+b)!==1&&x+a>=0&&z+b>=0&&x+a<N&&z+b<N))walls.push([x,z]);
  }
  const m=new THREE.Matrix4(),c=new THREE.Color();
  const wm=new THREE.InstancedMesh(new THREE.BoxGeometry(CS,WALLH,CS),new THREE.MeshLambertMaterial({map:wallTex}),walls.length);
  walls.forEach(([x,z],i)=>{m.makeTranslation((x+.5)*CS,WALLH/2,(z+.5)*CS);wm.setMatrixAt(i,m);c.setHSL(.09,.2,rnd(.85,1));wm.setColorAt(i,c);});
  scene.add(wm);
  const cm=new THREE.InstancedMesh(new THREE.BoxGeometry(CS-.2,CRATEH,CS-.2),new THREE.MeshLambertMaterial({map:crateTex}),crates.length);
  crates.forEach(([x,z],i)=>{m.makeRotationY(rnd(-.06,.06)).setPosition((x+.5)*CS,CRATEH/2,(z+.5)*CS);cm.setMatrixAt(i,m);c.setHSL(.08,.3,rnd(.8,1));cm.setColorAt(i,c);});
  scene.add(cm);
  // placas A e B nas paredes de entrada
  const sign=(t,x,z,ry)=>{const tex=canvasTex(128,128,(g)=>{g.fillStyle='#e8d9b0';g.fillRect(0,0,128,128);g.strokeStyle='#7a1f12';g.lineWidth=10;g.strokeRect(5,5,118,118);g.fillStyle='#a8281a';g.font='900 96px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(t,64,70);});
    const s=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4),new THREE.MeshLambertMaterial({map:tex}));s.position.set(x,2.6,z);s.rotation.y=ry;scene.add(s);};
  sign('A',32*CS+.02,12*CS-1.6,PI/2);sign('A',26*CS-.02,5*CS,PI/2);sign('B',8*CS-.02,13*CS,PI/2);sign('B',13*CS+.02,4*CS-.02,0);
}
buildWorld();

// ---------- efeitos ----------
const dotTex=canvasTex(64,64,(g)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);});
const smokeTex=canvasTex(128,128,(g)=>{for(let i=0;i<14;i++){const x=rnd(30,98),y=rnd(30,98),r=rnd(18,34),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);}});
const starTex=canvasTex(64,64,(g)=>{g.translate(32,32);for(let i=0;i<6;i++){g.rotate(PI/3);const gr=g.createLinearGradient(0,0,30,0);gr.addColorStop(0,'rgba(255,240,200,1)');gr.addColorStop(1,'rgba(255,160,40,0)');g.fillStyle=gr;g.beginPath();g.moveTo(0,-4);g.lineTo(30,0);g.lineTo(0,4);g.fill();}
  const gr=g.createRadialGradient(0,0,0,0,0,12);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,200,80,0)');g.fillStyle=gr;g.fillRect(-12,-12,24,24);});
const pools={n:[],a:[]},parts=[];
function puff(tex,x,y,z,o){
  const P=o.add?pools.a:pools.n;let s=P.find(p=>!p.on);
  if(!s){if(P.length<260){s={sp:new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,fog:true,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending}))};P.push(s);scene.add(s.sp);}else{s=P.reduce((m,p)=>p.life<m.life?p:m);}}
  const m=s.sp.material;m.map=tex;m.color.setHex(o.c||0xffffff);m.rotation=Math.random()*TAU;
  Object.assign(s,{on:true,life:o.life,max:o.life,s0:o.s||1,s1:o.s1||o.s||1,op:o.op==null?1:o.op,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,g:o.g||0,fin:o.fin||0});
  s.sp.position.set(x,y,z);s.sp.visible=true;if(!parts.includes(s))parts.push(s);return s;
}
function updParts(dt){
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;
    if(p.life<=0){p.on=false;p.sp.visible=false;parts.splice(i,1);continue;}
    const u=1-p.life/p.max;p.vy-=p.g*dt;p.sp.position.x+=p.vx*dt;p.sp.position.y+=p.vy*dt;p.sp.position.z+=p.vz*dt;
    if(p.sp.position.y<.05){p.sp.position.y=.05;p.vy=0;}
    const sc=p.s0+(p.s1-p.s0)*Math.min(1,u*(p.fin?4:1));p.sp.scale.set(sc,sc,1);
    p.sp.material.opacity=p.op*(p.fin?Math.min(1,u*p.max/p.fin,p.life/2):1-u);}
}
const tracers=[];const trMat=new THREE.LineBasicMaterial({color:0xffe6a0,transparent:true,opacity:.7});
function tracer(x0,y0,z0,x1,y1,z1){
  let t=tracers.find(t=>t.life<=0);
  if(!t){if(tracers.length>=30)return;t={l:new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(6),3)),trMat),life:0};t.l.frustumCulled=false;scene.add(t.l);tracers.push(t);}
  const a=t.l.geometry.attributes.position.array;a.set([x0,y0,z0,x1,y1,z1]);t.l.geometry.attributes.position.needsUpdate=true;t.life=.05;t.l.visible=true;
}
const decals=[];const decMat=new THREE.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.8,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false});
const decGeo=new THREE.CircleGeometry(.05,8);let decI=0;
function decal(x,y,z,n){
  let d=decals[decI];if(!d){d=new THREE.Mesh(decGeo,decMat);scene.add(d);decals.push(d);}decI=(decI+1)%80;
  d.position.set(x+n[0]*.01,y+n[1]*.01,z+n[2]*.01);d.lookAt(x+n[0],y+n[1],z+n[2]);d.visible=true;
}
const boomLight=new THREE.PointLight(0xffa040,0,30);scene.add(boomLight);
function explosionFx(x,y,z,big){
  const k=big?2.4:1;
  for(let i=0;i<12;i++)puff(dotTex,x+rnd(-1,1)*k,y+rnd(0,1.5)*k,z+rnd(-1,1)*k,{add:true,c:pick([0xffb040,0xff7020,0xffe080]),s:1.5*k,s1:4*k,life:rnd(.3,.6),vy:rnd(1,4)});
  for(let i=0;i<10;i++)puff(smokeTex,x+rnd(-1.5,1.5)*k,y+rnd(.5,2)*k,z+rnd(-1.5,1.5)*k,{c:0x4a4540,s:2*k,s1:6*k,life:rnd(2,4),vy:rnd(.3,1),op:.7});
  for(let i=0;i<16;i++)puff(dotTex,x,y+.5,z,{add:true,c:0xffd080,s:.15,life:rnd(.4,.9),vx:rnd(-12,12),vy:rnd(3,12),vz:rnd(-12,12),g:20});
  boomLight.position.set(x,y+1.5,z);boomLight.intensity=big?6:3;
  decal(x,.01,z,[0,1,0]);
}

// ---------- som ----------
// Tudo sintetizado com Web Audio (receita do Arena FPS): camadas de ruído filtrado e osciladores com envelope,
// compressor suave + saturação tanh no fim e reverb de convolução gerado. Sons com posição ficam mais baixos,
// abafados, atrasados pela velocidade do som e no lado certo do fone.
let AC=null,MIX=null;
function audio(){
  if(AC)return AC;
  try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;return null;}
  buildMixFor(AC);return AC;
}
function buildMixFor(AC){
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-6;comp.knee.value=8;comp.ratio.value=4;comp.attack.value=.002;comp.release.value=.18;
  const master=AC.createGain();master.gain.value=.8;comp.connect(master);
  const sat=AC.createWaveShaper(),cu=new Float32Array(1024);for(let k=0;k<1024;k++){const x=k/511.5-1;cu[k]=Math.tanh(x*1.6)/Math.tanh(1.6);}sat.curve=cu;master.connect(sat);sat.connect(AC.destination);
  const dry=AC.createGain();dry.gain.value=2.2;dry.connect(comp);
  const sr=AC.sampleRate,L=sr*2.2|0,ir=AC.createBuffer(2,L,sr);   // reverb: ruído decaindo, agudos caindo com o tempo
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let k=0;k<L;k++){const t=k/L;lp+=(Math.random()*2-1-lp)*(.5-.42*t);d[k]=lp*Math.pow(1-t,3.2);}}
  const rv=AC.createConvolver();rv.buffer=ir;const wet=AC.createGain();wet.gain.value=1.3;rv.connect(wet);wet.connect(comp);
  const NB=AC.createBuffer(1,sr*2,sr),nd=NB.getChannelData(0);for(let k=0;k<nd.length;k++)nd[k]=Math.random()*2-1;
  MIX={dry,rv,NB};
}
const REV=.32;   // corredores de pedra: um pouco de eco
function sOut(g,o){let n=g;if(o.pan&&AC.createStereoPanner){const pn=AC.createStereoPanner();pn.pan.value=o.pan;g.connect(pn);n=pn;}
  n.connect(MIX.dry);if(o.rv){const sd=AC.createGain();sd.gain.value=o.rv;n.connect(sd);sd.connect(MIX.rv);}}
function env(g,o,t){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,o.v),t+(o.a||.002));g.gain.exponentialRampToValueAtTime(.0001,t+o.d);}
function nz(o){   // ruído filtrado: {type,f,f2,q,v,a,d,at,pan,rv}
  if(!MIX||o.v<.0005)return;try{const t=AC.currentTime+(o.at||0),src=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  src.buffer=MIX.NB;f.type=o.type||'lowpass';f.frequency.setValueAtTime(o.f,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+o.d);f.Q.value=o.q||.7;
  env(g,o,t);src.connect(f);f.connect(g);sOut(g,o);src.start(t,Math.random()*1.5);src.stop(t+o.d+.05);}catch(e){}}
function tn(o){   // tom: {type,f,f2,v,a,d,at,pan,rv}
  if(!MIX||o.v<.0005)return;try{const t=AC.currentTime+(o.at||0),os=AC.createOscillator(),g=AC.createGain();
  os.type=o.type||'sine';os.frequency.setValueAtTime(o.f,t);if(o.f2)os.frequency.exponentialRampToValueAtTime(o.f2,t+o.d);
  env(g,o,t);os.connect(g);sOut(g,o);os.start(t);os.stop(t+o.d+.05);}catch(e){}}
function where(x,z){   // distância, atraso, volume, abafamento e lado de um ponto (sem ponto: o próprio jogador)
  if(x==null)return{dist:0,at:0,att:1,br:1,pan:0};
  const dx=x-camera.position.x,dz=z-camera.position.z,dist=Math.hypot(dx,dz)||1,y=camera.rotation.y;
  return{dist,at:Math.min(.25,dist/343),att:1/(1+dist*.12),br:Math.max(.12,1/(1+dist*.05)),pan:clamp((dx*Math.cos(y)-dz*Math.sin(y))/dist,-.85,.85)};
}
// clique metálico: ruído curto + duas parciais inarmônicas
function metal(at,f,v,o){nz({...o,at,type:'bandpass',f,q:6,v,d:.04});tn({...o,at,type:'triangle',f:f*2.7,v:v*.35,d:.05});tn({...o,at,type:'triangle',f:f*4.3,v:v*.2,d:.04});}
// tiro: estalo supersônico, corpo, soco grave, cauda com reverb e eco; silenciador = "tuf" abafado com mecanismo
function gunshot(w,x,z){
  const p=where(x,z),k=w.cat==='sniper'?'s':w.cat==='pistol'?'p':w.cat==='heavy'&&w.pel>1?'g':'r';
  const sc={s:1.45,p:.8,g:1.3,r:1}[k]*(w.id==='deagle'||w.id==='r8'?1.25:1),r=Math.random()*.15+.92,V=.56*p.att,o={at:p.at+Math.random()*.004,pan:p.pan};
  if(w.sil){nz({...o,type:'bandpass',f:1300*r,q:1.1,v:.5*V,d:.09,rv:.05});tn({...o,f:210*r,f2:70,v:.3*V,d:.08});metal(o.at+.012,2600*r,.12*V*p.br,o);return;}
  nz({...o,type:'highpass',f:2800*r,v:.55*V*sc*p.br*p.br,d:.025,rv:.05});
  nz({...o,type:'lowpass',f:(k==='p'?3600:2800)*p.br*r,f2:k==='g'?260:380,q:.9,v:.95*V*sc,d:.16*sc,rv:REV});
  tn({...o,f:({s:105,p:165,g:95,r:135}[k])*r,f2:36,v:.75*V*sc,d:.2*sc,rv:REV*.4});
  nz({...o,type:'bandpass',f:(k==='s'?700:950)*p.br,q:.7,v:.16*V*sc,a:.025,d:.75*sc,at:o.at+.03,rv:REV*1.6+p.dist*.01});
  nz({...o,type:'lowpass',f:750*p.br,v:.12*V*sc,a:.03,d:.5,at:o.at+.2+Math.random()*.08,rv:REV});   // eco nas paredes
  if(x==null&&(k==='s'&&!w.auto||w.id==='nova'||w.id==='sawed'||w.id==='mag7')){const c=60/w.rpm;metal(c*.35,320,.25,{});metal(c*.55,520,.22,{});}   // ferrolho / bomba da espingarda
}
function sfx(kind,x,z,w){
  if(!audio()||AC.state!=='running'||!MIX)return;
  const p=where(x,z),o={at:p.at,pan:p.pan},V=p.att,r=.9+Math.random()*.2;
  switch(kind){
    case'shot':gunshot(w,x,z);break;
    case'step':{const k=x==null?1:V*1.4;nz({...o,type:'bandpass',f:1700*r,q:1.3,v:.05*k,d:.05,rv:.15});tn({...o,f:95*r,f2:50,v:.07*k,d:.07});break;}
    case'beep':tn({...o,type:'square',f:2300,v:.18*Math.max(V,.25),d:.09,rv:.2});break;
    case'boom':{const B=Math.min(1.4,2.6*V);nz({...o,type:'highpass',f:1800,v:.6*B*p.br,d:.05,rv:.1});nz({...o,type:'lowpass',f:1400*p.br,f2:120,q:1,v:1.2*B,d:1.4,rv:REV*1.4});
      tn({...o,f:70,f2:22,v:1.1*B,d:1.1,rv:REV*.3});nz({...o,type:'bandpass',f:500,q:.6,v:.35*B,a:.05,d:2.4,at:o.at+.08,rv:REV*2});
      for(let k=0;k<7;k++)nz({...o,type:'bandpass',f:2200+Math.random()*2500,q:3,v:.06*B*p.br,d:.05,at:o.at+.35+Math.random()*1.1});break;}   // destroços caindo
    case'click':metal(0,900,.18,o);break;
    case'reload':metal(0,700*r,.12,o);metal(.28,1100*r,.11,o);metal(.55,520*r,.13,o);break;
    case'knife':nz({...o,type:'bandpass',f:500,f2:3200,q:1.4,v:.14*V,a:.05,d:.16});break;
    case'hit':nz({type:'lowpass',f:900,v:.2,d:.08});tn({type:'triangle',f:1500,f2:900,v:.08,d:.05});break;
    case'hs':metal(0,2400,.2,{});nz({type:'lowpass',f:900,v:.22,d:.09});break;
    case'zeus':nz({...o,type:'highpass',f:5000,v:.6*V,d:.35,rv:.1});tn({...o,type:'sawtooth',f:90,f2:60,v:.25*V,d:.3});break;
    case'flash':nz({...o,type:'highpass',f:1500,v:.8*V,d:.06,rv:.2});nz({...o,type:'lowpass',f:900,f2:200,v:.6*V,d:.5,rv:REV});break;
    case'bounce':metal(0,650*r,.2*V,o);break;
    case'plant':for(let i=0;i<4;i++)tn({...o,type:'square',f:1250+i*120,v:.08*Math.max(V,.3),d:.05,at:o.at+i*.13});break;
    case'win':tn({type:'triangle',f:520,v:.12,d:.25});tn({type:'triangle',f:780,v:.12,d:.4,at:.25});break;
    case'lose':tn({type:'triangle',f:420,v:.12,d:.25});tn({type:'triangle',f:300,v:.12,d:.4,at:.25});break;
    case'fire':nz({...o,type:'lowpass',f:900,f2:300,v:.4*V,a:.08,d:.9,rv:REV});nz({...o,type:'bandpass',f:2500,q:2,v:.1*V,d:.3,at:o.at+.1});break;
  }
}

// ---------- personagens ----------
const MATS={};const mat=c=>MATS[c]||(MATS[c]=new THREE.MeshLambertMaterial({color:c}));
const BOX=new THREE.BoxGeometry(1,1,1);
function box(w,h,d,c,x,y,z,p){const m=new THREE.Mesh(BOX,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);p.add(m);return m;}
function miniGun(g,cat){
  const L={pistol:.22,smg:.45,heavy:.8,rifle:.8,sniper:1.05,knife:.25,zeus:.2}[cat]||.5;
  box(.07,.09,L,0x222222,0,0,-L/2+.1,g);
  if(cat!=='pistol'&&cat!=='knife'&&cat!=='zeus')box(.05,.14,.06,0x333333,0,-.1,-L*.35,g);
  if(cat==='sniper')box(.05,.06,.3,0x111111,0,.08,-.25,g);
}
// ---------- modelos 3D dos personagens (Mixamo) ----------
// sem servidor (file://) o navegador bloqueia o carregamento e ficam os bonecos de blocos
const MODELS={},MODEL_URL={CT:'assets/personagens/contra-terroristas/ct.glb',T:'assets/personagens/terroristas/tr.glb'};
let tFallback=false;
function rebuildTeam(team){for(const a of agents)if(!a.isPlayer&&a.team===team&&a.mesh&&!a.mesh.userData.rig){const r=a.mesh.rotation.x,y=a.mesh.position.y;removeBody(a);buildBody(a);a.mesh.rotation.x=r;a.mesh.position.y=y;}}
function prepModel(gltf,tint){
  const sc=gltf.scene;sc.updateMatrixWorld(true);const h=new THREE.Box3().setFromObject(sc).getSize(new THREE.Vector3()).y||1;
  sc.traverse(n=>{if(n.isMesh)[].concat(n.material).forEach(m=>{if(m.map){m.map.encoding=THREE.LinearEncoding;m.map.needsUpdate=true;}m.color.setScalar(1.3);m.roughness=.8;m.emissive.setHex(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=.15;m.needsUpdate=true;});}); // o jogo renderiza em linear: textura sRGB do GLTFLoader escurecia tudo
  const tintM=m=>{const c=m.clone();c.color.setRGB(1.35,1.1,.8);c.emissive.setRGB(1,.8,.55);return c;};
  if(tint)sc.traverse(n=>{if(n.isMesh)n.material=Array.isArray(n.material)?n.material.map(tintM):tintM(n.material);});
  return{scene:sc,clips:gltf.animations,scale:1.8/h};
}
function loadModels(){
  if(!THREE.GLTFLoader||!THREE.SkeletonUtils||location.protocol==='file:')return;
  const L=new THREE.GLTFLoader();
  L.load(MODEL_URL.CT,g=>{MODELS.CT=prepModel(g);rebuildTeam('CT');
    if(tFallback)L.load(MODEL_URL.CT,g2=>{MODELS.T=prepModel(g2,true);rebuildTeam('T');});},undefined,e=>console.warn('modelo CT não carregou',e));
  L.load(MODEL_URL.T,g=>{MODELS.T=prepModel(g);rebuildTeam('T');},undefined,()=>{ // sem modelo próprio, o TR usa o do CT com outra cor
    tFallback=true;if(MODELS.CT)L.load(MODEL_URL.CT,g2=>{MODELS.T=prepModel(g2,true);rebuildTeam('T');});});
}
function buildRig(a,src){
  const g=new THREE.Group(),inner=new THREE.Group(),m=THREE.SkeletonUtils.clone(src.scene);
  inner.add(m);inner.scale.setScalar(src.scale);inner.rotation.y=PI;g.add(inner); // a Mixamo olha para +z
  m.traverse(n=>{if(n.isMesh)n.frustumCulled=false;});
  const mixer=new THREE.AnimationMixer(m),actions={};
  for(const c of src.clips)actions[c.name]=mixer.clipAction(c);
  let hand=null;m.traverse(n=>{if(!hand&&/RightHand$/.test(n.name))hand=n;});
  // a arma fica no grupo do corpo apontando para a frente e só segue a posição da mão (presa ao osso ela atravessava)
  const gun=new THREE.Group();g.add(gun);
  g.userData={rig:true,mixer,actions,cur:null,gun,hand};
  a.mesh=g;scene.add(g);setAnim(g.userData,'idle');setBotGun(a);
}
const rigV=new THREE.Vector3();
function setAnim(u,k){
  if(u.cur===k||!u.actions[k])return;
  const n=u.actions[k];n.reset().setEffectiveWeight(1).fadeIn(.2).play();
  if(u.cur&&u.actions[u.cur])u.actions[u.cur].fadeOut(.2);
  u.cur=k;
}
function buildBody(a){
  if(MODELS[a.team])return buildRig(a,MODELS[a.team]);
  const T=a.team==='T',g=new THREE.Group();
  const cloth=T?0x6e5f45:0x34465f,vest=T?0x463e30:0x1e2838,pants=T?0x5a5040:0x283246,skin=0xc29470;
  const legs=[];
  for(const s of[-1,1]){const l=new THREE.Group();l.position.set(.12*s,.85,0);box(.17,.85,.2,pants,0,-.42,0,l);box(.18,.1,.3,0x1d1d1d,0,-.82,-.04,l);g.add(l);legs.push(l);}
  const torso=new THREE.Group();torso.position.y=.85;g.add(torso);
  box(.46,.6,.27,cloth,0,.3,0,torso);box(.5,.42,.32,vest,0,.32,0,torso);
  box(.22,.26,.24,T?0x262626:skin,0,.75,0,torso);
  if(T){box(.2,.05,.02,skin,0,.79,-.12,torso);}else{box(.27,.12,.29,0x2c3a4c,0,.89,0,torso);box(.18,.05,.02,0x111111,0,.78,-.125,torso);}
  box(.12,.12,.42,cloth,.2,.5,-.17,torso);box(.12,.12,.42,cloth,-.14,.5,-.24,torso);
  const gun=new THREE.Group();gun.position.set(.05,.52,-.42);torso.add(gun);
  g.userData={legs,torso,gun};a.mesh=g;scene.add(g);setBotGun(a);
}
function setBotGun(a){
  const gun=a.mesh.userData.gun;while(gun.children.length)gun.remove(gun.children[0]);a.gunCat=a.cur;
  const M=WMDL[a.cur];
  if(M&&M.tpl&&!M.nade){const m=M.tpl.clone();m.position.copy(M.grip).negate();if(!a.mesh.userData.rig)m.position.z-=.15;gun.add(m);return;} // a mão do boneco fica no cabo
  miniGun(gun,(W[a.cur]||W.knife).cat);
}
function removeBody(a){if(a.mesh){scene.remove(a.mesh);a.mesh=null;}}

// ---------- arma em primeira pessoa ----------
const VM={};let vmCur=null;
// ---------- modelos 3D das armas (vindos do Arena FPS) ----------
// len: comprimento em m; back: quanto fica atrás da origem; gF/fF: posição da mão no cabo/guarda-mão (fração do comprimento)
const WMDL={
  ak47:{f:'ak47',len:.74,back:.34,gF:.35,fF:.62,flip:1,tint:0x3a3530},
  bizon:{f:'bizon',len:.62,back:.3,gF:.33,fF:.6,tint:0x2a2b2d,flip:1,drop:/^pp19dc/},
  awp:{f:'awp',len:.95,back:.36,gF:.3,fF:.55,flip:1},
  glock:{f:'glock',len:.19,back:.12,gF:.22,pistol:1,rot:[0,PI/2,0],flip:1},
  deagle:{f:'deagle',len:.27,back:.12,gF:.2,pistol:1,flip:1},
  dual:{f:'beretta',len:.2,back:.12,gF:.22,pistol:1,flip:1},
  he:{f:'grenade',nade:1},
  c4:{f:'c4',nade:1,size:.2}
};
function prepWeapon(m,obj){
  const wrap=new THREE.Group(),inner=new THREE.Group();inner.add(obj);wrap.add(inner);
  obj.traverse(o=>{if(!o.isMesh)return;
    if(m.tint)o.material=new THREE.MeshStandardMaterial({color:m.tint,metalness:.3,roughness:.5});
    else [].concat(o.material).forEach(x=>{if(x.map){x.map.encoding=THREE.LinearEncoding;x.map.needsUpdate=true;}if(x.metalness!=null)x.metalness=Math.min(x.metalness,.35);x.needsUpdate=true;});});
  if(m.nade){const b=new THREE.Box3().setFromObject(obj),sz=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),k=(m.size||.11)/Math.max(sz.x,sz.y,sz.z);
    inner.scale.setScalar(k);inner.position.copy(c).multiplyScalar(-k);m.tpl=wrap;m.grip=new THREE.Vector3(0,-.03,.02);return;}
  if(m.rot)inner.rotation.set(m.rot[0],m.rot[1],m.rot[2]);
  if(m.flip)inner.rotation.y+=PI;
  if(m.drop){const rm=[];obj.traverse(o=>{if(o.isMesh&&m.drop.test(o.name))rm.push(o);});rm.forEach(o=>o.parent.remove(o));}
  const box=()=>{wrap.updateMatrixWorld(true);return new THREE.Box3().setFromObject(wrap);};
  let b=box(),sz=b.getSize(new THREE.Vector3());inner.scale.multiplyScalar(m.len/sz.z);
  b=box();sz=b.getSize(new THREE.Vector3());
  const top=m.pistol?.047:.045;inner.position.set(-(b.min.x+b.max.x)/2,top-b.max.y,m.back-b.max.z);
  const h=sz.y,L=m.len;
  m.grip=new THREE.Vector3(0,top-h*(m.pistol?.62:.55),m.back-L*m.gF);
  m.fore=m.pistol?null:new THREE.Vector3(0,top-h*.35,m.back-L*m.fF);
  m.muzzle=new THREE.Vector3(0,top-.02,m.back-L);m.tpl=wrap;
}
function loadWeapons(){
  if(!THREE.GLTFLoader||location.protocol==='file:')return;
  const L=new THREE.GLTFLoader();
  for(const id in WMDL)L.load('assets/itens/armas/'+WMDL[id].f+'.glb',g=>{
    if(id==='c4')setBombModel(g.scene.clone());
    try{prepWeapon(WMDL[id],g.scene);}catch(e){console.warn('arma 3D',id,e);return;}
    for(const k in VM)if(k.startsWith(id+'_')){vmRoot.remove(VM[k]);delete VM[k];}
    if(P.cur===id)showVM(id);
    for(const a of agents)if(a.mesh&&a.cur===id)setBotGun(a);
  },undefined,e=>console.warn('arma 3D',id,e));
}
function buildVM(id){
  const M=WMDL[id];
  if(M&&M.tpl){
    const g=new THREE.Group(),m=M.tpl.clone(),dy=M.nade?.05:.06;m.position.y=dy;g.add(m); // modelos ficam mais baixos que as armas de blocos
    if(id==='dual'){const m2=M.tpl.clone();m2.position.set(-.36,dy,0);g.add(m2);}
    const v=a=>a?[a.x,a.y+dy,a.z]:null,grip=v(M.grip),fore=v(M.fore),mz=M.muzzle?v(M.muzzle):[0,dy,-.1];
    return finishVM(g,grip,fore,mz);
  }
  const g=new THREE.Group(),w=W[id],cat=w?w.cat:id,col=w?w.col:0x333333,dark=0x1a1a1a,wood=0x7a4a24;
  const fur=w&&w.wood?wood:dark;let mz=[0,.0,-.3],grip=[0,-.07,.05],fore=null;
  if(cat==='pistol'){box(.04,.05,.2,col,0,0,-.05,g);box(.036,.12,.05,dark,0,-.07,.05,g).rotation.x=.25;mz=[0,.01,-.16];
    if(id==='r8'){box(.05,.05,.05,0x555555,0,0,-.03,g);}
    if(id==='dual'){const g2=g.clone();g2.position.x=-.36;g.add(g2);}}
  else if(cat==='knife'){box(.03,.035,.12,dark,0,0,.03,g);box(.008,.04,.2,0xbfc4c8,0,.01,-.13,g);grip=[0,0,.03];}
  else if(cat==='zeus'){box(.045,.06,.16,0xd8c23a,0,0,-.03,g);box(.035,.1,.05,dark,0,-.07,.05,g);mz=[0,0,-.12];}
  else if(cat==='nade'||NADES[id]){const n=NADES[id];const m=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.11,10),mat(n.col));g.add(m);box(.02,.04,.02,0x999999,0,.07,0,g);grip=[0,-.03,.02];}
  else if(id==='c4'){box(.16,.06,.1,0x4d5531,0,0,-.05,g);box(.07,.01,.04,0x223322,0,.035,-.06,g);box(.03,.01,.02,0xff3311,.05,.035,-.06,g);grip=[0,-.04,0];}
  else{
    const L={smg:.32,rifle:.45,sniper:.55,heavy:.5}[cat];
    box(.05,.075,L,col,0,0,-.05,g);
    box(.022,.022,cat==='sniper'?.38:.2,dark,0,.01,-.05-L/2-(cat==='sniper'?.19:.1),g);
    mz=[0,.01,-.05-L/2-(cat==='sniper'?.38:.2)];
    box(.038,.12,.05,dark,0,-.08,.05,g).rotation.x=.25;
    if(cat==='heavy'&&w.pel>1){box(.055,.05,.16,fur,0,-.05,-.28,g);box(.04,.04,.4,dark,0,.03,-.3,g);}
    else if(cat==='heavy'){box(.1,.11,.12,0x3a3a2a,0,-.08,-.08,g);}
    else{const m=box(.035,.14,.05,dark,0,-.1,-.1,g);m.rotation.x=id==='ak47'||id==='galil'?.3:.08;}
    if(cat!=='smg'||id==='p90'||id==='ump'||id==='mp7'||id==='mp5')box(.045,.085,.2,fur,0,-.02,.28,g);
    if(cat==='rifle'||cat==='heavy')box(.058,.06,.18,fur,0,-.005,-.24,g);
    if(cat==='sniper'||w.scope){const s=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.24,10),mat(0x111111));s.rotation.x=PI/2;s.position.set(0,.07,-.05);g.add(s);}
    if(w.sil)box(.035,.035,.12,0x222222,0,.01,mz[2]-.05,g),mz[2]-=.12;
    fore=[0,-.05,-.22];
  }
  return finishVM(g,grip,fore,mz);
}
function finishVM(g,grip,fore,mz){
  // mãos e mangas
  const sleeve=P.team==='T'?0x6e5f45:0x34465f,glove=0x262626;
  const boxes=[];
  const hand=(p,side)=>{boxes.push(box(.06,.06,.09,glove,p[0],p[1]-.02,p[2],g));const s=box(.07,.07,.26,sleeve,p[0]+.05*side,p[1]-.07,p[2]+.15,g);s.rotation.set(.4,.3*side,0);boxes.push(s);};
  hand(grip,1);if(fore)hand(fore,-1);
  const muzzle=new THREE.Object3D();muzzle.position.set(mz[0],mz[1],mz[2]);g.add(muzzle);
  const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:starTex,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));fl.scale.set(.18,.18,1);fl.visible=false;muzzle.add(fl);
  const V3=a=>new THREE.Vector3(a[0],a[1],a[2]);
  g.userData={muzzle,fl,boxes,grip:V3(grip),fore:fore&&V3(fore)};g.visible=false;vmRoot.add(g);
  return g;
}
// ---------- braços do jogador (o mesmo soldado dos bots) ----------
// Clone do personagem preso à câmera da arma: tronco e pernas encolhidos no esqueleto, dedos da pose de mira fechados
// no cabo e cada braço dobrado por IK de dois ossos até a pegada da arma (receita do Arena FPS).
let VA=null;
const VSH=new THREE.Vector3(.2,-.34,.12);   // ombro direito em relação à câmera
function makeArms(){
  const src=MODELS[P.team];if(!src)return null;
  const r=THREE.SkeletonUtils.clone(src.scene),root=new THREE.Group();root.add(r);root.scale.setScalar(src.scale);root.rotation.y=PI;
  const B={};r.traverse(o=>{if(o.isBone)B[o.name.replace('mixamorig','')]=o;if(o.isMesh)o.frustumCulled=false;});
  if(!B.Spine||!B.RightArm||!B.RightHandMiddle1)return null;
  const mx=new THREE.AnimationMixer(r),idle=src.clips.find(c=>c.name==='idle');if(idle){mx.clipAction(idle).play();mx.update(0);}
  const E=1e-3;B.Spine.scale.setScalar(E);B.LeftShoulder.scale.setScalar(1/E);B.RightShoulder.scale.setScalar(1/E);   // some com tronco e cabeça, braços ficam
  B.LeftUpLeg.scale.setScalar(E);B.RightUpLeg.scale.setScalar(E);B.LeftHand.scale.setScalar(.78);B.RightHand.scale.setScalar(.78);
  vmCam.add(root);vmCam.updateMatrixWorld(true);
  const sh=vmCam.worldToLocal(B.RightArm.getWorldPosition(new THREE.Vector3()));root.position.add(VSH.clone().sub(sh));
  return{root,B,team:P.team,src};
}
const _ia=new THREE.Vector3(),_iq=new THREE.Quaternion(),_iw=new THREE.Quaternion(),_ip=new THREE.Quaternion(),_ev=new THREE.Euler();
function aimBone(bone,childNow,target){   // gira o osso para o filho ir na direção do alvo
  const p=bone.getWorldPosition(_ia);
  _iq.setFromUnitVectors(childNow.clone().sub(p).normalize(),target.clone().sub(p).normalize());
  bone.getWorldQuaternion(_iw).premultiply(_iq);bone.parent.getWorldQuaternion(_ip).invert();
  bone.quaternion.copy(_ip.multiply(_iw));bone.updateMatrixWorld(true);
}
function ikArm(s,tgt,pole,hand){
  const B=VA.B,up=B[s+'Arm'],lo=B[s+'ForeArm'],ha=B[s+'Hand'];
  const a=up.getWorldPosition(new THREE.Vector3()),b=lo.getWorldPosition(new THREE.Vector3()),c=ha.getWorldPosition(new THREE.Vector3());
  const L1=a.distanceTo(b),L2=b.distanceTo(c),dir=tgt.clone().sub(a),d=Math.min(dir.length(),L1+L2-1e-4);dir.normalize();
  const x=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-x*x));
  const n=pole.clone().sub(a);n.addScaledVector(dir,-n.dot(dir)).normalize();
  aimBone(up,b,a.clone().addScaledVector(dir,x).addScaledVector(n,h));
  aimBone(lo,ha.getWorldPosition(new THREE.Vector3()),a.clone().addScaledVector(dir,d));
  if(!hand)return;
  const w=ha.getWorldPosition(new THREE.Vector3()),fd=hand[0],td=hand[1];   // nós dos dedos para fd, polegar para td
  aimBone(ha,B[s+'HandMiddle1'].getWorldPosition(new THREE.Vector3()),w.clone().add(fd));
  const th=B[s+'HandThumb1'];if(!th)return;
  const cur=th.getWorldPosition(new THREE.Vector3()).sub(w),pr=v=>v.addScaledVector(fd,-v.dot(fd)).normalize();
  _iq.setFromUnitVectors(pr(cur),pr(td.clone()));
  ha.getWorldQuaternion(_iw).premultiply(_iq);ha.parent.getWorldQuaternion(_ip).invert();ha.quaternion.copy(_ip.multiply(_iw));
}
// pegadas no espaço da arma (x direita, y cima, -z frente): o = nó do dedo médio, f = pulso→nós, t = polegar, c = dobra das falanges
const HGRIP={
  p:{R:{o:[.012,-.015,-.028],f:[0,-.3,-.95],t:[-.35,.55,-.75],c:[1.35,1.45,1],th:[.2,.3,.2],tb:-.8},
     L:{o:[-.016,-.045,-.04],f:[.35,-.25,-.9],t:[.15,.35,-.95],c:[1.2,1.3,.9],th:[.1,.2,.1]}},
  r:{R:{o:[.012,-.015,-.028],f:[0,-.3,-.95],t:[-.35,.55,-.75],c:[1.35,1.45,1],th:[.2,.3,.2],tb:-.8},
     L:{o:[.045,-.045,-.06],f:[.7,.15,-.7],t:[-.2,.4,-.9],c:[1.3,.6,.3],th:[.1,.2,.1]}},
  k:{R:{o:[.012,-.01,-.02],f:[0,-.15,-1],t:[-.3,.6,-.7],c:[1.4,1.5,1.1],th:[.3,.4,.3]}}
};
function curlHand(s,g){   // fecha os dedos em volta do cabo
  const B=VA.B;
  ['Index','Middle','Ring','Pinky'].forEach(f=>{for(let i=1;i<=3;i++){const b=B[s+'Hand'+f+i];if(b)b.quaternion.setFromEuler(_ev.set(g.c[i-1],0,0));}});
  const t1=B[s+'HandThumb1'];if(t1){if(!t1.userData.q0)t1.userData.q0=t1.quaternion.clone();t1.quaternion.copy(t1.userData.q0).multiply(_iq.setFromEuler(_ev.set(g.tb||0,0,0)));}
  for(let i=2;i<=3;i++){const b=B[s+'HandThumb'+i];if(b)b.quaternion.setFromEuler(_ev.set(g.th[i-1],0,0));}
}
function viewArms(){
  if(!MODELS[P.team]||!THREE.SkeletonUtils){if(VA){VA.root.visible=false;}return false;}
  if(!VA||VA.team!==P.team||VA.src!==MODELS[P.team]){if(VA)vmCam.remove(VA.root);VA=makeArms();if(!VA)return false;}
  const show=!!(vmCur&&vmRoot.visible);VA.root.visible=show;if(!show)return true;
  const g=vmCur,u=g.userData,w=W[P.cur],cat=w?w.cat:'k';
  vmCam.updateMatrixWorld(true);g.updateMatrixWorld(true);
  const D=v=>new THREE.Vector3(v[0],v[1],v[2]).normalize().transformDirection(g.matrixWorld);
  const B=VA.B,hl=s=>B[s+'Hand'].getWorldPosition(new THREE.Vector3()).distanceTo(B[s+'HandMiddle1'].getWorldPosition(new THREE.Vector3()));
  const wrist=(pt,gr,s)=>g.localToWorld(pt.clone().add(new THREE.Vector3(gr.o[0],gr.o[1],gr.o[2])).addScaledVector(new THREE.Vector3(gr.f[0],gr.f[1],gr.f[2]).normalize(),-hl(s)));
  const pole=x=>vmCam.localToWorld(new THREE.Vector3(x,-.9,.3));
  const set=cat==='pistol'?'p':(cat==='knife'||cat==='zeus'||!w)?'k':'r',gR=HGRIP[set].R;
  curlHand('Right',gR);ikArm('Right',wrist(u.grip,gR,'Right'),pole(.6),[D(gR.f),D(gR.t)]);
  let gL=null,ptL=null;
  if(P.cur==='dual'){const r=HGRIP.p.R;gL={o:[-r.o[0],r.o[1],r.o[2]],f:[-r.f[0],r.f[1],r.f[2]],t:[-r.t[0],r.t[1],r.t[2]],c:r.c,th:r.th,tb:r.tb};ptL=u.grip.clone().setX(u.grip.x-.36);}
  else if(u.fore){gL=HGRIP.r.L;ptL=u.fore;}
  else if(set==='p'){gL=HGRIP.p.L;ptL=u.grip;}
  if(gL){curlHand('Left',gL);ikArm('Left',wrist(ptL,gL,'Left'),pole(-.6),[D(gL.f),D(gL.t)]);}
  else ikArm('Left',vmCam.localToWorld(new THREE.Vector3(-.3,-.75,.15)),vmCam.localToWorld(new THREE.Vector3(-.6,-.9,.3)),null);   // mão esquerda fora da tela
  return true;
}
function showVM(id){
  if(vmCur)vmCur.visible=false;vmCur=null;if(!id)return;
  const key=id+'_'+P.team;if(!VM[key])VM[key]=buildVM(id);vmCur=VM[key];vmCur.visible=true;
}
function clearVMCache(){for(const k in VM){vmRoot.remove(VM[k]);}for(const k in VM)delete VM[k];vmCur=null;}

// ---------- agentes ----------
const NAMES={T:['Kaiser','Víbora','Jagger','Corvo','Tusk','Nômade','Lobo','Gárgula'],CT:['Falcão','Atlas','Bispo','Órion','Aço','Ranger','Cobra','Sentinela']};
const SKILL=[{acc:.32,react:.75,hs:.1},{acc:.5,react:.45,hs:.18},{acc:.66,react:.28,hs:.28}];
let SK=SKILL[1];
const agents=[];
function mkAgent(name,team,isPlayer){
  return{name,team,isPlayer,x:0,y:0,z:0,vx:0,vz:0,vy:0,yaw:0,pitch:0,hp:100,armor:0,helmet:false,kit:false,alive:true,dead:true,money:800,kills:0,deaths:0,
    prim:null,sec:null,ammo:{},nades:[],zeus:false,c4:false,cur:'knife',cd:0,rel:0,act:null,spray:0,kick:0,kickY:0,zoom:0,crouch:false,blind:0,burn:0,spot:0,
    target:null,react:0,scan:0,path:null,goal:null,delay:0,stuck:0,strafe:0,strafeT:0,lookTo:null,idleT:0,idleYaw:0,stepT:0,fall:0,fallDir:1,last:null,lastShot:0};
}
const P=mkAgent('Você','T',true);
function strip(a){a.prim=null;a.sec=DEFPISTOL[a.team];a.ammo={};a.ammo[a.sec]={mag:W[a.sec].mag,res:W[a.sec].res};a.armor=0;a.helmet=false;a.kit=false;a.nades=[];a.zeus=false;}
function give(a,id){
  const w=W[id];if(w.cat==='zeus'){a.zeus=true;a.ammo.zeus={mag:1,res:0};return;}
  const slot=w.cat==='pistol'?'sec':'prim';if(a[slot])delete a.ammo[a[slot]];a[slot]=id;a.ammo[id]={mag:w.mag,res:w.res};
}
const best=a=>{const p=a.prim&&a.ammo[a.prim]&&(a.ammo[a.prim].mag+a.ammo[a.prim].res>0)?a.prim:null;if(p)return p;const s=a.sec&&a.ammo[a.sec]&&(a.ammo[a.sec].mag+a.ammo[a.sec].res>0)?a.sec:null;return s||'knife';};
function items(a){const l=[a.prim,a.sec,'knife'];if(a.zeus)l.push('zeus');[...new Set(a.nades)].forEach(n=>l.push(n));if(a.c4)l.push('c4');return l.filter(Boolean);}

// ---------- estado da rodada ----------
const FREEZE=6,ROUNDT=115,BOMBT=40,BUYT=20,WINS=13,HALF=12;
const R={phase:'menu',round:0,sT:0,sCT:0,time:0,buyT:0,streak:{T:0,CT:0},bomb:{state:'none'},planted:false,tSite:'A',alert:null,alertId:0,post:0,over:false};
const nades=[],fires=[],decoys=[];
let bombMesh=null,bombLed=null;
function makeBomb(){
  bombMesh=new THREE.Group();box(.4,.14,.26,0x4d5531,0,.07,0,bombMesh);box(.16,.02,.1,0x203020,0,.15,0,bombMesh);
  bombLed=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),new THREE.MeshBasicMaterial({color:0xff2010}));bombLed.position.set(.12,.16,.06);bombMesh.add(bombLed);
  bombMesh.visible=false;scene.add(bombMesh);
}
makeBomb();
// troca as caixas da C4 no chão pelo modelo 3D (~40 cm, apoiado no chão), com o LED em cima
function setBombModel(o){
  o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);o.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(o),sz=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),k=.4/Math.max(sz.x,sz.y,sz.z);
  o.traverse(n=>{if(n.isMesh)[].concat(n.material).forEach(x=>{if(x.map){x.map.encoding=THREE.LinearEncoding;x.map.needsUpdate=true;}x.needsUpdate=true;});});
  o.scale.setScalar(k);o.position.set(-c.x*k,-b.min.y*k,-c.z*k);
  for(const ch of[...bombMesh.children])if(ch!==bombLed)bombMesh.remove(ch);
  bombMesh.add(o);bombLed.position.set(0,sz.y*k+.02,0);
}

function spawnPoints(team){const r=SPAWN[team],pts=[];for(let z=r[1];z<=r[3];z++)for(let x=r[0];x<=r[2];x++)if(!cell(x,z))pts.push({x:(x+.5)*CS,z:(z+.5)*CS});
  for(let i=pts.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[pts[i],pts[j]]=[pts[j],pts[i]];}return pts;}

function startMatch(team){
  P.team=team;for(const a of agents)removeBody(a);agents.length=0;
  agents.push(P);
  const other=team==='T'?'CT':'T';
  NAMES[team].slice(0,4).forEach(n=>agents.push(mkAgent(n,team,false)));
  NAMES[other].slice(0,5).forEach(n=>agents.push(mkAgent(n,other,false)));
  agents.forEach((a,i)=>{a.id=a.isPlayer?'p':'b'+i;a.money=800;a.kills=0;a.deaths=0;a.dead=true;if(!a.isPlayer)buildBody(a);});
  Object.assign(R,{round:0,sT:0,sCT:0,streak:{T:0,CT:0},over:false});
  clearVMCache();
  startRound();
}
function clearRoundObjects(){
  for(const n of nades)scene.remove(n.mesh);nades.length=0;fires.length=0;decoys.length=0;smokes.length=0;
  for(const p of parts){p.on=false;p.sp.visible=false;}parts.length=0;
  decals.forEach(d=>d.visible=false);bombMesh.visible=false;boomLight.intensity=0;
}
function startRound(){
  R.round++;
  if(R.round===HALF+1){
    agents.forEach(a=>{a.team=a.team==='T'?'CT':'T';a.money=800;a.dead=true;if(!a.isPlayer){removeBody(a);buildBody(a);}});
    [R.sT,R.sCT]=[R.sCT,R.sT];R.streak={T:0,CT:0};clearVMCache();toast('Troca de lados!',3);
  }
  clearRoundObjects();
  const sp={T:spawnPoints('T'),CT:spawnPoints('CT')};
  for(const a of agents){
    if(a.dead)strip(a);
    Object.assign(a,{alive:true,dead:false,hp:100,vx:0,vz:0,vy:0,y:0,c4:false,act:null,rel:0,cd:0,spray:0,kick:0,kickY:0,zoom:0,blind:0,burn:0,spot:0,
      target:null,path:null,goal:null,lookTo:null,last:null,fall:0,stuck:0,fetch:false,goalBomb:false,react:0,pitch:0});
    const p=sp[a.team].pop();a.x=p.x;a.z=p.z;a.yaw=a.team==='T'?0:PI;a.idleYaw=a.yaw;
    if(a.mesh){a.mesh.rotation.set(0,a.yaw,0);a.mesh.position.set(a.x,0,a.z);}
  }
  const ts=agents.filter(a=>a.team==='T');pick(ts).c4=true;
  for(const a of agents)if(isBot(a)){botBuy(a);a.cur=best(a);setBotGun(a);}
  P.cur=best(P);P.prev='knife';showVM(P.cur);P.drawT=0;
  R.bomb={state:'carried',x:0,z:0,t:0,beep:0,defuser:null};R.planted=false;R.alert=null;
  R.phase='freeze';R.time=FREEZE;R.buyT=FREEZE+BUYT;
  planBots();
  P.spec=null;$('spec').style.display='none';
  banner(`Rodada ${R.round}`,'n',FREEZE-.5);
}
function endRound(win,why){
  if(R.phase!=='live'&&R.phase!=='freeze')return;
  R.phase='post';R.time=5;
  if(win==='T')R.sT++;else R.sCT++;
  const lose=win==='T'?'CT':'T';
  R.streak[win]=0;R.streak[lose]=Math.min(5,R.streak[lose]+1);
  const winPay=why==='bomb'||why==='defuse'?3500:3250,lossPay=1400+500*(R.streak[lose]-1)+(lose==='T'&&R.planted?800:0);
  for(const a of agents)a.money=Math.min(16000,a.money+(a.team===win?winPay:lossPay));
  const txt={elim:'',bomb:' — a C4 explodiu',defuse:' — C4 desarmada',time:' — tempo esgotado'}[why];
  banner((win==='T'?'Terroristas venceram':'Contra-terroristas venceram')+txt,win,4.5);
  sfx(win===P.team?'win':'lose');if(MP)mpSend({t:'end',win});
  if(R.sT>=WINS||R.sCT>=WINS||R.round>=HALF*2)R.over=true;
}
function checkRoundEnd(){
  if(R.phase!=='live'&&R.phase!=='freeze')return;
  const at=agents.some(a=>a.team==='T'&&a.alive),act=agents.some(a=>a.team==='CT'&&a.alive);
  if(!act)endRound('T','elim');else if(!at&&R.bomb.state!=='planted')endRound('CT','elim');
}
function matchOver(){
  R.phase='over';document.exitPointerLock&&document.exitPointerLock();
  const my=P.team==='T'?R.sT:R.sCT,their=P.team==='T'?R.sCT:R.sT;
  $('etitle').textContent=my>their?'Vitória!':my<their?'Derrota':'Empate';
  $('escore').textContent=`Placar final: ${my} × ${their}`;
  show('end');document.body.classList.remove('play');
}
function updateRound(dt){
  R.buyT-=dt;
  if(R.phase==='freeze'){R.time-=dt;if(R.time<=0){R.phase='live';R.time=ROUNDT;}}
  else if(R.phase==='live'){if(R.bomb.state!=='planted'){R.time-=dt;if(R.time<=0){R.time=0;endRound('CT','time');}}}
  else if(R.phase==='post'){R.time-=dt;if(R.time<=0){if(R.over)matchOver();else startRound();}}
  const B=R.bomb;
  if(B.state==='planted'){
    B.t-=dt;B.beep-=dt;
    if(B.beep<=0){B.beep=Math.max(.12,B.t/BOMBT);sfx('beep',B.x,B.z);bombLed.visible=true;}else if(B.beep<.06)bombLed.visible=false;
    if(B.t<=0)explodeBomb();
  }
  if(B.state==='dropped'){
    for(const a of agents)if(a.alive&&a.team==='T'&&Math.hypot(a.x-B.x,a.z-B.z)<1.1){a.c4=true;a.fetch=false;B.state='carried';bombMesh.visible=false;
      if(a.isPlayer)toast('Você pegou a C4',2);else if(isBot(a))setGoal(a,randCell(SITES[R.tSite]));break;}
  }
}
function dropBomb(a){
  a.c4=false;const B=R.bomb;B.state='dropped';B.x=a.x;B.z=a.z;bombMesh.position.set(a.x,0,a.z);bombMesh.rotation.y=rnd(0,TAU);bombMesh.visible=true;bombLed.visible=false;
  let near=null,nd=1e9;for(const b of agents)if(b.alive&&isBot(b)&&b.team==='T'){const d=dist(a,b);if(d<nd){nd=d;near=b;}}
  if(near){near.fetch=true;setGoal(near,{x:B.x,z:B.z});}
  if(a.isPlayer&&P.cur==='c4')equip(best(P));
}
function plantBomb(a){
  if(MP&&!MP.host){if(a===P)mpSend({t:'plant',x:r2(a.x),z:r2(a.z)});return;}
  if(R.phase!=='live')return;
  const s=siteAt(a.x,a.z);a.c4=false;
  Object.assign(R.bomb,{state:'planted',x:a.x,z:a.z,t:BOMBT,beep:0,site:s,defuser:null});R.planted=true;
  bombMesh.position.set(a.x,0,a.z);bombMesh.visible=true;a.money=Math.min(16000,a.money+300);
  banner(`C4 plantada no ponto ${s}`,'T',2.5);sfx('plant');
  for(const b of agents)if(b.alive&&isBot(b)){
    if(b.team==='T'){if(b!==a||true)setGoal(b,randCell(SITES[s]));}else{b.goalBomb=false;b.path=null;}
  }
  if(a.isPlayer)equip(best(P));
}
function defuseBomb(a){
  if(MP&&!MP.host){if(a===P)mpSend({t:'defuse'});return;}
  R.bomb.state='defused';a.money=Math.min(16000,a.money+300);bombLed.visible=false;sfx('win',R.bomb.x,R.bomb.z);
  endRound('CT','defuse');
}
function explodeBomb(){
  const B=R.bomb;B.state='exploded';bombMesh.visible=false;explosionFx(B.x,.3,B.z,true);sfx('boom',B.x,B.z);P.shake=1.2;
  for(const a of agents)if(a.alive){const d=dist(a,B);if(d<12)hurt(a,500,null,'x_bomb',false);else if(d<24)hurt(a,(1-(d-12)/12)*90,null,'x_bomb',false);}
  endRound('T','bomb');
}

// ---------- dano ----------
function hurt(t,d,a,wid,head,leg){
  if(!t.alive||MP&&!MP.host)return;   // em rede quem decide o dano é o dono da sala
  const w=W[wid];
  if(head&&w.cat!=='knife'&&w.cat!=='zeus')d*=w.cat==='heavy'&&w.pel>1?2:4;else if(leg)d*=.75;
  if(t.armor>0&&(head?t.helmet:true)&&w.pen<1){const nd=d*w.pen;t.armor=Math.max(0,t.armor-(d-nd)*.5);d=nd;if(t.armor<=0)t.helmet=false;}
  t.hp-=d;
  if(t.isPlayer){P.hurtT=.5;P.kick+=.01;}
  else if(a&&a.alive&&!t.target){t.lookTo={x:a.x,z:a.z,t:2};t.alertBy=a;t.alertT=1.5;t.scan=0;}
  if(t.hp<=0)die(t,a,wid,head);
}
function die(t,a,wid,head){
  t.alive=false;t.hp=0;t.dead=true;t.deaths++;t.act=null;t.target=null;
  if(R.bomb.defuser===t)R.bomb.defuser=null;
  if(a&&a!==t&&a.team!==t.team){a.kills++;a.money=Math.min(16000,a.money+W[wid].reward);}
  feed(a,t,wid,head);
  if(t.c4)dropBomb(t);
  if(t.isPlayer){P.zoom=0;showVM(null);P.spec=null;nextSpec();}
  else{t.fall=0;t.fallDir=Math.random()<.5?1:-1;}
  checkRoundEnd();
}
function feed(a,t,wid,head){
  if(MP&&MP.host)mpSend({t:'feed',a:a&&a!==t?[a.name,a.team,a.id]:null,v:[t.name,t.team,t.id],w:wid,h:head?1:0});
  const d=document.createElement('div');if(a===P||t===P)d.className='me';
  d.innerHTML=(a&&a!==t?`<span class="${a.team}">${a.name}</span>`:'')+`<span class="w">${W[wid].name}${head?' ✚':''}</span><span class="${t.team}">${t.name}</span>`;
  $('feed').prepend(d);setTimeout(()=>d.remove(),6000);while($('feed').children.length>6)$('feed').lastChild.remove();
}

// ---------- tiros ----------
function raySphere(o,d,cx,cy,cz,r){const ox=o.x-cx,oy=o.y-cy,oz=o.z-cz,b=ox*d.x+oy*d.y+oz*d.z,c=ox*ox+oy*oy+oz*oz-r*r,h=b*b-c;if(h<0)return null;const t=-b-Math.sqrt(h);return t>0?t:null;}
function rayBox(o,d,x0,y0,z0,x1,y1,z1){
  let tmin=0,tmax=1e9;const O=[o.x,o.y,o.z],D=[d.x,d.y,d.z],A=[x0,y0,z0],B=[x1,y1,z1];
  for(let i=0;i<3;i++){if(Math.abs(D[i])<1e-9){if(O[i]<A[i]||O[i]>B[i])return null;continue;}
    let t1=(A[i]-O[i])/D[i],t2=(B[i]-O[i])/D[i];if(t1>t2)[t1,t2]=[t2,t1];tmin=Math.max(tmin,t1);tmax=Math.min(tmax,t2);if(tmin>tmax)return null;}
  return tmin;
}
// tiro do jogador: raio contra a grade e as caixas de acerto dos bots
function hitscan(a,o,d,w,max){
  const wr=rayWorld(o.x,o.y,o.z,d.x,d.y,d.z,max);let bt=wr.t,hit=null,head=false;
  for(const b of agents){if(!b.alive||b.team===a.team)continue;
    const th=raySphere(o,d,b.x,1.6,b.z,.17);if(th!==null&&th<bt){bt=th;hit=b;head=true;}
    const tb=rayBox(o,d,b.x-.27,0,b.z-.27,b.x+.27,1.45,b.z+.27);if(tb!==null&&tb<bt){bt=tb;hit=b;head=false;}}
  const hx=o.x+d.x*bt,hy=o.y+d.y*bt,hz=o.z+d.z*bt;
  if(hit){
    const dm=w.dmg*Math.pow(w.rm,bt/12.7);
    if(MP&&!MP.host)mpSend({t:'hit',id:hit.id,d:r2(dm),w:w.id,h:head?1:0,l:hy<.8?1:0});else hurt(hit,dm,a,w.id,head,hy<.8);
    for(let i=0;i<5;i++)puff(dotTex,hx,hy,hz,{c:0x8a0a0a,s:.12,s1:.4,life:.35,vx:d.x*2+rnd(-1,1),vy:rnd(-.5,1.5),vz:d.z*2+rnd(-1,1),g:6,op:.9});
    hitMarker(head);
  }else if(wr.n&&bt<max){
    decal(hx,hy,hz,wr.n);
    puff(dotTex,hx,hy,hz,{c:0xc8b090,s:.15,s1:.6,life:.5,vy:.4,op:.7});
    for(let i=0;i<3;i++)puff(dotTex,hx,hy,hz,{add:true,c:0xffc060,s:.05,life:.25,vx:wr.n[0]*3+rnd(-2,2),vy:rnd(0,3),vz:wr.n[2]*3+rnd(-2,2),g:12});
  }
  return{x:hx,y:hy,z:hz,hit};
}
let hitmT=0;function hitMarker(hs){hitmT=.15;$('hitm').className=hs?'hs':'';sfx(hs?'hs':'hit');}
function curSpread(a,w){
  let s=w.cat==='sniper'&&!a.zoom?w.unsc:w.spread;
  s+=w.move*clamp(Math.hypot(a.vx,a.vz)/4.5,0,1);
  if(a.y>.05)s+=.12;
  if(a.crouch)s*=.75;
  if(w.scope===1&&a.zoom)s*=.6;
  return s+a.spray*(w.auto?.0025:.006);
}
function noiseEvent(x,z,team,r){
  for(const b of agents)if(b.alive&&!b.isPlayer&&b.team!==team&&!b.target&&Math.hypot(b.x-x,b.z-z)<r)b.lookTo={x,z,t:2.5};
}
const tmpV=new THREE.Vector3();
function playerFire(alt){
  const a=P,id=a.cur;
  if(a.cd>0||a.drawT>0||a.act)return;
  if(NADES[id]){throwNade(a,id,!alt);return;}
  if(id==='c4')return;
  const w=W[id],eye={x:a.x,y:a.y+(a.crouch?1.15:1.65),z:a.z};
  if(w.cat==='knife'){
    a.cd=alt?1:.4;sfx('knife');vmKick=alt?1:.6;
    const d=aimDir(0);const r=hitscan(a,eye,d,{...w,dmg:alt?65:40,rm:1},1.9);
    return;
  }
  if(w.cat==='zeus'){
    a.cd=.5;sfx('zeus');const d=aimDir(0);const r=hitscan(a,eye,d,w,3.5);tracer(eye.x,eye.y-.1,eye.z,r.x,r.y,r.z);
    a.zeus=false;delete a.ammo.zeus;setTimeout(()=>{if(P.cur==='zeus')equip(best(P));},400);return;
  }
  const am=a.ammo[id];
  if(a.rel>0){if(w.shell&&am.mag>0)a.rel=0;else return;}
  if(am.mag<=0){sfx('click');a.cd=.25;if(am.res>0)startReload(a);return;}
  am.mag--;a.cd=60/w.rpm;a.lastShot=0;
  const s=curSpread(a,w);
  for(let i=0;i<w.pel;i++){const d=aimDir(s);const r=hitscan(a,eye,d,w,250);
    if(i<2){vmCur.userData.muzzle.getWorldPosition(tmpV);
      // a boca do cano está na cena da viewmodel: traça a partir de um ponto equivalente à frente da câmera
      const sx=eye.x+d.x*.8+Math.cos(a.yaw)*.12,sz=eye.z+d.z*.8-Math.sin(a.yaw)*.12;tracer(sx,eye.y-.12,sz,r.x,r.y,r.z);if(i===0)mpShot(a,w,sx,eye.y-.12,sz,r.x,r.y,r.z);}}
  a.spray=Math.min(a.spray+1,30);
  a.kick+=w.recoil*(a.spray<12?1:.4)*(a.crouch?.8:1);if(a.spray>4&&w.auto)a.kickY+=rnd(-1,1)*w.recoil*.7;
  vmKick=1;muzzleT=.04;
  if(w.cat==='sniper'&&!w.auto&&a.zoom){a.zoomBack=a.zoom;a.zoom=0;}
  sfx('shot',null,null,w);
  noiseEvent(a.x,a.z,a.team,w.sil?12:40);
  if(am.mag===0&&am.res>0)setTimeout(()=>{if(P.cur===id&&P.ammo[id]&&P.ammo[id].mag===0&&P.alive)startReload(P);},250);
}
function aimDir(s){
  const yaw=P.yaw+P.kickY,pitch=P.pitch+P.kick;
  const r=s*Math.sqrt(Math.random()),t=Math.random()*TAU,y=yaw+Math.cos(t)*r,p=pitch+Math.sin(t)*r;
  return{x:-Math.sin(y)*Math.cos(p),y:Math.sin(p),z:-Math.cos(y)*Math.cos(p)};
}
function startReload(a){
  const w=W[a.cur];if(!w||!a.ammo[a.cur])return;const am=a.ammo[a.cur];
  if(a.rel>0||am.mag>=w.mag||am.res<=0||!w.rel)return;
  a.rel=w.rel;a.zoom=0;if(a.isPlayer)sfx('reload');
}
function finishReload(a){
  const w=W[a.cur],am=a.ammo[a.cur];if(!am)return;
  if(w.shell){am.mag++;am.res--;if(am.mag<w.mag&&am.res>0){a.rel=w.rel;if(a.isPlayer)sfx('reload');}}
  else{const n=Math.min(w.mag-am.mag,am.res);am.mag+=n;am.res-=n;}
}

// ---------- granadas ----------
function spawnNade(owner,type,x,y,z,vx,vy,vz){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.11,8),mat(NADES[type].col));scene.add(m);
  nades.push({type,owner,x,y,z,vx,vy,vz,t:0,mesh:m,slow:0});
}
function throwNade(a,type,strong){
  const i=a.nades.indexOf(type);if(i<0)return;a.nades.splice(i,1);
  const d=aimDir(0),sp=strong?15:7,n=[a.x+d.x*.4,a.y+1.5,a.z+d.z*.4,d.x*sp+a.vx*.5,d.y*sp+2,d.z*sp+a.vz*.5].map(r2);
  spawnNade(a,type,...n);
  if(MP)mpSend({t:'nade',k:type,o:a.id||MP.me,x:n[0],y:n[1],z:n[2],vx:n[3],vy:n[4],vz:n[5]});
  a.cd=.6;sfx('knife');
  equip(a.nades.includes(type)?type:a.nades[0]||a.prev&&items(a).includes(a.prev)&&a.prev||best(a),true);
}
function updNades(dt){
  for(let i=nades.length-1;i>=0;i--){const n=nades[i];n.t+=dt;
    for(let k=0;k<2;k++){const h=dt/2;n.vy-=15*h;
      const nx=n.x+n.vx*h;if(solidAt(nx,n.z)){n.vx*=-.45;sfx('bounce',n.x,n.z);}else n.x=nx;
      const nz2=n.z+n.vz*h;if(solidAt(n.x,nz2)){n.vz*=-.45;sfx('bounce',n.x,n.z);}else n.z=nz2;
      n.y+=n.vy*h;
      if(n.y<.06){n.y=.06;if((n.type==='molotov'||n.type==='inc')&&n.t>.1){detonate(n);break;}if(n.vy<-2)sfx('bounce',n.x,n.z);n.vy=-n.vy*.35;n.vx*=.7;n.vz*=.7;}}
    if(n.done){scene.remove(n.mesh);n.mesh.geometry.dispose();nades.splice(i,1);continue;}
    n.mesh.position.set(n.x,n.y,n.z);n.mesh.rotation.x+=dt*8;
    const spd=Math.hypot(n.vx,n.vy,n.vz);
    if((n.type==='he'||n.type==='flash')&&n.t>1.6||n.type==='smoke'&&(n.t>1.2&&spd<1||n.t>3)||(n.type==='molotov'||n.type==='inc')&&n.t>2.5||n.type==='decoy'&&n.t>1.5&&spd<1)detonate(n);
  }
}
function detonate(n){
  if(n.done)return;n.done=true;const{x,y,z}=n;
  if(n.type==='he'){
    explosionFx(x,y,z,false);sfx('boom',x,z);
    for(const a of agents)if(a.alive&&(a.team!==n.owner.team||a===n.owner)){const d=Math.hypot(a.x-x,a.z-z,1-y);if(d<8.5&&los(x,y+.2,z,a.x,1.2,a.z))hurt(a,98*(1-d/8.5),n.owner,'x_he',false);}
    if(P.alive){const d=Math.hypot(P.x-x,P.z-z);if(d<15)P.shake=Math.max(P.shake||0,(1-d/15)*.6);}
  }else if(n.type==='flash'){
    sfx('flash',x,z);puff(dotTex,x,y,z,{add:true,c:0xffffff,s:2,s1:6,life:.25});
    for(const a of agents){if(!a.alive)continue;const ey=a.isPlayer?a.y+1.65:1.6;if(!los(x,y,z,a.x,ey,a.z))continue;
      const d=Math.hypot(a.x-x,a.z-z);let f=clamp(1-d/28,0,1);if(f<=0)continue;
      const fx=-Math.sin(a.yaw),fz=-Math.cos(a.yaw),dot=((x-a.x)*fx+(z-a.z)*fz)/(d||1);f*=dot>.5?1:dot>-.2?.55:.2;
      if(a.isPlayer)P.flash=Math.max(P.flash||0,.3+4*f);else if(a.team!==n.owner.team||a===n.owner){a.blind=Math.max(a.blind,3.5*f);if(f>.3)a.target=null;}}
  }else if(n.type==='smoke'){
    const s={x,z,r:0,t:18};smokes.push(s);for(const f of fires)if(Math.hypot(f.x-x,f.z-z)<4)f.t=0;
    for(let i=0;i<18;i++)puff(smokeTex,x+rnd(-2.2,2.2),rnd(.6,2.8),z+rnd(-2.2,2.2),{c:0xb8bcc0,s:.5,s1:rnd(3.5,5),life:rnd(17,19),op:.95,fin:1});
    sfx('flash',x,z);
  }else if(n.type==='molotov'||n.type==='inc'){
    if(smokes.some(s=>Math.hypot(s.x-x,s.z-z)<s.r+1)){sfx('bounce',x,z);return;}
    fires.push({x,z,r:3,t:7,owner:n.owner,spawn:0});sfx('fire',x,z);
  }else if(n.type==='decoy'){
    decoys.push({x,z,t:12,next:0,owner:n.owner,w:W[n.owner.prim||n.owner.sec]||W.glock});
  }
}
function updAreas(dt){
  for(let i=smokes.length-1;i>=0;i--){const s=smokes[i];s.t-=dt;s.r=Math.min(3.3,s.r+dt*4);if(s.t<=1.5)s.r=Math.max(0,s.r-dt*3);if(s.t<=0)smokes.splice(i,1);}
  for(let i=fires.length-1;i>=0;i--){const f=fires[i];f.t-=dt;if(f.t<=0){fires.splice(i,1);continue;}
    f.spawn-=dt;if(f.spawn<=0){f.spawn=.04;for(let k=0;k<2;k++){const r=f.r*Math.sqrt(Math.random()),t=Math.random()*TAU;
      puff(dotTex,f.x+Math.cos(t)*r,rnd(.1,.4),f.z+Math.sin(t)*r,{add:true,c:pick([0xff7a20,0xffb040,0xff5010]),s:rnd(.5,.9),s1:.2,life:rnd(.4,.7),vy:rnd(1,2.2)});}}
    for(const a of agents)if(a.alive&&a.y<.5&&(a.team!==f.owner.team||a===f.owner)&&Math.hypot(a.x-f.x,a.z-f.z)<f.r){hurt(a,40*dt,f.owner,'x_fire',false);
      if(!a.isPlayer&&!a.fleeing){a.fleeing=true;const dx=a.x-f.x,dz=a.z-f.z,d=Math.hypot(dx,dz)||1;const g={x:a.x+dx/d*4,z:a.z+dz/d*4};if(!solidAt(g.x,g.z))setGoal(a,g);setTimeout(()=>a.fleeing=false,1500);}}}
  for(let i=decoys.length-1;i>=0;i--){const d=decoys[i];d.t-=dt;d.next-=dt;
    if(d.next<=0){d.next=rnd(.15,1.2);sfx('shot',d.x,d.z,d.w);noiseEvent(d.x,d.z,d.owner.team,40);}
    if(d.t<=0){decoys.splice(i,1);explosionFx(d.x,.2,d.z,false);}}
  if(fires.length){boomLight.position.set(fires[0].x,1,fires[0].z);boomLight.intensity=Math.max(boomLight.intensity,1.5+Math.random());}
}

// ---------- bots ----------
function setGoal(b,p){b.goal=p;b.path=findPath(b.x,b.z,p.x,p.z)||[];b.stuck=0;}
function botBuy(b){
  const T=b.team==='T',buy=(id,cost)=>{if(b.money>=cost){b.money-=cost;return true;}return false;};
  const pistolRound=R.round===1||R.round===HALF+1;
  if(!b.prim&&!pistolRound){
    if(b.money>=5750&&Math.random()<.2){buy('awp',4750)&&give(b,'awp');}
    else if(b.money>=3700){const id=T?'ak47':pick(['m4a4','m4a1s']);buy(id,W[id].price)&&give(b,id);}
    else if(b.money>=2600&&Math.random()<.6){const id=T?'galil':'famas';buy(id,W[id].price)&&give(b,id);}
    else if(b.money>=2300&&Math.random()<.5){const id=pick(T?['mac10','ump','mp7','nova']:['mp9','ump','mp7','mag7']);buy(id,W[id].price)&&give(b,id);}
  }
  if(pistolRound&&Math.random()<.4){const id=pick(['p250',T?'tec9':'five']);if(buy(id,W[id].price))give(b,id);}
  if(b.money>=1000&&(b.armor<100||!b.helmet)){if(buy('vh',b.armor>=100?350:1000)){b.armor=100;b.helmet=true;}}
  else if(b.money>=650&&b.armor<60){if(buy('v',650))b.armor=100;}
  if(!T&&!b.kit&&b.money>=400&&Math.random()<.6&&buy('k',400))b.kit=true;
}
function planBots(){
  R.tSite=Math.random()<.5?'A':'B';
  const ts=agents.filter(a=>isBot(a)&&a.team==='T'),cts=agents.filter(a=>isBot(a)&&a.team==='CT');
  ts.forEach((b,i)=>{b.delay=rnd(0,5);const lurk=i===0&&!b.c4&&Math.random()<.35;setGoal(b,randCell(lurk?HOLD.mid:SITES[R.tSite]));});
  const roles=['A','B','A','B','mid'].sort(()=>Math.random()-.5);
  cts.forEach((b,i)=>{b.delay=rnd(0,1.5);setGoal(b,randCell(HOLD[roles[i%roles.length]]));b.idleYaw=PI+rnd(-1,1);});
}
function findTarget(b){
  if(b.blind>.3)return null;
  const fx=-Math.sin(b.yaw),fz=-Math.cos(b.yaw);let best=null,bd=1e9;
  for(const t of agents){if(!t.alive||t.team===b.team)continue;
    const dx=t.x-b.x,dz=t.z-b.z,d=Math.hypot(dx,dz);if(d>75||d>=bd)continue;
    const alerted=t===b.alertBy&&b.alertT>0;
    if(!alerted&&(dx*fx+dz*fz)/(d||1)<.34&&d>2.5)continue; // campo de visão ~140°
    const ty=t.isPlayer?t.y+(t.crouch?1.0:1.3):1.3;
    if(los(b.x,1.6,b.z,t.x,ty,t.z)||los(b.x,1.6,b.z,t.x,t.isPlayer?t.y+(t.crouch?1.15:1.6):1.6,t.z)){best=t;bd=d;}
  }
  return best;
}
function botFire(b,t){
  const w=W[b.cur];if(b.rel>0||b.cd>0)return;
  const d=dist(b,t);
  if(w.cat==='knife'){if(d<1.8){b.cd=.5;hurt(t,40,b,'knife',false);sfx('knife',b.x,b.z);}return;}
  const am=b.ammo[b.cur];if(!am)return;if(am.mag<=0){startReload(b);return;}
  am.mag--;b.cd=60/w.rpm*(w.auto?1:rnd(1.1,1.7));
  if(b.lastShot>.5)b.spray=0;b.lastShot=0;
  const eff={pistol:30,smg:35,heavy:w.pel>1?12:45,rifle:70,sniper:140,zeus:3}[w.cat]||40;
  let acc=SK.acc*clamp(1.15-d/eff,.08,1);
  if(w.cat==='sniper')acc=Math.min(.92,acc*1.6);
  if(b.moving)acc*=.6;if(t.isPlayer&&Math.hypot(t.vx,t.vz)>3)acc*=.8;if(t.crouch)acc*=.9;
  acc/=1+b.spray*.1;b.spray++;
  const fx=-Math.sin(b.yaw),fz=-Math.cos(b.yaw),mx=b.x+fx*.7+Math.cos(b.yaw)*.1,mz=b.z+fz*.7-Math.sin(b.yaw)*.1,my=1.38;
  for(let i=0;i<w.pel;i++){
    const ok=Math.random()<acc*(w.pel>1?.75:1),ty=t.isPlayer?t.y+1.2:1.2;
    if(ok){hurt(t,w.dmg*Math.pow(w.rm,d/12.7),b,w.id,Math.random()<SK.hs*(w.pel>1?.4:1),false);}
    if(i<2){const ex=t.x+(ok?0:rnd(-1.2,1.2)),ey=ty+(ok?0:rnd(-.6,.8)),ez=t.z+(ok?0:rnd(-1.2,1.2));tracer(mx,my,mz,ex,ey,ez);if(i===0)mpShot(b,w,mx,my,mz,ex,ey,ez);}
    if(!t.alive)break;
  }
  puff(starTex,mx,my,mz,{add:true,c:0xffd090,s:.45,life:.05});
  sfx('shot',b.x,b.z,w);noiseEvent(b.x,b.z,b.team,w.sil?12:40);
  if(t.isPlayer&&!t.alive)return;
}
function followPath(b,dt){
  if(b.delay>0||!b.path||!b.path.length)return false;
  const n=b.path[0],dx=n.x-b.x,dz=n.z-b.z,d=Math.hypot(dx,dz);
  if(d<.35){b.path.shift();return b.path.length>0;}
  const sp=6.3*.88*W[b.cur].spd,st=Math.min(d,sp*dt),px=b.x,pz=b.z;
  moveAgent(b,dx/d*st,dz/d*st);
  if(Math.hypot(b.x-px,b.z-pz)<st*.3){b.stuck+=dt;if(b.stuck>.7&&b.goal)setGoal(b,b.goal);}else b.stuck=0;
  if(!b.lookTo)b.yaw+=clamp(angDiff(b.yaw,yawTo(dx,dz)),-dt*7,dt*7);
  b.vx=dx/d*sp;b.vz=dz/d*sp;
  return true;
}
function think(b){
  const B=R.bomb;
  if(b.team==='T'){
    if(b.c4&&R.phase==='live'){
      const s=siteAt(b.x,b.z);
      if(s&&(!b.path||!b.path.length)){b.act={type:'plant',t:3.2};sfx('plant',b.x,b.z);}
      else if(!b.path||!b.path.length)setGoal(b,randCell(SITES[R.tSite]));
    }else if(B.state==='dropped'&&b.fetch&&(!b.path||!b.path.length))setGoal(b,{x:B.x,z:B.z});
  }else{
    if(B.state==='planted'){
      const d=Math.hypot(b.x-B.x,b.z-B.z);
      if(d<1.4&&(!B.defuser||!B.defuser.alive)){b.act={type:'defuse',t:b.kit?5:10};B.defuser=b;}
      else if(!b.goalBomb||(!b.path||!b.path.length)&&d>1.4&&!B.defuser){b.goalBomb=true;const off=B.defuser?{x:B.x+rnd(-3,3),z:B.z+rnd(-3,3)}:{x:B.x,z:B.z};setGoal(b,solidAt(off.x,off.z)?{x:B.x,z:B.z}:off);}
    }else if(R.alert&&R.alert.id!==b.alertSeen){b.alertSeen=R.alert.id;if(Math.random()<.3&&Math.hypot(b.x-R.alert.x,b.z-R.alert.z)<45)setGoal(b,{x:R.alert.x,z:R.alert.z});}
  }
}
function fallAnim(b,dt){const m=b.mesh;if(b.fall<1){b.fall=Math.min(1,b.fall+dt*3);m.rotation.x=b.fallDir*b.fall*PI/2;m.position.y=b.fall*(m.userData.rig?.25:.15);}}
function updateBot(b,dt){
  const m=b.mesh;
  if(!b.alive){fallAnim(b,dt);return;}
  b.blind=Math.max(0,b.blind-dt);b.cd-=dt;b.react-=dt;b.scan-=dt;b.alertT=(b.alertT||0)-dt;b.lastShot+=dt;
  if(b.lookTo){b.lookTo.t-=dt;if(b.lookTo.t<=0)b.lookTo=null;}
  let moving=false;
  if(R.phase!=='freeze'){
    if(b.delay>0)b.delay-=dt;
    if(b.rel>0){b.rel-=dt;if(b.rel<=0)finishReload(b);}
    if(b.cur!=='knife'&&b.ammo[b.cur]&&b.ammo[b.cur].mag+b.ammo[b.cur].res<=0){b.cur=best(b);setBotGun(b);}
    if(b.scan<=0){b.scan=rnd(.1,.18);const t=findTarget(b);if(t&&t!==b.target)b.react=SK.react*rnd(.8,1.4);b.target=t;}
    let t=b.target;if(t&&!t.alive)b.target=t=null;
    if(b.act){
      b.act.t-=dt;
      if(b.act.type==='defuse'&&(t&&R.bomb.t>b.act.t+3||R.bomb.state!=='planted')){if(R.bomb.defuser===b)R.bomb.defuser=null;b.act=null;}
      else if(b.act.type==='plant'&&t){b.act=null;}
      else{if(b.act.t<=0){const ty=b.act.type;b.act=null;ty==='plant'?plantBomb(b):defuseBomb(b);}pose(b,false,dt);return;}
    }
    if(t){
      const dx=t.x-b.x,dz=t.z-b.z,d=Math.hypot(dx,dz),want=yawTo(dx,dz);
      b.yaw+=clamp(angDiff(b.yaw,want),-dt*9,dt*9);
      t.spot=1.5;b.last={x:t.x,z:t.z};if(b.team==='CT'&&R.bomb.state!=='planted')R.alert={x:t.x,z:t.z,id:R.alert&&dist(R.alert,t)<8?R.alert.id:++R.alertId};
      if(b.react<=0&&Math.abs(angDiff(b.yaw,want))<.2&&b.blind<.3)botFire(b,t);
      const w=W[b.cur];
      if(w.cat==='knife'||(w.pel>1&&d>9)){const p=b.path;b.path=[{x:t.x,z:t.z}];moving=followPath(b,dt);b.path=p;b.yaw=want;}
      else{b.strafeT-=dt;if(b.strafeT<=0){b.strafeT=rnd(.3,.9);b.strafe=w.cat==='sniper'?0:pick([-1,0,0,1]);}
        if(b.strafe){b.vx=Math.cos(b.yaw)*b.strafe*2.4;b.vz=-Math.sin(b.yaw)*b.strafe*2.4;moveAgent(b,b.vx*dt,b.vz*dt);moving=true;}}
      if(b.ammo[b.cur]&&b.ammo[b.cur].mag===0)startReload(b);
    }else{
      think(b);
      if(b.act){pose(b,false,dt);return;}
      if(b.last){b.lookTo={x:b.last.x,z:b.last.z,t:2.5};b.last=null;}
      moving=followPath(b,dt);
      if(b.lookTo)b.yaw+=clamp(angDiff(b.yaw,yawTo(b.lookTo.x-b.x,b.lookTo.z-b.z)),-dt*6,dt*6);
      else if(!moving){b.idleT-=dt;if(b.idleT<=0){b.idleT=rnd(1.5,4);b.idleYaw=b.yaw+rnd(-1.4,1.4);}b.yaw+=clamp(angDiff(b.yaw,b.idleYaw),-dt*2,dt*2);}
      const am=b.ammo[b.cur];if(am&&am.mag<W[b.cur].mag*.4&&am.res>0)startReload(b);
    }
  }
  if(!moving){b.vx=0;b.vz=0;}
  b.moving=moving;
  if(moving){b.stepT-=dt;if(b.stepT<=0){b.stepT=.36;if(Math.hypot(b.x-P.x,b.z-P.z)<22)sfx('step',b.x,b.z);noiseEvent(b.x,b.z,b.team,10);}}
  pose(b,moving,dt);
}
function pose(b,moving,dt){
  const m=b.mesh;m.position.set(b.x,0,b.z);m.rotation.set(0,b.yaw,0);
  if(m.userData.rig){
    const u=m.userData;let k='idle';
    if(moving){const f=-b.vx*Math.sin(b.yaw)-b.vz*Math.cos(b.yaw),sd=b.vx*Math.cos(b.yaw)-b.vz*Math.sin(b.yaw);
      k=Math.abs(f)>=Math.abs(sd)?(f>0?(Math.hypot(b.vx,b.vz)>3.2?'run':'walk'):'back'):(sd>0?'right':'left');}
    else if(b.rel>0)k='reload';
    else if(b.lastShot<.35)k='fire';
    setAnim(u,k);u.mixer.update(dt);
    if(u.hand){m.updateMatrixWorld(true);u.hand.getWorldPosition(rigV);m.worldToLocal(rigV);u.gun.position.set(rigV.x,rigV.y,rigV.z+.05);}
    if(b.gunCat!==b.cur)setBotGun(b);
    return;
  }
  b.walk=(b.walk||0)+(moving?dt*9:0);const s=moving?Math.sin(b.walk)*.55:0,u=m.userData;
  u.legs[0].rotation.x=s;u.legs[1].rotation.x=-s;
  const crouch=b.act?.35:0;u.torso.position.y=.85-crouch;u.legs[0].position.y=u.legs[1].position.y=.85-crouch*.5;
  if(b.gunCat!==b.cur)setBotGun(b);
}
function separate(){
  for(let i=0;i<agents.length;i++)for(let j=i+1;j<agents.length;j++){const a=agents[i],b=agents[j];if(!a.alive||!b.alive)continue;
    const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>0&&d<.6){const p=(.6-d)/2,ux=dx/d*p,uz=dz/d*p;
      if(isBot(a))moveAgent(a,-ux,-uz);if(isBot(b))moveAgent(b,ux,uz);}}
}

// ---------- jogador ----------
const keys={},touch={mx:0,mz:0,fire:false,use:false,crouch:false};
let vmKick=0,muzzleT=0,bob=0,playing=false,paused=false,uiOpen=null,mouseDown=false,mouseAlt=false,trigPrev=false;
function equip(id,quick){
  if(!id||!P.alive)return;if(id===P.cur&&!quick)return;
  if(P.cur!==id)P.prev=P.cur;P.cur=id;P.rel=0;P.zoom=0;P.act=P.act&&P.act.type==='defuse'?P.act:null;
  P.drawT=W[id]&&W[id].cat==='knife'?.25:NADES[id]?.3:.5;P.spray=0;showVM(id);
}
function cycle(dir){const l=items(P);let i=l.indexOf(P.cur);i=(i+dir+l.length)%l.length;equip(l[i]);}
function slot(n){
  const l=items(P);
  if(n===1)equip(P.prim);else if(n===2)equip(P.sec);
  else if(n===3)equip(P.cur==='knife'&&P.zeus?'zeus':'knife');
  else if(n===4){const ns=l.filter(x=>NADES[x]);if(ns.length){const i=ns.indexOf(P.cur);equip(ns[(i+1)%ns.length]);}}
  else if(n===5&&P.c4)equip('c4');
}
function updatePlayer(dt){
  const a=P;
  if(!a.alive){spectate(dt);return;}
  a.cd-=dt;a.drawT-=dt;a.lastShot=(a.lastShot||0)+dt;
  if(a.rel>0){a.rel-=dt;if(a.rel<=0)finishReload(a);}
  const frozen=R.phase==='freeze'||!!a.act;
  // movimento
  let ix=0,iz=0;
  if(!uiOpen){if(keys.KeyW)iz-=1;if(keys.KeyS)iz+=1;if(keys.KeyA)ix-=1;if(keys.KeyD)ix+=1;ix+=touch.mx;iz+=touch.mz;}
  const il=Math.hypot(ix,iz);if(il>1){ix/=il;iz/=il;}
  a.crouch=!!(keys.KeyC||touch.crouch)&&!uiOpen;
  const w=W[a.cur]||{spd:1},walk=keys.ShiftLeft||keys.ShiftRight;
  let sp=frozen?0:6.3*(w.spd||1)*(a.crouch?.34:walk?.52:1)*(a.zoom&&w.cat==='sniper'?.6:1)*(a.c4&&a.cur==='c4'?1:1);
  const fx=-Math.sin(a.yaw),fz=-Math.cos(a.yaw),rx=Math.cos(a.yaw),rz=-Math.sin(a.yaw);
  const tvx=(fx*-iz+rx*ix)*sp,tvz=(fz*-iz+rz*ix)*sp,ground=a.y<=0.001,k=Math.min(1,dt*(ground?12:2));
  a.vx+=(tvx-a.vx)*k;a.vz+=(tvz-a.vz)*k;
  moveAgent(a,a.vx*dt,a.vz*dt);
  a.vy-=15*dt;a.y+=a.vy*dt;if(a.y<=0){a.y=0;a.vy=0;}
  if((keys.Space||touch.jump)&&ground&&!frozen&&!uiOpen){a.vy=5.2;touch.jump=false;}
  const spd=Math.hypot(a.vx,a.vz);
  if(spd>3&&ground&&!walk&&!a.crouch){a.stepT=(a.stepT||0)-dt;if(a.stepT<=0){a.stepT=.38;sfx('step');noiseEvent(a.x,a.z,a.team,14);}}
  bob+=dt*spd*1.6;
  // atirar
  const trig=(mouseDown||touch.fire)&&!uiOpen;
  if(trig&&!frozen&&R.phase!=='over'){const ww=W[a.cur];
    if(NADES[a.cur]){if(!trigPrev)playerFire(mouseAlt);}
    else if(a.cur==='c4'){}
    else if(ww.auto||!trigPrev)playerFire(mouseAlt&&ww.cat==='knife');}
  trigPrev=trig;
  if(!trig||a.lastShot>.3){a.spray=Math.max(0,a.spray-dt*(a.lastShot>.3?12:0));}
  const rec=a.lastShot>60/((W[a.cur]||{rpm:600}).rpm||600)*1.3;
  if(rec){a.kick*=Math.exp(-dt*7);a.kickY*=Math.exp(-dt*7);}
  if(a.zoomBack&&a.cd<=0){a.zoom=a.zoomBack;a.zoomBack=0;}
  // plantar / desarmar
  const use=(keys.KeyE||touch.use||(a.cur==='c4'&&trig))&&!uiOpen,B=R.bomb;
  if(R.phase==='live'&&ground){
    if(a.team==='T'&&a.c4&&siteAt(a.x,a.z)){
      if(use){if(!a.act){a.act={type:'plant',t:3.2,max:3.2};a.vx=a.vz=0;sfx('plant');if(a.cur!=='c4')equip('c4');}}
      else if(a.act&&a.act.type==='plant')a.act=null;
    }
    if(a.team==='CT'&&B.state==='planted'&&Math.hypot(a.x-B.x,a.z-B.z)<1.8){
      if(use){if(!a.act&&(!B.defuser||!B.defuser.alive||B.defuser===a)){a.act={type:'defuse',t:a.kit?5:10,max:a.kit?5:10};B.defuser=a;a.vx=a.vz=0;}}
      else if(a.act){a.act=null;if(B.defuser===a)B.defuser=null;}
    }else if(a.act&&a.act.type==='defuse'){a.act=null;if(B.defuser===a)B.defuser=null;}
  }else if(a.act&&R.phase!=='live')a.act=null;
  if(a.act){a.act.t-=dt;if(a.act.t<=0){const t=a.act.type;a.act=null;t==='plant'?plantBomb(a):defuseBomb(a);}}
  a.flash=Math.max(0,(a.flash||0)-dt);a.hurtT=Math.max(0,(a.hurtT||0)-dt);a.shake=Math.max(0,(a.shake||0)-dt);
  // inimigos vistos pelo jogador aparecem no radar
  a.seeT=(a.seeT||0)-dt;if(a.seeT<=0){a.seeT=.2;const ey=a.y+1.6;
    for(const b of agents)if(b.alive&&b.team!==a.team){const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if((dx*fx+dz*fz)/(d||1)>.5&&los(a.x,ey,a.z,b.x,1.4,b.z))b.spot=1.5;}}
}
function spectate(dt){
  let s=P.spec;if(!s||!s.alive)s=nextSpec();
  if(!s)return;
  P.x=s.x;P.z=s.z;P.y=0;P.yaw=s.yaw;P.pitch=0;P.crouch=false;
}
function nextSpec(){
  const l=agents.filter(a=>a.alive&&!a.isPlayer&&a.team===P.team);const all=l.length?l:agents.filter(a=>a.alive&&!a.isPlayer);
  if(!all.length){P.spec=null;return null;}
  const i=all.indexOf(P.spec);P.spec=all[(i+1)%all.length];
  $('spec').style.display='block';$('spec').textContent='Assistindo: '+P.spec.name+(MOBILE?' (toque para trocar)':' (clique para trocar)');
  return P.spec;
}

// ---------- câmera e render ----------
const HFOV=95;let fovNow=70;
function resize(){
  const w=innerWidth,h=innerHeight;renderer.setSize(w,h);camera.aspect=vmCam.aspect=w/h;
  if(MOBILE&&h>w&&playing&&!paused)setPause(true);
}
function render(dt){
  const a=P,live=a.alive;
  const ey=live?a.y+(a.crouch?1.15:1.65):1.6;
  camera.position.set(a.x,ey,a.z);
  const sh=(a.shake||0)*.03;
  camera.rotation.set(live?a.pitch+a.kick+rnd(-sh,sh):a.pitch,a.yaw+(live?a.kickY:0)+rnd(-sh,sh),0);
  // fov horizontal fixo, com zoom das lunetas
  const w=W[a.cur],aspect=innerWidth/innerHeight;
  let h=HFOV;if(live&&a.zoom&&w){h=w.cat==='sniper'?(a.zoom===1?40:15):55;}
  const vf=Math.min(100,2*Math.atan(Math.tan(h*PI/360)/aspect)*180/PI);
  fovNow+=(vf-fovNow)*Math.min(1,dt*20);camera.fov=fovNow;camera.updateProjectionMatrix();
  vmCam.fov=Math.min(80,2*Math.atan(Math.tan(85*PI/360)/aspect)*180/PI);vmCam.updateProjectionMatrix();
  // viewmodel
  const scoped=live&&a.zoom&&w&&w.cat==='sniper';
  vmRoot.visible=live&&!scoped;
  if(vmCur){
    vmKick*=Math.exp(-dt*14);const port=aspect<1?1:0,pist=w&&w.cat==='pistol';
    const bx=(pist?.16:.22)*(port?.6:1),by=-Math.tan(vmCam.fov*PI/360)*.42*(port?.75:1)*(VA&&VA.root.visible?(pist?.62:.8):1);   // com os braços 3D a arma sobe para as mãos aparecerem
    const rel=a.rel>0?Math.min(1,a.rel*3,(W[a.cur].rel-a.rel)*3):0,draw=Math.max(0,a.drawT)*2;
    vmCur.position.set(bx+Math.cos(bob)*.008,by+Math.abs(Math.sin(bob))*.01-rel*.12-draw*.15,-.42+vmKick*.05);
    vmCur.rotation.set(vmKick*.08+rel*.6,0,rel*.3);
    muzzleT-=dt;vmCur.userData.fl.visible=muzzleT>0;if(muzzleT>0){vmCur.userData.fl.material.rotation=Math.random()*TAU;}
    const arms=vmRoot.visible&&viewArms();for(const b of vmCur.userData.boxes)b.visible=!arms;   // braços de blocos só enquanto o soldado 3D não carrega
  }else if(VA)VA.root.visible=false;
  boomLight.intensity=Math.max(0,boomLight.intensity-dt*8);
  for(const t of tracers){t.life-=dt;if(t.life<=0)t.l.visible=false;}
  renderer.clear();renderer.render(scene,camera);renderer.clearDepth();if(vmRoot.visible)renderer.render(vmScene,vmCam);
}

// ---------- HUD ----------
const fmt=t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};
let bannerT=0,toastT=0;
function banner(t,c,dur){if(MP&&MP.host)mpSend({t:'ban',x:t,c,d:dur});const b=$('banner');b.textContent=t;b.className=c;b.style.display='block';bannerT=dur;}
function toast(t,dur){$('toast').textContent=t;$('toast').style.opacity=1;toastT=dur||2;}
const setT=(id,v)=>{const e=$(id);if(e.textContent!==String(v))e.textContent=v;};
const radar=$('radar'),rg=radar.getContext('2d');
const radarBase=document.createElement('canvas');radarBase.width=radarBase.height=200;
(function(){const g=radarBase.getContext('2d'),p=200/N;
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){if(G[z][x]===1)continue;g.fillStyle=G[z][x]===2?'#6b5a40':'#8c8472';g.fillRect(x*p,z*p,p+.5,p+.5);}
  g.font='bold 20px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(255,80,60,.85)';
  for(const s of['A','B']){const r=SITES[s];g.fillText(s,(r[0]+r[2]+1)/2*p,(r[1]+r[3]+1)/2*p);}})();
function drawRadar(){
  const p=200/N/CS;rg.clearRect(0,0,200,200);rg.globalAlpha=.85;rg.drawImage(radarBase,0,0);rg.globalAlpha=1;
  const B=R.bomb;
  if(B.state==='planted'||B.state==='dropped'&&P.team==='T'){rg.fillStyle=B.state==='planted'&&(B.beep<.06)?'#fff':'#ff3b2a';rg.fillRect(B.x*p-4,B.z*p-4,8,8);}
  for(const a of agents){if(!a.alive)continue;const mine=a.team===P.team;if(!mine&&!(a.spot>0))continue;
    rg.fillStyle=mine?(a.team==='T'?'#e0a83e':'#5d97e6'):'#ff3030';
    if(a.isPlayer){rg.save();rg.translate(a.x*p,a.z*p);rg.rotate(-a.yaw);rg.beginPath();rg.moveTo(0,-7);rg.lineTo(5,5);rg.lineTo(-5,5);rg.closePath();rg.fillStyle='#fff';rg.fill();rg.restore();}
    else{rg.beginPath();rg.arc(a.x*p,a.z*p,mine?3.5:4,0,TAU);rg.fill();if(a.c4&&mine){rg.strokeStyle='#ff3b2a';rg.lineWidth=2;rg.stroke();}}}
}
function inBuyZone(){return P.alive&&R.buyT>0&&inRect(P.x,P.z,P.team==='T'?[13,29,26,37]:[15,1,24,8]);}
let hudT=0;
function updateHUD(dt){
  const a=P,w=W[a.cur];
  bannerT-=dt;if(bannerT<=0)$('banner').style.display='none';
  toastT-=dt;if(toastT<=0)$('toast').style.opacity=0;
  hitmT-=dt;$('hitm').style.opacity=hitmT>0?1:0;
  $('flash').style.opacity=Math.min(1,a.flash||0);
  $('hurt').style.opacity=Math.min(.8,(a.hurtT||0)*1.6);
  const scoped=a.alive&&a.zoom&&w&&w.cat==='sniper';
  $('scope').style.display=scoped?'block':'none';
  const xh=$('xh');xh.style.display=!a.alive||scoped||(w&&w.cat==='sniper')?'none':'block';
  if(w&&a.alive)xh.style.setProperty('--g',(4+curSpread(a,w)*innerHeight*1.2).toFixed(0)+'px');
  for(const b of agents)b.spot=(b.spot||0)-dt;
  drawRadar();
  hudT-=dt;if(hudT>0)return;hudT=.1;
  setT('sT',R.sT);setT('sCT',R.sCT);
  setT('aT','●'.repeat(agents.filter(x=>x.team==='T'&&x.alive).length));setT('aCT','●'.repeat(agents.filter(x=>x.team==='CT'&&x.alive).length));
  const tm=$('timer');
  if(R.bomb.state==='planted'){tm.className='bomb';setT('timer','C4');}else{tm.className='';setT('timer',fmt(R.time));}
  setT('round',`Rodada ${R.round} de ${HALF*2}`+(R.phase==='freeze'?' · compra liberada':''));
  const s=a.alive?a:(a.spec||a);
  setT('hp',Math.ceil(s.hp));setT('ar',Math.ceil(s.armor));$('helm').className=s.helmet?'on':'';
  setT('money','$'+a.money);$('money').className=inBuyZone()?'buy':'';
  const am=s.ammo[s.cur];
  $('ammo').innerHTML=am&&W[s.cur]&&W[s.cur].mag?`${am.mag}<small> / ${am.res}</small>`:NADES[s.cur]?`${s.nades.filter(n=>n===s.cur).length}`:'—';
  setT('wname',itemName(s.cur)+(a.rel>0&&a.alive?' · recarregando':''));
  const its=items(a).map(id=>`<span class="${id===a.cur?'on':''} ${id==='c4'?'c4':''}">${itemName(id)}</span>`).join('');
  if($('items').dataset.v!==its){$('items').innerHTML=its;$('items').dataset.v=its;}
  // dicas e progresso
  let hint='';const B=R.bomb;
  if(a.alive&&R.phase==='live'){
    if(a.team==='T'&&a.c4)hint=siteAt(a.x,a.z)?(MOBILE?'Segure USAR para plantar a C4':'Segure E para plantar a C4'):'Você está com a C4 — leve ao ponto A ou B';
    if(a.team==='CT'&&B.state==='planted'&&Math.hypot(a.x-B.x,a.z-B.z)<1.8&&!a.act)hint=MOBILE?'Segure USAR para desarmar':'Segure E para desarmar'+(a.kit?'':' (sem kit: 10 s)');
  }
  if(R.phase==='freeze')hint=inBuyZone()?(MOBILE?'Toque em COMPRAR para abrir a loja':'Aperte B para comprar'):'';
  $('hint').style.display=hint&&!a.act?'block':'none';setT('hint',hint);
  const pr=$('prog');
  if(a.act){pr.style.display='block';pr.className=a.act.type==='defuse'?'def':'';$('progb').style.width=(100*(1-a.act.t/a.act.max))+'%';setT('progt',(a.act.type==='plant'?'Plantando ':'Desarmando ')+a.act.t.toFixed(1)+' s');}
  else pr.style.display='none';
  if(uiOpen==='buy')updBuyHead();
  if(uiOpen==='sb')renderSB();
}

// ---------- loja ----------
const BUYCATS=[['Pistolas','pistol'],['Submetralhadoras','smg'],['Pesadas','heavy'],['Fuzis','rifle'],['Precisão','sniper']];
function canBuy(){return inBuyZone();}
function buy(id){
  const m0=P.money;buy0(id);
  if(MP&&!MP.host&&P.money<m0)mpSend({t:'buy',c:m0-P.money,ar:P.armor>=100?1:0,he:P.helmet?1:0,kit:P.kit?1:0});
}
function buy0(id){
  if(!canBuy()){toast(R.buyT<=0?'Tempo de compra acabou':'Fora da zona de compra');return;}
  const a=P;let price;
  if(W[id]){const w=W[id];price=w.price;if(w.side&&w.side!==a.team)return;
    if(id==='zeus'&&a.zeus)return;if(a.prim===id||a.sec===id)return;
    if(a.money<price)return toast('Dinheiro insuficiente');a.money-=price;give(a,id);equip(id==='zeus'?'zeus':id,true);}
  else if(NADES[id]){const n=NADES[id];price=n.price;if(n.side&&n.side!==a.team)return;const cnt=a.nades.filter(x=>x===id||(id==='molotov'||id==='inc')&&(x==='molotov'||x==='inc')).length;
    if(a.nades.length>=4)return toast('Máximo de 4 granadas');if(cnt>=(n.max||1))return toast('Limite dessa granada');
    if(a.money<price)return toast('Dinheiro insuficiente');a.money-=price;a.nades.push(id);}
  else if(id==='vest'){if(a.armor>=100)return;if(a.money<650)return toast('Dinheiro insuficiente');a.money-=650;a.armor=100;}
  else if(id==='vesthelm'){if(a.armor>=100&&a.helmet)return;price=a.armor>=100?350:1000;if(a.money<price)return toast('Dinheiro insuficiente');a.money-=price;a.armor=100;a.helmet=true;}
  else if(id==='kit'){if(a.kit||a.team!=='CT')return;if(a.money<400)return toast('Dinheiro insuficiente');a.money-=400;a.kit=true;}
  renderBuy();
}
function renderBuy(){
  const a=P,ok=s=>!s||s===a.team;let h='';
  for(const[t,c]of BUYCATS){h+=`<div class="bcat"><h3>${t}</h3>`;
    for(const id in W){const w=W[id];if(w.cat!==c||!ok(w.side))continue;const own=a.prim===id||a.sec===id;
      h+=`<button data-b="${id}" class="${own?'own':a.money<w.price?'no':''}">${w.name}<i>$${w.price}</i></button>`;}h+='</div>';}
  h+='<div class="bcat"><h3>Equipamento</h3>';
  const vhp=a.armor>=100?350:1000;
  [['vest',650,a.armor>=100],['vesthelm',vhp,a.armor>=100&&a.helmet],['kit',400,a.kit]].forEach(([id,p,own])=>{if(!ok(GEAR[id].side))return;h+=`<button data-b="${id}" class="${own?'own':a.money<p?'no':''}">${GEAR[id].name}<i>$${p}</i></button>`;});
  h+=`<button data-b="zeus" class="${a.zeus?'own':a.money<200?'no':''}">Zeus x27<i>$200</i></button>`;
  h+='</div><div class="bcat"><h3>Granadas</h3>';
  for(const id in NADES){const n=NADES[id];if(!ok(n.side))continue;h+=`<button data-b="${id}" class="${a.money<n.price?'no':''}">${n.name}<i>$${n.price}</i></button>`;}
  h+='</div>';$('blist').innerHTML=h;updBuyHead();
}
function updBuyHead(){setT('bmoney','$'+P.money);setT('btime',inBuyZone()?`Tempo de compra: ${Math.ceil(R.buyT)} s`:'Fora da zona ou do tempo de compra');}
$('blist').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b)buy(b.dataset.b);});
function renderSB(){
  let h='';
  for(const t of['CT','T']){h+=`<h3 style="color:var(--${t.toLowerCase()})">${t==='T'?'Terroristas':'Contra-terroristas'} — ${t==='T'?R.sT:R.sCT}</h3><table><tr><th>Jogador</th><th>Abates</th><th>Mortes</th><th>Dinheiro</th><th>Arma</th></tr>`;
    for(const a of agents.filter(a=>a.team===t).sort((x,y)=>y.kills-x.kills))
      h+=`<tr class="${t} ${a.alive?'':'dead'} ${a.isPlayer?'me':''}"><td>${a.name}${a.c4&&t===P.team?' 💣':''}</td><td>${a.kills}</td><td>${a.deaths}</td><td>${t===P.team?'$'+a.money:'—'}</td><td>${a.alive&&t===P.team?itemName(a.prim||a.sec):''}</td></tr>`;
    h+='</table>';}
  $('sbody').innerHTML=h;
}

// ---------- interface ----------
const show=id=>$(id).classList.remove('hide'),hide=id=>$(id).classList.add('hide');
const canvas=renderer.domElement;
function lock(){if(!MOBILE&&canvas.requestPointerLock&&document.pointerLockElement!==canvas){try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{});}catch(e){}}}
function setPause(v){
  if(!playing)return;paused=v;if(v){show('pause');uiOpen=null;hide('buy');hide('sb');}else{hide('pause');lock();}
}
function openUI(which){
  if(uiOpen===which){closeUI();return;}
  closeUI();uiOpen=which;
  if(which==='buy'){if(!inBuyZone()){uiOpen=null;toast(R.buyT<=0?'Tempo de compra acabou':'Fora da zona de compra');return;}renderBuy();show('buy');}
  if(which==='sb'){renderSB();show('sb');}
  if(document.exitPointerLock&&which==='buy')document.exitPointerLock();
}
function closeUI(){const was=uiOpen;uiOpen=null;hide('buy');hide('sb');if(was==='buy')lock();}
document.querySelectorAll('[data-team]').forEach(b=>b.addEventListener('click',()=>{
  audio();if(AC&&AC.state==='suspended')AC.resume();
  if(MP)mpLeave();P.name='Você';
  SK=SKILL[+$('diff').value];hide('menu');hide('end');document.body.classList.add('play');playing=true;paused=false;
  startMatch(b.dataset.team);lock();resize();
}));
$('resume').onclick=()=>setPause(false);
$('quit').onclick=()=>{if(MP)return mpLeave();playing=false;paused=false;hide('pause');document.body.classList.remove('play');R.phase='menu';show('menu');};
$('again').onclick=()=>{if(MP)mpLeave();hide('end');show('menu');playing=false;};
$('bclose').onclick=()=>closeUI();
$('buy').addEventListener('click',e=>{if(e.target.id==='buy')closeUI();});
$('sb').addEventListener('click',()=>closeUI());
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&playing&&!paused&&uiOpen!=='buy'&&R.phase!=='over')setPause(true);});
canvas.addEventListener('mousedown',e=>{
  if(!playing||paused)return;
  if(document.pointerLockElement!==canvas){lock();return;}
  if(!P.alive){if(e.button===0)nextSpec();return;}
  if(e.button===0){mouseDown=true;mouseAlt=false;}
  if(e.button===2){const w=W[P.cur];
    if(NADES[P.cur]){mouseDown=true;mouseAlt=true;}
    else if(w&&w.cat==='knife'){mouseDown=true;mouseAlt=true;}
    else toggleScope();}
});
addEventListener('mouseup',e=>{if(e.button===0||e.button===2&&mouseAlt){mouseDown=false;}});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{
  if(!playing||paused||document.pointerLockElement!==canvas||!P.alive)return;
  const k=.0022*(fovNow/60);P.yaw-=e.movementX*k;P.pitch=clamp(P.pitch-e.movementY*k,-1.5,1.5);
});
addEventListener('wheel',e=>{if(playing&&!paused&&P.alive&&!uiOpen)cycle(e.deltaY>0?1:-1);},{passive:true});
function toggleScope(){const w=W[P.cur];if(!w||!w.scope||P.rel>0)return;P.zoom=(P.zoom+1)%(w.scope+1);}
addEventListener('keydown',e=>{
  if(e.code==='Tab'){e.preventDefault();if(playing&&!paused&&uiOpen!=='buy'){uiOpen='sb';renderSB();show('sb');}return;}
  if(!playing)return;
  if(e.code==='Escape'){if(uiOpen){closeUI();return;}return;}
  if(e.code==='KeyB'){openUI('buy');return;}
  if(paused)return;
  keys[e.code]=true;
  if(!P.alive){if(e.code==='Space')nextSpec();return;}
  if(e.code.startsWith('Digit')){const n=+e.code.slice(5);if(n>=1&&n<=5)slot(n);}
  if(e.code==='KeyR'){startReload(P);}
  if(e.code==='KeyQ'&&P.prev&&items(P).includes(P.prev))equip(P.prev);
  if(e.code==='KeyC'&&e.ctrlKey)e.preventDefault();
});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Tab'&&uiOpen==='sb'){closeUI();}});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouseDown=false;});
addEventListener('resize',resize);

// toque: joystick à esquerda, olhar arrastando à direita, botões
(function(){
  if(!MOBILE)return;
  let stickId=null,sx=0,sy=0,lookIds=new Map();const st=$('stick'),kn=$('knob');
  canvas.addEventListener('touchstart',e=>{e.preventDefault();if(!playing||paused)return;
    for(const t of e.changedTouches){
      if(!P.alive){nextSpec();continue;}
      if(t.clientX<innerWidth*.4&&stickId===null){stickId=t.identifier;sx=t.clientX;sy=t.clientY;st.style.display='block';st.style.left=(sx-60)+'px';st.style.top=(sy-60)+'px';kn.style.transform='';}
      else lookIds.set(t.identifier,{x:t.clientX,y:t.clientY});}
  },{passive:false});
  const move=e=>{e.preventDefault();
    for(const t of e.changedTouches){
      if(t.identifier===stickId){let dx=t.clientX-sx,dy=t.clientY-sy;const l=Math.hypot(dx,dy),m=50;if(l>m){dx*=m/l;dy*=m/l;}kn.style.transform=`translate(${dx}px,${dy}px)`;touch.mx=dx/m;touch.mz=dy/m;}
      else if(lookIds.has(t.identifier)){const o=lookIds.get(t.identifier),k=.006*(fovNow/60);if(P.alive){P.yaw-=(t.clientX-o.x)*k;P.pitch=clamp(P.pitch-(t.clientY-o.y)*k,-1.5,1.5);}o.x=t.clientX;o.y=t.clientY;}}};
  const end=e=>{for(const t of e.changedTouches){if(t.identifier===stickId){stickId=null;touch.mx=touch.mz=0;st.style.display='none';}lookIds.delete(t.identifier);}};
  canvas.addEventListener('touchmove',move,{passive:false});canvas.addEventListener('touchend',end);canvas.addEventListener('touchcancel',end);
  document.querySelectorAll('#touch button').forEach(b=>{
    const k=b.dataset.k;let lid=null;
    b.addEventListener('touchstart',e=>{e.preventDefault();audio();if(AC&&AC.state==='suspended')AC.resume();const t=e.changedTouches[0];
      if(k==='fire'){touch.fire=true;mouseAlt=false;lid=t.identifier;lookIds.set(lid,{x:t.clientX,y:t.clientY});}
      else if(k==='use')touch.use=true;
      else if(k==='jump')touch.jump=true;
      else if(k==='crouch'){touch.crouch=!touch.crouch;b.classList.toggle('on',touch.crouch);}
      else if(k==='reload')startReload(P);
      else if(k==='scope')toggleScope();
      else if(k==='next')cycle(1);
      else if(k==='buy')openUI('buy');
      else if(k==='score')openUI('sb');
    },{passive:false});
    b.addEventListener('touchmove',move,{passive:false});
    const up=e=>{e.preventDefault();if(k==='fire'){touch.fire=false;if(lid!==null)lookIds.delete(lid);lid=null;}if(k==='use')touch.use=false;};
    b.addEventListener('touchend',up);b.addEventListener('touchcancel',up);
  });
})();

// ---------- multiplayer ----------
// Salas sem servidor próprio (receita do Arena FPS): 12 ids fixos (counterforce-sala-N) no servidor público do PeerJS,
// que só apresenta os navegadores; depois a conversa é direta (WebRTC). Quem cria a sala é o dono e a autoridade:
// roda a rodada, a economia e os bots, e manda o estado de todos ~15 vezes por segundo. Quem entra assume um bot do
// time escolhido, manda a própria posição e decide os próprios acertos ('hit'), que o dono aplica. MP=null no modo solo.
const MPN=12,MPDT=1/15;
let MP=null,mpAcc=0;
const mpSlot=i=>'counterforce-sala-'+i,r2=v=>Math.round(v*100)/100;
const isBot=a=>!a.isPlayer&&!a.remote&&!a.net;
const byId=id=>agents.find(a=>a.id===id);
function mpNick(){let n='';try{n=localStorage.getItem('counterforce_nome')||'';}catch(e){}
  if(!n){n='Jogador'+Math.floor(100+Math.random()*900);try{localStorage.setItem('counterforce_nome',n);}catch(e){}}return n;}
function mpNickSave(v){v=String(v||'').trim().slice(0,14);if(v)try{localStorage.setItem('counterforce_nome',v);}catch(e){}}
function mpPeer(id){return new Promise((ok,no)=>{
  if(typeof Peer==='undefined')return no({type:'nolib'});
  const p=id?new Peer(id):new Peer();let done=false;
  const t=setTimeout(()=>{if(!done){done=true;p.destroy();no({type:'timeout'});}},9000);
  p.on('open',()=>{if(!done){done=true;clearTimeout(t);ok(p);}});
  p.on('error',e=>{if(!done){done=true;clearTimeout(t);p.destroy();no(e);}});
});}
// lista: tenta falar com as 12 vagas ao mesmo tempo; as ocupadas respondem com nome, jogadores e placar
async function mpList(){
  const p=await mpPeer(),out=[];
  await Promise.all(Array.from({length:MPN},(_,k)=>new Promise(res=>{
    const id=mpSlot(k+1);let fin=false,c=null,t=0;
    const end=()=>{if(fin)return;fin=true;clearTimeout(t);try{c&&c.close();}catch(e){}res();};
    p.on('error',e=>{if(e.type==='peer-unavailable'&&String(e.message).endsWith(' '+id))end();});   // vaga vazia ('sala-1' é prefixo de 'sala-10')
    t=setTimeout(end,4500);c=p.connect(id,{reliable:true});
    c.on('open',()=>c.send({t:'ask'}));
    c.on('data',m=>{if(m&&m.t==='info'){out.push({slot:k+1,name:String(m.name).slice(0,20),n:m.n|0,round:m.round|0,sT:m.sT|0,sCT:m.sCT|0});end();}});
  })));
  p.destroy();return out.sort((a,b)=>a.slot-b.slot);
}
async function mpCreate(){
  for(let i=1;i<=MPN;i++){
    let p;try{p=await mpPeer(mpSlot(i));}catch(e){if(e.type==='unavailable-id')continue;throw e;}   // vaga ocupada: tenta a próxima
    MP={host:true,peer:p,slot:i,room:mpNick(),conns:new Map(),me:'p'};
    p.on('connection',mpAccept);p.on('disconnected',()=>{if(MP&&MP.peer===p&&!p.destroyed)p.reconnect();});
    return i;
  }
  throw{type:'full'};
}
function mpAccept(c){
  c.on('data',m=>{if(!MP||!MP.host||!m)return;
    if(m.t==='ask'){c.send({t:'info',name:MP.room,n:1+MP.conns.size,round:R.round,sT:R.sT,sCT:R.sCT});setTimeout(()=>c.close(),800);return;}
    if(m.t==='hello'){
      const team=m.team==='CT'?'CT':'T',a=agents.find(x=>isBot(x)&&x.team===team)||agents.find(isBot);   // assume um bot
      if(!a){c.send({t:'full'});setTimeout(()=>c.close(),800);return;}
      a.botName=a.name;a.name=String(m.name||'Jogador').slice(0,14);a.remote=true;a.peer=c.peer;a.path=null;a.target=null;a.act=null;a.tx=a.x;a.tz=a.z;a.tyaw=a.yaw;
      MP.conns.set(c.peer,{c,a,lt:performance.now()});
      c.send({t:'welcome',id:a.id,team:a.team,room:MP.room});mpNote(a.name+' entrou');
      return;}
    const e=MP.conns.get(c.peer);if(!e)return;e.lt=performance.now();mpHost(e.a,m,c.peer);
  });
  c.on('close',()=>mpDrop(c.peer));
}
async function mpJoin(slot,team){
  const p=await mpPeer();
  return new Promise((ok,no)=>{
    let fin=false;const fail=e=>{if(!fin){fin=true;clearTimeout(t);p.destroy();no(e);}};
    const t=setTimeout(()=>fail({type:'timeout'}),9000);
    p.on('error',e=>{if(e.type==='peer-unavailable')fail({type:'gone'});});
    const c=p.connect(mpSlot(slot),{reliable:true});
    c.on('open',()=>c.send({t:'hello',name:mpNick(),team}));
    c.on('data',m=>{if(!m)return;
      if(!fin){
        if(m.t==='full')return fail({type:'roomfull'});
        if(m.t==='welcome'){fin=true;clearTimeout(t);
          MP={host:false,peer:p,conn:c,slot,me:m.id,room:String(m.room).slice(0,20),last:performance.now()};
          c.on('close',()=>mpLeave('A sala foi fechada.'));ok(m);}
        return;}
      if(!MP||MP.conn!==c)return;MP.last=performance.now();mpClient(m);
    });
  });
}
function mpSend(m,except){if(!MP)return;
  if(MP.host)MP.conns.forEach((e,id)=>{if(id!==except&&e.c.open)try{e.c.send(m);}catch(err){}});
  else if(MP.conn&&MP.conn.open)try{MP.conn.send(m);}catch(err){}
}
function mpNote(x){toast(x,3);mpSend({t:'note',x});}
function mpDrop(id){
  if(!MP||!MP.host)return;const e=MP.conns.get(id);if(!e)return;MP.conns.delete(id);
  const a=e.a;a.remote=false;a.peer=null;mpNote(a.name+' saiu');a.name=a.botName||a.name;a.act=null;   // volta a ser bot
}
function mpLeave(msg){
  if(!MP)return;const m=MP;MP=null;try{m.peer.destroy();}catch(e){}
  for(const a of agents)removeBody(a);agents.length=0;
  playing=false;paused=false;hide('pause');hide('end');document.body.classList.remove('play');R.phase='menu';show('menu');
  if(msg)$('mpMsg').textContent=msg;
}
// --- dono da sala ---
function mpHost(a,m,peer){
  switch(m.t){
    case'st':if(m.ro!==R.round)return;   // estado de antes da troca de rodada: ignora (senão o jogador volta ao lugar antigo)
      a.tx=m.x;a.tz=m.z;a.y=m.y;a.tyaw=m.yaw;a.vx=m.vx;a.vz=m.vz;a.cur=W[m.cur]||NADES[m.cur]||m.cur==='c4'?m.cur:'knife';a.crouch=!!m.cr;a.rel=m.rl?1:0;a.moving=Math.hypot(a.vx,a.vz)>.5;
      if(!a.alive)return;
      if(m.act){if(!a.act)a.act={type:m.act};if(m.act==='defuse')R.bomb.defuser=a;}else if(a.act){a.act=null;if(R.bomb.defuser===a)R.bomb.defuser=null;}
      break;
    case'hit':{const t=byId(m.id);if(t&&a.alive&&t.team!==a.team&&W[m.w])hurt(t,clamp(+m.d||0,0,600),a,m.w,!!m.h,!!m.l);break;}
    case'fx':netFx(m);mpSend(m,peer);break;
    case'buy':a.money=Math.max(0,a.money-(m.c|0));if(m.ar)a.armor=100;if(m.he)a.helmet=true;if(m.kit)a.kit=true;break;
    case'nade':if(NADES[m.k])spawnNade(a,m.k,m.x,m.y,m.z,m.vx,m.vy,m.vz);m.o=a.id;mpSend(m,peer);break;
    case'plant':if(a.c4&&a.alive&&R.phase==='live'&&siteAt(m.x,m.z)){a.x=a.tx=m.x;a.z=a.tz=m.z;plantBomb(a);}break;
    case'defuse':if(a.alive&&a.team==='CT'&&R.bomb.state==='planted'&&Math.hypot(a.x-R.bomb.x,a.z-R.bomb.z)<2.5)defuseBomb(a);break;
  }
}
function mpSnap(){
  const B=R.bomb;
  return{t:'s',r:[R.phase,r2(R.time),R.round,R.sT,R.sCT,r2(R.buyT),B.state,r2(B.x||0),r2(B.z||0),r2(B.t||0),B.site||'',R.over?1:0],
    a:agents.map(a=>[a.id,a.name,a.team,r2(a.x),r2(a.y),r2(a.z),r2(a.yaw),Math.ceil(a.hp),Math.ceil(a.armor),a.helmet?1:0,a.alive?1:0,a.cur,r2(a.vx||0),r2(a.vz||0),
      a.money,a.kills,a.deaths,a.c4?1:0,a.act?1:0,a.rel>0?1:0,a.lastShot<.35?1:0,a.kit?1:0,(a.isPlayer?Math.hypot(a.vx,a.vz)>.5:a.moving)?1:0])};
}
// --- quem entrou ---
function mpClient(m){
  switch(m.t){
    case's':applySnap(m);break;
    case'fx':netFx(m);break;
    case'feed':{const o=v=>v&&(v[2]===MP.me?P:{name:v[0],team:v[1]});feed(o(m.a),o(m.v),m.w,m.h);break;}
    case'ban':banner(m.x,m.c,m.d);break;
    case'end':sfx(m.win===P.team?'win':'lose');break;
    case'nade':if(m.o!==MP.me&&NADES[m.k])spawnNade(byId(m.o)||{team:'',x:0,z:0},m.k,m.x,m.y,m.z,m.vx,m.vy,m.vz);break;
    case'note':toast(m.x,3);break;
  }
}
function applySnap(m){
  const r=m.r,B=R.bomb,prevPh=R.phase,prevRound=R.round,prevB=B.state;
  R.phase=r[0];R.time=r[1];R.round=r[2];R.sT=r[3];R.sCT=r[4];R.buyT=r[5];R.over=!!r[11];
  B.state=r[6];B.x=r[7];B.z=r[8];B.t=r[9];B.site=r[10];
  if(B.state==='planted'||B.state==='dropped'){bombMesh.visible=true;bombMesh.position.set(B.x,0,B.z);}else bombMesh.visible=false;
  if(prevB==='planted'&&B.state==='exploded'){explosionFx(B.x,.3,B.z,true);sfx('boom',B.x,B.z);P.shake=1.2;}
  if(prevB!=='planted'&&B.state==='planted'){B.beep=0;sfx('plant',B.x,B.z);}
  const seen=new Set([P]);
  for(const s of m.a){
    const[id,name,team,x,y,z,yaw,hp,ar,he,al,cur,vx,vz,money,k,dth,c4,act,rel,shot,kit,mov]=s;
    if(id===MP.me){
      if(P.team!==team){P.team=team;P.dead=true;clearVMCache();toast('Troca de lados!',3);}
      if(R.round!==prevRound){   // rodada nova: volta ao ponto de início e, se morreu, perde as armas
        if(P.dead||!P.alive)strip(P);
        Object.assign(P,{alive:true,dead:false,x,z,y:0,yaw,pitch:0,vx:0,vz:0,vy:0,act:null,rel:0,zoom:0,spray:0,kick:0,kickY:0,flash:0});
        P.cur=best(P);showVM(P.cur);P.spec=null;$('spec').style.display='none';clearRoundObjects();
      }
      if(al&&hp<P.hp-.5)P.hurtT=.5;
      Object.assign(P,{hp,armor:ar,helmet:!!he,money,kills:k,deaths:dth,kit:!!kit,name});
      if(P.c4!==!!c4){P.c4=!!c4;if(P.c4&&R.round===prevRound)toast('Você pegou a C4',2);if(!P.c4&&P.cur==='c4')equip(best(P));}
      if(P.alive&&!al){P.alive=false;P.dead=true;P.zoom=0;P.act=null;showVM(null);P.spec=null;nextSpec();}
      continue;
    }
    let a=byId(id);
    if(!a){a=mkAgent(name,team,false);a.id=id;a.net=true;a.x=x;a.z=z;a.yaw=yaw;agents.push(a);buildBody(a);}
    if(a.team!==team){a.team=team;removeBody(a);buildBody(a);}
    if(a.alive&&!al){a.fall=0;a.fallDir=Math.random()<.5?1:-1;}
    if(!a.alive&&al&&a.mesh){a.mesh.rotation.set(0,yaw,0);a.mesh.position.y=0;a.x=x;a.z=z;}
    Object.assign(a,{name,tx:x,tz:z,y,tyaw:yaw,hp,armor:ar,helmet:!!he,alive:!!al,cur,vx,vz,money,kills:k,deaths:dth,c4:!!c4,act:act?{type:'net'}:null,rel:rel?1:0,kit:!!kit,moving:!!mov});
    if(shot)a.lastShot=0;
    seen.add(a);
  }
  for(let i=agents.length-1;i>=0;i--)if(!seen.has(agents[i])){removeBody(agents[i]);agents.splice(i,1);}
  if(R.phase==='over'&&prevPh!=='over')matchOver();
}
// jogador de outra máquina: anda até a última posição recebida, com a animação certa
function updNetAgent(a,dt){
  if(!a.mesh)return;
  if(!a.alive){fallAnim(a,dt);return;}
  const k=Math.min(1,dt*12);
  if(Math.hypot(a.tx-a.x,a.tz-a.z)>4){a.x=a.tx;a.z=a.tz;}else{a.x+=(a.tx-a.x)*k;a.z+=(a.tz-a.z)*k;}
  a.yaw+=angDiff(a.yaw,a.tyaw)*k;a.lastShot=(a.lastShot||0)+dt;
  if(a.moving){a.stepT=(a.stepT||0)-dt;if(a.stepT<=0){a.stepT=.36;if(Math.hypot(a.x-P.x,a.z-P.z)<22)sfx('step',a.x,a.z);if(MP&&MP.host)noiseEvent(a.x,a.z,a.team,10);}}
  pose(a,a.moving,dt);
}
// efeitos de tiro vindos da rede: traçante, clarão e som no lugar de quem atirou
function netFx(m){
  if(m.k!=='shot')return;const w=W[m.w];if(!w)return;
  tracer(m.p[0],m.p[1],m.p[2],m.p[3],m.p[4],m.p[5]);puff(starTex,m.p[0],m.p[1],m.p[2],{add:true,c:0xffd090,s:.45,life:.05});
  sfx('shot',m.p[0],m.p[2],w);const a=byId(m.id);if(a)a.lastShot=0;
  if(MP&&MP.host&&a)noiseEvent(a.x,a.z,a.team,w.sil?12:40);
}
function mpShot(a,w,x0,y0,z0,x1,y1,z1){if(MP)mpSend({t:'fx',k:'shot',id:a.id||MP.me,w:w.id,p:[x0,y0,z0,x1,y1,z1].map(r2)});}
function stepClient(dt){
  R.buyT-=dt;if(R.phase!=='live'||R.bomb.state!=='planted')R.time-=dt;
  const B=R.bomb;
  if(B.state==='planted'){B.t-=dt;B.beep=(B.beep||0)-dt;if(B.beep<=0){B.beep=Math.max(.12,B.t/BOMBT);sfx('beep',B.x,B.z);bombLed.visible=true;}else if(B.beep<.06)bombLed.visible=false;}
  if(R.phase==='over'||R.phase==='menu')return;
  updatePlayer(dt);
  for(const a of agents)if(a!==P)updNetAgent(a,dt);
  updNades(dt);updAreas(dt);updParts(dt);
}
function mpTick(dt){
  if(!MP)return;mpAcc+=dt;if(mpAcc<MPDT)return;mpAcc=0;const now=performance.now();
  if(MP.host){
    MP.conns.forEach((e,id)=>{if(now-e.lt>8000)mpDrop(id);});   // sem notícia há 8 s: caiu
    if(MP.conns.size)mpSend(mpSnap());
  }else{
    if(now-MP.last>8000)return mpLeave('A conexão com a sala caiu.');
    mpSend({t:'st',ro:R.round,x:r2(P.x),y:r2(P.y),z:r2(P.z),yaw:r2(P.yaw),vx:r2(P.vx),vz:r2(P.vz),cur:P.cur,cr:P.crouch?1:0,rl:P.rel>0?1:0,act:P.alive&&P.act?P.act.type:0});
  }
}
// menu do multiplayer
function mpTeam(){return $('mpTeam').value==='CT'?'CT':'T';}
function mpStart(team){
  audio();if(AC&&AC.state==='suspended')AC.resume();
  hide('menu');hide('end');document.body.classList.add('play');playing=true;paused=false;lock();resize();
}
$('mpName').value=mpNick();
$('mpName').addEventListener('change',e=>mpNickSave(e.target.value));
const mpErr=e=>({nolib:'Não carregou a biblioteca de rede (sem internet?).',timeout:'O servidor de salas não respondeu. Tente de novo.',full:'Todas as 12 salas estão ocupadas.',
  roomfull:'Essa sala está cheia.',gone:'Essa sala não existe mais.'}[e&&e.type]||'Erro de conexão: '+(e&&(e.type||e.message)||e));
$('mpCreate').onclick=async()=>{
  mpNickSave($('mpName').value);$('mpMsg').textContent='Criando sala...';
  try{const n=await mpCreate();SK=SKILL[+$('diff').value];P.name=mpNick();startMatch(mpTeam());mpStart();$('mpMsg').textContent='';toast('Sala '+n+' criada: os amigos entram em "Procurar salas"',5);}
  catch(e){$('mpMsg').textContent=mpErr(e);}
};
$('mpFind').onclick=async()=>{
  mpNickSave($('mpName').value);$('mpMsg').textContent='Procurando salas...';const L=$('mpList');L.textContent='';
  try{const l=await mpList();$('mpMsg').textContent=l.length?'':'Nenhuma sala aberta. Crie uma!';
    for(const s of l){const b=document.createElement('button');b.className='mpRoom';b.textContent=`Sala ${s.slot} · ${s.name} · ${s.n} jogador${s.n>1?'es':''} · rodada ${s.round} (${s.sCT}×${s.sT})`;
      b.onclick=async()=>{$('mpMsg').textContent='Entrando...';
        try{const w=await mpJoin(s.slot,mpTeam());
          for(const a of agents)removeBody(a);agents.length=0;P.id=w.id;P.team=w.team;P.name=mpNick();agents.push(P);
          Object.assign(R,{round:-1,phase:'freeze',bomb:{state:'none'}});P.dead=true;P.alive=false;clearVMCache();clearRoundObjects();
          mpStart();$('mpMsg').textContent='';toast('Você entrou na sala de '+MP.room,4);}
        catch(e){$('mpMsg').textContent=mpErr(e);}};
      L.appendChild(b);}}
  catch(e){$('mpMsg').textContent=mpErr(e);}
};

// ---------- laço ----------
function step(dt){
  if(MP&&!MP.host)return stepClient(dt);
  updateRound(dt);
  if(R.phase==='over'||R.phase==='menu')return;
  updatePlayer(dt);
  for(const a of agents)if(a.remote)updNetAgent(a,dt);else if(!a.isPlayer)updateBot(a,dt);
  separate();updNades(dt);updAreas(dt);updParts(dt);
}
let last=performance.now();
function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(playing&&(!paused||MP)&&R.phase!=='menu'){step(dt);updateHUD(dt);}   // em rede o jogo não pausa
  mpTick(dt);
  render(dt);
}
resize();loadModels();loadWeapons();
P.x=SIZE/2;P.z=SIZE*.85;P.yaw=0;
requestAnimationFrame(loop);
// ?debug: toca um som num OfflineAudioContext e mede pico/RMS por canal (teste sem ouvir)
async function sndTest(kind,x,z,wid){
  const keep=[AC,MIX];AC=new OfflineAudioContext(2,44100*2.5,44100);MIX=null;
  Object.defineProperty(AC,'state',{value:'running'});buildMixFor(AC);
  sfx(kind,x,z,W[wid||'ak47']);const buf=await AC.startRendering();
  const res=[0,1].map(c=>{const d=buf.getChannelData(c);let pk=0,sq=0,last=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>pk)pk=v;sq+=d[i]*d[i];if(v>.01)last=i;}return{pk:+pk.toFixed(3),rms:+Math.sqrt(sq/d.length).toFixed(4),dur:+(last/44100).toFixed(2)};});
  [AC,MIX]=keep;return res;
}
if(DEBUG)window.__g={sndTest,mp:()=>MP,P,R,agents,W,step,hurt,playerFire,arms:()=>VA,vmCam,vmCur:()=>vmCur,startMatch,buy,equip,findPath,rayWorld,los,G,setSkill:i=>SK=SKILL[i],tp:(x,z)=>{P.x=x;P.z=z;},
  begin:t=>{hide('menu');document.body.classList.add('play');playing=true;startMatch(t);resize();}};
})();
