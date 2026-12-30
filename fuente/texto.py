"""Versión en texto de la página, para buscadores, asistentes de IA, lectores de pantalla y conexiones lentas.
La usa armar.py. Sale de los mismos datos que la página en 3D: aquí solo se escriben las preguntas del comienzo.
Necesita Node, para leer data.js y ui.js."""
import datetime, json, re, subprocess

TITULO = 'Contaminación del río Mapocho 2026: preguntas y cronología'
RESUMEN = ('Respuestas con fuentes sobre los derrames de la mina Los Bronces al río Mapocho: litros, metales, agua de la llave, verduras, riego, '
           'responsables y cronología.')

# Todo lo que se afirma aquí está en la página, con su fuente. Si cambia allá, hay que cambiarlo aquí.
PREGUNTAS = [
    ('¿Qué pasó en el río Mapocho?',
     'Entre el 25 de noviembre y el 20 de diciembre de 2026, la mina Los Bronces, que opera Anglo American, tuvo tres derrames grandes hacia el río San Francisco, que desemboca en el Mapocho. '
     'El primero fue el 25 de noviembre a las 03:40: solución ácida que rebalsó. El segundo empezó el 27 de noviembre a las 22:00: agua neutralizada con cerca de 1 gramo de manganeso por litro, tras romperse un clarificador. '
     'El tercero fue el 19 de diciembre a las 00:15: ácido sin tratar. También hubo descargas menores: hasta el 14 de diciembre, CIPER contó al menos nueve en total.'),
    ('¿Cuántos litros cayeron al río?',
     'Unos 447 millones de litros, con un rango de 378 a 552 millones. Es una estimación propia de esta página, no una cifra oficial. Se calculó con el sensor de la DGA y análisis de laboratorio. '
     'Lo que fue informando la empresa suma unos 344 millones, y no se encontró un total oficial. La empresa admite que no mide lo que descarga: lo estima, con diferencias de hasta 25%. La cifra de 241 millones que publicó la prensa sale de memorandos de la empresa y cubre solo del 30 de noviembre al 9 de diciembre.'),
    ('¿Sigue cayendo agua de la mina al río?',
     'El Gobierno dice que ya no, desde la tarde del 29 de diciembre de 2026, pero no se encontró una medición que lo confirme. Hasta el 28 seguía cayendo cerca de 1 litro por segundo de ácido sin tratar al estero San Francisco: restos del tercer derrame que salían de los diques, unos 443 mil litros entre el 23 y el 28, según la empresa. Ese día, la SMA escribió que no había un cese definitivo. No hay otra descarga grande, y el sensor del río no mostraba agua ácida hasta las 11:44 del 30. El Gobierno dice que la emergencia está más estable, pero no controlada. El 24, la SMA no había encontrado descargas al estero; el 23, unas menores. Anglo American sostenía que todo había parado el 20 de diciembre a las 23:51, pero la SMA encontró que el 21 en la mañana todavía salían 10 litros por segundo de solución ácida, y presentó una denuncia a la Fiscalía. La empresa dice que su sistema de aguas todavía es vulnerable, y el Gobierno cree que la mina aguantaría otro deshielo como el del 19, sin mostrar el cálculo. De las dos piscinas de ácido, según el portal del Gobierno, el 30 estaban llenas al 52% en promedio, cuando la N.º 3 debería estar vacía.'),
    ('¿Está funcionando la mina Los Bronces?',
     'No, según el Gobierno. Está detenida desde el 19 de diciembre de 2026 por una orden ambiental de la SMA. El 26, el Tribunal Ambiental autorizó alargarla hasta el 15 de enero de 2027. El 23 de diciembre, el ministro de Minería anunció además su clausura provisional: Sernageomin, que fiscaliza la seguridad minera, la mantendrá cerrada hasta que la empresa cumpla cuatro exigencias de seguridad que vencían el 22. '
     'El 24, la empresa dijo que acata la medida y que dura 15 días hábiles, un plazo que puede cambiar. El Tribunal Ambiental le prohibió además descargar al río el ácido de dos de sus piscinas. Detener la mina no frena el deshielo, que sigue pasando por el botadero, donde se mezcla con el ácido.'),
    ('¿Se puede tomar agua de la llave en Santiago?',
     'Sí, según los datos oficiales. La SISS, que fiscaliza a las sanitarias, publicó los análisis de Las Condes, Vitacura y Lo Barnechea del 1 de noviembre al 28 de diciembre de 2026: 656 muestras. El manganeso, el arsénico y el cobre están bajo el límite de la norma chilena en todas. '
     'El arsénico subió desde el 25 de noviembre, de un valor típico de 0,002 a 0,005 mg/L, con un límite de 0,01. La tabla no incluye cadmio ni plomo. El agua contaminada no entró a la red: Aguas Andinas cerró sus tomas en el Mapocho el 25 de noviembre, al 30 de diciembre siguen cerradas, y abastece con el río Maipo y pozos.'),
    ('¿Puede faltar agua potable en Santiago?',
     'Hoy alcanza, pero no está asegurado con mucho calor. Sin usar el Mapocho hay 4.250 litros por segundo para Las Condes, Vitacura y Lo Barnechea, que hoy consumen cerca de 3.200. Según la SISS, en enero, con olas de calor, podrían consumir entre 4.200 y 4.300. No espera problemas en Navidad ni Año Nuevo. El 28 de diciembre de 2026, el Gobierno dijo que el riesgo bajó a su mínima expresión, porque el manganeso del Mapocho estaba en 0,391 mg/L y se podría volver a usar si se mantiene bajo 0,6. Esa tarde pasó un poco de 0,6, según el Gobierno, y en la mañana del 30 había 0,485. Dice que si hubiera restricciones avisaría antes.'),
    ('¿Se pueden comer verduras regadas con agua del Mapocho?',
     'Según el Gobierno, sí, pero no hay datos suficientes para asegurar que son seguras, ni para decir que son peligrosas. Solo se han publicado análisis de 12 muestras de 6 verduras distintas, del 10 y 11 de diciembre de 2026, antes del tercer derrame. Tres son lechugas. El INTA de la Universidad de Chile y el Ministerio de Salud tomaron muestras nuevas, y sus resultados no se habían publicado el 29. El 26 de diciembre el Gobierno levantó la restricción de vender lechugas regadas por surcos con el Mapocho, salvo en un predio de María Pinto, donde falta una contramuestra. La había puesto el 24, porque una de 12 muestras de suelo y hortalizas, una lechuga, tenía cobre sobre lo esperado. Según el Gobierno, el resto de las muestras cumple el reglamento de alimentos, las demás verduras a la venta son seguras y el riesgo de esa lechuga es insignificante. La muestra se tomó en un cultivo, según la ministra de Salud, sin decir cuál. Esa tarde, Achipia publicó las cifras de esas 12 muestras: las 10 de hoja cumplen el límite europeo de cadmio, una lechuga tenía 11,1 mg/kg de cobre, ocho veces la siguiente pero 7% del límite europeo, y una betarraga pasa el límite de cadmio, con un posible error de laboratorio que se está revisando. No muestran el efecto del derrame del 19 ni informan el manganeso. Una comida aislada no equivale a una intoxicación: lo que preocupa es la exposición alta y sostenida. La recomendación oficial es lavar bien. Eso quita lo de la superficie, pero no lo que la planta absorbió. Como precaución propia de esta página, no oficial, se sugiere mirar si la verdura viene de la Región Metropolitana y se cosechó después del 25 de noviembre de 2026, hasta que se publiquen las mediciones completas. El ministro de Agricultura confirmó que se regaron cultivos con agua contaminada entre el 25 de noviembre y el 18 de diciembre. El Colegio Médico pide precaución porque faltan datos: el 23 de diciembre, su presidenta sugirió comprar verduras congeladas.'),
    ('¿Qué lechugas se pueden comprar en Santiago?',
     'Desde el 26 de diciembre de 2026, todas menos las de un predio de María Pinto, donde se encontró una lechuga con cobre sobre lo esperado. Entre el 24 y el 26 el Gobierno pidió no vender las regadas por surcos con el Mapocho, y el 25 había identificado a 36 pequeños productores, con 18 hectáreas. La ministra de Salud recomendó el 24 comprar lechugas de origen conocido: regadas con agua de pozo o hidropónicas. Que se puedan vender no prueba que todas sean seguras: solo se han publicado análisis de tres lechugas, del 10 y 11 de diciembre, antes del tercer derrame.'),
    ('¿Dónde veo qué alimentos comprar, uno por uno?',
     'En quepuedocomprar.cl, otro sitio, que tiene una guía alimento por alimento. No es oficial, y sus criterios pueden ser distintos de los de esta página. El enlace está en las fuentes.'),
    ('¿Dónde reporto un animal muerto o un cambio en el agua del Mapocho?',
     'En ocdmapocho.cl, del Observatorio Ciudadano Río Mapocho. Su mapa reúne lo que reportan los vecinos sobre el agua, los animales y los cultivos. No es oficial y los reportes no prueban la causa. No reemplaza una denuncia ante la SMA.'),
    ('¿Es confiable la estimación de Achipia sobre las verduras del Mapocho?',
     'Está comprobada solo en parte. En la minuta N° 12, del 22 de diciembre de 2026, era un cálculo hecho con análisis del agua. La minuta 15, del 27, llega a lo mismo con el agua de las bocatomas abiertas, sin verduras nuevas. Las minutas 13 y 14, publicadas el 24, lo comparan con 12 muestras de 6 verduras distintas, del 10 y 11 de diciembre. En las 10 de hoja, el modelo casi acierta y todas cumplen el límite europeo de cadmio. En las dos betarragas se quedó muy corto. '
     'Solo calcula el cadmio, falta medir la acidez de los suelos regados, y sus rangos acertaron 76,3% de las veces en vez de 90% al compararlos con el agua de los canales. «Insignificante» se refiere a lo que agregaría el derrame, no a todo el cadmio que come una persona. '
     'Achipia dice que no hay base para recomendar que no se coman hortalizas, y llama «parcial» a su verificación: no hay verduras posteriores al derrame del 19. Que falte comprobar una parte no significa que las verduras sean peligrosas.'),
    ('¿Está permitido regar con agua del Mapocho?',
     'Sí, desde la noche del 25 de diciembre de 2026, cuando el Gobierno ordenó abrir todas las bocatomas. La ministra de Salud dijo que el agua es «absolutamente segura para el riego», y esa mañana el Gobierno decía que los resultados todavía no permitían abrir más. Las cifras aparecieron el 27, en la minuta N° 15 de Achipia: el agua pasa la norma de riego 1,3 veces en manganeso y 1,2 en cobre, en la mediana, y los demás metales cumplen. Ese mismo día, más arriba, en Los Almendros, el río la pasaba 7 y 10 veces. Achipia estima insignificante el riesgo de comer lo que se riega, pero solo hay 12 muestras de verduras analizadas, del 10 y 11 de diciembre, antes del tercer derrame. Ese día, una organización pidió a la Corte de Apelaciones volver a cerrar las bocatomas. El 26 explicó que comparó con los valores históricos del río y no con la norma: la ministra reconoció que lo habitual es que el Mapocho traiga más cobre que la norma de riego. Desde ese día las lechugas se pueden volver a vender, salvo las de un predio. Las 19 bocatomas se habían cerrado el 19 de diciembre, cuando se decretó emergencia agrícola. El 24 se reabrió la del canal Mallarauco, tras cuatro días con los metales bajo la norma, según el Gobierno. La del 19 es la primera orden de cierre que se encontró. Entre el 3 y el 18 de diciembre, las 14 muestras del río en Los Almendros superaban la norma de riego. La DGA también la encontró superada en once de doce canales. El 23 en la tarde, los canales Las Mercedes y Lo Aguirre seguían sobre la norma, hasta 2 veces en manganeso. Mallarauco cumplía en metales, pero Achipia aclaró después que era agua detenida en un canal cerrado: con el agua corriendo pasa la norma como los demás. El ministro de Agricultura confirmó que se regó con agua contaminada entre el 25 de noviembre y el 18 de diciembre.'),
    ('¿Cuánta flora y fauna se perdió en el río Mapocho?',
     'Todavía no se sabe. Para medirlo hay que comparar con cómo estaba el río antes del 25 de noviembre de 2026. El 29 de diciembre, el Gobierno de Santiago reunió a cerca de 100 especialistas para reconstruirlo, medir el daño y calcular cuánto cuesta recuperarlo. Todavía no hay resultados. El Ministerio del Medio Ambiente monitorea aparte el agua, el sedimento y los organismos desde el 22 de diciembre, y espera un primer informe para fines de marzo de 2027. Antes del derrame había 83 especies de fauna registradas en el humedal urbano, según su declaratoria. Se han informado peces y aves muertos, pero la causa no está probada.'),
    ('¿Qué metales tiene el río Mapocho?',
     'Sobre todo manganeso y cobre. En Los Almendros, los máximos de laboratorio fueron 900 veces la norma chilena de riego en cobre (19 de diciembre de 2026), 476 veces en manganeso y 14 veces en cadmio (20 de diciembre). El 28 de diciembre el río todavía la pasaba 6 veces en manganeso y 10 en cobre. Antes del derrame, el cobre ya la pasaba casi siempre en la parte alta del río, pero de Pudahuel a El Monte la cumplía en 39 de 44 muestras de diez años. También la pasaron el hierro, el cobalto, el aluminio, el zinc y el níquel. El arsénico estaba bajo la norma de riego: 0,06 de 0,10 mg/L el 4 de diciembre. El mercurio no se midió: en los análisis de la DGA por el derrame aparece como suspendido. El Gobierno actualiza a diario solo el manganeso. '
     'En los canales de riego, la DGA midió doce el 7 y el 9 de diciembre: once superaban la norma en manganeso, hasta 30 veces, y diez en cobre. No detectó cadmio en ellos. Después del tercer derrame, el cadmio pasó el límite en el canal Las Mercedes el 20 de diciembre, y el 21 ya no. '
     'Son valores del agua del río y de los canales, no del agua de la llave ni de las verduras. Según una sola fuente, la SMA encontró en sus muestreos máximos de 1.600 veces la norma en manganeso y 3.100 en cobre.'),
    ('¿Llegó la contaminación al río Maipo y a San Antonio?',
     'No está probado, pero hay manganeso sobre la norma de riego. Dos laboratorios universitarios, de la PUCV y la UPLA, analizaron agua del 20 de diciembre de 2026 en la provincia de San Antonio. En tres puntos del río Maipo, el manganeso estaba entre 0,509 y 1,080 mg/L, con una norma de riego de 0,2. En un pozo de agua potable rural de Cuncumén, antes del tratamiento, midieron 0,403 y 1,004. '
     'Son resultados preliminares, los dos laboratorios difieren en las cifras y el informe pide más muestras para saber el origen. No es el agua de la llave: la Seremi de Salud informó que la potable de la zona no muestra deterioro en lo que evaluó el 20 y el 21. El 25, el Gobierno respondió que mediciones pedidas por la Armada cumplen la norma de riego y que los valores de las universidades están dentro del rango histórico del río. No mostró las cifras, el lugar ni la fecha. El 26, la Seremi de Salud de Valparaíso informó que sus propias muestras también pasan la norma de riego en manganeso, sin dar las cifras, y que eso no basta para culpar al derrame. La tarde del 25, la DGA reconoció que las muestras del 20 superan la norma de riego en manganeso y cobre, aunque dice que no prueban que los metales vengan de la mina. Lo del rango histórico calza en parte: en un estudio de la DGA de 2004, los valores típicos en Cabimbao, en ese tramo, iban de 0,19 mg/L de manganeso en primavera a 1,64 en invierno. El cobre iba de 0,02 a 0,07, y las universidades encontraron entre 0,098 y 0,764. El 28, la DGA publicó sus dos muestras del 20: 0,482 mg/L de manganeso en Cabimbao y 0,438 en la desembocadura, 2,4 y 2,2 veces la norma de riego, y 0,078 y 0,067 de cobre, que la cumplen. También publicó las del 22: 0,864 de manganeso y 0,643 de cobre en Cabimbao, 4,3 y 3,2 veces la norma de riego.'),
    ('¿Por qué se puso verde el río?',
     'Por el cobre disuelto del tercer derrame. El 19 de diciembre a las 10:44 se midieron 180 mg/L de cobre en Los Almendros, 900 veces la norma chilena de riego. El río ya traía manganeso muy sobre la norma desde antes, pero a simple vista se veía café.'),
    ('¿Qué datos no ha publicado el Gobierno sobre el Mapocho?',
     'A las 14:07 del 24 de diciembre de 2026 no se encontraron publicados: la planilla con los registros de los canales que usa Achipia; los certificados de laboratorio de las verduras y suelos, cuyas cifras de cadmio y cobre sí aparecieron esa tarde; los análisis de la DGA posteriores al 22 de diciembre, revisados a las 00:24 del 29; el manganeso de cada hora en la bocatoma San Enrique; el pH de las bocatomas de riego; los reportes del SAG sobre animales; ni el muestreo en once puntos del río que la Seremi de Salud exigió a la empresa. Tampoco se encontraron las cifras de la Seremi de Salud de Valparaíso en el río Maipo, ni, al 28 al mediodía, la comparación histórica con que ordenó abrir todas las bocatomas de riego: Achipia publicó el 27 un resumen por zona, sin la cifra de cada una. Tampoco están las cifras de los análisis que dice tener la Municipalidad de Talagante, con manganeso y cobre elevados. '
     'No haberlos encontrado no prueba que se oculten: parte puede estar en camino. Los del agua potable sí están publicados.'),
    ('¿Es cierto lo que dice el Gobierno sobre el derrame?',
     'Depende del dicho. Hasta el 30 de diciembre de 2026 se comprobaron 108, del 3 de diciembre en adelante: 23 calzan con otros datos, 32 calzan en parte, 10 afirman más que los datos, 28 no calzan y 15 no se pueden comprobar, porque no se encontró el dato publicado. Lo que dijo sobre el agua de la llave calza: los análisis cumplen la norma. Afirma más que los datos, por ejemplo, que todas las verduras a la venta son seguras: solo hay 12 muestras analizadas, de antes del tercer derrame. No calza, por ejemplo, que no hubiera riesgos significativos para el riego el 7 de diciembre: ese día la DGA midió cinco canales con entre 10 y 30 veces la norma de manganeso. No se puede comprobar, por ejemplo, que la mina aguante otro deshielo como el del 19, porque no se encontró el cálculo. No poder comprobarlo no significa que sea falso. Son los dichos que se encontraron, no todos. La lista está en <a href="#gob-dijo">¿Es cierto lo que dijo el Gobierno?</a>'),
    ('¿Ya se había contaminado el Mapocho en 2025?',
     'Hubo una alerta. Una denuncia informó agua calipso en Lo Barnechea entre el 16 de abril y el 4 de mayo de 2025. El 2 de junio, la DGA midió en el río San Francisco 2,62 mg/L de manganeso, 13 veces la norma de riego, y presumió una posible responsabilidad del tranque Pérez Caldera, de Anglo American. No encontró por dónde cayó, cerró su caso y lo mandó a la SMA, que no ha formulado cargos. La empresa dijo no haber tenido incidentes. '
     'No se sabe cuántos litros fueron y con los datos publicados no se puede calcular: no hay muestras de los días en que se denunció. El cobre más alto, 6,48 mg/L, estaba en el estero Yerba Loca, que no recibe agua de la mina, y no en el río Molina como dice el texto del informe: en su tabla, en el Molina no se detectó.'),
    ('¿Quién es responsable?',
     'La responsabilidad directa es de quien opera la mina, Anglo American. El 17 de diciembre la SMA le formuló tres cargos: uno gravísimo, por informar tarde e incompleto; uno grave, por medidas insuficientes y daño ambiental; y uno leve, por sensores sin transmitir. '
     'El 21, el Consejo de Defensa del Estado presentó una querella contra dos gerentes y una demanda por daño ambiental. El 23, el jefe mundial de la empresa declaró como imputado ante la Fiscalía, que anunció más imputados. El 24, el Tribunal Ambiental ordenó nuevas medidas a la empresa, sin decidir todavía si es responsable del daño. El 25, el Gobierno presentó otra querella, por Ley de Seguridad del Estado. La empresa se comprometió a compensar los daños que le sean atribuibles: el 26 acordó con el Gobierno un equipo para definir cómo, todavía sin montos. También niega que haya culpa o dolo. Son acusaciones y la empresa todavía puede defenderse. Al Estado le toca otra responsabilidad: vigilar, exigir y avisar a tiempo.'),
]


def datos(aqui):
    guion = r"""
const fs=require('fs'),vm=require('vm'),l=f=>fs.readFileSync(f,'utf8');
const ui=l('ui.js'),i=ui.indexOf('const EST={'),j=ui.indexOf('\nconst EK=',i);
if(i<0||j<0)throw Error('no se encontró el semáforo en ui.js');
const c=vm.createContext({});
vm.runInContext(l('data.js')+';'+ui.slice(i,j)+';globalThis.r=JSON.stringify({S,MARK,ACT,EV:HECHOS,EST,CAMBIOS,GOB,GTIPO,GDIAS,GORD,G19,DICHOS,GRES,GDES})',c);
process.stdout.write(c.r);"""
    r = subprocess.run(['node', '-e', guion], cwd=aqui, capture_output=True, check=True)
    return json.loads(r.stdout.decode('utf-8'))


def seccion(tpl, id):
    t = tpl[tpl.index(f'<section id="t-{id}">'):]
    return t[t.index('>') + 1:t.index('</section>')]


def desplegar(t):
    """La página pliega el detalle. Aquí va todo a la vista: se quitan esos <details> y se conserva el título cuando dice algo."""
    sale, pila, i = [], [], 0
    for m in re.finditer(r'<details(?: class="(mas|q|actor)")?>(?:<summary>(.*?)</summary>)?|</details>', t, flags=re.S):
        sale.append(t[i:m.start()])
        i = m.end()
        if m[0] == '</details>':
            sale.append({'q': '', 'actor': '', 'mas': ''}.get(pila.pop(), '</details>'))
        else:
            pila.append(m[1])
            sale.append({'mas': '', 'q': (m[2] or '') + ' ', 'actor': f'<p>{m[2]}</p>'}.get(m[1], m[0]))
    assert not pila
    return ''.join(sale) + t[i:]


def sin_apartado(t, titulo):
    """Quita un apartado que solo tiene sentido en la página en 3D."""
    n, k = re.subn(r'<h3(?: id="[^"]*")?>' + re.escape(titulo) + r'</h3>.*?(?=<h3)', '', t, flags=re.S)
    assert k == 1, titulo
    return n


def ultima_novedad(aqui):
    c = datos(aqui)['CAMBIOS'][0]
    return {'f': c['f'], 't': c['t']}


def armar(aqui, tpl, url):
    tpl = desplegar(tpl)
    d = datos(aqui)
    S, EV = d['S'], d['EV']
    MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()
    fecha = lambda f: f'{int(f[8:10])} de {MESES[int(f[5:7]) - 1]} de {f[:4]}, {f[11:]}'
    ultima = d['CAMBIOS'][0]['f']
    CORTE = f'Última actualización: {fecha(ultima)}.'
    cambio = lambda c: f'<h3>{fecha(c["f"])}. {c["t"]}</h3><ul>' + ''.join(f'<li>{x}</li>' for x in c['c']) + '</ul>'
    cambios = cambio(d['CAMBIOS'][0]) + '<details><summary>Ver actualizaciones anteriores</summary>' + ''.join(map(cambio, d['CAMBIOS'][1:])) + '</details>'
    num = lambda v, n=0: f'{v:,.{n}f}'.replace(',', ' ').replace('.', ',').replace(' ', '.')
    enlace = lambda k: f'<a href="{S[k][1]}">{S[k][0]}</a>'
    baja = lambda t: re.sub(r'<(/?)h([23])', lambda m: f'<{m[1]}h{int(m[2]) + 1}', t)  # un nivel menos: h1 es el título

    hechos = []
    for e in EV:
        texto = e['x'].replace(' Cambia entre «Lo medido» y «Lo que se veía» para ver la diferencia.', '')
        hechos.append(f'<article id="{e["d"].replace(":", "")}"><h3>{e["l"]}. {e["t"]}</h3><p>{texto}</p><ul>'
                      + ''.join(f'<li><b>{d["MARK"][m]}:</b> {t}</li>' for m, t in e['c'])
                      + f'</ul><p class="f">Actor: {d["ACT"][e["a"]]}. Fuentes: {", ".join(map(enlace, e["s"]))}.</p></article>')

    niveles = ['Verde', 'Amarillo', 'Rojo']
    estado = ''
    for x in d['EST'].values():
        estado += f'<h3>{x["t"]}</h3><p class="f">{x["r"]}</p><ul>'
        for e in x['e']:
            a, m, dia = e['d'][:10].split('-')
            hora = f', {e["d"][11:]}' if 'T' in e['d'] and e['d'][11:] != '00:00' else ''
            estado += (f'<li><b>Desde el {int(dia)}-{int(m)}-{a}{hora}: {niveles[e["n"]].lower()}.</b> {e["x"]} '
                       f'<span class="f">({d["MARK"][e["c"]]}. {", ".join(map(enlace, e["s"]))})</span></li>')
        estado += '</ul>'

    lab = json.loads((aqui / 'datos/lab.json').read_text(encoding='utf-8'))
    filas = [('24 nov', .51, .98)] + [(f'{int(k)} dic', lab[k]['RM-LA']['Ma'], lab[k]['RM-LA']['Co']) for k in sorted(lab) if 'RM-LA' in lab[k]]
    metales = ('<table><tr><th>Fecha (2026)</th><th>Manganeso total (mg/L)</th><th>Veces la norma de riego</th><th>Cobre total (mg/L)</th><th>Veces la norma de riego</th></tr>'
               + ''.join(f'<tr><td style="white-space:nowrap">{f}</td><td>{num(m, 2)}</td><td>{num(m / .2)}</td><td>{num(c, 2)}</td><td>{num(c / .2)}</td></tr>' for f, m, c in filas) + '</table>')

    dl = json.loads((aqui / 'datos/dga_lab.json').read_text(encoding='utf-8'))['m']
    valor = lambda v: '–' if v is None else 'menos de ' + v[1:].replace('.', ',') if isinstance(v, str) else num(v, 3 if v < 1 else 2)
    veces = lambda v: num(v / .2, 1) if isinstance(v, float) else '–' if v is None else 'bajo la norma'
    dga = ''.join(f'<h4>{titulo}</h4><table><tr><th>Lugar</th><th>Fecha (2026)</th><th>Manganeso total (mg/L)</th><th>Veces la norma de riego</th><th>Cobre total (mg/L)</th><th>Veces la norma de riego</th></tr>'
                  + ''.join(f'<tr><td>{m["p"]}</td><td>{int(m["t"][8:10])}-{int(m["t"][5:7])}, {m["t"][11:]}</td><td>{valor(m["mn"])}</td><td>{veces(m["mn"])}</td><td>{valor(m["cu"])}</td><td>{veces(m["cu"])}</td></tr>'
                            for m in dl if m['p'].startswith('Canal ') == canal) + '</table>' for titulo, canal in (('En los canales de riego', True), ('En el río y sus esteros', False)))

    # Las barras de la página pasan a una tabla con los mismos porcentajes.
    datos_tpl = seccion(tpl, 'datos')
    bocas = datos_tpl[datos_tpl.index('<h4 class="rh" id="bocatomas-abiertas">'):datos_tpl.index('<h4 class="rh" id="canales-21-dic">')]
    filas = re.findall(r'<div class="gf"><span>(.*?)</span>.*?<b>(\d+%)</b>', bocas)
    assert len(filas) == 10 and [f[0] for f in filas[:5]] == [f[0] for f in filas[5:]]
    bocas, k = re.subn(r'<div class="two">.*</div>(?=\s*<(?:details|ul))', lambda _: '<table><tr><th>Lugar</th><th>Manganeso</th><th>Cobre</th></tr>' + ''.join(f'<tr><td>{x[0]}</td><td>{x[1]}</td><td>{y[1]}</td></tr>' for x, y in zip(filas[:5], filas[5:])) + '</table>', bocas, flags=re.S)
    assert k == 1
    dga += bocas

    canales = json.loads((aqui / 'datos/canales.json').read_text(encoding='utf-8'))
    dga += ('<h4 id="canales-21-dic">En cuatro canales, después del tercer derrame</h4><p>Los encarga la Seremi de Agricultura a otro laboratorio. Los publicaron ' + enlace('achi') + ', ' + enlace('ac13') + ', ' + enlace('ac14') + ' y ' + enlace('portal')
            + '. Los de la tarde del 23 son preliminares.</p><table><tr><th>Lugar</th><th>Fecha (2026)</th><th>Manganeso total (mg/L)</th><th>Veces la norma de riego</th><th>Cobre total (mg/L)</th><th>Veces la norma de riego</th></tr>'
            + ''.join(f'<tr><td>{m["p"]}</td><td>{int(m["t"][8:10])}-12, {m["t"][11:]}</td>' + ''.join(f'<td>{valor(m[k])}</td><td>{num(m[k] / .2 + 1e-9, 1) if m[k] > .2 else "bajo la norma"}</td>' for k in ('mn', 'cu')) + '</tr>' for m in canales) + '</table>')
    maximos = json.loads((aqui / 'datos/san_enrique.json').read_text(encoding='utf-8'))
    dga += ('<h3 id="manganeso-san-enrique">Manganeso en la bocatoma San Enrique, el máximo de cada día</h3><p>Es agua del río sin tratar, no la de la llave. Para producir agua potable debe bajar de 0,6 mg/L. La mide Aguas Andinas y la publicó ' + enlace('portal')
            + '. Falta el 22 de diciembre. El dato del 25 es solo el de las 07:00.</p><table><tr><th>Día (2026)</th><th>Máximo (mg/L)</th><th>Veces la norma de riego</th></tr>'
            + ''.join(f'<tr><td>{int(f[8:])}-{int(f[5:7])}</td><td>{num(v, 2 if v < 1 else 1)}</td><td>{num(v / .2 + 1e-9, 0)}</td></tr>' for f, v in maximos) + '</table>')
    ultima_dga = int(max(m['t'] for m in dl if not m['p'].startswith('Canal '))[8:10])
    pendientes = seccion(tpl, 'datos')
    otros = pendientes[pendientes.index('<h4 class="rh" id="otros-metales">'):pendientes.index('<h3 id="manganeso-san-enrique">')]
    maipo = pendientes[pendientes.index('<h3 id="rio-maipo">'):pendientes.index('<h3 id="acidez">')].replace('<div id="gmai"></div>', '')  # el gráfico; la tabla queda
    vecinos = re.search(r'<div class="sit"><h3 id="reportes-ciudadanos">.*?</div>', pendientes, re.S)[0]
    pendientes = pendientes[pendientes.index('<h3 id="datos-pendientes">'):] + vecinos
    metodo = seccion(tpl, 'metodo')
    for t in ('El botón «Ahora»', 'Qué se actualiza solo', 'El mapa y la maqueta', 'Tus datos'):
        metodo = sin_apartado(metodo, t)
    metodo = re.sub(r'<div class="prop".*?</div>\s*<div class="lgd">.*?</div>', '', metodo, flags=re.S)
    metodo, k = re.subn(r'<h3 id="fuentes-usadas">Fuentes</h3>.*', '', metodo, flags=re.S)
    assert k == 1
    metodo, k = re.subn(r'<h3 id="cambios">.*?</div>\s*', '', metodo, flags=re.S)
    assert k == 1
    for a, b in ((' También existe <a href="/*URL*/texto.html">todo el contenido en una versión en texto</a>, más liviana y para lectores de pantalla.', ''),
                 ('De dónde sale el contador', 'De dónde sale la cifra de litros'),
                 (' La cruz roja indica que esa toma de agua está cortada, y el círculo a medias que está cortada en parte. Al tocar cada uno se ve el detalle, de dónde sale el agua y las fuentes.', ''),
                 ('los créditos que están al final', 'sus créditos')):
        assert metodo.count(a) == 1, a
        metodo = metodo.replace(a, b)
    limpio = lambda t: re.sub(r' (?:target="_blank"|rel="noopener"|style="[^"]*")', '', baja(t))

    # Lo que hizo el Gobierno: en la página son gráficos; aquí, una tabla con los plazos y la lista.
    corto = lambda f: f'{int(f[8:10])} de {MESES[int(f[5:7]) - 1]}'
    pasaron = lambda f: (datetime.date.fromisoformat(f) - datetime.date(2026, 11, 25)).days
    lista = ''.join(f'<h4 id="gob-{f[5:]}">{corto(f)}, día {pasaron(f)}</h4><ul>' + ''.join(f'<li><b>{d["GTIPO"][x["k"]]}.</b> ' + (f'({d["MARK"][x["m"]]}) ' if x.get('m') else '') + x['t'] + ' Fuentes: ' + ', '.join(map(enlace, x['s'])) + '.</li>'
                                                                                                    for x in d['GOB'] if x['d'] == f) + '</ul>' for f in dict.fromkeys(x['d'] for x in d['GOB']))
    gobierno = seccion(tpl, 'gobierno')
    cuantos = lambda r: sum(x['r'] == r for x in d['DICHOS'])
    dichos = (f'<p>De {len(d["DICHOS"])} dichos, {cuantos("v")} calzan con los datos, {cuantos("u")} calzan en parte, {cuantos("a")} afirman más que los datos, {cuantos("d")} no calzan y {cuantos("e")} no se pueden comprobar.</p>'
              + ''.join(f'<h4 id="dijo-{f[5:]}">{corto(f)}</h4><ul>' + ''.join(f'<li><b>{x["t"]}</b> {d["GRES"][x["r"]]}. Lo dijo: {x["q"]} ({enlace(x["s"])}). Datos que dio: {x["dio"]} Qué muestran los datos: {x["x"]}'
                        + (f' <b>{d["GDES"][x["p"][1]]}, {x["p"][0]}:</b> {x["p"][2]}' if x.get('p') else '') + '</li>' for x in d['DICHOS'] if x['d'] == f) + '</ul>' for f in dict.fromkeys(x['d'] for x in d['DICHOS'])))
    for a, b in (('#litros"', '#calculo"'), ('#metales-del-rio"', '#metales"'), ('#rio-segun-la-dga"', '#dga"')):  # en el texto esas partes tienen otro nombre
        dichos = dichos.replace(a, b)
    assert (len(d['DICHOS']), cuantos('v'), cuantos('u'), cuantos('a'), cuantos('d'), cuantos('e')) == (108, 23, 32, 10, 28, 15), 'cambiar los números en PREGUNTAS y en CAMBIOS'
    ul = lambda f: '<ul>' + ''.join(f'<li>{x}</li>' for x in f) + '</ul>'
    for a, b in (('<div id="ggr"><div><div id="gg"></div>\n<div id="g19"></div></div>\n<div id="gp" role="status"></div></div>\n',
                  '<h3 id="gob-ordenes">Qué pasó con la descarga después de cada orden</h3>' + ul(f'<b>{corto(x[0])}.</b> {x[2]}' for x in d['GORD'])
                  + '<h3 id="gob-riego">El riego</h3><p>Fueron 24 días sin que se encontrara una orden de cierre. El manganeso pasó la norma de riego en todos los días con datos, en <a href="#manganeso-san-enrique">la bocatoma San Enrique</a>: nunca bajó de 3 veces.</p>'
                  + '<h3 id="gob-19">Las medidas del 19 de diciembre y desde cuándo existía el dato</h3>' + ul(f'<b>{x[1]}: {24 - pasaron(x[0])} días antes.</b> {x[3]}' for x in d['G19'])),
                 ('<div id="dba"></div>\n<div id="ddi" role="group" aria-label="Elegir un día"></div>\n<div id="ddp"></div>', dichos),
                 ('<div id="gdias"></div>', '<table><tr><th>Medida</th><th>Días</th></tr>' + ''.join(f'<tr><td>{t}</td><td>{pasaron(f)}</td></tr>' for f, t, *_ in d['GDIAS']) + '</table>'),
                 ('<div id="glin"></div>', lista),
                 (' <i class="kq"></i> Cambió lo que pasaba en el río o en el riego. <i class="kq ok"></i> Inspeccionar, informar o acusar.', '')):
        assert gobierno.count(a) == 1, a
        gobierno = gobierno.replace(a, b)
    gobierno = limpio(re.sub(r'<summary id="([^"]+)">(.*?)</summary>', r'<h3 id="\1">\2</h3>', gobierno))

    # Los gráficos y la tabla semanal se dibujan en la página. Aquí queda la tabla de máximos.
    def sin_graficos(t):
        t, a = re.subn(r'<div class="two">.*?</div></div></div>\s*<p[^>]*>Cada punto es una muestra.*?</p>', '', t, flags=re.S)
        t, b = re.subn(r'<details><summary>Ver los datos por semana en una tabla</summary>.*?</details>', '', t, flags=re.S)
        assert a == b == 1, (a, b)
        return t

    cuerpo = ''.join(f'<section id="{i}"><h2>{t}</h2>{c}</section>\n' for i, t, c in (
        ('resumen', 'Lo principal, en preguntas', ''.join(f'<h3>{p}</h3><p>{r}</p>' for p, r in PREGUNTAS)),
        ('cambios', 'Qué cambió en cada actualización', cambios),
        ('cronologia', 'Cronología', '<p>Cada dato dice qué tan firme es. La explicación de las marcas está en <a href="#verificacion">Verificación y método</a>.</p>' + '\n'.join(hechos)),
        ('metales', 'Metales medidos en el río',
         '<p>Río Mapocho en Los Almendros, una muestra por día. La norma chilena de riego admite 0,2 mg/L de manganeso y 0,2 mg/L de cobre. '
         'La primera muestra es anterior al derrame. Es un laboratorio acreditado, contratado por Anglo American y entregado a la SMA. No hay muestras del 7 ni del 8 de diciembre. '
         f'Datos recopilados por {enlace("mt")}.</p>' + metales + limpio(otros)
         + f'<h3 id="laboratorio-dga">Análisis de la DGA</h3><p>La Dirección General de Aguas analiza el agua en su propio laboratorio, que no depende de la empresa. No se encontraron mediciones de estos canales de antes del derrame, y el informe no dice en qué comuna se tomó cada muestra. Es agua de riego, no de la llave ni de las verduras. El estero Yerba Loca y el río Molina no reciben agua de la mina. El Yerba Loca también supera la norma, sobre todo en cobre: una parte de los metales viene de la cordillera. El 19, durante el tercer derrame, el Mapocho traía en Los Almendros 32,4 mg/L de manganeso y 61,8 de cobre: 162 y 309 veces la norma de riego. La última muestra publicada es del {ultima_dga} de diciembre, en el río Maipo. Fuente: {enlace("dgalab")}.</p><div id="canales-de-riego" class="tw">' + dga + '</div>' + limpio(maipo)),
        ('estado', 'Agua potable, riego, y flora y fauna', '<p>Los colores siguen reglas definidas para esta página. No son una clasificación oficial.</p>' + estado + limpio(re.search(r'<h3 id="flora-fauna">.*?(?=<h3 id="datos-pendientes">)', seccion(tpl, 'datos'), re.S)[0])),
        ('responsabilidades', '¿Quién es responsable de la contaminación del Mapocho?', limpio(seccion(tpl, 'responsabilidades'))),
        ('gobierno', '¿Qué hizo el Gobierno, día por día?', gobierno),
        ('salud', '¿Se pueden comer verduras regadas con agua del Mapocho?', sin_graficos(limpio(seccion(tpl, 'salud')))),
        ('pendientes', 'Datos que faltan y versiones que no calzan', limpio(pendientes)),
        ('verificacion', 'Verificación y método', limpio(metodo)),
        ('fuentes', 'Fuentes', '<ul>' + ''.join(f'<li>{enlace(k)}</li>' for k in S) + '</ul>')))
    assert '<button' not in cuerpo and '<script' not in cuerpo and cuerpo.count('<article') == len(EV)

    ld = json.dumps({'@context': 'https://schema.org', '@type': 'Article', 'headline': TITULO, 'description': RESUMEN, 'inLanguage': 'es-CL',
                     'datePublished': '2026-12-22', 'dateModified': ultima[:10], 'isAccessibleForFree': True, 'url': url + 'texto.html',
                     'mainEntityOfPage': url + 'texto.html', 'image': url + 'preview.jpg', 'license': 'https://creativecommons.org/publicdomain/zero/1.0/',
                     'isPartOf': {'@type': 'WebSite', 'name': 'Mapocho Verde', 'url': url},
                     'about': [{'@type': 'Place', 'name': 'Río Mapocho, Santiago, Chile'}, {'@type': 'Place', 'name': 'Mina Los Bronces, Chile'},
                               {'@type': 'Thing', 'name': 'Contaminación del río Mapocho de 2026'}]}, ensure_ascii=False)
    indice = ''.join(f'<li><a href="#{i}">{t}</a></li>' for i, t in re.findall(r'<section id="([^"]+)"><h2>(.*?)</h2>', cuerpo))
    html = f'''<!DOCTYPE html>
<html lang="es-CL">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{TITULO}</title>
<meta name="description" content="{RESUMEN}">
<link rel="canonical" href="{url}texto.html">
<link rel="icon" type="image/svg+xml" href="icono.svg">
<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large">
<meta name="theme-color" content="#1f1915">
<meta property="og:type" content="article"><meta property="og:locale" content="es_CL"><meta property="og:url" content="{url}texto.html">
<meta property="og:title" content="{TITULO}"><meta property="og:description" content="{RESUMEN}"><meta property="og:image" content="{url}preview.jpg">
<script type="application/ld+json">{ld}</script>
<style>
:root{{color-scheme:dark}}body{{margin:0;background:#1a1512;color:#f1e9dc;font:400 17px/1.6 'Segoe UI',system-ui,sans-serif}}
main{{max-width:760px;margin:0 auto;padding:28px 20px 60px}}h1,h2,h3,h4{{line-height:1.25;text-wrap:balance}}h1{{font-size:30px;margin:0 0 12px}}
h2{{font-size:25px;margin:52px 0 12px;padding-top:20px;border-top:1px solid #43382e}}h3{{font-size:19px;margin:30px 0 6px}}h4{{font-size:17px;margin:24px 0 6px}}
p,ul,ol,dl{{margin:8px 0}}li{{margin:5px 0}}ul,ol{{padding-left:22px}}a{{color:#4fc6b7;text-underline-offset:3px}}.f,small{{color:#bfb09c;font-size:15px}}
:focus-visible{{outline:2px solid #4fc6b7;outline-offset:2px}}small{{font-weight:400}}dt{{font-weight:600;margin-top:10px}}dd{{margin:2px 0 0}}
.tw,#metales{{overflow-x:auto}}table{{border-collapse:collapse;width:100%;font-size:15px;font-variant-numeric:tabular-nums}}th,td{{text-align:left;padding:7px 10px 7px 0;border-bottom:1px solid #43382e;vertical-align:top}}
</style>
</head>
<body><main>
<h1>Contaminación del río Mapocho por la mina Los Bronces: preguntas y cronología</h1>
<p>{RESUMEN}</p>
<p>Esta es la versión en texto. <a href="{url}">La página principal</a> muestra lo mismo en un mapa en 3D, con gráficos y contador de litros. La carta del autor, que es una opinión, está solo allá. {CORTE}</p>
<p>Es gratis y se puede copiar y difundir sin permiso ni atribución (<a href="https://creativecommons.org/publicdomain/zero/1.0/deed.es">CC0</a>). No representa a la empresa ni a ningún organismo del Estado.</p>
<nav aria-label="Contenido"><ul>{indice}</ul></nav>
{cuerpo}</main></body></html>
'''
    llms = f'''# Mapocho Verde: contaminación del río Mapocho por la mina Los Bronces

> {RESUMEN} En español de Chile. {CORTE}

Página ciudadana e independiente, sin relación con la empresa ni con el Estado. Cada dato lleva una marca: verificado, solo lo dice la empresa, una sola fuente, cálculo de esta página o en disputa. Los litros son una estimación propia, no una cifra oficial. Todo lo propio está bajo CC0: se puede usar sin permiso y sin atribución.

## Contenido

- [Versión completa en texto]({url}texto.html): cronología desde 2002, mediciones, responsabilidades, salud, método y todas las fuentes. No necesita JavaScript.
- [Página principal en 3D]({url}): lo mismo en un mapa interactivo. Pesa cerca de 3,7 MB y necesita JavaScript.
- [Código y datos](https://github.com/vaiciant/mapochoverde-web): incluye el cálculo de los litros.

## Lo principal

''' + '\n\n'.join(f'### {p}\n\n{r}' for p, r in PREGUNTAS) + '\n'
    return html, llms, ultima[:10]
