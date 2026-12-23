# Deploy: mapochoverde.cl en un VPS

Ubuntu, usuario `deploy`, nginx y certbot. Esta página es un solo archivo HTML: no lleva Node, ni base de datos, ni
`.env`, ni servicio de systemd, ni puertos propios.

| | |
|---|---|
| Servidor | VPS propio, el que indica el DNS de `mapochoverde.cl` |
| Carpeta (este repositorio) | `/srv/mapochoverde/mapochoverde-web` |
| Rama | `main` |
| nginx | `/etc/nginx/sites-available/mapochoverde` |
| Certificado | Let's Encrypt, con `certbot --nginx`. Se renueva solo |
| Deploy | cron del usuario `deploy`, cada 5 minutos |

Todo como `deploy`, salvo el paso 1.

## 1. El sistema y el usuario

La primera vez se entra como `root`, con la contraseña del panel del proveedor. En el servidor:

```bash
adduser --gecos "" deploy                 # pide una contraseña: es la de sudo
usermod -aG sudo deploy
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
install -m 600 -o deploy -g deploy /root/.ssh/authorized_keys /home/deploy/.ssh/authorized_keys
```

La última línea supone que `root` ya tiene la llave pública del PC en su `authorized_keys`. Desde ahí se entra como
`deploy`:

```bash
sudo apt update && sudo apt install -y git nginx certbot python3-certbot-nginx
sudo timedatectl set-timezone America/Santiago
```

Si hay firewall (`sudo ufw status` dice `active`): `sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full'`. Los puertos 80
y 443 también tienen que estar abiertos en el panel del proveedor.

## 2. DNS

En Cloudflare, dos registros A al VPS, con la nube gris (solo DNS) hasta tener el certificado, y después naranja: `mapochoverde.cl` y `www`.

## 3. La página

Va en `/srv` y no en `/home/deploy`, para que nginx no tenga que entrar a la carpeta del usuario. El repositorio es
público, así que no hace falta llave.

```bash
sudo install -d -o deploy -g deploy /srv/mapochoverde
git clone https://github.com/vaiciant/mapochoverde-web.git /srv/mapochoverde/mapochoverde-web
```

## 4. nginx

```bash
sudo cp /srv/mapochoverde/mapochoverde-web/deploy/nginx/mapochoverde.conf /etc/nginx/sites-available/mapochoverde
sudo ln -s /etc/nginx/sites-available/mapochoverde /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

Solo se entregan la página, su versión en texto (`texto.html` y `llms.txt`), los íconos, la imagen de vista previa,
`robots.txt` y `sitemap.xml`. El resto da 404.
`/v/<pestaña>` responde vacío (204): es el aviso de qué pestaña se abrió, para contarlas en el registro de nginx.
`/t/<visita>/<segundos>` es igual, y avisa al salir cuánto rato se miró cada una.
`/t/<visita>/de-<sitio>` avisa al entrar desde qué sitio se llegó, solo su nombre (`de-reddit-com`).
Compartir y el QR usan una marca en el enlace (`/?de=wa`, `x`, `fb`, `copia`, `cel`, `qr`), que llega como `de-marca-wa`.

## 5. El certificado

```bash
sudo certbot --nginx -d mapochoverde.cl -d www.mapochoverde.cl --redirect
sudo certbot renew --dry-run
```

certbot edita `/etc/nginx/sites-available/mapochoverde`. Si después cambia `deploy/nginx/mapochoverde.conf`, se copia de
nuevo y se repite el primer comando (elegir «reinstall»).

## 6. El deploy automático

```bash
(crontab -l 2>/dev/null; echo '*/5 * * * * cd /srv/mapochoverde/mapochoverde-web && git fetch -q origin main && git reset -q --hard origin/main') | crontab -
```

**Sin runner de GitHub Actions, a propósito.** Este repositorio es público: con un runner en el servidor, cualquiera
podría abrir un PR y hacer correr su código ahí.

## 7. El sensor del río

Cada 30 minutos, `rio.timer` baja las mediciones de la DGA que recopila Minería Transparente, comprueba que tengan sentido
y las deja en `/var/lib/rio/rio.json`. La página las lee desde ahí. Si algo falla, queda el último archivo bueno.

```bash
cd /srv/mapochoverde/mapochoverde-web/deploy/rio
id rio >/dev/null 2>&1 || sudo useradd --system --no-create-home --shell /usr/sbin/nologin rio
sudo install -m 755 rio.py /usr/local/bin/rio
sudo install -m 644 rio.service rio.timer /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now rio.timer
sudo systemctl start rio && journalctl -u rio -n 3 --no-pager
```

El programa se instala como copia de `root`, a propósito: así un cambio en este repositorio no ejecuta nada en el servidor.
Si cambia `rio.py`, se repite el tercer comando.

### Los análisis del laboratorio de la DGA

Cada una hora, `dga.timer` revisa los informes que publica la DGA y deja los del derrame en `/var/lib/rio/dga.json`. Usa el
mismo usuario `rio`. Si algo viene raro o falta un informe que ya estaba, queda el último archivo bueno.

```bash
cd /srv/mapochoverde/mapochoverde-web/deploy/dga
sudo install -m 755 dga.py /usr/local/bin/dga
sudo install -m 644 dga.service dga.timer /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now dga.timer
sudo systemctl start dga && journalctl -u dga -n 3 --no-pager
```

nginx lo entrega en `/dga.json` (está en `deploy/nginx/mapochoverde.conf`). Para renovar la copia incluida en la página:
`DGA_SALIDA=fuente/datos/dga_lab.json python deploy/dga/dga.py`, y volver a armar.

## 8. Cloudflare: copia de la página y protección

Con la nube naranja y SSL en «Full (strict)»:

- **Cache Rule** para `http.host eq "mapochoverde.cl" and http.request.uri.path eq "/"`: «Eligible for cache», Edge TTL
  «Use cache-control header if present, bypass cache if not», Browser TTL «Respect origin». Always Online, apagado.
  El tiempo de la copia lo manda nginx en `Cloudflare-CDN-Cache-Control`: 1 minuto, y hasta un día si el servidor se cae.
- **Transform Rule** (reescribir URL) para la ruta `/` con consulta: deja la consulta vacía. Sin esto, `/?x=1`, `/?x=2`… se
  saltan la copia.
- **Rate limiting** para la ruta `/`.
- **Firewall del VPS**: los puertos 80 y 443 solo aceptan las direcciones de Cloudflare
  (https://www.cloudflare.com/ips/). Así nadie se salta lo anterior yendo directo a la IP.

Como las visitas casi no llegan al servidor, la página avisa cada una con `/v/linea`.

## 9. Probar

```bash
curl -sI https://mapochoverde.cl | head -1              # HTTP/1.1 200 OK
curl -sI https://www.mapochoverde.cl | grep -i location # https://mapochoverde.cl/
curl -sI https://mapochoverde.cl/.git/config | head -1  # 404
```

## Actualizar la página

Editar en `fuente/`, correr `python fuente/armar.py` y subir a `main`. En 5 minutos está en línea. Para no esperar, en el
servidor: `git -C /srv/mapochoverde/mapochoverde-web pull`.
