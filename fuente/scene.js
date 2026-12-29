// ===== mundo 3D: 1 unidad = 1 km, x este, z sur, altura exagerada x2 =====
const LON0=-70.88,LAT0=-33.485,KX=Math.cos(33.485*Math.PI/180)*111.32,KZ=110.9,EX=2;
const wx=lon=>(lon-LON0)*KX, wz=lat=>-(lat-LAT0)*KZ;
const small=Math.min(innerWidth,innerHeight)<620, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const b16=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Uint16Array(u.buffer)};
const hB=b16(GEO.hB),hP=b16(GEO.hP);
function samp(h,n,B,lon,lat){const x=(lon-B[0])/(B[2]-B[0])*(n[0]-1),y=(B[3]-lat)/(B[3]-B[1])*(n[1]-1);
 const i=Math.max(0,Math.min(n[0]-2,Math.floor(x))),j=Math.max(0,Math.min(n[1]-2,Math.floor(y))),u=Math.max(0,Math.min(1,x-i)),v=Math.max(0,Math.min(1,y-j)),k=j*n[0]+i;
 const a=h[k]*(1-u)+h[k+1]*u,b=h[k+n[0]]*(1-u)+h[k+n[0]+1]*u;return Math.max(0,(a*(1-v)+b*v)/10-100)}
const inP=(lon,lat)=>lon>GEO.P[0]&&lon<GEO.P[2]&&lat>GEO.P[1]&&lat<GEO.P[3];
const hAt=(lon,lat)=>inP(lon,lat)?samp(hP,GEO.np,GEO.P,lon,lat):samp(hB,GEO.nb,GEO.B,lon,lat);
const wy=(lon,lat)=>hAt(lon,lat)/1000*EX;
const V3=(x,y,z)=>new THREE.Vector3(x,y,z), at=(lon,lat,up=0)=>V3(wx(lon),wy(lon,lat)+up,wz(lat));

let R,scene,cam,cv,OK=true;
const U={t:{value:0},dim:{value:1},snow:{value:4.3*EX},fogD:{value:210}};
const SKY=new THREE.Color('#1a1512');
function initGL(){
 cv=document.getElementById('gl');
 try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){OK=false;document.body.classList.add('nogl');return}
 R.setPixelRatio(Math.min(devicePixelRatio,small?1.6:1.75));R.setClearColor(SKY);
 scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(38,1,.3,700);
 scene.add(new THREE.HemisphereLight('#f2ead9','#5a4a3c',.52));const s=new THREE.DirectionalLight('#fff1d8',.62);s.position.set(-6,12,-4);scene.add(s);
 const s2=new THREE.DirectionalLight('#a9c4d8',.25);s2.position.set(6,5,9);scene.add(s2);
 terrain(hB,GEO.nb,GEO.B,GEO.tB,small?2:1,true);terrain(hP,GEO.np,GEO.P,GEO.tP,small?2:1,false);
 rivers();posts();diorama();
}
function terrain(h,n,B,tex,st,base){
 const w=Math.floor((n[0]-1)/st)+1,d=Math.floor((n[1]-1)/st)+1,N0=w*d,pos=new Float32Array((N0+(base?2*(w+d)*1:0))*3),uv=new Float32Array(pos.length/3*2),sh=new Float32Array(pos.length/3);
 const lonA=i=>B[0]+(B[2]-B[0])*i*st/(n[0]-1),latA=j=>B[3]-(B[3]-B[1])*j*st/(n[1]-1);
 for(let j=0;j<d;j++)for(let i=0;i<w;i++){const k=j*w+i,lo=lonA(i),la=latA(j);let m=Math.max(0,h[j*st*n[0]+i*st]/10-100);
  if(!base){const e=Math.min(i,j,w-1-i,d-1-j);if(e<8){const q=e/8;m=m*q+samp(hB,GEO.nb,GEO.B,lo,la)*(1-q)}}
  pos[k*3]=wx(lo);pos[k*3+1]=m/1000*EX;pos[k*3+2]=wz(la);uv[k*2]=(lo-B[0])/(B[2]-B[0]);uv[k*2+1]=(la-B[1])/(B[3]-B[1])}
 const L=V3(-.45,.62,-.5).normalize(),dx=(pos[3]-pos[0]),dz=(pos[w*3+2]-pos[2]);
 for(let j=0;j<d;j++)for(let i=0;i<w;i++){const k=j*w+i,y=(a,b)=>pos[(Math.max(0,Math.min(d-1,b))*w+Math.max(0,Math.min(w-1,a)))*3+1];
  let nx=-(y(i+1,j)-y(i-1,j))/(2*dx),nz=-(y(i,j+1)-y(i,j-1))/(2*dz);const l=Math.hypot(nx,1,nz);sh[k]=.42+.78*Math.max(0,(nx*L.x+L.y+nz*L.z)/l)}
 const idx=[];const push=(a,b,c)=>idx.push(a,b,c);
 for(let j=0;j<d-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i;push(a,a+w,a+1);push(a+1,a+w,a+w+1)}
 if(base){let q=N0;const ring=[];for(let i=0;i<w;i++)ring.push(i);for(let j=1;j<d;j++)ring.push(j*w+w-1);for(let i=w-2;i>=0;i--)ring.push((d-1)*w+i);for(let j=d-2;j>0;j--)ring.push(j*w);
  const s0=q;ring.forEach(k=>{pos[q*3]=pos[k*3];pos[q*3+1]=-2.2;pos[q*3+2]=pos[k*3+2];uv[q*2]=uv[k*2];uv[q*2+1]=uv[k*2+1];sh[q]=-1;q++});
  for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],c=s0+i,e=s0+(i+1)%ring.length;push(a,b,c);push(b,e,c)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('sh',new THREE.BufferAttribute(sh,1));g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx),1));
 const im=new Image(),tx=new THREE.Texture(im);im.onload=()=>{tx.needsUpdate=true;dirty=9};im.src='data:image/jpeg;base64,'+tex;tx.anisotropy=8;tx.generateMipmaps=true;tx.minFilter=THREE.LinearMipmapLinearFilter;
 const P=GEO.P,m=.004,mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{map:{value:tx},dim:U.dim,snow:U.snow,fogD:U.fogD,sky:{value:SKY},cut:{value:base?new THREE.Vector4(wx(P[0]+m),wx(P[2]-m),wz(P[3]-m),wz(P[1]+m)):new THREE.Vector4(0,0,0,0)}},
 vertexShader:`attribute float sh;varying vec2 vu;varying float vs;varying vec3 vp;varying float vd;void main(){vu=uv;vs=sh;vp=position;vec4 m=modelViewMatrix*vec4(position,1.);vd=length(m.xyz);gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform sampler2D map;uniform float dim,snow,fogD;uniform vec3 sky;uniform vec4 cut;varying vec2 vu;varying float vs;varying vec3 vp;varying float vd;
 float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
 void main(){if(cut.y>cut.x&&vp.x>cut.x&&vp.x<cut.y&&vp.z>cut.z&&vp.z<cut.w&&vs>=0.)discard;
 vec3 c=texture2D(map,vu).rgb;c=pow(c,vec3(.86))*1.5;c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.92)*vec3(1.05,1.,.93);float s=max(vs,0.);
 float w=smoothstep(-.35,.45,vp.y-snow+(ns(vp.xz*2.2)-.5)*1.1+(s-.85)*.35);c=mix(c,vec3(.93,.95,.98),w*.88);c*=s;
 if(vs<0.)c=vec3(.0);float sk=smoothstep(.02,-.05,vp.y);if(vp.y<-.02)c=mix(vec3(.24,.19,.15),vec3(.13,.1,.08),clamp(-vp.y/2.2,0.,1.));
 c=mix(c,sky,smoothstep(fogD*.45,fogD,vd)*.85);gl_FragColor=vec4(c*dim,1.);}`});
 const me=new THREE.Mesh(g,mat);me.frustumCulled=false;scene.add(me);return me}

// ---- ríos ----
let MAIN=[],KMTOT=0,rTex,rDat=new Uint8Array(512*4);
const cumKm=[];
function kmPoint(km){let i=1;while(i<cumKm.length-1&&cumKm[i]<km)i++;const f=Math.max(0,Math.min(1,(km-cumKm[i-1])/(cumKm[i]-cumKm[i-1]||1))),a=GEO.main[i-1],b=GEO.main[i];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}
GEO.main.forEach((p,i)=>{if(i){const q=GEO.main[i-1];KMTOT+=Math.hypot((p[0]-q[0])*KX,(p[1]-q[1])*KZ)}cumKm.push(KMTOT)});
function ribbon(pts,mat,step){ // pts [lon,lat], remuestreo
 const P=[],K=[];let acc=0;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=Math.hypot((b[0]-a[0])*KX,(b[1]-a[1])*KZ),n=Math.max(1,Math.ceil(L/step));for(let k=(i>1?1:0);k<=n;k++){const f=k/n,lo=a[0]+(b[0]-a[0])*f,la=a[1]+(b[1]-a[1])*f;P.push(at(lo,la,.02));K.push(acc+L*f)}acc+=L}
 for(let r=0;r<2;r++)for(let i=1;i<P.length-1;i++)P[i].y=Math.max(P[i].y,(P[i-1].y+P[i+1].y)/2);
 const n=P.length,po=new Float32Array(n*6),nr=new Float32Array(n*6),km=new Float32Array(n*2),sd=new Float32Array(n*2),ix=[];
 for(let i=0;i<n;i++){const W=step<.2?9:3,a=P[Math.max(0,i-W)],b=P[Math.min(n-1,i+W)];let dx=b.x-a.x,dz=b.z-a.z;const l=Math.hypot(dx,dz)||1;for(let s=0;s<2;s++){const k=i*2+s;po.set([P[i].x,P[i].y,P[i].z],k*3);nr.set([-dz/l,0,dx/l],k*3);km[k]=K[i];sd[k]=s?1:-1}if(i<n-1){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(po,3));g.setAttribute('nr',new THREE.BufferAttribute(nr,3));g.setAttribute('km',new THREE.BufferAttribute(km,1));g.setAttribute('sd',new THREE.BufferAttribute(sd,1));g.setIndex(ix);
 const m=new THREE.Mesh(g,mat);m.frustumCulled=false;scene.add(m);return m}
const RV=`attribute vec3 nr;attribute float km,sd;uniform float wid;varying float vk,vs,vd;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float d=length(m.xyz);vd=d;float w=clamp(d*.0058,.05,.62)*wid;vec4 p=modelViewMatrix*vec4(position+nr*sd*w,1.);vec4 c=projectionMatrix*p;vec4 q=p;q.xyz*=1.-min(.05,(.35+d*.012)/d);vec4 e=projectionMatrix*q;gl_Position=vec4(c.xy,e.z/e.w*c.w,c.w);vk=km;vs=sd;}`;
let rivMat,trbMat;
function rivers(){
 rTex=new THREE.DataTexture(rDat,512,1,THREE.RGBAFormat);rTex.magFilter=rTex.minFilter=THREE.LinearFilter;
 rivMat=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,uniforms:{t:U.t,dim:U.dim,wid:{value:1},tx:{value:rTex},tot:{value:KMTOT}},vertexShader:RV,
 fragmentShader:`uniform float t,dim,tot;uniform sampler2D tx;varying float vk,vs,vd;void main(){vec4 c=texture2D(tx,vec2(vk/tot,.5));float e=abs(vs);float f=clamp(vd*.03,.5,6.);float st=.5+.5*sin(vk*6.283/f*1.4-t*3.2);st=pow(st,6.);vec3 k=c.rgb*(1.+.38*st*(1.-e));float a=1.;if(c.a<.7){float h=step(.5,fract(vk/f*1.1));a=mix(.18,.95,h);}k=mix(k,vec3(.08,.06,.05),smoothstep(.8,1.,e)*.45*smoothstep(110.,40.,vd));gl_FragColor=vec4(k*mix(1.,dim,.7),a);}`});
 trbMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{dim:U.dim,wid:{value:.5}},vertexShader:RV,fragmentShader:`uniform float dim;varying float vs;void main(){gl_FragColor=vec4(vec3(.5,.62,.68)*dim,.8*(1.-smoothstep(.7,1.,abs(vs))));}`});
 for(const k in GEO.other)GEO.other[k].forEach(p=>p.length>1&&ribbon(p,trbMat,.25));
 ribbon(GEO.main,rivMat,.1).renderOrder=2}
const STA=[['SF-VTO',5.5,'Río San Francisco'],['SF-AYL',22.8,'San Francisco, antes de juntarse'],['RM-LA',34,'Los Almendros'],['QN',62.4,'Quinta Normal']];
const staMesh={};
function posts(){STA.forEach(s=>{const p=kmPoint(s[1]),b=at(p[0],p[1]);const g=new THREE.Group();g.position.copy(b);const l=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.6,6),new THREE.MeshBasicMaterial({color:'#efe6d8'}));l.position.y=.8;const m=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),new THREE.MeshBasicMaterial({color:'#efe6d8'}));m.position.y=1.7;g.add(l,m);scene.add(g);staMesh[s[0]]={g,m}})}

// ---- maqueta del rebalse ----
const DIO={g:null,k:0,lab:[],flow:{},st:null},MINA=[-70.3285,-33.169],DS=1.45;
const sst=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function gy(x,z){const s=sst(5.4,-5,x),back=1-.62*sst(-.6,2.6,z);let y=.12+2.3*s*back+.10*Math.sin(x*2.3+z*1.7)*s+.07*Math.sin(z*4.1-x);
 const rz=2.35+.22*Math.sin(x*.9);const c=Math.exp(-Math.pow((z-rz)/.42,2));return y*(1-c)+(.04+.62*s)*c}
function diorama(){
 const G=DIO.g=new THREE.Group();const b=at(...MINA);G.position.set(b.x,b.y+9.5,b.z);scene.add(G);
 const M=(c,o={})=>new THREE.MeshLambertMaterial({color:c,flatShading:true,...o}),add=(m,x,y,z,p=G)=>{m.position.set(x,y,z);p.add(m);return m};
 // terreno
 const W=10.8,D=7,nx=90,nz=58,po=[],co=[],ix=[],c1=new THREE.Color('#7d6a55'),c2=new THREE.Color('#a18c70'),c3=new THREE.Color('#6d5b49'),cc=new THREE.Color();
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=-W/2+W*i/nx,z=-D/2+D*j/nz,y=gy(x,z);po.push(x,y,z);const s=Math.abs(gy(x+.1,z)-y)+Math.abs(gy(x,z+.1)-y);cc.copy(c2).lerp(c1,Math.min(1,s*7)).lerp(c3,.25*(.5+.5*Math.sin(x*7.3+z*5.1)));co.push(cc.r,cc.g,cc.b)}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(po,3));g.setAttribute('color',new THREE.Float32BufferAttribute(co,3));g.setIndex(ix);g=g.toNonIndexed();g.computeVertexNormals();G.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true})));
 // costados
 const sp=[],side=(x0,z0,x1,z1,n)=>{for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,xa=x0+(x1-x0)*a,za=z0+(z1-z0)*a,xb=x0+(x1-x0)*b,zb=z0+(z1-z0)*b,ya=gy(xa,za),yb=gy(xb,zb);sp.push(xa,ya,za,xa,-.7,za,xb,yb,zb,xb,yb,zb,xa,-.7,za,xb,-.7,zb)}};
 side(-W/2,D/2,W/2,D/2,60);side(W/2,D/2,W/2,-D/2,40);side(W/2,-D/2,-W/2,-D/2,60);side(-W/2,-D/2,-W/2,D/2,40);
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));sg.computeVertexNormals();G.add(new THREE.Mesh(sg,new THREE.MeshLambertMaterial({color:'#4b3c30',side:THREE.DoubleSide})));
 add(new THREE.Mesh(new THREE.BoxGeometry(W,.12,D),M('#2c231c')),0,-.76,0);
 const L=(id,x,y,z,n,fn)=>DIO.lab.push({id,p:V3(x,y,z),n,fn});
 // botadero escalonado
 const bot=new THREE.Group();add(bot,-3.55,gy(-3.55,-.7)-.35,-.75);
 [[1.65,1.95,.62,'#7b6b5b',0],[1.22,1.5,.55,'#86755f',.58],[.8,1.06,.5,'#917f67',1.1]].forEach(([a,b,h,c,y])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,11),M(c));m.scale.z=.95;add(m,0,y+h/2,0,bot)});
 const sm=M('#f3f6f8',{transparent:true});DIO.snow=[[1.68,.63],[1.25,1.14],[.83,1.62]].map(([r,y])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r*.97,r*1.03,.12,11),sm);m.scale.z=.95;return add(m,0,y+.02,0,bot)});
 L('bot',-3.55,gy(-3.55,-.7)+1.75,-.75,'Botadero San Francisco',s=>s.sn>.6?'mucha nieve derritiéndose sobre roca con ácido':'roca regada con ácido para sacar cobre');
 // piscinas
 const wm=new THREE.MeshLambertMaterial({color:'#1b7d73',emissive:'#083832'}),box=(x,z,w,d,h,c,top)=>{const y=Math.max(gy(x,z),gy(x+w/2,z+d/2),gy(x-w/2,z-d/2))+.04,q=new THREE.Group();add(q,x,y,z);const t=.06,wl=(w2,d2,X,Z)=>add(new THREE.Mesh(new THREE.BoxGeometry(w2,h+1,d2),M(c)),X,h/2-.5,Z,q);wl(w,t,0,-d/2);wl(w,t,0,d/2);wl(t,d,-w/2,0);wl(t,d,w/2,0);add(new THREE.Mesh(new THREE.BoxGeometry(w,1,d),M('#3b3129')),0,-.5,0,q);const wa=add(new THREE.Mesh(new THREE.BoxGeometry(w-t,1,d-t),wm),0,0,0,q);return{q,wa,h,y,lv:v=>{const k=Math.max(.02,v)*h;wa.scale.y=k;wa.position.y=k/2}}};
 DIO.p2=box(-1.15,-1.75,1.15,.85,.5,'#cfc4b2');DIO.p3=box(-1.15,-.55,1.15,.85,.5,'#cfc4b2');
 L('p2',-1.15,DIO.p2.y+.75,-1.75,'Piscina N.º 2',s=>Math.round(s.p2*100)+'% llena (normal 50%)');L('p3',-1.15,DIO.p3.y+.72,-.55,'Piscina N.º 3',s=>Math.round(s.p3*100)+'% llena (normal: vacía)');
 const py=gy(-2,.85)+.3,ghost=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.1,.45,.8)),new THREE.LineDashedMaterial({color:'#ffd9c0',dashSize:.09,gapSize:.07}));ghost.computeLineDistances();add(ghost,-2.15,py,.85);DIO.ghost=ghost;DIO.p1=box(-2.15,.85,1.1,.8,.45,'#cfc4b2');
 L('p1',-2.15,py+.5,.85,'Piscina N.º 1',s=>s.p1>.95?'una de las tres exigidas':s.p1>.8?'se puede tapar si se construye otra':s.p1>.5?'la taparon entre 2023 y 2026, sin hacer otra':'tapada y sin reemplazo: quedan 2 de 3');
 // muro cortafuga
 const cx=.35,cz=.75,cy=gy(cx,cz);const wall=add(new THREE.Mesh(new THREE.BoxGeometry(.2,1.5,1.5),M('#d8cdbb')),cx+.62,cy-.02,cz);DIO.cut=box(cx,cz,1.15,1.4,.62,'#b9ac98');DIO.wallTop=DIO.cut.y+.62;
 wall.position.y=DIO.wallTop-.75+.03;L('cu',cx+.4,DIO.wallTop+.32,cz,'Muro cortafuga (Cut Off)',s=>s.cu>1?'rebalsando hacia el río':s.cu>.7?'casi lleno':'última barrera antes del río');
 // bombas
 DIO.pump=[0,1,2].map(i=>add(new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,.34,12),M('#e0925f')),-.42,gy(-.42,1.75)+.2,1.45+i*.32));L('pu',-.42,gy(-.42,1.7)+.62,1.8,'Bombas de retorno',s=>s.pu>.5?'funcionando':'detenidas por la falla eléctrica');
 // plantas
 const cas=(x,z,w,d,h,c,r)=>{const y=gy(x,z);add(new THREE.Mesh(new THREE.BoxGeometry(w,h+.4,d),M(c)),x,y+h/2-.1,z);add(new THREE.Mesh(new THREE.BoxGeometry(w+.08,.07,d+.08),M(r)),x,y+h+.12,z);return y+h};
 const yc=cas(.65,-2.75,1.25,.62,.42,'#b7a48e','#7d5b45');L('cat',.65,yc+.4,-2.75,'Planta de cátodos',()=>'saca el cobre de la solución');
 const yn=cas(1.75,-1.35,.95,.75,.48,'#c8bda9','#5d6a72');L('ne',1.75,yn+.95,-1.35,'Planta de neutralización',s=>s.l1+s.l2<.5?'sin cal: el ácido sale sin tratar':s.l1<.5?'una sola línea de cal (exigen dos)':s.l2<.5?'una línea detenida':'dos líneas de cal');
 DIO.silo=[0,1].map(i=>{const q=new THREE.Group();add(q,1.5+i*.5,yn+.1,-1.35);add(new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.6,14),M('#efe9dc')),0,.35,0,q);add(new THREE.Mesh(new THREE.ConeGeometry(.17,.16,14),M('#efe9dc')),0,.73,0,q);return q.children});
 const ky=gy(3,-.55);DIO.clar=add(new THREE.Mesh(new THREE.CylinderGeometry(.62,.55,.5,28),M('#cfc4b2')),3,ky+.18,-.55);DIO.clw=add(new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.06,28),new THREE.MeshLambertMaterial({color:'#9c9262',emissive:'#2a2611'})),3,ky+.42,-.55);
 DIO.crack=add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(.1,.24,.6),V3(.2,.08,.6),V3(.06,-.05,.6),V3(.17,-.22,.57)]),16,.022,5),new THREE.MeshBasicMaterial({color:'#ff6b3d'})),3,ky+.18,-.55);
 L('cl',3,ky+.85,-.55,'Clarificador',s=>s.cl<.5?'roto: el agua tratada se va al río':'separa el lodo del agua tratada');
 DIO.emb=box(3.4,-2.6,1.3,.8,.35,'#9c8f7d');DIO.emb.lv(.75);L('em',3.4,DIO.emb.y+.65,-2.6,'Embalse Los Bronces',()=>'recibe el agua tratada para reusarla');
 // tranque
 const ty=gy(4.35,1);DIO.pc=box(4.35,1,1.3,1.25,.6,'#a08e76');L('pc',4.35,DIO.pc.y+.9,1,'Tranque Pérez Caldera',s=>Math.abs(s.pc-.87)<.005?'87% lleno, según el Gobierno':s.pc>.9?'a un metro de rebalsar':s.pc>.3?'recibe ácido sin tratar':'depósito antiguo de relaves');
 L('rio',2.2,.5,2.45,'Río San Francisco',s=>/[hijk]/.test(s.f)?'recibe la descarga y la lleva al Mapocho':'baja hacia el Mapocho');
 // río
 const rc=[];for(let i=0;i<=24;i++){const x=-5.4+10.8*i/24,z=2.35+.22*Math.sin(x*.9);rc.push(V3(x,gy(x,z)+.05,z))}
 DIO.rmat=new THREE.ShaderMaterial({uniforms:{t:U.t,c0:{value:new THREE.Color('#7f9aa3')},c1:{value:new THREE.Color('#7f9aa3')},x0:{value:.6}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float t,x0;uniform vec3 c0,c1;varying vec2 u;void main(){float s=pow(.5+.5*sin(u.x*70.-t*3.),6.);vec3 c=mix(c0,c1,smoothstep(x0-.04,x0+.05,u.x));gl_FragColor=vec4(c*(.92+.3*s),1.);}`});
 const rm=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rc),120,.2,8),DIO.rmat);rm.scale.y=1;G.add(rm);
 // flujos
 const F=(id,c,r,pts,arc=.5)=>{const v=pts.map(p=>V3(p[0],p.length>2?p[2]:gy(p[0],p[1])+.12,p[1]));const cu=new THREE.CatmullRomCurve3(v,false,'catmullrom',arc),ln=cu.getLength(),m=new THREE.Mesh(new THREE.TubeGeometry(cu,70,r,8),new THREE.ShaderMaterial({transparent:true,uniforms:{t:U.t,c:{value:new THREE.Color(c)},on:{value:0},n:{value:ln*2.6}},vertexShader:`varying vec2 u;varying float l;void main(){u=uv;l=.72+.28*normalize(normalMatrix*normal).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float t,on,n;uniform vec3 c;varying vec2 u;varying float l;void main(){float d=smoothstep(.35,.5,abs(fract(u.x*n-t*1.3)-.5)*2.);gl_FragColor=vec4(c*l*mix(.62,1.35,d),on);}`}));G.add(m);DIO.flow[id]=m};
 const AC='#22b3a3',NE='#cdbf72',RE='#8fb7d6',p2=DIO.p2.y+.55,p3=DIO.p3.y+.55,ct=DIO.wallTop;
 F('a',AC,.05,[[-2.3,-1.25],[-1.8,-1.4],[-1.3,-1.6,p2]]);
 F('b',AC,.05,[[-.7,-1.8,p2],[0,-2.5,p2+.12],[.3,-2.65,yc]]);
 F('c',RE,.05,[[.2,-2.95,yc],[-1.4,-3.05,p2+.55],[-3,-2.3,gy(-3,-2.3)+1.4],[-3.5,-1.1,gy(-3.5,-.7)+1.5]]);
 F('d',AC,.05,[[-.7,-.7,p3],[.5,-1.15,p3+.12],[1.3,-1.3,yn]]);
 F('e',NE,.05,[[2.2,-1.3,yn],[2.8,-.8,ky+.6],[3.1,-1.3,ky+.6],[3.3,-2.2,DIO.emb.y+.42]]);
 F('g',AC,.05,[[-.6,-.35,p3],[1.2,.05,gy(1.2,0)+.45],[3,.45,gy(3,.45)+.4],[4,.8,DIO.pc.y+.65]]);
 const rx=1.75,rz=2.35+.22*Math.sin(rx*.9);
 F('h',AC,.15,[[.75,cz,ct+.02],[1.15,cz+.05,ct+.02],[1.3,cz+.3],[1.5,1.6],[rx,rz-.12]]);
 F('i',NE,.11,[[3.1,-.05,ky+.35],[3.15,.25,gy(3.15,.3)+.15],[3,1.1],[2.95,1.8],[3.05,2.3]]);
 F('j',AC,.06,[[4.5,1.6,DIO.pc.y+.4],[4.6,1.8,gy(4.6,1.8)+.2],[4.65,2.2]]);
 F('k',NE,.07,[[3.75,-2.2,DIO.emb.y+.3],[4.9,-1.4],[5.15,0],[5.2,1.4],[5.15,2.15]]);
 // guía al lugar real
 const gl=[],gpt=V3(0,-9.4/1,0);[[-W/2,-D/2],[W/2,-D/2],[W/2,D/2],[-W/2,D/2]].forEach(([x,z])=>{gl.push(x,-.8,z,0,-9.3/DS,0)});const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(gl,3));G.add(new THREE.LineSegments(gg,new THREE.LineBasicMaterial({color:'#efe6d8',transparent:true,opacity:.35})));
 const ri=new THREE.Mesh(new THREE.RingGeometry(.35,.45,40),new THREE.MeshBasicMaterial({color:'#e0925f',side:THREE.DoubleSide,transparent:true,opacity:.95,depthTest:false}));ri.rotation.x=-Math.PI/2;ri.position.copy(b).y+=.12;scene.add(ri);DIO.ring=ri;
}
const mix=(a,b,f)=>a+(b-a)*f;
function dioSet(a,b,f,colR){DIO.st=f<.5?a:b;if(!OK)return;const q=k=>mix(a[k],b[k],f);
 DIO.snow.forEach((m,i)=>{const s=q('sn');m.visible=s>.24-.1*i;m.scale.y=.4+s*2.4;m.material.opacity=1});
 DIO.p2.lv(q('p2'));DIO.p3.lv(q('p3'));DIO.cut.lv(Math.min(1.02,q('cu')));DIO.pc.lv(q('pc'));
 const p1=q('p1')>.5;DIO.p1.q.visible=p1;DIO.p1.lv(.5);DIO.ghost.visible=!p1;
 DIO.pump.forEach(m=>m.material.color.set(q('pu')>.5?'#4fbfae':'#e2572f'));
 DIO.silo.forEach((s,i)=>s.forEach(m=>m.material.color.set(q(i?'l2':'l1')>.5?'#efe9dc':'#e2572f')));
 DIO.crack.visible=q('cl')<.5;DIO.clw.position.y=DIO.clar.position.y+(q('cl')<.5?.12:.24);
 for(const k in DIO.flow){const on=mix(+a.f.includes(k),+b.f.includes(k),f),m=DIO.flow[k];m.visible=on>.02;m.material.uniforms.on.value=on}
 const s=DIO.st.f,U1=DIO.rmat.uniforms,o=/h/.test(s)?['#35cdbb',.63]:/i/.test(s)?['#d6c97c',.76]:/k|j/.test(s)?['#b9bb8f',.95]:['#7f9aa3',.6];U1.c1.value.set(o[0]);U1.x0.value=o[1]}

// ---- cámara ----
const VW={cuenca:[-70.86,-33.50,88,-28,34],mina:[-70.315,-33.168,23,-22,40],pc:[-70.335,-33.215,9,-60,33],march:[-70.355,-33.28,14,-40,30],alm:[-70.44,-33.365,13,-62,27],valle:[-70.41,-33.31,37,-24,40],stgo:[-70.60,-33.42,30,-58,36],mar:[-71.45,-33.68,58,-118,30],riego:[-70.70,-33.49,88,-25,50],colina:[-70.62,-33.14,42,-22,38]};
const C={x:0,y:0,z:0,r:60,az:0,el:35},Ct={...C};let dirty=9,dioT=0;
const ajuste=()=>{const W=innerWidth>=880,h=cv.clientHeight,w=W?cv.clientWidth-LP-RP:cv.clientWidth,f=W?h-356:h-70;return Math.max(.92,.871*h/w,.565*h/f)};
function view(v,cut){let o;if(v==='dio'){dioT=1;if(!OK)return;const p=DIO.g.position;o={x:p.x+.5,y:p.y+.9,z:p.z+.3,r:26*ajuste(),az:14,el:36}}else{dioT=0;const a=VW[v]||VW.cuenca;o={x:wx(a[0]),y:wy(a[0],a[1])*.8,z:wz(a[1]),r:a[2]*Math.max(1,Math.min(1.6,ajuste())),az:a[3],el:a[4]}}
 while(o.az-C.az>180)o.az-=360;while(o.az-C.az<-180)o.az+=360;Object.assign(Ct,o);if(cut||calm){Object.assign(C,Ct);DIO.k=dioT;encuadra()}dirty=9}
function resize(){if(!OK)return;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;LP=innerWidth<=1180?310:400;RP=innerWidth<=1180?236:300;encuadra();dirty=9}
// En la vista Planta, el modelo baja un poco para quedar al centro entre los botones de arriba y los de abajo.
function encuadra(){const w=cv.clientWidth,h=cv.clientHeight;if(innerWidth>=880)cam.setViewOffset(w,h,-(LP-RP)/2,6-DIO.k*(h<900?40:26),w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()}
let LP=400,RP=300;
function controls(){const P=new Map();let d0=0,m0=null;
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);stop();d0=0});
 cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];P.set(e.pointerId,[e.clientX,e.clientY]);
  const pan=(x,y)=>{const k=Ct.r*.0013,a=Ct.az*Math.PI/180;Ct.x-=(Math.cos(a)*x+Math.sin(a)*y)*k;Ct.z-=(-Math.sin(a)*x+Math.cos(a)*y)*k;Ct.x=Math.max(-80,Math.min(80,Ct.x));Ct.z=Math.max(-55,Math.min(55,Ct.z))};
  if(P.size===1){if(e.buttons&2||e.shiftKey)pan(dx,dy);else{Ct.az-=dx*.28;Ct.el=Math.max(8,Math.min(85,Ct.el+dy*.22))}}
  else{const v=[...P.values()],d=Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]);if(d0)zoom(d0/d);d0=d;pan(dx/2,dy/2)}dirty=9});
 const up=e=>{P.delete(e.pointerId);d0=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.0016))},{passive:false})}
function zoom(f){Ct.r=Math.max(5,Math.min(150,Ct.r*f));dirty=9}
