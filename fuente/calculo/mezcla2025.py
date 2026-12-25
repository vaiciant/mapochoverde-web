"""¿Qué se puede calcular del 2 de junio de 2025? Datos: tabla 5 del informe N.º 61 de la DGA."""
import itertools, sys
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
#            Mapocho  San Francisco  Yerba Loca  Molina
D = {'CE':  (350,   976,   597,   177),
     'SO4': (79.6,  308.6, 170.1, 23.6),
     'Ca':  (44.2,  105.0, 83.4,  23.9),
     'Mg':  (8.53,  43.7,  12.2,  2.91),
     'Cl':  (13.3,  66.5,  11.8,  3.8),
     'B':   (.094,  .432,  .103,  .056),
     'Mn':  (.439,  2.62,  1.08,  .023),
     'Zn':  (.224,  2.03,  .324,  .0035),
     'Al':  (1.70,  1.15,  6.23,  .632),
     'Cu':  (1.17,  .974,  6.48,  .0035)}


def mezcla(ks):
    """Fracciones de cada afluente que mejor explican el Mapocho (error relativo, suman 1, no negativas)."""
    A = np.array([[(D[k][1] - D[k][3]) / D[k][0], (D[k][2] - D[k][3]) / D[k][0]] for k in ks])
    b = np.array([(D[k][0] - D[k][3]) / D[k][0] for k in ks])
    x = np.linalg.lstsq(A, b, rcond=None)[0]
    return x[0], x[1], 1 - x.sum()


ks = list(D)
f = mezcla(ks)
print('todos los parámetros: SF %.3f  YL %.3f  Molina %.3f' % f)
for k in ks:
    m = sum(a * b for a, b in zip(f, D[k][1:]))
    print(f'  {k:4} medido {D[k][0]:8.3f}  mezcla {m:8.3f}  dif {100*(m/D[k][0]-1):+.0f}%   aporte SF {100*f[0]*D[k][1]/m:.0f}%  YL {100*f[1]*D[k][2]/m:.0f}%  Molina {100*f[2]*D[k][3]/m:.0f}%')
R = [mezcla([k for k in ks if k not in q]) for n in (1, 2, 3) for q in itertools.combinations(ks, n)]
S = np.array(R)
print('sacando de 1 a 3 parámetros: SF %.3f a %.3f, YL %.3f a %.3f' % (S[:, 0].min(), S[:, 0].max(), S[:, 1].min(), S[:, 1].max()))
cu = [100 * a[1] * 6.48 / (a[0] * .974 + a[1] * 6.48) for a in R]
mn = [100 * a[0] * 2.62 / (a[0] * 2.62 + a[1] * 1.08 + a[2] * .023) for a in R]
print('cobre desde Yerba Loca: %.0f%% a %.0f%%; manganeso desde San Francisco: %.0f%% a %.0f%%' % (min(cu), max(cu), min(mn), max(mn)))
for Q in (1500, 1800, 2100):
    for base, n in ((.62, 'mediana'), (.10, 'mínimo'), (2.509, 'máximo de 2017')):
        q = f[0] * Q
        g = q * (2.62 - base) / 1000
        print(f'Q {Q} L/s, base {base} ({n}): San Francisco {q:.0f} L/s, exceso de Mn {g:.2f} g/s = {g*86.4:.0f} kg/día; con 947 mg/L: {g*1000/947:.2f} L/s = {g*1000/947*86400:,.0f} L/día')
