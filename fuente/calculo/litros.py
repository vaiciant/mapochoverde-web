# Balance de masa que estima los litros vertidos. Requiere numpy y dos CSV que no van en el repo:
# data/mapocho.csv (sensor DGA) y data/monitoreo_mut.csv (laboratorio, expediente SMA), tomados de https://mineriatransparente.cl/casopiloto1mapocho.html
import csv,sys,json,numpy as np
from datetime import datetime as D,timedelta as T
sys.stdout.reconfigure(encoding='utf-8')
t0=D(2026,11,25); h=lambda *a:(D(2026,*a)-t0).total_seconds()/3600
r=[(D.fromisoformat(x['fecha']),x['Q'],x['ce']) for x in csv.DictReader(open('data/mapocho.csv'))]
H=np.array([(x[0]-t0).total_seconds()/3600 for x in r]);Q=np.array([float(x[1] or 'nan') for x in r]);C=np.array([float(x[2] or 'nan') for x in r])
f=lambda V:(lambda z:np.interp(z,H[~np.isnan(V)],V[~np.isnan(V)]))
q,c=f(Q),f(C)
L={}
for x in csv.DictReader(open('data/monitoreo_mut.csv',encoding='utf-8')):
    try:L.setdefault((x['parametro'],x['punto']),{})[x['fecha'][5:]]=(x['hora'],float(x['valor'].replace('<','')))
    except:pass
hh=lambda k,t:(D.fromisoformat(f'2026-{k}T{t}')-t0).total_seconds()/3600
PLS='PLS Afluente Planta Neutralización';NE='Agua Neutralizada'
def k(par,days,shift):
    a=[(c(hh(d,L[(par,'RM-LA')][d][0])-shift)-240,L[(par,'RM-LA')][d][1]-L[(par,'RM-LA')]['12-18'][1]) for d in days]
    return sum(x*y for x,y in a)/sum(x*x for x,_ in a)
LAG=7.5 # viaje mina->Los Almendros
D1=['12-03','12-04','12-05','12-06','12-09','12-11','12-14'];D2=['12-19','12-20']
g=np.arange(h(12,2,15),h(12,21,20),.5)
mask1=g<h(12,19,7); base=np.where(mask1,290,290)
print('--- pruebas por trazador (m3 miles)')
res={}
for par in('Manganeso Disuelto','Manganeso Total','Cobre Total','Sólidos Disueltos Totales'):
  for sh in(0,1):
    k1,k2=k(par,D1,sh),k(par,D2,sh); k19=k(par,['12-19'],sh)
    s1=[v[1] for v in L[(par,NE)].values()];s2=[v[1] for v in L[(par,PLS)].values()]; s2d=[L[(par,PLS)][d][1] for d in D2]
    ex=np.clip(c(g)-290,0,None); ld=q(g)*1800*ex/1000
    v=lambda a,b,kk,s:np.sum(ld[(g>=a)&(g<b)])*kk/s
    print(par[:18],'reloj',sh,'| 3-6 dic',round(v(h(12,3,14),h(12,6,14),k1,np.median(s1))),'| 19-21',round(v(h(12,19,7),h(12,21,20),k2,np.mean(s2d))),'solo k19',round(v(h(12,19,7),h(12,21,20),k19,np.mean(s2d))),'fuente',np.median(s1),s2d)
# ---- serie final: m3 acumulados en la mina, cada 1 h desde 25-nov 00:00
T1=h(12,21,20)+1; tt=np.arange(0,int(T1)+1)
inc=np.zeros((4,len(tt))) # central,bajo,alto,empresa
def add(i,a,b,m3):
    for j,t in enumerate(tt[:-1]):
        ov=max(0,min(b,t+1)-max(a,t))
        inc[i][j+1]+=m3*ov/(b-a)
a0,b0=h(11,25,3)+40/60,h(11,25,6)+50/60
for i,v in enumerate((8500,5600,15800,8500)): add(i,a0,b0,v)
a1,b1=h(11,27,22),h(12,2,15)-LAG
for i,v in enumerate((66000,56000,75000)): add(i,a1,b1,v)
k1=k('Manganeso Disuelto',D1,1)
s1=np.median([v[1] for v in L[('Manganeso Disuelto',NE)].values()])
ex=np.clip(c(g)-290,0,None); m=q(g)*1800*ex*k1/s1
m2=q(g)*1800*np.clip(c(g)-290,0,None); w=(g>=h(12,19,7))
m[w]=m2[w]/m2[w].sum()*165000
tot={}
for t,v,ww in zip(g,m,w):
    for i,fz in enumerate((1,.91,1.27) if not ww else (1,128/165,198/165)): add(i,t-LAG,t-LAG+.5,v*fz)
# empresa: promedios de 14:00 a 14:00 de sus memorandos y reportes diarios a la SMA (L/s; x 86,4 = m3).
# Los memorandos del 6 al 9 de diciembre corrigieron hacia arriba lo informado antes (2 al 3 dic: de 187 a 384 L/s).
# Del 27 al 30 de noviembre (24, 87 y 86 L/s) la empresa dice que su balance no permite asegurar que hubo descarga.
d14=lambda m,d:h(m,d,14); dia=lambda d,hh=0,mm=0:h(12,d,hh)+mm/60
E=[(a1,d14(11,28),24*86.4),(d14(11,28),d14(11,29),87*86.4),(d14(11,29),d14(11,30),86*86.4),(d14(11,30),d14(12,1),186*86.4),(d14(12,1),d14(12,2),329*86.4)]
E+=[(d14(12,d-1),d14(12,d),v*86.4) for d,v in ((3,384),(4,596),(5,648),(6,584))]
E+=[(dia(6,14),dia(6,20),39*86.4),(dia(7,11),dia(7,14),361),(dia(8,23),dia(9,11),26*86.4)]
E+=[(d14(12,d-1),d14(12,d),v*86.4) for d,v in ((11,3),(12,1.7),(13,2.4),(14,13.4),(15,10),(17,6),(18,7))]
E+=[(dia(19,0,15),dia(19,14),608*3.6*13.75),(dia(19,14),dia(20,14),41026),(dia(20,14),dia(20,23,51),200*9.85)]
for a,b,v in E: add(3,a,b,v)
S=inc.cumsum(axis=1)
for n,z in(('25 nov',30),('3 dic 14',h(12,3,14)),('6 dic 14',h(12,6,14)),('8 dic 12',h(12,8,12)),('19 dic 0',h(12,19,0)),('fin',len(tt)-1)): print(n,[round(S[i][int(z)]/1000,1) for i in range(4)])
seg=lambda a,b:[round((S[i][int(b)]-S[i][int(a)])/1000,1) for i in range(4)]
print('3-6 dic',seg(h(12,3,14),h(12,6,14)),'19-21',seg(h(12,19,0),len(tt)-1)); print('empresa suma 3-6',(596+648+584)*86.4)
json.dump({'t0':'2026-11-25T00:00','c':[round(v/10) for v in S[0]],'lo':[round(v/10) for v in S[1]],'hi':[round(v/10) for v in S[2]],'em':[round(v/10) for v in S[3]]},open('out/litros.json','w'),separators=(',',':'))
# fraccion de agua de la mina en el rio el 19 dic
for par in('Manganeso Disuelto','Cobre Total','Sólidos Disueltos Totales'):
    x=L[(par,'RM-LA')]; s=L[(par,PLS)]['12-19'][1]; y=L[(par,'SF-AYL')]['12-19'][1]; print(par,'Almendros',round((x['12-19'][1]-x['12-18'][1])/s,3),'San Francisco',round(y/s,3))

w=[(S[i][int(d14(12,9))]-S[i][int(d14(11,30))])/1000 for i in range(4)]
print('30 nov 14h a 9 dic 14h, lo que sumo la prensa (241,6):',[round(x,1) for x in w])
print('27 nov-2 dic 15h',seg(a1,h(12,2,15)),'2-8',seg(h(12,2,15),h(12,8,12)),'8-18',seg(h(12,8,12),h(12,19,0)))
print('2 dic 14h-6 dic 14h',seg(d14(12,2),d14(12,6)))
