#!/usr/bin/env python3
"""Baja las mediciones del sensor de la DGA en el río Mapocho (Los Almendros) y las deja en rio.json para la página.

Las recopila Minería Transparente. Si la fuente no responde o trae algo raro, se conserva el último archivo bueno.
Lo corre rio.timer cada 30 minutos. No necesita nada fuera de Python."""
import csv, io, json, os, sys, urllib.request
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

FUENTE = os.environ.get('RIO_FUENTE', 'https://mineriatransparente.cl/data/los-bronces/mapocho.csv')
SALIDA = os.environ.get('RIO_SALIDA', '/var/lib/rio/rio.json')
DESDE = datetime(2026, 12, 2, 14)          # antes no hay pH ni conductividad
POSIBLE = {'ph': (2, 10), 'ce': (50, 20000), 'Q': (0.5, 1000)}
MAXIMO = 20_000_000                         # bytes


def bajar():
    p = urllib.request.Request(FUENTE, headers={'User-Agent': 'rio-sensor/1.0'})
    with urllib.request.urlopen(p, timeout=30) as r:
        t = r.read(MAXIMO + 1)
    if len(t) > MAXIMO:
        raise ValueError('el archivo es demasiado grande')
    return t.decode('utf-8-sig')


def leer(texto, ahora):
    """Devuelve las mediciones válidas, de la más vieja a la más nueva."""
    filas = csv.DictReader(io.StringIO(texto))
    if not {'fecha', 'ph', 'ce', 'Q'} <= set(filas.fieldnames or []):
        raise ValueError('cambiaron las columnas de la fuente')
    buenas, malas = {}, []
    for f in filas:
        try:
            t = datetime.fromisoformat(f['fecha'].strip())
        except (ValueError, AttributeError):
            malas.append(None)
            continue
        if t < DESDE:
            continue
        try:
            v = {k: float(f[k]) for k in POSIBLE}
            if t > ahora + timedelta(hours=2) or not all(a <= v[k] <= b for k, (a, b) in POSIBLE.items()):
                raise ValueError
            buenas[t] = v
        except (ValueError, TypeError):
            malas.append(t)
    if len(buenas) < 100:
        raise ValueError(f'solo {len(buenas)} mediciones válidas')
    fin = max(buenas)
    # Una medición suelta puede faltar. Si falla buena parte de las del último día, el problema es la fuente.
    recientes = sum(1 for t in malas if t is None or t > fin - timedelta(days=1))
    if recientes > 12:
        raise ValueError(f'{recientes} mediciones recientes no válidas')
    return sorted(buenas.items())


def resumir(filas):
    """La última medición tal cual y promedios cada dos horas para el gráfico."""
    grupos = {}
    for t, v in filas:
        grupos.setdefault(t.replace(hour=t.hour // 2 * 2, minute=0, second=0), []).append(v)
    prom = lambda g, k: sum(x[k] for x in g) / len(g)
    t, v = filas[-1]
    return {'u': t.strftime('%Y-%m-%dT%H:%M'), 'ph': round(v['ph'], 2), 'ce': round(v['ce']), 'q': round(v['Q'], 1),
            'r': [[h.strftime('%Y-%m-%dT%H:%M'), round(prom(g, 'ph'), 2), round(prom(g, 'ce'))] for h, g in sorted(grupos.items())]}


def main():
    ahora = datetime.now(ZoneInfo('America/Santiago')).replace(tzinfo=None)
    try:
        nuevo = resumir(leer(bajar(), ahora))
        try:
            with open(SALIDA, encoding='utf-8') as f:
                antes = json.load(f)['u']
        except (OSError, ValueError, KeyError):
            antes = ''
        if nuevo['u'] < antes:
            raise ValueError(f'la fuente retrocedió: trae hasta {nuevo["u"]} y ya había hasta {antes}')
    except Exception as e:
        print(f'Se conserva el archivo anterior: {e}', file=sys.stderr)
        return 1
    tmp = SALIDA + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(nuevo, f, separators=(',', ':'))
    os.replace(tmp, SALIDA)
    print(f'Último dato: {nuevo["u"]}, pH {nuevo["ph"]}, {nuevo["ce"]} µS/cm' + ('' if nuevo['u'] > antes else ' (sin novedades)'))
    return 0


if __name__ == '__main__':
    sys.exit(main())
