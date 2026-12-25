# mapochoverde.cl

Los derrames de la mina Los Bronces en el río Mapocho, en 3D y hecho por hecho: línea de tiempo desde 2002, litros vertidos, metales medidos, cortes de agua y riego, y la fuente de cada dato.

La página es un solo archivo, `index.html`. No necesita servidor ni instalación: basta con publicar esta carpeta.

## Cómo actualizarla

Los cambios se hacen en `fuente/` y después se arma la página (necesita Python y Node):

```
python fuente/armar.py
```

| Archivo | Qué tiene |
|---|---|
| `fuente/data.js` | Los hechos, sus marcas de verificación y las fuentes |
| `fuente/ui.js` | Interfaz, contador, semáforo, gráficos y botón de compartir |
| `fuente/scene.js` | Mapa y maqueta en 3D |
| `fuente/tpl.html` | Textos de las pestañas, estilos y SEO |
| `fuente/texto.py` | Versión en texto (`texto.html` y `llms.txt`) para buscadores, IA y lectores de pantalla. Las preguntas del comienzo se escriben ahí |
| `fuente/datos/` | Relieve, ríos, mediciones y serie de litros |
| `fuente/calculo/litros.py` | Cálculo de los litros vertidos |
| `fuente/calculo/llave.py` | Pasa la tabla de agua potable de la SISS a `datos/llave.json` |
| `fuente/calculo/mezcla2025.py` | De dónde venían los metales del Mapocho el 2 de junio de 2025 |

Si se informa una nueva descarga, se cambia `AHORA` al inicio de `fuente/ui.js` (caudal y hora) y el botón «Ahora» sigue sumando en vivo.

## Criterio

Cada dato lleva una marca: verificado, solo lo dice la empresa, una sola fuente, cálculo de esta página o en disputa. El método y sus límites están en la pestaña Verificación. Los litros son una estimación propia, no una cifra oficial.

La fecha de los datos y lo que cambió en cada actualización están en `CAMBIOS`, en `fuente/data.js`. Cada vez que cambien los datos se agrega una entrada arriba: de ahí salen la fecha que muestra la página, el registro en Verificación y la fecha para los buscadores.

## Uso libre

Todo lo propio de esta página (textos, cálculos, gráficos, código y diseño) está bajo [CC0](LICENSE): se puede copiar, adaptar y difundir gratis, sin permiso y sin atribución. La idea es informar a la ciudadanía. Por favor, difúndela.

Los materiales de terceros mantienen sus propias licencias y sus créditos.

## Créditos

- Imagen satelital: Sentinel-2 cloudless 2016, https://s2maps.eu, por EOX IT Services GmbH (contiene datos Copernicus Sentinel modificados de 2016), CC BY 4.0.
- Relieve: Terrain Tiles (Mapzen, AWS Open Data).
- Ríos: © colaboradores de OpenStreetMap, ODbL.
- Mediciones: DGA y expediente de la SMA, recopiladas por Minería Transparente.
- Three.js (MIT) y tipografía Barlow (SIL OFL).
