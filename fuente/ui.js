// ===== PARA ACTUALIZAR: si vuelve a haber descarga, poner el caudal en litros por segundo y desde cuándo.
// El botón «Ahora» suma en vivo desde esa hora.
// Si no hay acuerdo sobre si paró, «disputa» reemplaza el mensaje. Vaciarla cuando se aclare.
const AHORA={caudal:0,desde:'2026-12-20T23:51',dato:'2026-12-30T14:23',nota:'Dato de la empresa, compatible con el sensor de la DGA.',
disputa:'<b>Al 30 de diciembre, el Gobierno dice que la filtración de ácido paró.</b> Salía cerca de 1 litro por segundo desde los diques. No se encontró una medición que lo confirme, y el 28 la SMA decía que seguía. El contador no la suma.'};
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const T=d=>+new Date(d.length>10?d:d+'T00:00'),TS=EV.map(e=>T(e.d)),NE=EV.length;
const nf=(v,d=0)=>v.toLocaleString('es-CL',{minimumFractionDigits:d,maximumFractionDigits:d});
// estados de la maqueta, arrastrados al evento siguiente
let lastO=EV[0].o;const OS=EV.map(e=>lastO=e.o||lastO);
let pos=INI,cur=INI,playing=false,speed=1,seen=false,tw=null,hold=0,now=false,cerca=0;
const dateAt=p=>{const i=Math.min(NE-1,Math.floor(p)),f=p-i;return i>=NE-1?TS[NE-1]:TS[i]+(TS[i+1]-TS[i])*f};
// ---- litros ----
const L0=T(LIT.t0),R0=T('2026-11-25T03:40'),R1=T('2026-11-25T06:50'),litAt=(a,t)=>{const h=(t-L0)/36e5;if(t<=R0)return 0;if(t<R1)return a[9]/100*(t-R0)/(R1-R0);if(h<9)return a[9]/100;const i=Math.floor(h);if(i>=a.length-1)return a[a.length-1]/100;return(a[i]+(a[i+1]-a[i])*(h-i))/100}; // millones de litros
const rate=t=>t>=R0&&t<R1?745:t<T('2026-11-27T21:59')?0:Math.max(0,(litAt(LIT.c,t+18e5)-litAt(LIT.c,t-18e5))*1e6/3600);
// ---- manganeso en el río (mg/L totales), Los Almendros ----
const HR={'03':'11:22','04':'11:04','05':'10:53','06':'10:46','09':'11:42',10:'10:43',11:'11:04',12:'13:51',13:'10:49',14:'10:01',15:'11:26',16:'10:35',17:'10:26',18:'12:26',19:'10:44',20:'10:06',21:'10:59',22:'10:13',23:'11:35',24:'09:39',25:'09:56',26:'11:55',27:'10:57',28:'09:23'};
const LK=Object.keys(LAB).filter(k=>LAB[k]['RM-LA']).sort(),LT=LK.map(k=>T(`2026-12-${k}T${HR[k]}`));
const kn=(pt,ext)=>LK.filter(k=>LAB[k][pt]).map(k=>[T(`2026-12-${k}T${HR[k]}`),LAB[k][pt].Ma]).concat(ext.map(([d,v])=>[T(d),v])).sort((a,b)=>a[0]-b[0]);
const EXT=[['2026-11-24T12:00',.51],['2026-11-25T10:00',.6],['2026-11-25T12:30',20],['2026-11-25T18:00',2.5],['2026-11-27T22:00',.9],['2026-11-28T08:00',7],['2026-12-01T12:00',7],['2026-12-07T12:00',14],['2026-12-08T10:00',1.6],['2026-12-09T03:00',1.8],['2026-12-19T08:30',1.9],['2026-12-19T09:30',70],['2026-12-21T00:00',63]];
const MN={la:kn('RM-LA',EXT),ay:kn('SF-AYL',EXT.map(([d,v])=>[d,v<1?v:v*2.2])),vt:kn('SF-VTO',EXT.map(([d,v])=>[d,v<1?v:v*3.4]))};
const li=(a,t)=>{if(t<=a[0][0])return a[0][1];if(t>=a[a.length-1][0])return a[a.length-1][1];let i=1;while(a[i][0]<t)i++;const f=(t-a[i-1][0])/(a[i][0]-a[i-1][0]);return Math.exp(Math.log(a[i-1][1])*(1-f)+Math.log(a[i][1])*f)};
const RAMP=[[.5,'#7f9aa3'],[1.5,'#94a89f'],[4,'#dcc04a'],[10,'#ea9a35'],[22,'#e4632d'],[45,'#d42f5c'],[110,'#a21fb0'],[260,'#7a1cc4']].map(([v,c])=>[Math.log(v),c.match(/\w\w/g).map(x=>parseInt(x,16))]);
const ramp=v=>{const l=Math.log(Math.max(.5,v));let i=1;while(i<RAMP.length-1&&RAMP[i][0]<l)i++;const a=RAMP[i-1],b=RAMP[i],f=Math.max(0,Math.min(1,(l-a[0])/(b[0]-a[0])));return a[1].map((x,k)=>x+(b[1][k]-x)*f)};
const hex=c=>'rgb('+c.map(Math.round).join(',')+')';
const verde=t=>{const a=T('2026-12-19T08:00'),b=T('2026-12-19T10:00'),c=T('2026-12-20T20:00'),d=T('2026-12-21T09:00');return t<a||t>d?0:t<b?(t-a)/(b-a):t<c?1:1-(t-c)/(d-c)};
function paintRiver(t){const la=li(MN.la,t),ay=li(MN.ay,t),vt=li(MN.vt,t),g=verde(t),post=t>T('2026-11-25T03:40');
 const pts=[[1.5,.5],[4.5,vt],[7,vt],[22.8,ay],[28.5,la*1.08],[34,la],[62.4,la<1.5?la:la*.77]];
 for(let i=0;i<512;i++){const km=i/511*KMTOT;let c,a=255;if(cerca){const k=g*(km<4?0:km<53?1:Math.max(0,1-(km-53)/12));const b=[139,110,78],v=[66,190,150];c=b.map((x,j)=>x+(v[j]-x)*k)}
  else{let j=1;while(j<pts.length-1&&pts[j][0]<km)j++;const p=pts[j-1],q=pts[j],f=Math.max(0,Math.min(1,(km-p[0])/(q[0]-p[0])));const v=km<=1.5?.5:Math.exp(Math.log(p[1])*(1-f)+Math.log(q[1])*f);c=ramp(v);if(km>62.4&&post){a=100;c=[205,196,182]}}
  rDat[i*4]=c[0];rDat[i*4+1]=c[1];rDat[i*4+2]=c[2];rDat[i*4+3]=a}
 if(OK){rTex.needsUpdate=true;const S={'SF-VTO':vt,'SF-AYL':ay,'RM-LA':la,QN:la<1.5?la:la*.77};for(const k in S)staMesh[k].m.material.color.set(cerca?'#efe6d8':hex(ramp(S[k])))}
 return la}
const SNOW=[['2002-01-01',4.25],['2025-12-31',4.3],['2026-03-31',4.9],['2026-05-15',3.8],['2026-06-20',2.9],['2026-07-15',2.4],['2026-08-25',2.35],['2026-09-20',2.7],['2026-10-20',3.2],['2026-11-09',3.5],['2026-11-25',3.85],['2026-12-21',4.3]].map(([d,v])=>[T(d),v]);
// ---- panel del hecho ----
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],p2=n=>String(n).padStart(2,'0');
const fd=(t,h)=>{const d=new Date(t);return`${d.getDate()} ${MES[d.getMonth()]} ${d.getFullYear()}`+(h?`, ${p2(d.getHours())}:${p2(d.getMinutes())}`:'')};
const firme=e=>`<ul class="cl">${e.c.map(c=>`<li><b class="mk ${c[0]}">${MARK[c[0]]}</b><span>${c[1]}</span></li>`).join('')}</ul><h3>Fuentes</h3><ul class="src">${e.s.map(k=>`<li><a href="${S[k][1]}" target="_blank" rel="noopener">${S[k][0]}</a></li>`).join('')}</ul>`;
function card(i){const e=EV[i];$('#card').innerHTML=`<div class="meta"><span class="act ${e.a}">${ACT[e.a]}</span><span class="when">${e.l}</span></div><h2>${e.t}</h2><p>${e.x}</p>${e.h?`<h3>${e.h.length} hechos de este día</h3>${e.h.map(k=>`<details class="hh"><summary>${k.t}</summary><p>${k.x}</p>${firme(k)}</details>`).join('')}`:'<h3>Qué tan firme es cada dato</h3>'+firme(e)}`;$('#left').scrollTop=0;$('#sc').scrollTop=0;
 $('#n').textContent=`${i+1} de ${NE}`;$$('#tres button').forEach((b,k)=>b.setAttribute('aria-pressed',i>=D3[k][0]&&i<=D3[k][1]));$('#prev').disabled=i===0;$('#next').disabled=i===NE-1;$$('#ticks i').forEach((x,k)=>{x.classList.toggle('on',k===i);x.classList.toggle('past',k<i)});}
function goto(i,o={}){i=Math.max(0,Math.min(NE-1,i));if(!o.keepNow)setNow(false);if(i!==cur||o.force){cur=i;card(i);if(!o.scrub)seguir(EV[i].v,o.cut);else viewLater()}dirLinea();
 if(o.scrub)return;if(o.cut||calm){pos=i;tw=null;sync()}else tw={a:pos,b:i,t:0,d:Math.min(2.4,.9+.5*Math.abs(i-pos))};hold=0}
// los tres derrames: primer y último hecho de cada uno
const ix=d=>EV.findIndex(e=>e.d===d||e.h&&e.h.some(k=>k.d===d)),D3=[[INI,ix('2026-11-25T06:50')],[ix('2026-11-27T22:00'),ix('2026-12-07T20:00')],[ix('2026-12-19T00:15'),ix('2026-12-20T23:51')]];
let vl;function viewLater(){clearTimeout(vl);vl=setTimeout(()=>seguir(EV[cur].v),220)}
// planta o terreno: la vista elegida se mantiene al avanzar por los hechos
let modo='planta';const vista=v=>modo==='planta'?'dio':v==='dio'?'mina':v;
function seguir(v,cut){if(modo==='planta'&&dioT)return;view(vista(v),cut)}
function setModo(m,v){modo=m;$$('#modo button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));view(vista(v||(now?'valle':EV[cur].v)))}
function play(){if(cur===NE-1&&!tw){goto(0)}playing=true;hold=0;setNow(false);$('#play').textContent='Pausar';$('#play').setAttribute('aria-pressed','true');$('#play').classList.add('on')}
function stop(){if(!playing)return;playing=false;$('#play').textContent='Reproducir';$('#play').setAttribute('aria-pressed','false');$('#play').classList.remove('on');dirLinea()}
function setNow(v){now=v;$('#now').classList.toggle('on',v);$('#now').setAttribute('aria-pressed',v)}
function gotoNow(){stop();goto(NE-1,{keepNow:true});setNow(true);seguir('valle')}
const dwell=i=>Math.max(5,Math.min(11,EV[i].x.length/38));
// ---- lecturas ----
let shown=-1;
function sync(){const t=dateAt(pos),i=Math.min(NE-1,Math.floor(pos)),f=pos-i;
 let la=paintRiver(t);if(OK){U.snow.value=(()=>{let k=1;while(k<SNOW.length-1&&SNOW[k][0]<t)k++;const a=SNOW[k-1],b=SNOW[k];return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])))})()*EX}
 estado(now?Date.now():t);dioSet(OS[i],OS[Math.min(NE-1,i+1)],f);
 $('#rng').value=pos;$('#rng').setAttribute('aria-valuetext',EV[cur].l+': '+EV[cur].t);$('#fill').style.width=(pos/(NE-1)*100)+'%';
 const live=now?Math.max(0,(Date.now()-T(AHORA.desde))/1000*AHORA.caudal/1e6):0,c=litAt(LIT.c,t)+live,lo=litAt(LIT.lo,t)+live,hi=litAt(LIT.hi,t)+live,em=litAt(LIT.em,t)+live;
 const vivo=live>0;$('#lit').textContent=vivo?nf(c*1e6):nf(c,c&&c<100?1:0);$('#litu').textContent=vivo?'litros':c===1?'millón de litros':'millones de litros';$('#lit').classList.toggle('largo',vivo);
 $('#cd').textContent=now?fd(Date.now(),1):t<T('2026-01-01')?String(new Date(t).getFullYear()):t<T('2026-11-24')?fd(t):fd(t,1);
 const pz=c/2.5;$('#pz').innerHTML=c<.05?(t<R0?'Todavía no hay derrame':'El rebalse está empezando'):`Como <b>${nf(pz,pz<10?1:0)}</b> piscinas olímpicas`;
 $('#men').hidden=t<T('2026-12-19T00:00');const n=Math.round(pz);if(n!==shown){shown=n;const a=8.5/2.5,b=282/2.5;$$('#pool i').forEach((x,k)=>x.className=k<n?(k<a||k>=b?'ac':'ne'):'')}
 $('#rg').innerHTML=c<.05?'':`Cálculo independiente: entre ${nf(lo)} y ${nf(hi)} millones`;$('#em').innerHTML=c<.05?'':`Lo informado por la empresa suma <b>${nf(em)}</b> millones`;
 const q=rate(t),s=$('#fl');if(now){const h=(Date.now()-T(AHORA.desde))/36e5,vj=(Date.now()-T(AHORA.dato))/864e5;s.className=AHORA.caudal?'fl si':'fl';s.innerHTML=AHORA.caudal?`<b>Sigue saliendo:</b> unos ${nf(AHORA.caudal)} litros por segundo. ${AHORA.nota}`:(AHORA.disputa||`<b>Sin descarga informada</b> desde hace ${h<48?nf(Math.floor(h))+' horas':nf(Math.floor(h/24))+' días'}. ${AHORA.nota}`)+`<br><small>Último dato cargado: ${fd(T(AHORA.dato),1)}.${vj>1.5?' Esto puede haber cambiado.':''}</small>`}
 else if(AHORA.disputa&&t>=T(AHORA.desde)){s.className='fl';s.innerHTML=AHORA.disputa}
 else if(q>1){s.className='fl si';const m=2.5e6/q/60;s.innerHTML=`<b>Entrando al río:</b> unos ${nf(q<100?Math.round(q):Math.round(q/10)*10)} litros por segundo${m<600?`, una piscina olímpica cada ${m<90?nf(m)+' minutos':nf(m/60,1)+' horas'}`:''}`}else{s.className='fl';s.innerHTML=c<.05?'':'<b>Sin descarga grande</b> en este momento'}
 const dl=Math.min(...LT.map(x=>Math.abs(x-t))),med=dl<12*36e5||Math.abs(t-TS[0])<0,pre=t<T('2026-11-24');
 // Desde el 23 de diciembre ya no hay análisis en Los Almendros: se muestra la medición de la bocatoma San Enrique, que está río abajo.
 const sd=SE.filter(x=>x[0]>='2026-12-23'&&T(x[0]+'T07:00')<=t).pop();if(sd)la=sd[1];$('#mnl').textContent='mg/L en '+(sd?'San Enrique':'Los Almendros');
 $('#mn').textContent=pre?'–':nf(la,sd?2:la<10?1:0);$('#mk').textContent=sd?`medido el ${+sd[0].slice(8)} dic, río abajo de Los Almendros`:pre?'sin dato en esta fecha':med?'medido en laboratorio':t>LT[LT.length-1]?'estimado con el sensor, sin laboratorio':t<T('2026-11-25')?'medido el 24 nov':'estimado entre mediciones';
 $('#m1').textContent=$('#lit').textContent;$('#m1u').textContent=vivo?'litros':c===1?'millón de litros':'millones de litros';$('#m2').textContent=pre?'':'Manganeso: '+nf(la/.2,la<2?1:0)+' veces la norma';$('#mnx').innerHTML=pre?'':`<b>${nf(la/.2,la<2?1:0)} veces</b> la norma de riego`;$('#mb').style.left=pre?'0%':Math.max(0,Math.min(100,Math.log(la/.2)/Math.log(500)*100))+'%';$('#mb').style.background=hex(ramp(la));$('#mb').hidden=pre;
 $('#lap').style.background=cerca?`rgb(${[139,110,78].map((x,j)=>Math.round(x+([66,190,150][j]-x)*verde(t)))})`:pre?'#7f9aa3':hex(ramp(la));dirty=Math.max(dirty,3)}

// ===== semáforo: agua potable, riego, flora y fauna =====
// n: 0 normal, 1 alerta, 2 grave. o: de dónde sale el agua [nombre, 1 abierto | 0 cortado | .5 en parte | null no se puede cortar]
const NIV=['Normal','Alerta','Grave'];
const EST={
pot:{t:'Agua potable',r:'Rojo sería sin agua en las casas. Amarillo: una de sus fuentes está cortada.',e:[
{d:'2002-01-01',n:0,o:[['Mapocho',1],['Maipo',1],['Pozos',1]],x:'Santiago toma agua de los ríos Maipo y Mapocho y de pozos. El Mapocho abastece sobre todo a Las Condes, Vitacura y Lo Barnechea.',c:'v',s:['siss','bb8']},
{d:'2026-11-25T14:37',n:1,o:[['Mapocho',0],['Maipo',1],['Pozos',1]],x:'Aguas Andinas detecta agua ácida y cierra sus tomas en el Mapocho. Las casas siguen con agua, que ahora sale del Maipo, de pozos y del estero Arrayán.',c:'v',s:['siss','bb19']},
{d:'2026-11-26T12:00',n:1,o:[['Mapocho',.5],['Maipo',1],['Pozos',1]],x:'Hay dos versiones. La prensa informó que las plantas retomaron la operación al mediodía. El organismo que las fiscaliza (SISS) y el encargado de la planta San Enrique dicen que no se volvió a tomar agua del Mapocho desde el 25.',c:'d',s:['abast','siss','bb8']},
{d:'2026-12-01T12:00',n:1,o:[['Mapocho',0],['Maipo',1],['Pozos',1]],x:'Seis de las ocho plantas de la zona están detenidas y la toma del Mapocho sigue cortada. Las casas tienen agua: en Las Condes, Vitacura y Lo Barnechea, 60% sale del Maipo y 40% de pozos.',c:'v',s:['siss','bb8','redi']},
{d:'2026-12-21T21:00',n:1,o:[['Mapocho',0],['Maipo',1],['Pozos',1]],x:'La toma del Mapocho sigue cortada y las casas tienen agua del Maipo y de pozos. La SISS dice que es segura y cumple la norma. El Gobierno no descarta restringir el suministro en alguna comuna si hay un peak de calor, y dice que avisaría antes.',c:'v',s:['fact','mas','restr']},
{d:'2026-12-22T12:49',n:1,o:[['Mapocho',0],['Maipo',1],['Pozos',1]],x:'El agua de la llave cumple la norma, según un informe del Ministerio de Salud con 556 muestras hasta el 21 de diciembre. La toma del Mapocho sigue cortada. El Gobierno no descarta restringir el suministro en alguna comuna si hay un peak de calor, y dice que avisaría antes.',c:'v',s:['minsal','fact','restr']},
{d:'2026-12-23T10:00',n:1,o:[['Mapocho',0],['Maipo',1],['Pozos',1]],x:'La SISS publica la tabla completa de los análisis: manganeso, arsénico y cobre están bajo el límite en todas las muestras. La toma del Mapocho sigue cortada: el agua del río debe bajar de 0,6 mg/L de manganeso y hoy trae 0,95. Hoy alcanza el agua, pero en enero, con mucho calor, el consumo podría igualar lo disponible.',c:'v',s:['sisst','portal','siss22']},
{d:'2026-12-24T12:31',n:1,o:[['Mapocho',0],['Maipo',1],['Pozos',1]],x:'El agua de la llave cumple la norma. La toma del Mapocho sigue cortada: el río trae 0,795 mg/L de manganeso y debe bajar de 0,6. Sin el Mapocho hay 4.250 litros por segundo para las tres comunas que lo usaban, algo más que antes. El Gobierno dice que eso baja la probabilidad de restricciones.',c:'v',s:['portal','gob24','sisst']},
{d:'2026-12-25T10:00',n:1,o:[['Mapocho',0],['Maipo',1],['Pozos',1]],x:'El agua de la llave cumple la norma. La toma del Mapocho sigue cortada, pero está más cerca de volver: a las 07:00 el río traía 0,693 mg/L de manganeso y debe bajar de 0,6. Si se mantiene, el Gobierno dice que podría reabrir plantas.',c:'v',s:['portal','gob25','sisst']},
{d:'2026-12-25T21:00',n:1,o:[['Mapocho',0],['Maipo',1],['Pozos',1]],x:'El agua de la llave cumple la norma. La toma del Mapocho sigue cortada, pero está cerca de volver: a las 17:00 y 18:00 el río bajó de 0,6 mg/L de manganeso, y a las 19:00 traía 0,601. Debe mantenerse bajo 0,6.',c:'v',s:['portal','gob25','sisst']},
{d:'2026-12-26T07:00',n:1,o:[['Mapocho',0],['Maipo',1],['Pozos',1]],x:'El agua de la llave cumple la norma. La toma del Mapocho sigue cortada: a las 07:00 el río traía 0,601 mg/L de manganeso, y debe mantenerse bajo 0,6.',c:'v',s:['portal','gob26','sisst']},
{d:'2026-12-27T07:00',n:1,o:[['Mapocho',0],['Maipo',1],['Pozos',1]],x:'El agua de la llave cumple la norma. Aguas Andinas mantiene cerrada la toma del Mapocho desde el 25 de noviembre. A las 07:00 el río traía 0,470 mg/L de manganeso, bajo el límite de 0,6. Si se mantiene, se podría volver a usar.',c:'v',s:['portal','gob27','aa8','sisst']},
{d:'2026-12-28T07:00',n:1,o:[['Mapocho',0],['Maipo',1],['Pozos',1]],x:'El agua de la llave cumple la norma. Aguas Andinas mantiene cerrada la toma del Mapocho desde el 25 de noviembre. A las 07:00 el río traía 0,391 mg/L de manganeso, bajo el límite de 0,6 por segunda mañana seguida. Si se mantiene, se podría volver a usar.',c:'v',s:['portal','bb28','aa8','sisst']},
{d:'2026-12-28T20:00',n:1,o:[['Mapocho',0],['Maipo',1],['Pozos',1]],x:'El agua de la llave cumple la norma. Aguas Andinas mantiene cerrada la toma del Mapocho desde el 25 de noviembre. El manganeso del río subió durante el día, de 0,391 a 0,544 mg/L. Sigue bajo el límite de 0,6: si se mantiene así, se podría volver a usar.',c:'v',s:['portal','bb28','aa8','sisst']},
{d:'2026-12-29T07:00',n:1,o:[['Mapocho',0],['Maipo',1],['Pozos',1]],x:'El agua de la llave cumple la norma. Aguas Andinas mantiene cerrada la toma del Mapocho desde el 25 de noviembre. El manganeso del río volvió a subir. La tarde del 28 pasó un poco el límite de 0,6 para usarlo, y a las 07:00 del 29 había 0,582 mg/L. La sanitaria espera que se mantenga estable.',c:'v',s:['vid29','portal','df29','sisst']},
{d:'2026-12-30T07:00',n:1,o:[['Mapocho',0],['Maipo',1],['Pozos',1]],x:'El agua de la llave cumple la norma. Aguas Andinas mantiene cerrada la toma del Mapocho desde el 25 de noviembre. A las 07:00 el río traía 0,485 mg/L de manganeso, bajo el límite de 0,6 para usarlo. La empresa espera que se mantenga estable, y no da fecha.',c:'v',s:['portal','vid30','aa29','sisst']}]},
rie:{t:'Riego',r:'Rojo: el agua supera más de 10 veces la norma de riego, o el riego está cortado. Desde el 27 se usan los análisis de las bocatomas.',e:[
{d:'2002-01-01',n:0,o:[['Mapocho',1]],x:'El Mapocho riega entre 12.000 y 35.000 hectáreas al poniente de Santiago, según la fuente. Entran por 19 canales.',c:'d',s:['df','frut','t1321']},
{d:'2026-11-25T03:40',n:1,o:[['Mapocho',1]],x:'Cae ácido al río y los canales siguen abiertos. A los regantes les avisan cerca de las 15:00. No se encontró una orden de cierre en estos días.',c:'v',s:['fdc','df']},
{d:'2026-12-01T12:00',n:2,o:[['Mapocho',1]],x:'El río trae 35 veces el manganeso que admite la norma de riego. No se encontró una orden de cerrar los canales.',c:'c',s:['fdc','mt']},
{d:'2026-12-03T12:00',n:2,o:[['Mapocho',.5]],x:'Algunos canalistas cierran sus compuertas por precaución y otros siguen sacando agua del río. Es una decisión de cada uno, no una orden.',c:'u',s:['t133']},
{d:'2026-12-07T12:00',n:2,o:[['Mapocho',.5]],x:'La Delegación Presidencial informa que «no existen riesgos significativos para el riego de cultivos». Ese día, la DGA mide hasta 30 veces la norma de manganeso en cinco canales de riego. El 9, el río seguía 33 veces sobre la norma.',c:'v',s:['cnnr','dgalab','mt']},
{d:'2026-12-14T09:00',n:2,o:[['Mapocho',.5]],x:'La Asociación Canal de Las Mercedes informa que el cobre y el manganeso han bajado, pero siguen sobre la norma de riego. Aun así señala que se puede seguir regando, con precauciones.',c:'v',s:['bbor','repag']},
{d:'2026-12-16T12:00',n:2,o:[['Mapocho',.5]],x:'La Delegación Presidencial informa que algunos metales siguen sobre la norma en canales que usan agua del Mapocho. El Gobierno de Santiago menciona el canal Las Mercedes.',c:'v',s:['repag','wiki']},
{d:'2026-12-19T18:00',n:2,o:[['Mapocho',0]],x:'El Gobierno ordena cerrar las 19 bocatomas y decreta emergencia agrícola. Es el primer cierre obligatorio encontrado, 24 días después del primer derrame. Entre el 3 y el 18, las 14 muestras del río superaban la norma de riego.',c:'v',s:['frut','radag','mt']},
{d:'2026-12-21T12:00',n:2,o:[['Mapocho',0]],x:'Las 19 bocatomas siguen cerradas y no hay fecha para reabrir. Agricultores de El Monte denuncian daños en sus cultivos. El ministro de Agricultura dice que los análisis no han acreditado daño.',c:'d',s:['uchile','campos','wiki']},
{d:'2026-12-22T17:00',n:2,o:[['Mapocho',0]],x:'Las 19 bocatomas siguen cerradas. El Gobierno evalúa reabrirlas, sin fecha, y dice que depende de la calidad del agua. También confirma que entre el 25 de noviembre y el 18 de diciembre se regó con agua contaminada.',c:'v',s:['camp','minrec','mang']},
{d:'2026-12-23T10:00',n:2,o:[['Mapocho',0]],x:'Las 19 bocatomas siguen cerradas. El Gobierno espera resultados para decidir si las abre en parte o por completo. El 21 en la tarde, tres de cuatro canales medidos seguían sobre la norma: el manganeso, entre 11 y 14 veces.',c:'v',s:['voc','portal','achi']},
{d:'2026-12-23T14:56',n:2,o:[['Mapocho',0]],x:'Las 19 bocatomas siguen cerradas. El Gobierno esperaba decidir hoy si las abre, en parte o por completo. A las 16:33 no se encontró la decisión. El 21 en la tarde, tres de cuatro canales medidos seguían sobre la norma: el manganeso, entre 11 y 14 veces.',c:'v',s:['masv','portal','achi']},
{d:'2026-12-24T12:31',n:2,o:[['Mapocho',.05]],x:'Se reabre la bocatoma de Mallarauco. Las otras 18 siguen cerradas. El 23 en la tarde, Las Mercedes y Lo Aguirre seguían sobre la norma, hasta 2 veces. El Gobierno pide no vender lechugas regadas por surcos con agua del Mapocho: una de 12 muestras tenía cobre sobre lo esperado.',c:'v',s:['gob24','portal','lech']},
{d:'2026-12-25T10:00',n:2,o:[['Mapocho',.05]],x:'Solo está abierta la bocatoma de Mallarauco. El Gobierno dice que los resultados todavía no permiten abrir las otras 18, y que las evaluará durante el fin de semana. En los últimos datos publicados, del 23, Las Mercedes y Lo Aguirre seguían sobre la norma. Hay 36 productores que deben eliminar lechugas regadas por surcos con el Mapocho.',c:'v',s:['gob25','voc25','portal','lech36']},
{d:'2026-12-25T21:00',n:1,o:[['Mapocho',1]],x:'El Gobierno ordena abrir todas las bocatomas y dice que el agua es segura para el riego. No se encontraron publicados los resultados que lo respaldan. En los últimos que hay, del 23, dos canales pasaban la norma hasta 2 veces. Las lechugas regadas por surcos con el Mapocho siguen sin poder venderse. Solo hay 12 muestras de verduras analizadas, del 10 y 11 de diciembre.',c:'v',s:['boc25','bocbb','boclt','portal']},
{d:'2026-12-26T10:29',n:1,o:[['Mapocho',1]],x:'Todas las bocatomas están abiertas. El Gobierno dice que los metales están en los rangos históricos del río, y reconoce que lo habitual es que traiga más cobre que la norma de riego. Las cifras no se encontraron publicadas. En las últimas, del 23, dos canales pasaban la norma hasta 2 veces. Las lechugas se pueden volver a vender, salvo las de un predio. Solo hay 12 muestras de verduras analizadas, del 10 y 11 de diciembre.',c:'v',s:['adn26','minsal26','gob26','portal']},
{d:'2026-12-27T10:58',n:1,o:[['Mapocho',1]],x:'Todas las bocatomas están abiertas. La ministra de Salud dice que por años se ha regado con agua que pasa la norma, y que ahora está igual o mejor. Las lechugas se pueden vender, salvo las de un predio. Solo hay 12 muestras de verduras analizadas, del 10 y 11 de diciembre.',c:'v',s:['cho27','gob27','minsal26']},
{d:'2026-12-27T23:05',n:1,o:[['Mapocho',1]],x:'Todas las bocatomas están abiertas. Según Achipia, el agua pasa la norma de riego 1,3 veces en manganeso y 1,2 en cobre, en la mediana. Más arriba, en Los Almendros, el río la pasa 7 y 10 veces. Los demás metales cumplen. Estima insignificante el riesgo de comer lo que se riega. Las lechugas se pueden vender, salvo las de un predio. Solo hay 12 muestras de verduras analizadas, del 10 y 11 de diciembre.',c:'v',s:['ac15','minsal26']},
{d:'2026-12-29T11:00',n:1,o:[['Mapocho',1]],x:'Todas las bocatomas están abiertas. En lo último que publicó Achipia, del 26, el agua pasa la norma de riego 1,3 veces en manganeso y 1,2 en cobre, en la mediana. Antes del derrame, el cobre casi siempre cumplía la norma en la zona de riego, según los datos que Salud publicó el 29. Achipia estima insignificante el riesgo de comer lo que se riega. Las lechugas se pueden vender, salvo las de un predio. Solo hay 12 muestras de verduras analizadas, del 10 y 11 de diciembre.',c:'v',s:['ac15','deis','minsal26']}]},
fau:{t:'Flora y fauna',r:'Rojo: pH del Mapocho bajo 6, el mínimo para la vida acuática, o animales muertos informados.',e:[
{d:'2002-01-01',n:0,o:[['Mapocho',null]],x:'Los peces, aves, ranas y coipos del río dependen del agua que baja. Sin alerta registrada en esta fecha.',c:'c',s:['df']},
{d:'2025-06-02',n:1,o:[['Mapocho',null]],x:'La DGA encuentra cobre y manganeso sobre la norma de riego, con el agua de color calipso.',c:'v',s:['dga25']},
{d:'2025-12-31',n:0,o:[['Mapocho',null]],x:'El Mapocho es declarado humedal urbano: 647 hectáreas en trece comunas.',c:'v',s:['df','wiki']},
{d:'2026-11-25T03:40',n:2,o:[['Mapocho',null]],x:'Entra solución con pH entre 2 y 3 al río San Francisco. La vida acuática necesita entre 6 y 9.',c:'v',s:['fdc','df']},
{d:'2026-11-26T00:00',n:1,o:[['Mapocho',null]],x:'Pasa el golpe de ácido. Quedan metales sobre lo habitual. No hay un recuento público de daños.',c:'c',s:['df','mt']},
{d:'2026-12-02T14:44',n:2,o:[['Mapocho',null]],x:'El sensor de la DGA marca pH bajo 6 en el Mapocho todos los días entre el 2 y el 6 de diciembre. El 4 llega a 4,4.',c:'v',s:['mt','fdc']},
{d:'2026-12-07T00:00',n:1,o:[['Mapocho',null]],x:'El pH vuelve sobre 6, pero los metales siguen altos. Pueden quedarse en el fondo del río por años.',c:'v',s:['mt','wiki']},
{d:'2026-12-11T17:30',n:2,o:[['Mapocho',null]],x:'El pH del Mapocho baja otra vez, hasta 4,7, durante unas cuatro horas.',c:'v',s:['mt']},
{d:'2026-12-12T00:00',n:1,o:[['Mapocho',null]],x:'El pH se recupera. Los metales siguen sobre lo habitual.',c:'v',s:['mt']},
{d:'2026-12-19T08:00',n:2,o:[['Mapocho',null]],x:'Llega el ácido con cobre y el pH cae a 4,2. Las autoridades piden que los animales no beban del río. La SMA advierte riesgo para la flora y la fauna.',c:'v',s:['mt','bbag','clinic19']},
{d:'2026-12-21T12:00',n:2,o:[['Mapocho',null]],x:'El alcalde de Padre Hurtado informa carpas y otros peces muertos en Padre Hurtado y Maipú. No se encontró un recuento oficial ni una confirmación de Sernapesca.',c:'u',s:['orre','df','eco']},
{d:'2026-12-22T10:44',n:2,o:[['Mapocho',null]],x:'El pH del río vuelve a lo normal, pero hay registros de peces muertos y agonizando en El Monte. La autoridad ambiental fue a terreno y espera resultados: todavía no se puede atribuir al derrame.',c:'v',s:['fact','mt']},
{d:'2026-12-22T19:03',n:2,o:[['Mapocho',null]],x:'Un club de Las Condes informa cisnes, patos y peces muertos en una laguna que se llenaba con agua del Mapocho. También hay registros de peces muertos en El Monte. La causa no está probada en ninguno de los dos casos. Sernapesca presentó una denuncia.',c:'u',s:['golf','pesca','fact']},
{d:'2026-12-24T12:58',n:2,o:[['Mapocho',null]],x:'El Gobierno dice que al 22 de diciembre no había daño en flora ni fauna. Sernapesca, en su denuncia, dice que no se puede descartar: encontró agua ácida, con pH 5,38, en uno de los puntos que inspeccionó en Lo Barnechea. Los animales muertos en un club de Las Condes no se pudieron analizar, porque ya estaban enterrados.',c:'d',s:['gob24','spinf','golf']},
{d:'2026-12-28T15:00',n:2,o:[['Mapocho',null]],x:'Todavía no se sabe cuánta flora y fauna se perdió. El Gobierno de Santiago va a reconstruir con expertos cómo estaba el río antes del 25 de noviembre, para poder comparar. Medio Ambiente lo monitorea desde el 22. Ninguno de los dos ha publicado resultados.',c:'v',s:['orr28','gore22','mma22','spinf']},
{d:'2026-12-29T11:30',n:2,o:[['Mapocho',null]],x:'Todavía no se sabe cuánta flora y fauna se perdió. Medio Ambiente mide el agua, el sedimento y los organismos en nueve puntos, y promete un primer informe para fines de marzo. El Gobierno de Santiago reconstruye con especialistas cómo estaba el río antes del derrame. Ninguno de los dos ha publicado resultados.',c:'v',s:['mma29','orr29','spinf']}]}};
const EK=['pot','rie','fau'];let ES={},abierto=null;
const IC=v=>v===null?'<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="4" class="n"/></svg>':v===1?'<svg viewBox="0 0 12 12"><path d="M2 6.5 5 9.4 10 3" class="s"/></svg>':v===0?'<svg viewBox="0 0 12 12"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" class="x"/></svg>':'<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="4" class="n"/><path d="M6 2a4 4 0 0 1 0 8z" class="h"/></svg>';
const NOTA={pot:()=>'',rie:v=>v===1?'19 canales abiertos':v===0?'19 canales cortados':v<.1?'18 de 19 canales cortados':'algunos canales cortados',fau:()=>'no se puede cortar'};
const CORTE=v=>v===null?'no se puede cortar':v===1?'abierto':v===0?'cortado':'en parte';
function estado(t){let ch=false;EK.forEach(k=>{const L=EST[k].e;let i=L.length-1;while(i>0&&T(L[i].d)>t)i--;if(ES[k]!==L[i]){ES[k]=L[i];ch=true;const e=L[i],b=$('#e-'+k);b.dataset.n=e.n;
 b.innerHTML=`<span class="lz"><i></i><i></i><i></i></span><span class="tx"><b>${EST[k].t}</b><em>${NIV[e.n]}</em>${e.o.map(o=>`<span class="or">${IC(o[1])}${o[0]}<u class="sr">, ${CORTE(o[1])}</u></span>`).join(' ')}<span class="nt">${NOTA[k](e.o[0][1])}</span></span>`}});
 if(ch){detalle();marcas()}}
function detalle(){EK.forEach(k=>$('#e-'+k).setAttribute('aria-expanded',k===abierto));const d=$('#det');d.hidden=!abierto;if(!abierto)return;const e=ES[abierto];
 d.innerHTML=`<b>${EST[abierto].t}: ${NIV[e.n].toLowerCase()}</b><p>${e.x}</p><p><b>De dónde sale el agua:</b> ${e.o.map(o=>o[0]+' ('+CORTE(o[1])+')').join(', ')}.</p><p><b class="mk ${e.c}">${MARK[e.c]}</b>${e.s.map(k=>`<a href="${S[k][1]}" target="_blank" rel="noopener">${S[k][0]}</a>`).join(', ')}</p><p class="rg">${EST[abierto].r}</p>`}
let ML=[];
function marcas(){ML.forEach(m=>{const v=m.f();m.e.innerHTML=IC(v)+m.t+' <u>'+CORTE(v)+'</u>';m.e.dataset.v=v})}
// ---- etiquetas en el mapa ----
const LB=[['Mina Los Bronces',-70.287,-33.142,1,1],['Tranque Pérez Caldera',-70.3426,-33.2183,3,0],['Río San Francisco',-70.352,-33.27,2,0],['Río Molina',-70.36,-33.385,4,0],['Nace el Mapocho',-70.3972,-33.3737,2,0],['Los Almendros: aquí se mide',-70.4511,-33.3706,1,0],['El Arrayán',-70.475,-33.352,4,0],['Lo Barnechea',-70.518,-33.352,3,0],['Providencia',-70.61,-33.425,3,0],['Santiago',-70.655,-33.46,1,1],['Quinta Normal',-70.70,-33.43,3,0],['Talagante',-70.93,-33.665,3,0],['Río Maipo',-70.86,-33.72,3,0],['Humedal y desembocadura',-71.628,-33.618,1,0],['Las Tórtolas',-70.72,-33.135,3,0],['Quilapilún',-70.70,-33.09,3,0],['Andes',-70.12,-33.35,5,0]];
let LE=[],DE=[];
function mkLabels(){const w=$('#labels');const mk=(t,lon,lat,f)=>{const e=document.createElement('div');e.className='lb mt';w.append(e);const m={e,t,f,p:OK?at(lon,lat,.9):null,pr:0};ML.push(m);return m},se=kmPoint(39.6);
 mk('Toma San Enrique:',se[0],se[1],()=>ES.pot.o[0][1]);mk('Canales de riego:',-70.84,-33.56,()=>ES.rie.o[0][1]);mk('Agua del Maipo:',-70.70,-33.70,()=>ES.pot.o[1][1]);
 LE=ML.concat(LB.map(l=>{const e=document.createElement('div');e.className='lb'+(l[4]?' big':'');e.textContent=l[0];w.append(e);return{e,p:OK?at(l[1],l[2],.5):null,pr:l[3]}})).sort((a,b)=>a.pr-b.pr);
 const ord=['cu','ne','cl','pc','rio','pu','p2','p3','p1','bot','cat','em'];DE=[...DIO.lab].sort((a,b)=>ord.indexOf(a.id)-ord.indexOf(b.id)).map(l=>{const e=document.createElement('div');e.className='dl';e.innerHTML='<b></b><span></span>';e.firstChild.textContent=l.n;w.append(e);return{e,l,s:''}})}
const BAD=/sin cal|roto|rebals|97%|9\d%|100%|detenid|no acreditado|sin reemplazo|una sola|ácido sin|recibe la descarga|casi lleno/;
const tv=OK?new THREE.Vector3():null;
function labels(){const w=cv.clientWidth,h=cv.clientHeight,use=[],hit=(x,y,a,b)=>use.some(r=>x<r[2]&&x+a>r[0]&&y<r[3]&&y+b>r[1]);
 if(innerWidth>=880)use.push([0,h-182,w,h]);const ph=innerWidth<880,x0=innerWidth>=880?LP:0,x1=innerWidth>=880?w-RP:w;
 const EB=innerWidth>=880?$('#est').getBoundingClientRect().bottom+5:48;LE.forEach(l=>{let v=DIO.k<.25;if(v){tv.copy(l.p).project(cam);v=tv.z<1;const d=cam.position.distanceTo(l.p);if(l.pr>1&&d>(l.pr===2?75:l.pr===3?52:34))v=false;if(d>130)v=false;if(v){const x=(tv.x+1)/2*w,y=(1-tv.y)/2*h,b=l.e.offsetWidth||90;const X=x-b/2,Y=y-26;if(X<x0+4||X+b>x1-4||Y<EB||Y>h-10||hit(X,Y,b,20))v=false;else{use.push([X-4,Y-2,X+b+4,Y+22]);l.e.style.transform=`translate(${X}px,${Y}px)`}}}l.e.style.opacity=v?1:0});
 const on=DIO.k>.8;const st=DIO.st,es=d=>d.l.id==='p2'||d.l.id==='p3';(st&&st.pi?[...DE.filter(es),...DE.filter(d=>!es(d))]:DE).forEach(d=>{let v=on;const pi=st&&st.pi&&es(d);if(v){const s=d.l.fn(st);if(s!==d.s){d.s=s;d.e.lastChild.textContent=s;d.e.classList.toggle('bad',BAD.test(s))}tv.copy(d.l.p).multiplyScalar(DIO.g.scale.x).add(DIO.g.position).project(cam);const x=(tv.x+1)/2*w,y=(1-tv.y)/2*h,b=d.e.offsetWidth||120,hh=d.e.offsetHeight||30;let X=x-b/2,Y=y-hh;if(ph&&!d.e.classList.contains('bad')&&d.l.id!=='rio'&&d.l.id!=='bot'&&!pi)v=false;if(X<x0+2)X=x0+2;if(X+b>x1-2)X=x1-2-b;for(let q=0;q<4&&hit(X,Y,b,hh);q++)Y-=hh*.6;if(pi&&(Y<EB||hit(X,Y,b,hh))){Y=EB;for(let q=0;q<6&&hit(X,Y,b,hh);q++)Y+=hh*.5}if(hit(X,Y,b,hh)||Y<EB)v=false;if(v){use.push([X-3,Y-2,X+b+3,Y+hh+2]);d.e.style.transform=`translate(${X}px,${Y}px)`}}d.e.style.opacity=v?1:0})}
// ---- bucle ----
let lt=0,lastNow=0;
function frame(ms){requestAnimationFrame(frame);const real=(ms-lt)/1000,dt=Math.min(.4,real);lt=ms;if(document.hidden||tab!=='linea'){return}
 if(tw){tw.t+=real*(playing?Math.min(speed,2):1.25)/tw.d;const k=Math.min(1,tw.t),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;pos=tw.a+(tw.b-tw.a)*e;if(k>=1){pos=tw.b;tw=null}sync()}
 else if(playing){hold+=dt*speed;$('#hold').style.transform=`scaleX(${Math.min(1,hold/dwell(cur))})`;if(hold>dwell(cur)){if(cur<NE-1)goto(cur+1);else stop()}}
 if(!playing)$('#hold').style.transform='scaleX(0)';
 if(now&&ms-lastNow>(AHORA.caudal?100:5000)){lastNow=ms;sync()}
 if(!OK)return;let mv=0;const s=1-Math.exp(-dt*3.4);for(const k in C){const d=Ct[k]-C[k];C[k]+=d*s;mv+=Math.abs(d)}const dk=dioT-DIO.k;DIO.k+=dk*(1-Math.exp(-dt*4));if(Math.abs(dk)<.002)DIO.k=dioT;if(dk)encuadra();
 if(!calm)U.t.value+=dt;
 const a=C.az*Math.PI/180,el=C.el*Math.PI/180;cam.position.set(C.x+C.r*Math.sin(a)*Math.cos(el),C.y+C.r*Math.sin(el),C.z+C.r*Math.cos(a)*Math.cos(el));
 const lo=cam.position.x/KX+LON0,la=-cam.position.z/KZ+LAT0;if(lo>GEO.B[0]&&lo<GEO.B[2]&&la>GEO.B[1]&&la<GEO.B[3])cam.position.y=Math.max(cam.position.y,wy(lo,la)+.8);
 cam.lookAt(C.x,C.y,C.z);cam.updateMatrixWorld();
 const g=DIO.g;g.visible=DIO.k>.02;g.scale.setScalar(Math.max(.001,DIO.k*DS));DIO.ring.visible=true;DIO.ring.scale.setScalar(1+.25*Math.sin(U.t.value*2.4));U.dim.value=1-.62*DIO.k;U.fogD.value=Math.max(150,C.r*2.6);
 if(mv>.01||!calm||dirty>0){R.render(scene,cam);labels();dirty--}}
// ---- pestañas ----
let tab='linea';
const abiertas=new Set();
// Cuenta las visitas (/v/linea) y cuántas personas abren cada pestaña: una vez por visita, sin cookies ni terceros, y solo en el
// sitio oficial. Hace falta porque Cloudflare entrega una copia de la página y el servidor no se entera de cada visita.
function contar(t){if(abiertas.has(t)||location.hostname!=='mapochoverde.cl')return;abiertas.add(t);fetch('/v/'+t,{cache:'no-store',keepalive:true}).catch(()=>{})}
// Cuánto rato se mira cada pestaña: segundos a la vista y con actividad en el último minuto (o con la línea de tiempo andando).
// Se avisa una vez al salir. El número al azar vive solo en esta carga de la página: no se guarda en el navegador ni sirve para reconocer a nadie después.
{const seg={},id=[...crypto.getRandomValues(new Uint8Array(4))].map(x=>x.toString(16).padStart(2,'0')).join('');let ult=Date.now();
 const vivo=()=>{ult=Date.now()};['pointerdown','pointermove','keydown','wheel','touchmove','scroll'].forEach(e=>addEventListener(e,vivo,{capture:true,passive:true}));
 setInterval(()=>{if(!document.hidden&&(playing||Date.now()-ult<6e4))seg[tab]=(seg[tab]||0)+1},1000);
 const sale=()=>{const k=Object.keys(seg);if(!k.length||location.hostname!=='mapochoverde.cl')return;const x=k.map(t=>t+seg[t]).join('-');k.forEach(t=>delete seg[t]);fetch('/t/'+id+'/'+x,{cache:'no-store',keepalive:true}).catch(()=>{})};
 document.addEventListener('visibilitychange',()=>document.hidden?sale():vivo());addEventListener('pagehide',sale);
 // Desde qué sitio se llegó: solo su nombre (reddit.com), nunca la dirección completa. Va como /t/<visita>/de-reddit-com: punto = -, guion = --.
 // Los enlaces de Compartir y el QR traen una marca (?de=wa, ?de=qr), igual para todos. Se lee y se borra de la dirección, para que no se arrastre al copiarla.
 const q=new URLSearchParams(location.search),marca=/^(wa|x|fb|copia|cel|qr|aviso|inicio)$/.test(q.get('de')||'')?'marca.'+q.get('de'):'';
 if(q.has('de')){const r=new URLSearchParams(q);r.delete('de');try{history.replaceState(null,'',location.pathname+(String(r)?'?'+r:'')+location.hash)}catch(e){}}
 if(location.hostname==='mapochoverde.cl'){let h='';try{h=new URL(document.referrer).hostname}catch{}
  const u=q.get('utm_source')||'';if(marca)h=marca;else if(!h||h===location.hostname)h=/^[\w-]+(\.[\w-]+)+$/.test(u)?u:q.has('fbclid')?'facebook.com':h;
  h=h.toLowerCase().replace(/^www\./,'')||'directo';if(!/^[a-z0-9.-]{1,60}$/.test(h))h='otro';fetch('/t/'+id+'/de-'+h.replace(/-/g,'--').replace(/\./g,'-'),{cache:'no-store',keepalive:true}).catch(()=>{})}}
contar('linea');
// ---- direcciones ----
// Cada pestaña, sección y hecho tiene su dirección, para poder citarla: #salud, #agua-de-la-llave, #2026-12-19T0015. Compartir manda siempre la portada.
const PEST=['gobierno','responsabilidades','datos','salud','metodo','carta'],idH=i=>EV[i].d.replace(':','');let listo=false,quieto=0,dt;
function dir(h,push){if(!listo||h===location.hash.slice(1))return;try{history[push?'pushState':'replaceState'](null,'',h?'#'+h:location.pathname+location.search)}catch(e){}}
function dirLinea(){if(!listo)return;clearTimeout(dt);dt=setTimeout(()=>{if(tab==='linea'&&!playing)dir(now?'ahora':idH(cur))},300)}
function irA(h){try{h=decodeURIComponent(h)}catch(e){h=''}h={llave:'agua-de-la-llave',recomienda:'que-hacer',verificacion:'metodo','comprobacion-25':'dijo-12-25',contradicciones:'gob-dijo'}[h]||h;
 if(/^dijo-\d\d-\d\d$/.test(h)&&verDicho(h.slice(5)))h='gob-dijo';
 if(PEST.includes(h))return show(h);
 const el=h&&document.getElementById(h),s=el&&el.closest('#page>section');
 if(s){show(s.id.slice(2));for(let d=el.closest('details');d;d=d.parentElement.closest('details'))d.open=true;const ac=el.closest('.who')&&el.closest('.who').querySelector('.actor');if(ac)ac.open=true;quieto=Date.now()+700;const p=$('#page');p.scrollTop+=el.getBoundingClientRect().top-p.getBoundingClientRect().top-18;return}
 if(tab!=='linea')show('linea');if(h==='ahora')return gotoNow();
 const m=h.match(/^hecho-(\d+)$/),i=m?Math.max(0,Math.min(NE-1,m[1]-1)):EV.findIndex((e,k)=>idH(k)===h||e.h&&e.h.some(x=>x.d.replace(':','')===h));if(i>=0){stop();goto(i);
  // un hecho que quedó dentro de un día: se abre ahí mismo
  const k=EV[i].h?EV[i].h.findIndex(x=>x.d.replace(':','')===h):-1,el=k>=0&&idH(i)!==h&&$$('#card .hh')[k];if(el){el.open=true;el.scrollIntoView({block:'nearest'})}}}
addEventListener('popstate',()=>irA(location.hash.slice(1)));
{let e;$('#page').addEventListener('scroll',()=>{clearTimeout(e);e=setTimeout(()=>{if(tab==='linea'||Date.now()<quieto)return;const y=$('#page').getBoundingClientRect().top+90,a=$$(`#t-${tab} .anc`).filter(x=>!x.closest('details:not([open])')&&x.getBoundingClientRect().top<y).pop();dir(a?a.hash.slice(1):tab)},200)},{passive:true})}
const copia=async u=>{try{await navigator.clipboard.writeText(u);return true}catch(x){const t=document.createElement('textarea');t.value=u;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();let ok;try{ok=document.execCommand('copy')}catch(y){ok=false}t.remove();return ok}};
const SE=/*SANENR*/;let verDicho=()=>false;
// ---- lo que hizo el Gobierno: se dibuja una vez, antes de poner los enlaces de cada título ----
{const D0=T('2026-11-25'),dia=86400000,N=Math.round((T(GOB[GOB.length-1].d)-D0)/dia)+1,id=d=>'gob-'+d.slice(5),fc=d=>{const x=new Date(T(d));return x.getDate()+' '+MES[x.getMonth()]},clave=n=>{const x=new Date(D0);x.setDate(x.getDate()+n);return`${x.getFullYear()}-${p2(x.getMonth()+1)}-${p2(x.getDate())}`},nd=d=>Math.round((T(d)-D0)/dia),mn=Object.fromEntries(SE);
 const dias=Array.from({length:N},(_,n)=>{const d=clave(n);return{d,n,v:litAt(LIT.c,T(clave(n+1)))-litAt(LIT.c,T(d)),h:GOB.filter(x=>x.d===d)}}),mx=Math.max(...dias.map(x=>x.v)),mil=v=>v<.05?'':v<1?'menos de 1 millón de litros':nf(v)+(Math.round(v)===1?' millón de litros':' millones de litros');
 const cifra=x=>(x.n?`Día ${x.n}. `:'')+(mil(x.v)?`Cayeron ${mil(x.v)}`:'Sin descarga registrada')+(mn[x.d]?`. El río traía ${nf(mn[x.d]/.2+1e-9,mn[x.d]<2?1:0)} veces la norma de riego`:'')+'.';
 const fte=y=>` <small>${y.s.map(k=>`<a href="${S[k][1]}" target="_blank" rel="noopener" title="${S[k][0].replace(/"/g,'&quot;')}">${S[k][0].split(':')[0]}</a>`).join(', ')}</small>`,item=y=>`<li><b class="k">${GTIPO[y.k]}.</b> ${y.m?`<b class="mk ${y.m}">${MARK[y.m]}</b> `:''}${y.t}${fte(y)}</li>`;
 // El gráfico: litros con las órdenes marcadas, el riego, un punto por medida y, encima, un botón por día.
 const cta=(a,b)=>GOB.filter(x=>x.k!=='rec'&&nd(x.d)>=a&&nd(x.d)<b).length,cor=24,ce=6,alto=innerWidth<600?118:150,pc=n=>n/N*100;
 $('#gg').innerHTML=`<div style="position:relative"><em>Millones de litros que cayeron al río cada día</em><div id="gba" class="gfl">${dias.map(x=>`<span>${[6,10,24].includes(x.n)?`<b>${nf(x.v)}</b>`:''}<i style="height:${x.v<.05?0:Math.max(2,x.v/mx*(alto-32))}px"></i></span>`).join('')}${GORD.map(([d,t],i)=>`<u class="${i===2?'iz':i===3?'ve':''}" style="left:${pc(nd(d)+.5)}%"><span>${t}</span></u>`).join('')}</div>
<div id="gri"><div style="flex:${cor}">Riego sin orden de cierre: 24 días</div><div class="ce" style="flex:${ce}">Cerrado</div>${N>cor+ce?`<div style="flex:${N-cor-ce}"></div>`:''}</div>
<div class="gad"><span style="flex:${cor} 1 0">El Gobierno: <b>${cta(0,cor)} acciones en 24 días</b></span><span style="flex:${N-cor} 1 0"><b>${cta(cor,N)} en ${N-cor} días</b></span></div><div><div id="gpu" class="gfl">${dias.map(x=>`<span>${'<i></i>'.repeat(Math.min(x.h.length,5))}</span>`).join('')}</div></div>
<div id="gco" class="gfl" role="group" aria-label="Elegir un día">${dias.map(x=>`<button data-n="${x.n}" tabindex="-1" aria-pressed="false" aria-label="${fc(x.d)}. ${cifra(x)} ${x.h.length?x.h.length+(x.h.length>1?' medidas':' medida'):'Sin medidas encontradas'}"></button>`).join('')}</div></div>
<div class="gx" aria-hidden="true">${dias.filter(x=>x.n%7===0).map(x=>`<span style="left:${x.n?pc(x.n+.5):0}%">${fc(x.d)}</span>`).join('')}</div>`;
 $('#g19').innerHTML=`<em style="display:block;font-style:normal;font-size:13px;font-weight:500;color:var(--mu)">Medidas del 19 de diciembre: cuánto antes existía el dato</em>`+G19.map(([d,,t],i)=>`<button data-m="${i}" aria-pressed="false" style="margin-left:${pc(nd(d))}%;width:${pc(cor-nd(d)+1)}%">${t}: ${cor-nd(d)} días</button>`).join('');
 const fle=(k,x)=>`<button data-k="${k}" aria-label="${k<0?'Día anterior':'Día siguiente'}"${x?' disabled':''}><svg viewBox="0 0 12 12"><path d="${k<0?'M8 1.5 3.5 6 8 10.5':'M4 1.5 8.5 6 4 10.5'}"/></svg></button>`;
 let sel=24;const marca=()=>{$$('#gco button').forEach(b=>{const v=+b.dataset.n===sel;b.setAttribute('aria-pressed',v);b.tabIndex=v?0:-1});$$('#g19 button').forEach(b=>b.setAttribute('aria-pressed','false'))};
 const ver=n=>{sel=n;marca();const x=dias[n],o=GORD.find(y=>y[0]===x.d),q=DICHOS.filter(y=>y.d===x.d).length;
  $('#gp').innerHTML=`<div class="gph">${fle(-1,n===0)}<div><b>${fc(x.d)}</b>${cifra(x)}</div>${fle(1,n===N-1)}</div>`+(o?`<p class="re" style="margin-top:8px">${o[2]}</p>`:'')+`<ul${o?' style="margin-top:0"':''}>${x.h.length?x.h.map(item).join(''):'<li>No se encontraron medidas publicadas ese día.</li>'}</ul>`+(q?`<p><a href="#dijo-${x.d.slice(5)}">¿Es cierto lo que dijo ese día? ${q===1?'Un dicho comprobado':q+' dichos comprobados'}</a></p>`:'')};
 $('#gg').onclick=e=>{const b=e.target.closest('[data-n]');if(b)ver(+b.dataset.n)};
 $('#gco').onkeydown=e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(!k)return;e.preventDefault();const n=sel+k;if(n>=0&&n<N){ver(n);$(`#gco [data-n="${n}"]`).focus()}};
 $('#gp').onclick=e=>{const b=e.target.closest('[data-k]');if(b){const k=b.dataset.k;ver(sel+ +k);const c=$(`#gp [data-k="${k}"]`);(c.disabled?$('#gp button:not(:disabled)'):c).focus({preventScroll:true})}};
 $('#g19').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;const[d,t,,x]=G19[b.dataset.m];marca();b.setAttribute('aria-pressed','true');
  $('#gp').innerHTML=`<div class="gph"><div><b>${t}</b>Se hizo el 19 dic. El dato existía desde el ${fc(d)}: ${cor-nd(d)} días antes.</div></div><p>${x}</p><p><b>Qué responde el Gobierno:</b> que las medidas del 19 fueron más estrictas <a href="${S.tolde[1]}" target="_blank" rel="noopener">por la gravedad de esa descarga</a>, de ácido y durante más tiempo.</p>`};
 ver(24);
 // Lo que dijo y si calza: una barra con el total, un botón por día y los dichos de ese día.
 const RS=['v','u','a','d','e'],nr=(l,r)=>l.filter(x=>x.r===r).length,ddias=[...new Set(DICHOS.map(x=>x.d))],de=d=>DICHOS.filter(x=>x.d===d),barra=l=>RS.filter(r=>nr(l,r)).map(r=>`<i class="${r}" style="flex:${nr(l,r)}"></i>`).join('');
 $('#dba').innerHTML=`<div class="db" aria-hidden="true">${barra(DICHOS)}</div><ul>${RS.map(r=>`<li><i class="${r}"></i><b>${nr(DICHOS,r)}</b> ${{v:'calzan con los datos',u:'calzan en parte',a:'afirman más que los datos',d:'no calzan',e:'no se pueden comprobar'}[r]}</li>`).join('')}</ul>`;
 $('#ddi').innerHTML=ddias.map(d=>`<button data-d="${d}" aria-pressed="false" aria-label="${fc(d)}: ${de(d).length} ${de(d).length>1?'dichos':'dicho'}">${fc(d)}<span class="db">${barra(de(d))}</span></button>`).join('');
 // En pantallas anchas van en dos columnas independientes: uno a la izquierda y otro a la derecha. Al abrir uno no se mueve la otra columna.
 const dos=matchMedia('(min-width:900px)'),columnas=()=>{const l=$$('#ddp>ul>li');l.forEach((x,i)=>x.dataset.i??=i);l.sort((a,b)=>a.dataset.i-b.dataset.i);const c=(dos.matches?[0,1]:[0]).map(()=>Object.assign(document.createElement('ul'),{className:'au'}));l.forEach((x,i)=>c[i%c.length].append(x));$('#ddp').replaceChildren(...c.filter(u=>u.children.length))};dos.onchange=columnas;
 const verD=d=>{$$('#ddi button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===d));
  $('#ddp').innerHTML='<ul>'+de(d).map(x=>`<li><details class="q"><summary><b>${x.t}</b><span><b class="mk r-${x.r}">${GRES[x.r]}</b>${x.p?`<b class="mk s-${x.p[1]}">${GDES[x.p[1]]}: ${x.p[0]}</b>`:''}</span></summary><div><small class="dq">${x.q}, <a href="${S[x.s][1]}" target="_blank" rel="noopener">${S[x.s][0].split(':')[0]}</a></small><p><b>Datos que dio:</b> ${x.dio}</p><p><b>Qué muestran los datos:</b> ${x.x}</p>${x.p?`<p class="de ${x.p[1]}"><b>${GDES[x.p[1]]}, ${x.p[0]}:</b> ${x.p[2]}</p>`:''}</div></details></li>`).join('')+'</ul>';columnas()};
 $('#ddi').onclick=e=>{const b=e.target.closest('button');if(b){verD(b.dataset.d);dir('dijo-'+b.dataset.d.slice(5))}};
 verD(ddias[ddias.length-1]);verDicho=m=>{const d='2026-'+m;if(!ddias.includes(d))return false;verD(d);return true};
 $('#gdias').innerHTML=`<div class="gd">${GDIAS.map(([d,t,e])=>{const n=nd(d);return`<div class="gf"><span>${t}</span><div><i class="ba${e?'':' ok'}" style="width:${pc(n)}%"></i></div><em><b>${n}</b> ${n===1?'día':'días'}</em></div>`}).join('')}</div>`;
 $('#glin').innerHTML=dias.filter(x=>x.h.length).map(x=>`<div class="gdia"><div><h4 id="${id(x.d)}">${fc(x.d)}</h4><small>día ${x.n}</small>${mil(x.v)?`<small class="caia">cayeron ${mil(x.v)}</small>`:''}</div><ul>${x.h.map(item).join('')}</ul></div>`).join('')}
$$('#page h3[id],#page h4[id]').forEach(h=>{const a=document.createElement('a'),i='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/></svg>';
 a.className='anc';a.href='#'+h.id;a.title='Copiar el enlace a esta parte';a.setAttribute('aria-label',a.title);a.innerHTML=i;h.insertBefore(a,h.querySelector('br'));
 a.onclick=async e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();quieto=Date.now()+700;dir(h.id,1);if(await copia(enlace()+'#'+h.id)){a.classList.add('ok');a.textContent='Copiado';a.setAttribute('aria-label','Enlace copiado');setTimeout(()=>{a.classList.remove('ok');a.innerHTML=i;a.setAttribute('aria-label',a.title)},1600)}}});
function masCierra(){$('#masm').classList.remove('ab');$('#mas').setAttribute('aria-expanded','false')}
function show(t,push){tab=t;contar(t);if(push)dir(t==='linea'?'':t,1);$$('nav [data-t]').forEach(b=>b.setAttribute('aria-current',b.dataset.t===t?'page':'false'));masCierra();$('#mas').classList.toggle('si',!!$(`#masm [data-t=${t}]`));$('#page').hidden=t==='linea';document.body.dataset.tab=t;if(t!=='linea'){stop();$('#page').scrollTop=0;$$('#page>section').forEach(s=>s.hidden=s.id!=='t-'+t);if(t==='datos')charts();if(t==='salud')llave()}else{resize()}}
// ---- sensor del río: viene incluido en la página y, en el sitio oficial, se renueva solo con rio.json (deploy/rio) ----
let RIO={r:DGA.map(r=>{const[m,d,h]=r[0].split('-');return[`2026-${m}-${p2(d)}T${p2(h)}:00`,r[1],r[2]]}),u:'2026-12-22T10:44',ph:7.35,ce:301};
function rioLee(){const v=RIO.ph,h=(Date.now()-T(RIO.u))/36e5;
 const q=v<5.5?'muy ácido: bajo el mínimo para riego':v<6?'ácido: bajo el mínimo para la vida acuática':v<7?'más ácido que lo habitual':v>8.5?'más alcalino que lo habitual':'dentro de lo habitual';
 const s=RIO.ce>400?'Más sales que lo habitual':'Sales dentro de lo habitual';
 const x=`<p><b>pH ${nf(v,2)}</b>, ${q}. ${s} (${nf(RIO.ce)} µS/cm).</p><p class="z">Medido el ${fd(T(RIO.u),1)}, en Los Almendros.${h>24?` <b>Es un dato de hace ${h<48?'más de un día':nf(Math.floor(h/24))+' días'}: puede haber cambiado.</b>`:''} El sensor no mide metales.</p>`;
 $('#rio').innerHTML=x;$('#rio2').innerHTML=x;$('#au1').textContent=`Último dato: ${fd(T(RIO.u),1)}.`}
function rioTrae(){if(!location.protocol.startsWith('http'))return;const f=/^\d{4}-\d\d-\d\dT\d\d:\d\d$/;fetch('/rio.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{
 if(j&&f.test(j.u)&&j.u>RIO.u&&j.ph>=2&&j.ph<=10&&j.ce>0&&j.ce<=2e4&&Array.isArray(j.r)&&j.r.length>100&&j.r.every(r=>f.test(r[0])&&Number.isFinite(r[1])&&Number.isFinite(r[2]))){RIO={r:j.r,u:j.u,ph:j.ph,ce:j.ce};if(tab==='datos')charts()}
 rioLee()}).catch(()=>{})}
// ---- laboratorio de la DGA: igual que el sensor, viene incluido y se renueva solo con dga.json (deploy/dga) ----
let DL=/*DGALAB*/;
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),dlN=v=>v==null?'–':typeof v==='string'?'menos de '+nf(+v.slice(1),3):nf(v,v<1?3:v<10?2:1),
 dlV=v=>v==null?'':typeof v==='string'||v<=.2?'bajo la norma':nf(v/.2,v/.2<10?1:0)+' veces la norma';
function dlTabla(m,t){return`<div class="tw"><table class="tdga"><tr><th>${t}</th><th>Manganeso</th><th>Cobre</th></tr>${m.map(x=>`<tr><td>${esc(x.p)}<small>${fd(T(x.t),1)}</small></td><td>${dlN(x.mn)}<small>${dlV(x.mn)}</small></td><td>${dlN(x.cu)}<small>${dlV(x.cu)}</small></td></tr>`).join('')}</table></div>`}
// Gráficos: barras para la última muestra de cada canal, agrupadas por día, y líneas en el tiempo para el río.
const dlRef=p=>/^(estero yerba loca|río molina|estero plomito|estero arrayán)/i.test(p),dlNum=v=>typeof v==='number'?v:v==null?null:+v.slice(1),dlR=v=>v==null?'sin dato':typeof v==='string'||v<=.2?'<i>bajo la norma</i>':`<b>${nf(v/.2,v/.2<10?1:0)}</b> veces`,
 dlTip=(m,k)=>esc([m[0].p,...m.map(x=>`${fd(T(x.t),1)}: ${dlN(x[k])} mg/L`)].join('\n'));
function dlBarras(m,k,max){let dia='';return`<div class="gd" style="--n:${.2/max}"><span class="nn">norma 0,2</span><i class="nl"></i>${m.map(x=>{const v=dlNum(x[k]),d=x.t.slice(0,10),h=d===dia?'':`<p>${fd(T(d))}</p>`;dia=d;return h+`<div class="gf" data-tip="${dlTip([x],k)}"><span>${esc(x.p.replace(/^Canal /i,''))}</span><div><i class="ba${v>.2?'':' ok'}" style="width:${(v||0)/max*100}%"></i></div><em>${dlR(x[k])}</em></div>`}).join('')}</div>`}
const dlCorto=p=>p.replace('Río Maipo en Naltahua, antes del Mapocho','Naltahua').replace('Río Maipo en el puente Lo Gallardo','Lo Gallardo').replace('Río Mapocho después del estero Colina','Estero Colina').replace('Río Mapocho después del Zanjón de la Aguada','Zanjón Aguada').replace('Río Mapocho en El Monte','El Monte').replace('Río Maipo en Cabimbao','Maipo').replace('Río Maipo en la desembocadura','Maipo, costa').replace('Río Mapocho después del estero Hualtatas','Hualtatas').replace('Confluencia La Disputada, bajo la mina','La Disputada').replace('Río San Francisco antes del Yerba Loca','San Francisco').replace('Río Mapocho en Los Almendros','Mapocho').replace(/^Río Mapocho (en|después del estero) /,'Mapocho, ').replace(/^(Estero (?:Arrayán|Manzanito)) en .*/,'$1').replace(/^(Estero|Río) /,'').replace('Plomito-Dolores, sobre el derrame','Plomito'),
 DLC=[[/disputada/i,'#c98500'],[/san francisco/i,'#9085e9'],[/mapocho en los almendros/i,'#1fa394']];
// El río en el tiempo. Abajo van los días exactos en que se tomaron las muestras. Cada línea horizontal multiplica por 10.
function dlTiempo(id,k){const el=$(id),W=el.clientWidth;if(!W)return;const H=300,m={l:40,r:108,t:22,b:26},M=DL.m.filter(x=>!/^canal /i.test(x.p)&&dlNum(x[k])>0),V=M.map(x=>dlNum(x[k])),lo=Math.min(.1,10**Math.floor(Math.log10(Math.min(...V)))),hi=10**Math.ceil(Math.log10(Math.max(...V))),D=[...new Set(M.map(x=>x.t.slice(0,10)))].sort(),x0=T(D[0])-432e5,x1=T(D[D.length-1])+1296e5,
  X=s=>m.l+(T(s)-x0)/(x1-x0)*(W-m.l-m.r),Y=v=>H-m.b-Math.log10(v/lo)/Math.log10(hi/lo)*(H-m.t-m.b),g=new Map();M.sort((a,b)=>a.t<b.t?-1:1).forEach(x=>g.set(x.p,[...(g.get(x.p)||[]),x]));
 let s=`<svg width="${W}" height="${H}" role="img" aria-label="${k==='mn'?'Manganeso':'Cobre'} en el río y sus esteros por fecha, según la DGA. Los datos están en la tabla de abajo.">`;for(let v=lo;v<=hi*1.01;v*=10)s+=`<line class="gr" x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${m.l-6}" y="${Y(v)+4}" text-anchor="end">${nf(v,v<.01?3:v<.1?2:v<1?1:0)}</text>`;
 let ult=-99;D.forEach(d=>{const x=X(d+'T12:00');s+=`<line class="gr" x1="${x}" x2="${x}" y1="${m.t}" y2="${H-m.b}"/>`;if(x-ult>35){s+=`<text x="${x}" y="${H-8}" text-anchor="middle">${fd(T(d)).replace(/ \d{4}$/,'')}</text>`;ult=x}});
 s+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(.2)}" y2="${Y(.2)}" stroke="#efe6d8" stroke-dasharray="5 4" opacity=".75"/><text x="${m.l+5}" y="${Y(.2)-6}" class="rf">Norma de riego: 0,2</text>`;
 const E=[];g.forEach((a,p)=>{const re=dlRef(p),c=re?'#9c8f7e':(DLC.find(q=>q[0].test(p))||[0,'#cfc2b0'])[1],P=a.map(x=>[X(x.t),Y(dlNum(x[k]))]);s+=`<path d="M${P.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="2"${re?' stroke-dasharray="4 4"':''}/>`+P.map((q,i)=>`<circle cx="${q[0]}" cy="${q[1]}" r="4.5" fill="${typeof a[i][k]==='string'?'#1a1512':c}" stroke="${typeof a[i][k]==='string'?c:'#1a1512'}" stroke-width="2"/>`).join('');const f=P[P.length-1];E.push({p,x:f[0],y:f[1],c})});
 // Los nombres van al final de cada línea. Si dos quedan muy juntos, se separan.
 E.sort((a,b)=>a.y-b.y);const fin=E.filter(e=>e.x>W-m.r-90);for(let v=0;v<300;v++)for(let i=1;i<fin.length;i++){const f=15-((fin[i].ty??fin[i].y)-(fin[i-1].ty??fin[i-1].y));if(f>0){fin[i-1].ty=(fin[i-1].ty??fin[i-1].y)-f/2;fin[i].ty=(fin[i].ty??fin[i].y)+f/2}}
 E.forEach(e=>{const f=fin.includes(e),tx=f?W-m.r+10:e.x+9,ty=e.ty??e.y;s+=(f?`<path d="M${e.x+6} ${e.y}L${tx-3} ${ty}" stroke="${e.c}" opacity=".45" fill="none"/>`:'')+`<text class="rf" x="${tx}" y="${ty+4}">${esc(dlCorto(e.p))}</text>`});
 s+=`<line class="ch" y1="${m.t}" y2="${H-m.b}" x1="-9" x2="-9"/></svg><div class="tip" hidden></div>`;el.innerHTML=s;const tp=el.querySelector('.tip'),ch=el.querySelector('.ch');
 el.onpointermove=el.onpointerdown=e=>{const z=e.clientX-el.getBoundingClientRect().left,d=D.reduce((a,q)=>Math.abs(X(q+'T12:00')-z)<Math.abs(X(a+'T12:00')-z)?q:a),x=X(d+'T12:00');ch.setAttribute('x1',x);ch.setAttribute('x2',x);tp.hidden=false;tp.innerHTML=`<b>${fd(T(d))}</b>`+M.filter(q=>q.t.startsWith(d)).sort((a,b)=>dlNum(b[k])-dlNum(a[k])).map(q=>`<br>${q.t.slice(11)} ${esc(dlCorto(q.p))}: ${dlN(q[k])} (${typeof q[k]==='string'||q[k]<=.2?'bajo la norma':nf(q[k]/.2,q[k]<2?1:0)+' veces'})`).join('');const w=tp.offsetWidth;tp.style.left=Math.max(0,Math.min(W-w,x+(x>W/2?-w-10:10)))+'px'};el.onpointerleave=()=>{tp.hidden=true;ch.setAttribute('x1',-9);ch.setAttribute('x2',-9)}}
const dlRio=()=>{dlTiempo('#dg1','mn');dlTiempo('#dg2','cu')};
// La DGA escribe el mismo lugar de varias formas según el informe.
const dlLugar=p=>/^ma-?0?6$/i.test(p)?'Río Maipo en la desembocadura':/maipo en naltahua/i.test(p)?'Río Maipo en Naltahua, antes del Mapocho':/mp-?2\.2|junta E\. Colina/i.test(p)?'Río Mapocho después del estero Colina':/mp-?2\.3|zanj[oó]n de la aguada/i.test(p)?'Río Mapocho después del Zanjón de la Aguada':/mapocho en el monte|^mp-?2 el monte/i.test(p)?'Río Mapocho en El Monte':/lo gallardo/i.test(p)?'Río Maipo en el puente Lo Gallardo':p.replace(/^.*?Nsca (?:Obs|C) ?- ?/,'').replace(/ antes junta Río San Francisco$/,'').replace(/^Confluencia ?\/ ?La Disputada$/,'Confluencia La Disputada, bajo la mina').replace('Desp de junta Con Estero','después del estero').replace('Estero del Arrayan en la Montosa','Estero Arrayán en La Montosa');
function dlLee(){DL.m.forEach(x=>x.p=dlLugar(x.p));const M=DL.m,esC=x=>/^canal /i.test(x.p),can=M.filter(esC).sort((a,b)=>a.t<b.t?1:-1),rio=M.filter(x=>!esC(x)).sort((a,b)=>a.t<b.t?1:-1),so=k=>can.filter(x=>typeof x[k]==='number'&&x[k]>.2).length,cd=can.filter(x=>typeof x.cd==='number').length;
 const uno=[...new Map([...can].reverse().map(x=>[x.p,x])).values()].sort((a,b)=>a.t.slice(0,10)<b.t.slice(0,10)?-1:a.t.slice(0,10)>b.t.slice(0,10)?1:(dlNum(b.mn)||0)-(dlNum(a.mn)||0)),max=Math.max(...uno.flatMap(x=>[dlNum(x.mn)||0,dlNum(x.cu)||0])),dos=(a,b)=>`<div class="two"><div><h4>Manganeso</h4>${a}</div><div><h4>Cobre</h4>${b}</div></div>`,
 tabla=(m,t)=>`<details><summary>Ver los datos en una tabla (${m.length} muestras)</summary>${dlTabla(m,t)}</details>`;
 $('#dlc').innerHTML=`<p><b>${so('mn')} de ${can.length} muestras de canales superan la norma de riego en manganeso, y ${so('cu')} en cobre.</b> ${cd?`Se detectó cadmio en ${cd}.`:'No se detectó cadmio en ninguna.'} Es agua de riego, no de la llave ni de las verduras.</p>`+dos(dlBarras(uno,'mn',max),dlBarras(uno,'cu',max))+tabla(can,'Canal de riego');
 $('#dlr').innerHTML=dos('<div class="ch-w" id="dg1"></div>','<div class="ch-w" id="dg2"></div>')+(rio[0].t<'2026-12-19'?`<p><b>No muestra el tercer derrame.</b> La última muestra del río que ha publicado la DGA es del ${fd(T(rio[0].t))}, y ese derrame fue el 19.</p>`:'')+tabla(rio,'Río o estero');if(tab==='datos')dlRio();
 const u=M.reduce((a,x)=>x.e>a.e?x:a),h=(Date.now()-T(DL.v))/36e5,t=`Último informe: N° ${esc(u.i)}, del ${fd(T(u.e))}. Muestra más reciente: ${fd(T(M.reduce((a,x)=>x.t>a.t?x:a).t),1)}.`;
 $('#dlu').textContent=t;$('#au2').textContent=t+(h>72?' No se ha podido revisar en los últimos días.':'')}
// Cuatro canales que mide la Seremi de Agricultura (minuta 12 de Achipia y portal del Gobierno). Es una copia fija: no se actualiza sola.
const CAN=/*CANALES*/;
{const t=[...new Map([...CAN].sort((a,b)=>a.t<b.t?-1:1).map(x=>[x.p,x])).values()].sort((a,b)=>a.t.slice(0,10)<b.t.slice(0,10)?-1:a.t.slice(0,10)>b.t.slice(0,10)?1:b.mn-a.mn),max=Math.max(...t.flatMap(x=>[x.mn,x.cu]));
 $('#c21').innerHTML=`<div class="two"><div><h4>Manganeso</h4>${dlBarras(t,'mn',max)}</div><div><h4>Cobre</h4>${dlBarras(t,'cu',max)}</div></div><details><summary>Ver los datos en una tabla (${CAN.length} muestras)</summary>${dlTabla([...CAN].sort((a,b)=>a.t<b.t?1:-1),'Canal de riego')}</details>`}
// ---- agua de la llave: tabla de la SISS (calculo/llave.py). [minutos desde el 1 de noviembre, mg/L (negativo: menos de), comuna] ----
const LLA=/*LLAVE*/,LL0=T('2026-11-01'),LLC=['Lo Barnechea','Las Condes','Vitacura'],llV=(v,d)=>v<0?'menos de '+nf(-v,d):nf(v,d);
function llGraf(id,k,lim,d,n){const el=$(id),W=el.clientWidth;if(!W)return;const H=230,m={l:46,r:12,t:24,b:26},M=LLA[k],x1=58*1440,X=t=>m.l+t/x1*(W-m.l-m.r),Y=v=>H-m.b-v/(lim*1.12)*(H-m.t-m.b),dr=(T('2026-11-25T03:40')-LL0)/6e4;
 let s=`<svg width="${W}" height="${H}" role="img" aria-label="${n} en el agua de la llave por fecha. Todas las muestras están bajo el límite. El resumen está en la tabla de abajo.">`;
 for(let i=0;i<=4;i++){const v=lim*i/4;s+=`<line class="gr" x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${m.l-6}" y="${Y(v)+4}" text-anchor="end">${nf(v,v?d:0)}</text>`}
 for(let i=0;i<58;i+=W<420?14:7){const f=new Date(2026,10,1+i);s+=`<text x="${X(i*1440)}" y="${H-7}" text-anchor="${i?'middle':'start'}">${f.getDate()} ${MES[f.getMonth()]}</text>`}
 s+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(lim)}" y2="${Y(lim)}" stroke="#efe6d8" stroke-dasharray="5 4" opacity=".75"/><text x="${m.l+5}" y="${Y(lim)-6}" class="rf">Límite: ${nf(lim,k==='mn'?1:2)}</text><line x1="${X(dr)}" x2="${X(dr)}" y1="${Y(lim)}" y2="${H-m.b}" stroke="#d9743f" stroke-width="1.5"/><text x="${X(dr)-6}" y="${Y(lim)+16}" text-anchor="end" class="rf">Primer derrame</text>`;
 M.forEach(p=>s+=p[1]<0?`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(-p[1]).toFixed(1)}" r="2.6" fill="#1a1512" stroke="#1fa394"/>`:`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3" fill="#1fa394" fill-opacity=".8"/>`);
 el.innerHTML=s+`<line class="ch" y1="${m.t}" y2="${H-m.b}" x1="-9" x2="-9"/></svg><div class="tip" hidden></div>`;const tp=el.querySelector('.tip'),ch=el.querySelector('.ch');
 el.onpointermove=el.onpointerdown=e=>{const z=e.clientX-el.getBoundingClientRect().left,q=M.reduce((a,p)=>Math.abs(X(p[0])-z)<Math.abs(X(a[0])-z)?p:a),di=Math.floor(q[0]/1440),g=M.filter(p=>Math.floor(p[0]/1440)===di),a=X(q[0]),mx=g.reduce((a,p)=>p[1]>a[1]?p:a);ch.setAttribute('x1',a);ch.setAttribute('x2',a);tp.hidden=false;tp.innerHTML=`<b>${fd(LL0+q[0]*6e4)}</b><br>${g.length} ${g.length>1?'muestras':'muestra'}<br>${g.length>1?'La más alta':'Resultado'}: ${llV(mx[1],4)} mg/L<br>${LLC[mx[2]]}`;const w=tp.offsetWidth;tp.style.left=Math.max(0,Math.min(W-w,a+(a>W/2?-w-10:10)))+'px'};el.onpointerleave=()=>{tp.hidden=true;ch.setAttribute('x1',-9);ch.setAttribute('x2',-9)}}
const llave=()=>{llGraf('#lg1','mn',.1,3,'Manganeso');llGraf('#lg2','as',.01,4,'Arsénico')};
{const S=[];for(let i=0;i<58;i+=7){const f=k=>{const g=LLA[k].filter(p=>p[0]>=i*1440&&p[0]<(i+7)*1440);return g.length?llV(Math.max(...g.map(p=>p[1]))<0?Math.min(...g.map(p=>p[1])):Math.max(...g.map(p=>p[1])),k==='as'?4:3)+`<small>${g.length} muestras</small>`:'–'},a=new Date(2026,10,1+i),b=new Date(2026,10,Math.min(58,7+i));S.push(`<tr><td>${a.getDate()} ${MES[a.getMonth()]}${+a===+b?'':` al ${b.getDate()} ${MES[b.getMonth()]}`}</td><td>${f('mn')}</td><td>${f('as')}</td><td>${f('cu')}</td></tr>`)}
 $('#llt').innerHTML='<tr><th>El más alto de cada semana, mg/L</th><th>Manganeso</th><th>Arsénico</th><th>Cobre</th></tr>'+S.join('')}
// Detalle al pasar el mouse o tocar una fila.
{const tp=document.createElement('div');tp.className='tip gt';tp.hidden=true;$('#t-datos').append(tp);const ve=e=>{const x=e.target.closest&&e.target.closest('[data-tip]');tp.hidden=!x;if(!x)return;tp.textContent=x.dataset.tip;const p=$('#page').getBoundingClientRect(),r=x.getBoundingClientRect(),w=tp.offsetWidth,c=e.clientX;tp.style.left=Math.max(p.left+8,Math.min(p.right-w-16,c-w/2))+'px';tp.style.top=r.top-tp.offsetHeight-6+'px'};
 $('#t-datos').addEventListener('pointermove',ve);$('#t-datos').addEventListener('pointerleave',()=>tp.hidden=true);$('#t-datos').addEventListener('pointerdown',ve);$('#page').addEventListener('scroll',()=>tp.hidden=true,{passive:true})}
function dlTrae(){if(!location.protocol.startsWith('http'))return;fetch('/dga.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{const n=v=>v==null||Number.isFinite(v)||/^<[\d.]{1,9}$/.test(v),f=/^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/;
 if(j&&f.test(j.v)&&j.v>DL.v&&Array.isArray(j.m)&&j.m.length>=DL.m.length&&j.m.every(x=>f.test(x.t)&&f.test(x.e)&&typeof x.p==='string'&&typeof x.i==='string'&&['mn','cu','cd'].every(k=>n(x[k])))){DL=j;dlLee()}}).catch(()=>{})}
// ---- gráficos ----
function chart(id,o){const el=$(id),W=Math.max(300,el.clientWidth),H=o.h||230,m={l:46,r:16,t:14,b:26},x=t=>m.l+(t-o.x0)/(o.x1-o.x0)*(W-m.l-m.r),y=v=>o.log?H-m.b-(Math.log(v/o.y0)/Math.log(o.y1/o.y0))*(H-m.t-m.b):H-m.b-(v-o.y0)/(o.y1-o.y0)*(H-m.t-m.b);
 let s=`<svg width="${W}" height="${H}" role="img" aria-label="${o.alt}">`;o.yt.forEach(v=>s+=`<line class="gr" x1="${m.l}" x2="${W-m.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${m.l-7}" y="${y(v)+4}" text-anchor="end">${nf(v,v<1&&v?1:0)}</text>`);
 const days=(o.x1-o.x0)/864e5,st=W<520?Math.ceil(days/5):Math.ceil(days/9);for(let d=o.x0;d<=o.x1;d+=st*864e5){const D=new Date(d);s+=`<text x="${x(d)}" y="${H-7}" text-anchor="middle">${D.getDate()} ${MES[D.getMonth()]}</text>`}
 if(o.band)s+=`<path d="M${o.band.map(p=>x(p[0])+','+y(p[1])).join('L')}L${[...o.band].reverse().map(p=>x(p[0])+','+y(p[2])).join('L')}Z" fill="${o.series[0].c}" opacity=".2"/>`;
 if(o.ref)s+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y(o.ref[0])}" y2="${y(o.ref[0])}" stroke="#efe6d8" stroke-dasharray="5 4" opacity=".75"/><text x="${o.rx?x(o.rx):m.l+8}" y="${y(o.ref[0])-6}" text-anchor="${o.rx?'middle':'start'}" class="rf">${o.ref[1]}</text>`;
 o.series.forEach(r=>{if(!r.dots)s+=`<path d="M${r.d.map(p=>x(p[0]).toFixed(1)+','+y(p[1]).toFixed(1)).join('L')}" fill="none" stroke="${r.c}" stroke-width="2" stroke-linejoin="round"/>`;else r.d.forEach(p=>s+=`<line x1="${x(p[0])}" x2="${x(p[0])}" y1="${H-m.b}" y2="${y(p[1])}" stroke="${r.c}" stroke-width="2" opacity=".55"/><circle cx="${x(p[0])}" cy="${y(p[1])}" r="4.5" fill="${r.c}" stroke="#1b1713" stroke-width="2"/>`);if(r.n&&r.end){const p=r.d[r.d.length-1];s+=`<text class="en" x="${x(p[0])-6}" y="${y(p[1])+(r.dy||-8)}" text-anchor="end">${r.end}</text>`}});
 s+=`<line class="ch" y1="${m.t}" y2="${H-m.b}" x1="-9" x2="-9"/></svg><div class="tip" hidden></div>`;el.innerHTML=s;const tp=el.querySelector('.tip'),ch=el.querySelector('.ch');
 el.onpointermove=el.onpointerdown=e=>{const b=el.getBoundingClientRect(),t=o.x0+(e.clientX-b.left-m.l)/(W-m.l-m.r)*(o.x1-o.x0),near=o.series[0].d.reduce((a,p)=>Math.abs(p[0]-t)<Math.abs(a[0]-t)?p:a),X=x(near[0]);ch.setAttribute('x1',X);ch.setAttribute('x2',X);tp.hidden=false;tp.innerHTML=o.tip(near[0]);const w=tp.offsetWidth;tp.style.left=Math.max(0,Math.min(W-w,X+(X>W/2?-w-10:10)))+'px'};el.onpointerleave=()=>{tp.hidden=true;ch.setAttribute('x1',-9);ch.setAttribute('x2',-9)}}
// Río Maipo en San Antonio, 20 de diciembre (informe preliminar PUCV-UPLA): el valor más alto y el más bajo entre los dos laboratorios. Más las muestras de la DGA (informes 430, 432, 433 y 440 de 2026).
{const f='2026-12-20T12:00',m=[{p:'Río, el más alto',t:f,mn:1.08,cu:.764},{p:'Río, el más bajo',t:f,mn:.509,cu:.098},{p:'Río, DGA en Cabimbao',t:f,mn:.482,cu:.078},{p:'Río, DGA en la costa',t:f,mn:.438,cu:.067},{p:'Pozo, el más alto',t:f,mn:1.004,cu:'<0.05'},{p:'Pozo, el más bajo',t:f,mn:.403,cu:.038},{p:'Río, DGA en la costa',t:'2026-12-21T10:09',mn:1.34,cu:.863},{p:'Antes de recibir al Mapocho',t:'2026-12-22T15:47',mn:.339,cu:.02},{p:'Después, en Cabimbao',t:'2026-12-22T10:55',mn:.864,cu:.643},{p:'Después, en Lo Gallardo',t:'2026-12-22T12:20',mn:.855,cu:.671},{p:'Río, en invierno',t:'2004-07-01',mn:1.64,cu:.07},{p:'Río, en primavera',t:'2004-07-01',mn:.19,cu:.039}],b=k=>dlBarras(m,k,1.64).replace(/ data-tip="[^"]*"/g,'').replace('1 jul 2004','Antes: estudio de 2004');
 $('#gmai').innerHTML=`<div class="two"><div><h4>Manganeso</h4>${b('mn')}</div><div><h4>Cobre</h4>${b('cu')}</div></div>`}
// Verduras de la minuta 13 de Achipia: los gráficos salen de la misma tabla que se ve debajo.
{const f=[...document.querySelectorAll('#tver tr[data-cd]')].map(r=>({p:r.cells[0].textContent,cd:+r.dataset.cd,cu:+r.dataset.cu})),fila=(x,w,ok,r)=>`<div class="gf"><span>${esc(x.p)}</span><div><i class="ba${ok?' ok':''}" style="width:${w}%"></i></div><em>${r}</em></div>`,m=Math.max(...f.map(x=>x.cd)),q=Math.max(...f.map(x=>x.cu));
 $('#gver').innerHTML=`<div class="two"><div><h4>Cadmio, frente al límite europeo de cada verdura</h4><div class="gd" style="--n:${100/m}"><span class="nn">límite</span><i class="nl"></i>${[...f].sort((a,b)=>b.cd-a.cd).map(x=>fila(x,x.cd/m*100,x.cd<=100,`<b>${nf(x.cd,x.cd<10?1:0)}</b> %`)).join('')}</div></div><div><h4>Cobre, en mg por kilo</h4><div class="gd">${[...f].sort((a,b)=>b.cu-a.cu).map(x=>fila(x,x.cu/q*100,0,`<b>${nf(x.cu,1)}</b> mg/kg`)).join('')}</div></div></div>`}

$('#tse').innerHTML='<tr><th>Día</th><th>Máximo, mg/L</th><th>Veces la norma de riego</th></tr>'+SE.map(p=>`<tr><td>${fd(T(p[0]))}</td><td>${nf(p[1],p[1]<1?2:1)}</td><td>${nf(p[1]/.2)}</td></tr>`).join('');
function charts(){dlRio();chart('#g5',{alt:'Manganeso máximo de cada día en la bocatoma San Enrique',x0:T('2026-11-24T12:00'),x1:T('2026-12-30T18:00'),log:1,y0:.1,y1:100,yt:[.1,1,10,100],ref:[.6,'Para producir agua potable: 0,6'],series:[{c:'#1fa394',d:SE.map(p=>[T(p[0]),p[1]])}],tip:t=>{const v=SE.find(p=>T(p[0])===t)[1];return`<b>${fd(t)}</b><br>Máximo: ${nf(v,v<1?2:1)} mg/L<br>${nf(v/.2)} veces la norma de riego`}});const h=i=>L0+i*36e5,c1='#1fa394',c2='#d9743f',ix=LIT.c.map((_,i)=>i).filter(i=>i%3===0||i===LIT.c.length-1);
 chart('#g1',{alt:'Litros acumulados según el cálculo de esta página y según la empresa',h:260,x0:L0,x1:h(LIT.c.length-1),y0:0,y1:600,yt:[0,150,300,450,600],band:ix.map(i=>[h(i),LIT.lo[i]/100,LIT.hi[i]/100]),series:[{n:'c',c:c1,d:ix.map(i=>[h(i),LIT.c[i]/100])},{n:'e',c:c2,d:ix.map(i=>[h(i),LIT.em[i]/100])}],tip:t=>`<b>${fd(t,1)}</b><br>Cálculo independiente: ${nf(litAt(LIT.c,t))} millones<br>Rango: ${nf(litAt(LIT.lo,t))} a ${nf(litAt(LIT.hi,t))}<br>Empresa: ${nf(litAt(LIT.em,t))} millones`});
 const a=T('2026-11-24'),b=T('2026-12-29'),mk=k=>[[T('2026-11-24T12:00'),k==='Ma'?.51:.98],...LK.map((d,i)=>[LT[i],LAB[d]['RM-LA'][k]])];
 const mm=mk('Ma'),cu=mk('Co');[['#g2',mm,'Manganeso',c1],['#g3',cu,'Cobre',c1]].forEach(([q,d,n,c])=>chart(q,{alt:n+' total en Los Almendros por día',x0:a,x1:b,log:1,y0:.1,y1:200,yt:[.1,1,10,100],ref:[.2,'Norma de riego: 0,2'],series:[{c,d,dots:1}],tip:t=>{const v=d.find(p=>p[0]===t)[1];return`<b>${fd(t,1)}</b><br>${n}: ${nf(v,2)} mg/L<br>${nf(v/.2)} veces la norma`}}));
 const ph=RIO.r.filter(r=>r[1]!=null).map(r=>[T(r[0]),r[1],r[2]]);
 chart('#g4',{alt:'pH del Mapocho en el sensor DGA',x0:T('2026-12-02'),x1:Math.max(T('2026-12-23'),ph[ph.length-1][0]+36e5),y0:Math.min(4,Math.floor(Math.min(...ph.map(p=>p[1])))),y1:Math.max(8.4,...ph.map(p=>p[1])),yt:[4,5,6,7,8],ref:[5.5,'Mínimo para riego: 5,5'],rx:T('2026-12-14'),series:[{c:c1,d:ph.map(p=>[p[0],p[1]])}],tip:t=>{const p=ph.find(q=>q[0]===t);return`<b>${fd(t,1)}</b><br>pH ${nf(p[1],1)}<br>Conductividad: ${nf(p[2])} µS/cm`}});
 $('#tb').innerHTML='<tr><th>Fecha</th><th>Manganeso</th><th>Cobre</th><th>Veces la norma (Mn)</th></tr>'+mm.map((p,i)=>`<tr><td>${fd(p[0])}</td><td>${nf(p[1],2)}</td><td>${nf(cu[i][1],2)}</td><td>${nf(p[1]/.2)}</td></tr>`).join('')}
// ---- compartir ----
const SITIO='/*URL*/',DT=document.title;
const enlace=()=>{let m=false;try{m=window.top!==window}catch(e){m=true}const propio=!m&&/^https?:$/.test(location.protocol);return SITIO||(propio?location.origin+location.pathname:location.href.split('#')[0])};
const SI={wa:'<path d="M4 20l1.2-4A8 8 0 1 1 8.300 19z"/><path d="M9 8.500c0 3.500 3 6.500 6.500 6.500l.8-1.800-2-1-1 .8c-1-.4-1.900-1.300-2.300-2.300l.8-1-1-2z"/>',x:'<path d="M5 4l14 16M19 4L5 20"/>',fb:'<path d="M14 21v-8h3l.5-3.500H14V7.500C14 6.300 14.500 5.500 16 5.500h1.700V2.500C15 2 10.500 2 10.500 7v2.500H8V13h2.500v8z"/>',ln:'<path d="M10 14a4.500 4.500 0 0 0 6.500 0l3-3a4.600 4.600 0 0 0-6.500-6.500L11.500 6"/><path d="M14 10a4.500 4.500 0 0 0-6.500 0l-3 3A4.600 4.600 0 0 0 11 19.500L12.500 18"/>',ok:'<path d="M4 12.500l5.500 5.500L20 6.500"/>',im:'<path d="M7 9V3h10v6M7 17H4V9h16v8h-3"/><path d="M7 14h10v7H7z"/>',mas:'<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>'};
const sv=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${SI[k]}</svg>`;
function shCerrar(f){$('#shm').hidden=true;$('#shb').setAttribute('aria-expanded','false');if(f)$('#shb').focus()}
// total vertido hasta ahora, en millones de litros. Lo usan el mensaje de compartir y el sticker
const total=(s='c')=>litAt(LIT[s],Date.now())+(AHORA.caudal?Math.max(0,(Date.now()-T(AHORA.desde))/1000*AHORA.caudal/1e6):0);
const conMarca=k=>{const u=enlace();return u+(u.includes('?')?'&':'?')+'de='+k};
function shAbrir(){const u=conMarca('copia'),e=encodeURIComponent,m=$('#shm'),tx=`${DT}\n\nUnos ${nf(total())} millones de litros de agua de la mina vertidos al río, como ${nf(total()/2.5)} piscinas olímpicas (estimación independiente).`;let nat=false;try{nat=!!navigator.share&&window.top===window}catch(x){}
 m.innerHTML=`<a role="menuitem" target="_blank" rel="noopener" href="https://wa.me/?text=${e(tx+'\n\n'+conMarca('wa'))}">${sv('wa')}WhatsApp</a><a role="menuitem" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${e(tx+'\n')}&url=${e(conMarca('x'))}">${sv('x')}X</a><a role="menuitem" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${e(conMarca('fb'))}">${sv('fb')}Facebook</a><button role="menuitem" id="shc">${sv('ln')}<span>Copiar enlace</span></button>${nat?`<button role="menuitem" id="shn">${sv('mas')}Más opciones</button>`:''}<button role="menuitem" id="shf">${sv('im')}Compartir físicamente</button>`;
 m.hidden=false;$('#shb').setAttribute('aria-expanded','true');m.firstChild.focus({preventScroll:true});
 $('#shc').onclick=async()=>{const b=$('#shc');const ok=await copia(u);
  b.className=ok?'ok':'';b.innerHTML=ok?sv('ok')+'<span role="status">Enlace copiado</span>':sv('ln')+'<span style="font-size:12.5px;user-select:all;overflow-wrap:anywhere">'+u+'</span>';if(ok)setTimeout(()=>shCerrar(true),1500)};
 $('#shf').onclick=()=>{shCerrar();stkAbre()};
 if(nat)$('#shn').onclick=()=>navigator.share({title:DT,text:tx,url:conMarca('cel')}).then(()=>shCerrar(true),()=>{})}
$('#shb').onclick=()=>$('#shm').hidden?shAbrir():shCerrar();$('#dif').onclick=()=>{if($('#shm').hidden)shAbrir()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#shm').hidden)shCerrar(true)});
addEventListener('pointerdown',e=>{if(!$('#shm').hidden&&!e.target.closest('#sh,#dif'))shCerrar()},true);
// ---- compartir físicamente: 10 stickers de 8,8 x 5 cm en una hoja carta o A4 ----
// QR de https://mapochoverde.cl/?de=qr (versión 3, corrección Q): 29 filas de 29 módulos, cada una en 8 cifras hexadecimales.
const QR='1fcfc17f1047b641175f895d1748855d1756ec5d105372411fd5557f00021c0009531bb4131ab87f0d45549506b28dab034d8b291136d45703d4791105972de91760990210be407501fc213104b6ff1a1f5759fb0015f7151fcc635110488b1a175e27f2174b1c261740db8b105acb231fc3abda'.match(/.{8}/g).map(h=>parseInt(h,16));
let stkBN=false;
function stkDibuja(cv,k,bn){cv.width=880*k;cv.height=500*k;const g=cv.getContext('2d'),tinta=bn?'#000':'#10211a',CO="'Barlow Condensed','Arial Narrow',sans-serif",BA="Barlow,'Segoe UI',sans-serif";
 const L=total(),n=Math.round(L),p=Math.round(L/2.5);
 g.scale(k,k);g.fillStyle=bn?'#fff':'#4dc58d';g.fillRect(0,0,880,500);if(bn){g.strokeStyle='#999';g.lineWidth=2;g.strokeRect(1,1,878,498)}
 const w=(t,x,y,s,f,m)=>{g.fillStyle=tinta;do g.font=f.replace('#',s);while(g.measureText(t).width>m&&--s>10);g.fillText(t,x,y);return g.measureText(t).width};
 w('Agua de la mina Los Bronces',36,68,46,`600 #px ${CO}`,480);w('vertida al río Mapocho',36,114,46,`600 #px ${CO}`,480);
 const a=w(nf(n),30,302,236,`600 #px ${CO}`,320);w('millones',44+a,248,54,`600 #px ${CO}`,468-a);w('de litros',44+a,301,54,`600 #px ${CO}`,468-a);
 w(`Como ${nf(p)} piscinas olímpicas`,36,372,48,`600 #px ${CO}`,480);
 // QR sobre blanco, con sus 4 módulos de margen y módulos de píxeles enteros
 const q=Math.floor(300*k/37),x0=Math.round(544*k+(300*k-29*q)/2),y0=Math.round(28*k+(300*k-29*q)/2);g.fillStyle='#fff';g.beginPath();g.roundRect?g.roundRect(544,28,300,300,bn?0:12):g.rect(544,28,300,300);g.fill();
 g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';QR.forEach((f,i)=>{for(let j=0;j<29;j++)if(f>>>(28-j)&1)g.fillRect(x0+j*q,y0+i*q,q,q)});g.restore();
 g.textAlign='center';w('mapochoverde.cl',694,372,48,`600 #px ${CO}`,300);g.textAlign='left';
 // cada cuadro es una piscina olímpica
 const c=Math.ceil(p/3),d=808/c,l=Math.min(d*.78,13);g.fillStyle=tinta;for(let i=0;i<p;i++)g.fillRect(36+i%c*d,406+Math.floor(i/c)*(l+3.5),l,l);
 w(`Cada cuadro es una piscina. Estimación independiente (${nf(total('lo'))} a ${nf(total('hi'))}), al ${fd(AHORA.caudal?Date.now():T(AHORA.dato))}.`,36,480,23,`500 #px ${BA}`,808)}
const stkListo=()=>Promise.all([document.fonts.load("600 40px 'Barlow Condensed'"),document.fonts.load('500 20px Barlow')]).catch(()=>{});
async function stkVe(){await stkListo();stkDibuja($('#stkc'),2,stkBN);$$('#stkm button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.b===+stkBN))}
function stkAbre(){const d=$('#stk');d.showModal?d.showModal():d.setAttribute('open','');stkVe()}
async function stkImagen(tipo){await stkListo();const c=document.createElement('canvas');stkDibuja(c,2,stkBN);return c.toDataURL(tipo,.93)}
async function stkImprime(){const u=await stkImagen('image/png'),h=$('#hoja');h.innerHTML=Array(10).fill(`<img src="${u}" alt="">`).join('');await Promise.all([...h.children].map(i=>i.decode?i.decode().catch(()=>{}):0));
 const s=document.createElement('style');s.textContent='@page{margin:0}';document.head.append(s);document.documentElement.classList.add('impr');
 const fin=()=>{document.documentElement.classList.remove('impr');s.remove();h.innerHTML='';removeEventListener('afterprint',fin)};addEventListener('afterprint',fin);print()}
// PDF tamaño carta hecho a mano: una imagen, puesta diez veces.
async function stkPDF(){const b=atob((await stkImagen('image/jpeg')).split(',')[1]),cm=72/2.54,W=8.8*cm,H=5*cm,f=v=>v.toFixed(2);let s='';
 for(let r=0;r<5;r++)for(let c=0;c<2;c++)s+=`q ${f(W)} 0 0 ${f(H)} ${f((612-18*cm)/2+c*9.2*cm)} ${f(792-(792-26.2*cm)/2-H-r*5.3*cm)} cm /S Do Q\n`;
 const O=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>','<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</XObject<</S 5 0 R>>>>/Contents 4 0 R>>',`<</Length ${s.length}>>\nstream\n${s}\nendstream`,`<</Type/XObject/Subtype/Image/Width 1760/Height 1000/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>\nstream\n${b}\nendstream`];
 let t='%PDF-1.4\n';const o=O.map((x,i)=>{const p=t.length;t+=`${i+1} 0 obj\n${x}\nendobj\n`;return p}),z=t.length;
 t+=`xref\n0 6\n0000000000 65535 f \n${o.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${z}\n%%EOF`;
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([Uint8Array.from(t,c=>c.charCodeAt(0))],{type:'application/pdf'}));a.href=u;a.download='stickers-mapochoverde'+(stkBN?'-blanco-y-negro':'')+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}
$('#stki').onclick=stkImprime;$('#stkp').onclick=stkPDF;$('#stkx').onclick=()=>{const d=$('#stk');d.close?d.close():d.removeAttribute('open')};
$('#stk').onclick=e=>{if(e.target.id==='stk')$('#stkx').click()};$('#stk').onclose=()=>$('#shb').focus();$$('#stkm button').forEach(b=>b.onclick=()=>{stkBN=!!+b.dataset.b;stkVe()});
// ---- inicio ----
$('#pool').innerHTML='<i></i>'.repeat(180);
$('#ticks').innerHTML=EV.map((e,i)=>`<i class="${e.a}" style="left:${i/(NE-1)*100}%"></i>`).join('');
{const m=[[0,'2002'],[EV.findIndex(e=>e.d>'2026'),'2026'],[EV.findIndex(e=>e.d.startsWith('2026-11-25')),'25 nov'],[EV.findIndex(e=>e.d.startsWith('2026-12-05')),'5 dic'],[EV.findIndex(e=>e.d.startsWith('2026-12-19')),'19 dic'],[NE-1,'Hoy']];$('#eras').innerHTML=m.map(([i,t],k)=>`<span style="left:${i/(NE-1)*100}%" class="${k===0?'a':k===m.length-1?'z':''}">${t}</span>`).join('')}
{const h=x=>{const d=new Date(x);return`${d.getDate()} de ${['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][d.getMonth()]} de ${d.getFullYear()}, ${p2(d.getHours())}:${p2(d.getMinutes())}`};
$('#act').innerHTML=`Actualizada: <b>${fd(T(CAMBIOS[0].f),1)}</b><u>Qué cambió</u>`;$('#act').onclick=()=>{dir('cambios',1);irA('cambios')};$('#ir').onclick=()=>show('salud',1);
const li=c=>`<li><b>${h(c.f)}</b><br>${c.t}<ul class="bul">${c.c.map(x=>`<li>${x}</li>`).join('')}</ul></li>`,[u,...v]=CAMBIOS;
$('#camb').innerHTML=`<ul class="cb">${li(u)}</ul>`+(v.length?`<details><summary>Ver actualizaciones anteriores (${v.length})</summary><ul class="cb">${v.map(li).join('')}</ul></details>`:'')}
// Aviso de cuándo se actualiza: aparece a los pocos segundos. Si se cierra, el navegador lo recuerda y no vuelve a salir.
{const g=v=>{try{return v?localStorage.setItem('aviso',v):localStorage.getItem('aviso')}catch(x){}};if(!g())setTimeout(()=>{$('#avi').hidden=false},4000);$('#avx').onclick=()=>{$('#avi').hidden=true;g('1')}}
// Notificaciones, solo para quien las pide. Nada se instala ni se pregunta antes de tocar el botón. El envío lo hace el servidor.
// AVISOS: 'prueba' las muestra solo a quien entra con ?avisos=prueba; 'todos', a todo el mundo.
{const AVISOS='todos',Q=new URLSearchParams(location.search).get('avisos')==='prueba';
if(AVISOS==='todos'||Q){const hay='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window,manzana=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
 let si=false;const di=(b,t)=>{$('#avt').innerHTML=`<b>${b}</b>${t}`;$('#avi').hidden=false;$$('.avd').forEach(e=>{e.textContent=b+'. '+t})};
 const pinta=v=>{si=v;$$('.avb').forEach(b=>{b.textContent=v?'Desactivar':'Avisarme';b.hidden=false});const c=$('#cam'),t=v?'Desactivar las notificaciones':'Recibir una notificación cuando se actualice';c.classList.toggle('si',v);c.title=t;c.setAttribute('aria-label',t);c.hidden=false};
 const manda=(r,s)=>fetch('/avisos/'+r,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(s)}).then(r=>{if(!r.ok)throw 0});
 const sus=async()=>{const r=await navigator.serviceWorker.getRegistration('/');return r&&r.pushManager.getSubscription()};
 const activa=async()=>{
  if(!hay)return manzana&&!navigator.standalone?di('En iPhone hay un paso antes','En Safari, toca Compartir y «Agregar a inicio». Abre la página desde ese ícono y toca Avisarme.'):di('Este navegador no permite avisos','Abre mapochoverde.cl en Chrome, Firefox o Safari.');
  if(await Notification.requestPermission()!=='granted')return di('No se activaron','El navegador tiene bloqueadas las notificaciones de esta página. Se cambia en su configuración.');
  let s;try{const{k}=await(await fetch('/avisos/llave')).json();await navigator.serviceWorker.register('/sw.js');const r=await navigator.serviceWorker.ready;s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k});await manda('alta',{...s.toJSON(),prueba:Q})}
  catch(x){if(s)s.unsubscribe().catch(()=>{});return di('No se pudo activar','Intenta de nuevo más tarde.')}
  pinta(true);di('Listo, te avisaremos','Cada vez que se actualice la página, dos veces al día como máximo.')};
 const quita=async()=>{const s=await sus();if(s){await s.unsubscribe();await manda('baja',{endpoint:s.endpoint}).catch(()=>{})}pinta(false);di('Notificaciones desactivadas','Puedes volver a activarlas cuando quieras.')};
 const toca=async()=>{const B=[...$$('.avb'),$('#cam')];B.forEach(b=>b.disabled=true);try{await(si?quita():activa())}catch(x){di('Algo falló','Intenta de nuevo más tarde.')}B.forEach(b=>b.disabled=false)};
 [...$$('.avb'),$('#cam')].forEach(b=>b.onclick=toca);$$('.avv').forEach(e=>{e.hidden=false});pinta(false);if(hay&&Notification.permission==='granted')sus().then(s=>{if(s){pinta(true);return manda('alta',{...s.toJSON(),prueba:Q})}}).catch(()=>{})}}
rioLee();rioTrae();dlLee();dlTrae();setInterval(()=>{if(!document.hidden){rioTrae();dlTrae()}},18e5);
$('#srcs').innerHTML=Object.values(S).map(s=>`<li><a href="${s[1]}" target="_blank" rel="noopener">${s[0]}</a></li>`).join('');
$('#rng').max=NE-1;$('#rng').oninput=e=>{stop();setNow(false);tw=null;pos=+e.target.value;const i=Math.round(pos);if(i!==cur)goto(i,{scrub:1});sync()};
$('#rng').onchange=()=>{goto(Math.round(pos))};
$('#rng').onkeydown=e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(d){e.preventDefault();e.stopPropagation();stop();goto(cur+d)}};
$('#play').onclick=()=>playing?stop():play();$('#prev').onclick=()=>{stop();goto(cur-1)};$('#next').onclick=()=>{stop();goto(cur+1)};$('#now').onclick=gotoNow;EK.forEach(k=>$('#e-'+k).onclick=()=>{abierto=abierto===k?null:k;detalle();if(abierto&&innerWidth<880)$('#est .fila').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})});$$('#tres button').forEach((b,k)=>b.onclick=()=>{stop();goto(D3[k][0])});$$('#modo button').forEach(b=>b.onclick=()=>setModo(b.dataset.m));
$$('#sp button').forEach(b=>b.onclick=()=>{if(innerWidth<880)b=$$('#sp button')[($$('#sp button').indexOf(b)+1)%3];speed=+b.dataset.s;$$('#sp button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
$$('#eye button').forEach(b=>b.onclick=()=>{cerca=+b.dataset.e;$$('#eye button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#leg').hidden=!!cerca;sync()});
$$('#cams button').forEach(b=>b.onclick=()=>{stop();setModo('terreno',b.dataset.v)});
$$('nav [data-t]').forEach(b=>b.onclick=()=>show(b.dataset.t,1));$('#mas').onclick=()=>{const v=$('#masm').classList.toggle('ab');$('#mas').setAttribute('aria-expanded',v);if(v)$('#masm button').focus()};
addEventListener('pointerdown',e=>{if(!e.target.closest('nav'))masCierra()},true);addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#masm').classList.contains('ab')){masCierra();$('#mas').focus()}});
$$('[data-ir2]').forEach(b=>b.onclick=()=>show(b.dataset.ir2,1));
addEventListener('keydown',e=>{if(tab!=='linea'||/INPUT|A/.test(e.target.tagName))return;if(e.key==='ArrowRight'){stop();goto(cur+1)}else if(e.key==='ArrowLeft'){stop();goto(cur-1)}else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();playing?stop():play()}});
let rz;addEventListener('resize',()=>{resize();clearTimeout(rz);rz=setTimeout(()=>{if(OK)view(vista(now?'valle':EV[cur].v),1)},150);if(tab==='datos')charts();if(tab==='salud')llave()});
initGL();mkLabels();resize();if(OK)controls();
cur=-1;if(OK)view(vista(EV[INI].v),1);goto(INI,{cut:calm,force:1});pos=INI;tw=null;sync();
if(location.hash.length>1){irA(location.hash.slice(1));if(tab==='linea'&&!now){pos=cur;tw=null;sync()}}listo=true;
requestAnimationFrame(frame);
