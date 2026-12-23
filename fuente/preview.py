"""Imagen de la vista previa al compartir (logo/preview.jpg, 1200 x 630): logo, título, los litros y el mapa.
Toma los litros de datos/litros.json. Hay que correrlo cuando cambie el total: armar.py se detiene si quedó con uno viejo.
Necesita Playwright, Pillow y Chrome. Uso: py -3.11 fuente/preview.py, y después py -3.11 fuente/armar.py"""
import json, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright

AQUI = pathlib.Path(__file__).parent
L = json.loads((AQUI / 'datos/litros.json').read_text(encoding='utf-8'))
total = round(L['c'][-1] / 100)
piscinas = round(L['c'][-1] / 250)

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--ignore-gpu-blocklist'])
    g = b.new_page(viewport={'width': 1200, 'height': 630})
    errores = []
    g.on('pageerror', lambda e: errores.append(str(e)))
    g.goto((AQUI.parent / 'index.html').as_uri())
    g.wait_for_timeout(2500)
    fecha = g.evaluate("fd(T(AHORA.dato))")
    # El río como se vio el 19 de diciembre, desde la cordillera hasta la ciudad.
    g.evaluate("""()=>{setModo('terreno');cerca=1;goto(EV.findIndex(e=>e.d==='2026-12-19T10:44'),{cut:1});VW.pre=[-70.47,-33.345,34,-30,36];view('pre',1);
      document.head.insertAdjacentHTML('beforeend','<style>header,#banda,#left,#right,#tl,#est,#modo,#tres,#sh,#act,#labels{display:none!important}</style>');
      resize();cam.setViewOffset(1200,630,-250,20,1200,630);cam.updateProjectionMatrix();rivMat.uniforms.wid.value=1.7;sync()}""")
    g.evaluate("""s=>{document.body.insertAdjacentHTML('beforeend',s);const l=document.querySelector('#logo').cloneNode(true);l.removeAttribute('id');document.querySelector('#pv').prepend(l)}""", f'''<style>
      #pvf{{position:fixed;inset:0;z-index:20;background:linear-gradient(90deg,#1a120e 0,#1a120e 42%,rgba(26,18,14,0) 64%)}}
      #pv{{position:fixed;left:64px;top:0;bottom:0;width:520px;z-index:21;display:flex;flex-direction:column;justify-content:center;color:#f1e7dd;font:500 29px/1.25 Barlow}}
      #pv svg{{width:104px;height:109px;margin:0 0 20px -4px;flex:none}}#pv h6{{margin:0;font:600 70px/.98 'Barlow Condensed'}}#pv p{{margin:14px 0 0;color:#d9ccba}}
      #pv hr{{width:436px;margin:24px 0 20px;border:0;border-top:2px solid #4a3a30}}#pv b{{display:block;font:600 58px/1 'Barlow Condensed';color:#5fd79e}}#pv p.d{{margin-top:8px;color:#f1e7dd}}#pv small{{margin-top:8px;font-size:21px;color:#bfb09c}}</style>
      <div id="pvf"></div><div id="pv"><h6>Los Bronces<br>y el Mapocho</h6><p>Qué pasó, hecho por hecho</p><hr>
      <b>{total} millones de litros</b><p class="d">de agua de la mina vertidos al río,<br>como {piscinas} piscinas olímpicas</p><small>Estimación independiente, al {fecha}</small></div>''')
    g.wait_for_timeout(2500)
    alto = g.evaluate("[$('#pv svg').getBoundingClientRect().top,630-$('#pv small').getBoundingClientRect().bottom,$('#pv').scrollWidth]")
    g.screenshot(path=AQUI / 'logo/preview.png')
    b.close()
assert not errores, errores
assert min(alto[:2]) >= 36 and abs(alto[0] - alto[1]) <= 2 and alto[2] <= 520, f'El texto no cabe o no está centrado: {alto}'
with Image.open(AQUI / 'logo/preview.png') as i:
    i.convert('RGB').save(AQUI / 'logo/preview.jpg', quality=88, optimize=True, progressive=True)
(AQUI / 'logo/preview.png').unlink()
(AQUI / 'logo/preview.json').write_text(json.dumps({'total': total}) + '\n', encoding='utf-8', newline='\n')
print(f'preview.jpg: {total} millones, {piscinas} piscinas, {(AQUI / "logo/preview.jpg").stat().st_size // 1000} KB, márgenes arriba y abajo: {alto[0]:.0f} y {alto[1]:.0f}')
