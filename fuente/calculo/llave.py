"""Pasa a datos/llave.json los análisis de agua potable que publica la SISS (articles-24075_Tabla.xlsx, 23-12-2026).
Uso: python fuente/calculo/llave.py tabla.xlsx   No necesita nada fuera de Python.

Cada medición queda como [minutos desde el 1 de noviembre, mg/L, comuna]. El valor va en negativo si es «menos de»."""
import datetime, json, pathlib, re, sys, zipfile
import xml.etree.ElementTree as ET

N = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
METALES = {'Manganeso total (Mn)': 'mn', 'Arsénico total (As)': 'as', 'Cobre total (Cu)': 'cu'}
COMUNAS = ['LBAR', 'LCON', 'VITA']  # Lo Barnechea, Las Condes, Vitacura
DESDE = datetime.datetime(2026, 11, 1)

z = zipfile.ZipFile(sys.argv[1])
textos = [''.join(t.text or '' for t in x.iter(N + 't')) for x in ET.fromstring(z.read('xl/sharedStrings.xml'))]
filas = []
for r in ET.fromstring(z.read('xl/worksheets/sheet1.xml')).iter(N + 'row'):
    f = {}
    for c in r.iter(N + 'c'):
        v = c.find(N + 'v')
        if v is not None:
            f[re.match('[A-Z]+', c.get('r'))[0]] = textos[int(v.text)] if c.get('t') == 's' else v.text
    if f:
        filas.append(f)
assert list(filas[0].values()) == ['NRO_MUESTRA', 'DESCRIPCION', 'FECHA_MUESTREO', 'SERVICIO', 'SECTOR', 'COMUNA', 'COMPONENTE', 'RESULTADO', 'UNIDAD']
filas = filas[1:]
sal = {'n': len(filas), 'mu': len({f['A'] for f in filas}), 'mn': [], 'as': [], 'cu': []}
for f in filas:
    k = METALES.get(f['G'])
    if k:
        assert f['I'] == 'mg/L'
        t = datetime.datetime(1899, 12, 30) + datetime.timedelta(days=float(f['C']))
        v = float(f['H'].replace('<', '').replace(',', '.'))
        sal[k].append([round((t - DESDE).total_seconds() / 60), round(-v if '<' in f['H'] else v, 5), COMUNAS.index(f['F'])])
for k in ('mn', 'as', 'cu'):
    sal[k].sort()
ruta = pathlib.Path(__file__).resolve().parent.parent / 'datos/llave.json'
ruta.write_text(json.dumps(sal, separators=(',', ':')) + '\n', encoding='utf-8', newline='\n')
print(sal['n'], 'resultados,', sal['mu'], 'muestras;', {k: len(sal[k]) for k in ('mn', 'as', 'cu')}, ruta.stat().st_size, 'bytes')
