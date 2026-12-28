#!/usr/bin/env python3
"""Baja los análisis del Laboratorio Ambiental de la DGA hechos por el derrame y los deja en dga.json para la página.

La DGA los publica en https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental/. Si la fuente no responde, trae algo raro o le
faltan informes que ya estaban, se conserva el último archivo bueno. Lo corre dga.timer cada una hora. Solo usa Python."""
import json, os, re, sys, urllib.request
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

FUENTE = os.environ.get('DGA_FUENTE', 'https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental/api/datos/informes.json')
SALIDA = os.environ.get('DGA_SALIDA', '/var/lib/rio/dga.json')
CHILE = ZoneInfo('America/Santiago')
DESDE = datetime(2026, 11, 25)             # el primer derrame
MAXIMO = 20_000_000                         # bytes
ZONA = re.compile(r'BRONCES|SAN FRANCISCO|MAPOCHO|YERBA LOCA|CANAL ', re.I)
# Nombre en el informe -> clave corta y valor máximo creíble (mg/L, salvo pH)
METALES = {'Manganeso (Mn)': ('mn', 5000), 'Cobre (Cu)': ('cu', 10000), 'Cadmio (Cd)': ('cd', 100), 'Arsénico (As)': ('as', 500),
           'Plomo (Pb)': ('pb', 500), 'pH': ('ph', 14)}

PUNTOS = ((r'Río San Francisco.*antes.*Yerba Loca', 'Río San Francisco antes del Yerba Loca'), (r'Estero Yerba Loca antes', 'Estero Yerba Loca'),
          (r'Río Molina antes', 'Río Molina'), (r'Confluencia ?/? ?(estero )?La Disputada', 'Confluencia La Disputada, bajo la mina'),
          (r'Estero Plomito', 'Estero Plomito-Dolores, sobre el derrame'), (r'Canal Chinihue', 'Canal Chiñihue'),
          (r'(MP-?1 |R[ií]o )?Mapocho en Los Almendros', 'Río Mapocho en Los Almendros'), (r'(MP-?2\.1 )?Mapocho en Las Hualtatas|Río Mapocho desp de junta con estero Hualtatas', 'Río Mapocho después del estero Hualtatas'),
          (r'Estero del Arrayan en la Montosa', 'Estero Arrayán en La Montosa'),
          (r'P Cabimbao', 'Río Maipo en Cabimbao'), (r'P Desemboca', 'Río Maipo en la desembocadura'))


def bajar():
    p = urllib.request.Request(FUENTE, headers={'User-Agent': 'dga-laboratorio/1.0'})
    with urllib.request.urlopen(p, timeout=30) as r:
        t = r.read(MAXIMO + 1)
    if len(t) > MAXIMO:
        raise ValueError('el archivo es demasiado grande')
    return json.loads(t.decode('utf-8-sig'))


def numero(t, tope):
    """'6,020' -> 6.02; '< 0,007' -> '<0.007'; lo que no es un número ('**', '') -> None."""
    m = re.fullmatch(r'(<)?\s*(\d{1,6}(?:[.,]\d{1,6})?)', str(t).strip())
    if not m:
        return None
    v = float(m[2].replace(',', '.'))
    if v > tope:
        raise ValueError(f'valor imposible: {t}')
    return f'<{v:g}' if m[1] else v


def limpiar(nombre):
    """'P3 - Río San Francisco (antes junta) (B. N° 38)' -> 'Río San Francisco (antes junta)'."""
    n = re.sub(r'\((?:Bid[oó]n|B\.\s*N|C[oó]digo)[^)]*\)', '', nombre)
    if re.fullmatch(r'\s*FRA NSCA OBS\s*', n, re.I):  # a veces solo viene la sigla de la estación
        return 'Río San Francisco antes del Yerba Loca'
    n = re.sub(r'^\s*P\s*\d+\s*[-–]?\s*', '', n)
    n = re.sub(r'^[\w. -]{0,12}NSCA (?:OBS|C)\b[\s,.-]*', '', n, flags=re.I)
    n = re.sub(r'\b(?:en )?FRA NSCA OBS\s*[-.]?\s*', '', n, flags=re.I)
    n = re.sub(r'\s+', ' ', n).strip(' -–,')
    if n.isupper():
        n = ' '.join(p.lower() if i and p in ('EN', 'DE', 'DEL', 'A', 'Y', 'ANTES', 'JUNTA', 'LA') else p.capitalize() for i, p in enumerate(n.split()))
    n = re.sub(r'\bRio\b', 'Río', n)
    for patron, corto in PUNTOS:  # el mismo punto viene escrito de varias formas
        if re.match(patron, n, re.I):
            n = corto
    if not n or not re.fullmatch(r"[\w .,;:()/°'’–-]{1,120}", n):
        raise ValueError(f'nombre raro: {nombre[:60]!r}')
    return n


def leer(j, ahora):
    muestras = []
    for i in j['informes']:
        estaciones = i['estaciones']
        if not ZONA.search(i['procedencia'] + ' ' + ' '.join(e['nombre'] for e in estaciones)):
            continue
        valores = {}
        for p in i['parametros']:
            clave = METALES.get('pH' if p['nombre'].startswith('pH') else p['nombre'].split(' · ')[0])
            if not clave:
                continue
            if len(p['valores']) != len(estaciones):
                raise ValueError(f'informe {i["numero"]}: no calzan las columnas')
            v = [numero(x, clave[1]) for x in p['valores']]
            # El arsénico puede venir por dos métodos: se usa el primero que traiga un número.
            valores[clave[0]] = [a if a is not None else b for a, b in zip(valores.get(clave[0], v), v)]
        emision = datetime.strptime(i['fechaEmision'], '%d-%m-%Y')
        for n, e in enumerate(estaciones):
            t = datetime.strptime(e['fecha'] + ' ' + (e['hora'] or '0:00'), '%d-%m-%Y %H:%M')
            if t < DESDE:
                continue
            if t > ahora + timedelta(hours=2) or emision < t - timedelta(days=1):
                raise ValueError(f'informe {i["numero"]}: fecha imposible')
            m = {'mn': None, 'cu': None, 'cd': None, 'i': re.sub(r'[^\w/-]', '', i['numero'])[:20], 'e': emision.strftime('%Y-%m-%d'), 't': t.strftime('%Y-%m-%dT%H:%M')}
            try:
                m['p'] = limpiar(e['nombre'])
            except ValueError as error:  # un nombre que no se entiende no debe dejar la página sin los demás análisis
                print(f'informe {i["numero"]}, se omite una muestra: {error}', file=sys.stderr)
                continue
            m.update({k: v[n] for k, v in valores.items()})
            if m.get('mn') is not None or m.get('cu') is not None:
                muestras.append(m)
    if len(muestras) < 20:
        raise ValueError(f'solo {len(muestras)} muestras del derrame')
    return sorted(muestras, key=lambda m: (m['t'], m['p']))


def main():
    ahora = datetime.now(CHILE).replace(tzinfo=None)
    try:
        m = leer(bajar(), ahora)
        try:
            with open(SALIDA, encoding='utf-8') as f:
                antes = json.load(f)['m']
        except (OSError, ValueError, KeyError):
            antes = []
        faltan = {x['i'] for x in antes} - {x['i'] for x in m}
        if faltan:
            raise ValueError(f'la fuente ya no trae los informes {", ".join(sorted(faltan))}')
    except Exception as e:
        print(f'Se conserva el archivo anterior: {type(e).__name__}: {e}', file=sys.stderr)
        return 1
    tmp = SALIDA + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump({'v': ahora.strftime('%Y-%m-%dT%H:%M'), 'm': m}, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(tmp, SALIDA)
    nuevos = sorted({x['i'] for x in m} - {x['i'] for x in antes})
    print(f'{len(m)} muestras de {len({x["i"] for x in m})} informes, el último del {max(x["e"] for x in m)}'
          + (f'. NUEVOS: {", ".join(nuevos)}' if nuevos else ' (sin novedades)'))
    return 0


if __name__ == '__main__':
    sys.exit(main())
