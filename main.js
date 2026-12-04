(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ease=t=>t*t*(3-2*t), lerp=(a,b,t)=>a+(b-a)*t;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* theme */
const tb=$('#theme');
const isDark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
const label=()=>tb.textContent=isDark()?'Light mode':'Dark mode';
try{const s=localStorage.getItem('locubby-theme');if(s)root.dataset.theme=s}catch(e){}
label(); tb.onclick=()=>{root.dataset.theme=isDark()?'light':'dark';try{localStorage.setItem('locubby-theme',root.dataset.theme)}catch(e){}label()};

/* search */
const DAY=864e5, today=new Date(); today.setHours(0,0,0,0);
const until=d=>Math.round((new Date(d+'T00:00')-today)/DAY);
const items=[
 ['Passport','Documents travel id','Home,Bedroom,Wardrobe,Middle shelf,Papers box','Expires','2027-01-20'],
 ['Milk','Food groceries','Home,Kitchen,Refrigerator,Door shelf','Expires','2026-12-08'],
 ['Laptop','Electronics warranty','Home,Study,Desk,Left drawer','Warranty ends','2027-03-30'],
 ['Water purifier','Appliances maintenance','Home,Kitchen,Wall unit','Service due','2026-12-15'],
 ['Vehicle insurance','Documents vehicles renewal','Home,Bedroom,Wardrobe,Bottom drawer,Blue folder','Renews','2027-04-10'],
 ['Phone charger','Electronics cable','Home,Living room,TV cabinet,Storage drawer','',''],
 ['Cough syrup','Medicines','Home,Kitchen,Kitchen cabinet,Medicine tin','Expired','2026-11-28']
];
const status=n=>n<0?['red',`${-n} days overdue`]:n===0?['red','Due today']:n<7?['orange',`${n} days left`]:n<=30?['yellow',`${n} days left`]:['green',`${n} days left`];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function search(){
  const q=$('#q').value.trim().toLowerCase(), ul=$('#results'); ul.textContent='';
  const found=items.filter(i=>(i[0]+' '+i[1]+' '+i[2]).toLowerCase().includes(q)).slice(0,q?7:3);
  if(!found.length){ul.append(el('li','',`Nothing called "${$('#q').value}" in the sample home. Try a room name, such as Kitchen.`));return}
  found.forEach((i,k)=>{
    const li=el('li'),h=el('div','head'),p=el('ol','path'); li.style.animationDelay=k*60+'ms';
    h.append(el('b','',i[0]));
    if(i[4]){const [c,t]=status(until(i[4]));h.append(el('span','pill '+c,t))}
    i[2].split(',').forEach(s=>p.append(el('li','',s)));
    p.lastChild.className='hit'; p.querySelectorAll('li').forEach(x=>x.style.animation='none');
    li.append(h,p); ul.append(li);
  });
}
$('#q').oninput=search; $$('.chips button').forEach(b=>b.onclick=()=>{$('#q').value=b.textContent;search()}); search();

/* reminder planner */
[90,60,30,15,10,7,5,3,1,0].forEach(d=>{
  const l=el('label'),i=el('input'); i.type='checkbox'; i.value=d; i.id='off'+d; i.checked=d===5;
  l.append(i,el('span','',d===0?'On the day':String(d))); $('#offs').append(l);
});
const fmt=d=>d.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
function plan(){
  const ol=$('#plan'), v=$('#due').value, name=$('#what').value.trim()||'item'; ol.textContent='';
  if(!v){ol.append(el('li','','Pick a date to see your reminders.'));return}
  const due=new Date(v+'T00:00');
  const on=$$('#offs input:checked').map(i=>+i.value);
  if(!on.length) ol.append(el('li','','No reminders chosen. Pick at least one.'));
  on.forEach(n=>{
    const d=new Date(due); d.setDate(d.getDate()-n); const past=d<today;
    const li=el('li',past?'past':'');
    const msg=n===0?`Your ${name.toLowerCase()} is due today.`:`Your ${name.toLowerCase()} is due in ${n} day${n>1?'s':''}.`;
    li.append(el('b','',fmt(d)),el('span','',past?'This date has already passed.':msg)); ol.append(li);
  });
  const end=el('li','due'); end.append(el('b','',fmt(due)),el('span','',`${name} deadline`)); ol.append(end);
}
['#what','#due','#offs'].forEach(s=>$(s).addEventListener('input',plan)); plan();

/* category shelves */
const cats=[['Documents','passport, licence','#f2ab1d'],['Food & Groceries','milk, spices','#a9c25a'],['Household','boxes, decor','#f0876c'],['Electronics','laptop, chargers','#e9d9a6'],['Medicines','tablets, syrups','#f6f1df'],['Personal Care','creams, kits','#f3a7a0'],['Vehicles','insurance, RC','#e8701a'],['Clothing','winter wear','#c9d8a6'],['Appliances','purifier, mixer','#f2c766'],['Subscriptions','plans, renewals','#e4624c'],['Tools','drill, spanners','#b9a15a'],['Other','anything at all','#f6f1df']];
const rows=$$('.shelf');
cats.forEach((c,k)=>{const b=el('div','bin');b.style.setProperty('--c',c[2]);const card=el('div','card',c[0]);card.append(el('small','',c[1]));b.append(card,el('div','pull'));rows[k<6?0:1].append(b)});
function slide(){
  if(still){$('#shelves').style.overflowX='auto';return}
  const r=$('#shelves').getBoundingClientRect(), t=clamp((innerHeight-r.top)/(innerHeight+r.height));
  rows.forEach((row,i)=>{const max=Math.max(0,row.scrollWidth-root.clientWidth);row.style.transform=`translateX(${-(i?1-t:t)*max}px)`});
}
addEventListener('scroll',slide,{passive:true}); addEventListener('resize',slide); slide();

/* story timing */
const steps=$$('#story .step'); let target=0, cd=0;
function read(){
  const vh=$('#stage').offsetHeight, y=-$('#story').getBoundingClientRect().top;
  let p=0;
  for(let i=0;i<steps.length-1;i++){
    const a=steps[i].offsetTop-steps[0].offsetTop, b=steps[i+1].offsetTop-steps[0].offsetTop;
    if(y>=a) p=i+ease(clamp(((y-a)/(b-a)-.15)/.7));
  }
  target=still?Math.round(p):p;
  const last=steps[4], a=last.offsetTop-steps[0].offsetTop;
  cd=clamp((y-a)/(last.offsetHeight-vh)/.92);
  hud(p);
}
let lastDay=-1;
function hud(p){
  const n1=Math.floor(clamp((p-1.2)/.75)*6.99);
  $$('#path1 li').forEach((li,i)=>li.classList.toggle('off',i>=n1));
  const moved=p>2.55;
  $('#room').textContent=moved?'Store room':'Bedroom';
  $('#unit').textContent=moved?'Rack':'Wardrobe';
  $('#shelfn').textContent=moved?'Top shelf':'Middle shelf';
  ['#room','#unit','#shelfn'].forEach(s=>$(s).classList.toggle('hit',moved));
  const d=Math.round(90*(1-cd)); if(d===lastDay)return; lastDay=d;
  const s=d===0?['tomato','red','Due']:d<7?['tangerine','orange','Urgent']:d<=30?['marigold','yellow','Soon']:['olive','green','Safe'];
  $('#count').style.setProperty('--state',`var(--${s[0]})`);
  $('#dn').textContent=d; $('#dl').textContent=d===1?'day left':'days left';
  $('#ds').className='pill '+s[1]; $('#ds').textContent=s[2];
  $('#meter').style.transform=`scaleX(${d/90})`;
  $$('#pings li').forEach(li=>li.classList.toggle('sent',d<=+li.dataset.d));
  $('#toast').textContent=d===0?'Your passport expires today.':d<=1?'Your passport expires tomorrow.':d<=5?'Your passport expires in 5 days. Start your renewal now.':d<=15?'Your passport expires in 15 days.':d<=30?'Your passport expires in 30 days. Book a renewal slot.':'Nothing to do yet.';
}
addEventListener('scroll',read,{passive:true}); addEventListener('resize',read); read();

/* 3D */
if(!window.THREE)return;
const T=THREE; let renderer;
try{renderer=new T.WebGLRenderer({canvas:$('#gl'),antialias:true,alpha:true})}catch(e){return}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.outputEncoding=T.sRGBEncoding;
const scene=new T.Scene(), cam=new T.PerspectiveCamera(30,1,.1,100);
scene.add(new T.HemisphereLight(0xfff6e6,0x6a3a3a,.78));
const sun=new T.DirectionalLight(0xffffff,.62); sun.position.set(-4,8,7); sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7}); sun.shadow.radius=4; sun.shadow.bias=-.0008; scene.add(sun);
const world=new T.Group(); scene.add(world);

const lin=c=>new T.Color(c).convertSRGBToLinear();
const mat=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.62,metalness:.02},o));
function rbox(w,h,d,r,m){
  const s=new T.Shape(), x=-w/2+r, y=-h/2+r, W=w-2*r, H=h-2*r;
  s.moveTo(x,y-r); s.lineTo(x+W,y-r); s.quadraticCurveTo(x+W+r,y-r,x+W+r,y); s.lineTo(x+W+r,y+H); s.quadraticCurveTo(x+W+r,y+H+r,x+W,y+H+r);
  s.lineTo(x,y+H+r); s.quadraticCurveTo(x-r,y+H+r,x-r,y+H); s.lineTo(x-r,y); s.quadraticCurveTo(x-r,y-r,x,y-r);
  const b=Math.min(r,d/3,.04);
  const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:3,curveSegments:8});
  g.translate(0,0,-(d-2*b)/2);
  const me=new T.Mesh(g,m); me.castShadow=me.receiveShadow=true; return me;
}
const at=(o,x,y,z,parent)=>{o.position.set(x,y,z);parent&&parent.add(o);return o};
function decal(w,h,draw){
  const c=document.createElement('canvas'); c.width=512; c.height=Math.round(512*h/w);
  const g=c.getContext('2d'); const tex=new T.CanvasTexture(c); tex.encoding=T.sRGBEncoding; tex.anisotropy=8;
  const paint=()=>{g.clearRect(0,0,c.width,c.height);draw(g,c.width,c.height);tex.needsUpdate=true};
  paint(); document.fonts&&document.fonts.ready.then(paint);
  return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,transparent:true,roughness:.7}));
}
const text=(g,t,x,y,size,color,w=800)=>{g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=`${w} ${size}px Anybody, Arial Narrow, sans-serif`;g.fillText(t,x,y)};

/* storage box */
const box=new T.Group(), red=mat('#9d2b2f'), dark=mat('#6e1b24');
at(rbox(2.4,.14,1.6,.03,dark),0,-.58,0,box);
at(rbox(2.4,1.3,.12,.05,red),0,0,.74,box); at(rbox(2.4,1.3,.12,.05,red),0,0,-.74,box);
at(rbox(.12,1.3,1.4,.04,red),-1.14,0,0,box); at(rbox(.12,1.3,1.4,.04,red),1.14,0,0,box);
const lid=new T.Group(); at(lid,0,.68,-.8,box);
at(rbox(2.52,.2,1.7,.06,mat('#f2ab1d')),0,.06,.82,lid);
at(decal(1.35,.55,(g,w,h)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);g.strokeStyle='#38101b';g.lineWidth=12;g.strokeRect(14,14,w-28,h-28);text(g,'PAPERS BOX',w/2,h/2+4,70,'#38101b')}),0,-.02,.815,box);

/* passport */
const passport=new T.Group();
at(rbox(1.04,1.44,.13,.07,mat('#46561a')),0,0,0,passport);
at(rbox(.96,1.36,.09,.02,mat('#f6efd8')),.07,0,0,passport);
const cover=at(decal(1.02,1.42,(g,w,h)=>{
  g.fillStyle='#46561a';g.fillRect(8,8,w-16,h-16);
  g.strokeStyle='#f4c552';g.lineWidth=9;
  g.beginPath();g.arc(w/2,h*.45,112,0,7);g.stroke();
  g.beginPath();g.ellipse(w/2,h*.45,52,112,0,0,7);g.stroke();
  g.beginPath();g.moveTo(w/2-112,h*.45);g.lineTo(w/2+112,h*.45);g.stroke();
  text(g,'PASSPORT',w/2,h*.78,78,'#f4c552');
}),0,0,.072,passport);

/* milk */
const milk=new T.Group(), white=mat('#fbf7ea');
at(rbox(.74,1.05,.74,.04,white),0,-.1,0,milk);
const roof=new T.Shape(); roof.moveTo(-.37,0); roof.lineTo(.37,0); roof.lineTo(0,.34); roof.closePath();
const rg=new T.ExtrudeGeometry(roof,{depth:.72,bevelEnabled:false}); rg.translate(0,0,-.36);
const rm=at(new T.Mesh(rg,white),0,.42,0,milk); rm.rotation.y=Math.PI/2; rm.castShadow=true;
at(rbox(.72,.14,.04,.01,white),0,.8,0,milk);
at(decal(.7,.62,(g,w,h)=>{g.fillStyle='#c93a26';g.fillRect(0,0,w,h);g.fillStyle='#fbf7ea';g.beginPath();g.arc(w/2,h*1.18,w*.62,0,7);g.fill();text(g,'MILK',w/2,h*.3,150,'#fbf7ea')}),0,-.14,.376,milk);

/* laptop */
const laptop=new T.Group(), alu=mat('#d8d2c0',{metalness:.35,roughness:.4});
at(rbox(1.8,.1,1.15,.03,alu),0,-.45,.1,laptop);
at(rbox(1.5,.02,.55,.01,mat('#4a2a30')),0,-.39,-.05,laptop);
const screen=new T.Group(); at(screen,0,-.4,-.47,laptop); screen.rotation.x=-.18;
at(rbox(1.8,1.15,.08,.07,alu),0,.575,0,screen);
at(decal(1.66,1.01,(g,w,h)=>{g.fillStyle='#38101b';g.fillRect(0,0,w,h);['#f2ab1d','#a9c25a','#f0876c'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(40,50+i*80,64,56);g.fillStyle='#eef0df';g.fillRect(130,62+i*80,290-i*45,14);g.fillStyle='#eef0df66';g.fillRect(130,88+i*80,190,10)})}),0,.575,.046,screen);

/* medicine bottle */
const bottle=new T.Group();
const cyl=(r,h,m,y)=>{const c=new T.Mesh(new T.CylinderGeometry(r,r,h,36),m);c.castShadow=true;return at(c,0,y,0,bottle)};
cyl(.34,.8,mat('#e8701a',{roughness:.3}),-.1); cyl(.25,.12,mat('#e8701a'),.36); cyl(.28,.22,white,.52);
const lm=decal(1,.5,(g,w,h)=>{g.fillStyle='#fbf7ea';g.fillRect(0,0,w,h);g.fillStyle='#c93a26';g.fillRect(w/2-20,45,40,130);g.fillRect(w/2-65,90,130,40);text(g,'SYRUP',w/2,h-50,60,'#38101b')});
const label3=new T.Mesh(new T.CylinderGeometry(.345,.345,.46,36,1,true,-1.45,2.9),lm.material); at(label3,0,-.12,0,bottle);

/* shelving units */
function rack(name,wood){
  const g=new T.Group(), m=mat(wood), back=mat('#7d8f45');
  at(rbox(3,4.5,.1,.04,back),0,0,-.95,g);
  [-1.5,1.5].forEach(x=>at(rbox(.14,4.6,1.9,.04,m),x,0,0,g));
  [-2.25,-.75,.75,2.25].forEach(y=>at(rbox(3.14,.14,1.9,.04,m),0,y,0,g));
  at(decal(2,.45,(c,w,h)=>{c.fillStyle='#38101b';c.beginPath();c.rect(0,0,w,h);c.fill();text(c,name,w/2,h/2+4,70,'#fffaf0')}),0,2.62,.9,g);
  return g;
}
const rackA=rack('BEDROOM','#e5c58a'), rackB=rack('STORE ROOM','#d9a860');

/* day ring */
const ring=new T.Group(), dots=[];
for(let i=0;i<90;i++){
  const a=Math.PI/2-i/90*Math.PI*2, m=new T.MeshBasicMaterial({color:0xffffff});
  const b=new T.Mesh(new T.BoxGeometry(.055,.24,.055),m); b.position.set(Math.cos(a)*2.25,Math.sin(a)*2.25,0); b.rotation.z=a-Math.PI/2; ring.add(b); dots.push(b);
}

/* floor shadow */
const floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.16})); floor.rotation.x=-Math.PI/2; floor.position.y=-2.55; floor.receiveShadow=true;
world.add(floor,box,passport,milk,laptop,bottle,rackA,rackB,ring);

/* keyframes: [x,y,z, rx,ry,rz, scale] for scenes 0..4 */
const K=[
 [box,     [[0,-1.25,0,.12,-.55,0,1.12],[0,-2.35,0,.1,-.3,0,.5],[0,-.15,.1,0,0,0,.82],[1.8,1.11,.1,0,0,0,.62],[0,-3.5,-2,0,-1,0,0]]],
 [passport,[[-1.3,.8,.7,-.1,.4,.24,1],[-1.55,1.6,0,0,.2,.06,1.1],[0,-.3,.1,-1.5,0,0,.7],[1.8,1.1,.1,-1.5,0,0,.5],[0,0,.4,0,0,0,1.6]]],
 [milk,    [[1.45,.65,.2,.1,-.5,-.2,1],[1.55,1.6,0,.05,-.45,0,1.1],[-.6,1.35,.2,0,-.35,0,.8],[-2.35,1.08,.2,0,-.35,0,.6],[3,2,-3,0,2,0,0]]],
 [laptop,  [[.3,1.7,-.8,.3,-.4,-.08,.95],[-1.5,-.8,0,.28,.4,0,.95],[0,-1.74,.1,.05,-.15,0,.9],[-1.8,-1.25,.2,.05,-.15,0,.68],[-3,-2,-3,0,-2,0,0]]],
 [bottle,  [[.35,.35,1.1,.2,0,.28,.85],[1.55,-.75,0,.08,0,0,1.1],[.75,1.27,.3,0,0,0,.8],[-1.3,.99,.3,0,0,0,.6],[3,-2,-3,0,0,2,0]]],
 [rackA,   [[-7,0,-4,0,.6,0,0],[-6,0,-3,0,.5,0,0],[0,0,-.1,0,-.12,0,1],[-1.8,.07,-.2,0,.12,0,.76],[-7,0,-4,0,.6,0,0]]],
 [rackB,   [[7,0,-4,0,-.6,0,0],[7,0,-4,0,-.6,0,0],[6,0,-3,0,-.5,0,.2],[1.8,.07,-.2,0,-.12,0,.76],[7,0,-4,0,-.6,0,0]]],
 [ring,    [[0,0,-1,0,0,-2,0],[0,0,-1,0,0,-2,0],[0,0,-1,0,0,-2,0],[0,0,-1,0,0,-1,0],[0,0,0,0,0,0,1]]]
];
const floaty=new Map([[passport,[1,1,0,0,1]],[milk,[1,1,0,0,0]],[laptop,[1,1,0,0,0]],[bottle,[1,1,0,0,0]],[box,[.5,0,0,0,0]]]);
const lidAngle=[-1.85,-1.5,0,0,0];

/* floating tags for scene 1 */
const tags=[[passport,'Passport','Expires 20 Jan 2027',-1],[milk,'Milk','Expires 8 Dec',-.85],[laptop,'Laptop','Warranty to 30 Mar',-.75],[bottle,'Cough syrup','Medicine cabinet',-.85]].map(([o,a,b,dy])=>{
  const e=el('div','tag'); e.append(el('b','',a),document.createTextNode(b)); $('#labels').append(e); return {o,e,dy};
});

let W=0,H=0,narrow=false;
function size(){
  const s=$('#stage'); W=s.clientWidth; H=s.clientHeight; narrow=W<=820;
  renderer.setSize(W,H,false); cam.aspect=W/H;
  const halfTan=Math.tan(15*Math.PI/180);
  /* fit a region about 6 units wide and 6.2 tall into the free area */
  const fw=narrow?W:W*.56, fh=narrow?H*.48:H*.86;
  const dist=Math.max(6.2*H/(2*halfTan*fh), 6.2*W/(2*halfTan*cam.aspect*fw));
  cam.position.set(0,dist*.14,dist); cam.lookAt(0,0,0);
  if(narrow) cam.setViewOffset(W,H,0,H*.5-(64+H*.24),W,H);
  else cam.setViewOffset(W,H,-W*.21,-H*.03,W,H);
  cam.updateProjectionMatrix();
}
new ResizeObserver(size).observe($('#stage')); size();

let mx=0,my=0,p=target,seen=true,prev=performance.now();
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
new IntersectionObserver(e=>seen=e[0].isIntersecting).observe($('#story'));
const v=new T.Vector3(), cOn=lin('#c93a26'), start=performance.now();
function frame(now){
  requestAnimationFrame(frame); if(!seen)return;
  const t=still?0:now/1000;
  const dt=Math.min(.25,(now-prev)/1000); prev=now;
  p=still?target:lerp(p,target,1-Math.exp(-dt*7)); if(Math.abs(p-target)<.0005)p=target;
  const i=Math.min(3,Math.floor(p)), f=p-i;
  const intro=still?1:ease(clamp((now-start)/1400));
  for(const [o,k] of K){
    const a=k[i], b=k[i+1], q=a.map((x,n)=>lerp(x,b[n],f));
    /* lift moving things over the shelves */
    if(o===box||o===passport){const arc=i===2?Math.sin(f*Math.PI):0;q[1]+=arc*1.1;q[2]+=arc*2}
    if(o===passport&&i===1){q[1]+=Math.sin(f*Math.PI)*1.4;q[2]+=Math.sin(f*Math.PI)*1.2}
    const fl=floaty.get(o), amt=fl?clamp(1.4-p)+(fl[4]?clamp(p-3):0):0;
    o.position.set(q[0],q[1]+(fl?Math.sin(t*1.1+k[0][0]*2)*.09*amt*fl[0]:0),q[2]);
    o.rotation.set(q[3],q[4]+(fl?Math.sin(t*.7+k[0][1])*.12*amt*fl[1]:0),q[5]);
    const s=q[6]*(o===box?1:lerp(.3,1,intro)); o.scale.setScalar(Math.max(s,.0001)); o.visible=s>.02;
  }
  lid.rotation.x=lerp(lidAngle[i],lidAngle[i+1],i===1?ease(clamp((f-.6)/.4)):f)*intro;
  world.rotation.y=lerp(world.rotation.y,still?0:mx*.28,.05);
  world.rotation.x=lerp(world.rotation.x,still?0:my*.1,.05);
  floor.material.opacity=.16*clamp(4-p);
  const left=Math.round(90*(1-cd));
  const col=left===0?'#c93a26':left<7?'#e8701a':left<=30?'#f2ab1d':'#7f9a2c';
  dots.forEach((d,n)=>{const on=n>=90-left||left===0; d.material.color.set(on?col:'#8f7b6c'); d.scale.setScalar(on?1:.5)});
  renderer.render(scene,cam);
  const show=clamp(1-Math.abs(p-1)*3.5);
  for(const g of tags){
    g.e.style.opacity=show; if(!show)continue;
    g.o.getWorldPosition(v); v.y+=g.dy; v.project(cam);
    const x=clamp((v.x+1)/2*W-g.e.offsetWidth/2,8,W-g.e.offsetWidth-8);
    g.e.style.transform=`translate(${x}px,${(1-v.y)/2*H}px)`;
  }
}
requestAnimationFrame(frame);
})();
