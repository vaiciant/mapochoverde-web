"""Arma ../index.html a partir de esta carpeta.  Uso: python fuente/armar.py"""
import datetime, pathlib, shutil

AQUI = pathlib.Path(__file__).resolve().parent
SALIDA = AQUI.parent
URL = 'https://mapochoverde.cl/'

leer = lambda p: (AQUI / p).read_text(encoding='utf-8')
html = leer('tpl.html')
for clave, ruta in (('FONTS', 'libs/barlow.css'), ('THREE', 'libs/three.min.js'), ('GEO', 'datos/geo.json'),
                    ('LIT', 'datos/litros.json'), ('LAB', 'datos/lab.json'), ('DGA', 'datos/dga.json'),
                    ('DATA', 'data.js'), ('SCENE', 'scene.js'), ('UI', 'ui.js')):
    texto = leer(ruta)
    assert '</script' not in texto, ruta
    marca = f'/*{clave}*/'
    assert html.count(marca) == 1, clave
    html = html.replace(marca, texto)
html = html.replace('/*CANON*/', f'<link rel="canonical" href="{URL}">\n<meta property="og:url" content="{URL}">\n').replace('/*URL*/', URL)


def escribir(nombre, texto):
    (SALIDA / nombre).write_text(texto, encoding='utf-8', newline='\n')


escribir('index.html', html)
escribir('robots.txt', f'User-agent: *\nAllow: /\n\nSitemap: {URL}sitemap.xml\n')
escribir('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
         f'<url><loc>{URL}</loc><lastmod>{datetime.date.today().isoformat()}</lastmod></url></urlset>\n')
for f in ('icono.svg', 'apple-touch-icon.png', 'favicon-48.png', 'preview.jpg'):
    shutil.copy(AQUI / 'logo' / f, SALIDA / f)
print(f'index.html: {len(html) / 1e6:.1f} MB')
