"""Arma ../index.html y su versión en texto a partir de esta carpeta.  Uso: python fuente/armar.py  (necesita Node)"""
import hashlib, json, pathlib, shutil

import texto as version_texto

AQUI = pathlib.Path(__file__).resolve().parent
SALIDA = AQUI.parent
URL = 'https://mapochoverde.cl/'

leer = lambda p: (AQUI / p).read_text(encoding='utf-8')
html = tpl = leer('tpl.html')
plano, llms, HOY = version_texto.armar(AQUI, tpl, URL)  # HOY: la última actualización anotada en data.js
for clave, ruta in (('FONTS', 'libs/barlow.css'), ('THREE', 'libs/three.min.js'), ('GEO', 'datos/geo.json'),
                    ('LIT', 'datos/litros.json'), ('LAB', 'datos/lab.json'), ('DGA', 'datos/dga.json'),
                    ('DATA', 'data.js'), ('SCENE', 'scene.js'), ('UI', 'ui.js'), ('DGALAB', 'datos/dga_lab.json'),
                    ('CANALES', 'datos/canales.json'), ('LLAVE', 'datos/llave.json'), ('SANENR', 'datos/san_enrique.json')):
    texto = leer(ruta)
    assert '</script' not in texto, ruta
    marca = f'/*{clave}*/'
    assert html.count(marca) == 1, clave
    html = html.replace(marca, texto)
html = html.replace('/*CANON*/', f'<link rel="canonical" href="{URL}">\n<meta property="og:url" content="{URL}">\n').replace('/*URL*/', URL).replace('/*HOY*/', HOY)
MLITROS = json.loads(leer('datos/litros.json'))['c'][-1] / 100  # el mismo total que muestra el contador
# El sticker, el mensaje de compartir y la vista previa toman el total solos. Las explicaciones están escritas a mano:
# si el total cambia, esto se detiene hasta que se revisen (también la tabla y las diferencias con la empresa).
for donde, texto, frase in (('tpl.html', tpl, '¿Los {} millones son el caudal del río?'), ('texto.py', leer('texto.py'), 'Unos {} millones de litros, con un rango')):
    assert frase.format(f'{MLITROS:.0f}') in texto, f'El total ahora es {MLITROS:.0f} millones: revisar los textos de {donde}'
# Lo mismo con los litros de cada derrame: el primero, el segundo, las descargas menores (del 8 al 18 de diciembre) y el tercero.
serie, cortes = json.loads(leer('datos/litros.json')), (0, 12, 13 * 24, 24 * 24, -1)  # horas desde el 25 de noviembre
partes = [[(serie[k][b] - serie[k][a]) / 100 for a, b in zip(cortes, cortes[1:])] for k in ('c', 'lo', 'hi', 'em')]
assert [round(x, 1) if x < 10 else round(x) for x in partes[0]] == [8.5, 260, 14, 165], partes[0]
assert [[round(x) for x in p] for p in partes[1:3]] == [[6, 232, 13, 128], [16, 321, 18, 198]], partes[1:3]
assert [round(x) for x in partes[3]] == [8, 256, 6, 73], partes[3]
html = html.replace('/*MLITROS*/', f'{MLITROS:.0f}').replace('/*PISCINAS*/', f'{MLITROS / 2.5:.0f}')

# La imagen de la vista previa se hace aparte (preview.py) y también lleva el total. Su dirección cambia con el contenido,
# porque Facebook, WhatsApp y otros guardan la imagen por dirección.
assert json.loads(leer('logo/preview.json'))['total'] == round(MLITROS), 'La vista previa quedó con otro total: correr fuente/preview.py'
VERSION = hashlib.sha256((AQUI / 'logo/preview.jpg').read_bytes()).hexdigest()[:8]
html, plano = (t.replace(f'{URL}preview.jpg', f'{URL}preview.jpg?v={VERSION}') for t in (html, plano))


def escribir(nombre, texto):
    (SALIDA / nombre).write_text(texto, encoding='utf-8', newline='\n')


escribir('index.html', html)
escribir('texto.html', plano)
escribir('llms.txt', llms)
escribir('robots.txt', '# Buscadores y asistentes de IA: pueden leer, citar y usar todo.\n'
         f'User-agent: *\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\nAllow: /\n\nSitemap: {URL}sitemap.xml\n')
escribir('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
         + ''.join(f'<url><loc>{URL}{p}</loc><lastmod>{HOY}</lastmod></url>' for p in ('', 'texto.html')) + '</urlset>\n')
# Lo que lee el programa que manda las notificaciones, junto con el commit: la última entrada del registro.
escribir('avisos.json', json.dumps(version_texto.ultima_novedad(AQUI), ensure_ascii=False) + '\n')
for f in ('sw.js', 'manifest.webmanifest'):
    escribir(f, leer(f))
for f in ('icono.svg', 'apple-touch-icon.png', 'favicon-48.png', 'preview.jpg'):
    shutil.copy(AQUI / 'logo' / f, SALIDA / f)
print(f'index.html: {len(html) / 1e6:.1f} MB, texto.html: {len(plano) / 1e3:.0f} KB')
