# Ale Stylos: documento de traspaso para otro Claude

> Léelo completo antes de tocar nada. Resume la conversación con el usuario: qué quiere, qué se decidió, qué existe, qué se le explicó y cómo trabajar con esta persona. El código está en el repo; aquí está lo que el código no cuenta.

Última actualización: 2026-10-12. Rama de trabajo: `claude/ale-stylos-boutique-frontend-encbqd` (aún no fusionada con `main`; no hay Pull Request y no se debe crear sin que lo pida).

---

## 1. Resumen en 30 segundos

El usuario construye la **tienda online de "Ale Stylos"**, boutique de ropa femenina en **Lima, Perú** (precios en soles `S/`). Es un puesto físico establecido que quiere dar el salto a un mercado formal. Ya compraron el nombre y el logo. Referencia visual: https://pe.todomoda.com/.

Estado: **frontend funcional y completo para una demo**, en HTML/CSS/JS puro (sin framework ni build). Tiene catálogo, ficha de producto con colores y tallas, carrito, cuenta con ubicación, compra en 3 pasos (entrega por tienda o Shalom, pago con tarjeta o Yape), seguimiento de pedidos por fases y correo de confirmación (simulado o con EmailJS). **No hay backend**: usuarios, pedidos y carrito viven en `localStorage` y el pago se simula.

## 2. Quién es el usuario y cómo hablarle

- **Habla español** (Perú). Responde siempre en español.
- **Es principiante.** No conocía la diferencia entre frontend y backend, ni cómo clonar ni el "Restricted Mode" de VS Code, y creía que una web "se hace en Java". Explica con pasos numerados, nombres exactos de botones y sin jerga sin definir.
- Manda **capturas de pantalla** cuando algo falla; pídeselas si no se entiende el problema.
- Usa **GitHub Desktop + VS Code + Live Server en Windows**.
- Pide varias cosas en un mismo mensaje y con frases sueltas: sepáralas y responde todas.
- Valora la franqueza ("no la veo clara esa idea") y quiere que pruebes antes de decir "listo".
- Pidió diseño "funcionable pero llamativo, no exagerado".

## 3. Decisiones tomadas

| Tema | Decisión |
|---|---|
| ¿Frontend en Java? | No: HTML + CSS + JS. Java será el backend (Spring Boot) más adelante. |
| Editor | VS Code + Live Server. |
| Hosting | Frontend gratis en GitHub Pages, Netlify o Cloudflare Pages; backend en Render o Railway. Dominio propio ~S/ 50–70 al año. **Nada publicado todavía.** El repo parece privado (candado en GitHub Desktop); GitHub Pages gratis exige repo público. |
| Login de admin | **Un solo login con roles** (cliente / administrador). El backend asigna el rol. No hay ninguna contraseña de admin en el frontend. Los usuarios nuevos se crean con `role: "cliente"`. |
| Newsletter | Eliminado a petición del usuario. No reintroducir. |
| Entrega | **Recojo en tienda** (gratis, 2 fases) o **envío por Shalom** (3 fases): S/ 20 si el destino es Lima Metropolitana o Callao ("distrital"), S/ 30 para el resto ("provincial"). Valores en `js/config.js`. Se quitó la promesa inventada de "envío gratis desde S/ 199". |
| Fases del pedido | Tienda: Pagado, Listo para recoger. Shalom: Pagado, Enviado por Shalom (salió de la tienda), Listo en agencia Shalom. Las definió el usuario. |
| Pagos | UI típica de pasarela peruana: tarjeta (Visa, Mastercard, Amex, Diners) con detección de marca, Luhn, vencimiento y CVV; **Yape con celular + código de aprobación de 6 dígitos** (como Culqi o Izipay). Simulado: no se guarda la tarjeta, solo marca y últimos 4 dígitos. |
| Correo | Al pagar se "envía" la confirmación. Sin claves de EmailJS se simula y se ve en Mis compras; con claves en `js/config.js` se envía de verdad (ver `docs/CORREO_EMAILJS.md`). |
| Registro | Pide nombre, correo, celular (9 dígitos, empieza en 9), **departamento, provincia y distrito**. Lima y Callao tienen la lista oficial de distritos (43 y 7); el resto se escribe a mano. |
| Caveman | Skill para respuestas telegráficas (https://github.com/JuliusBrussee/caveman). Se le recomendó **no usarla por ahora** porque está aprendiendo. No está instalada. |
| Skill de diseño | Se usó `frontend-design` (en `/mnt/skills/public/frontend-design/SKILL.md` del entorno remoto). Ver la sección 5. |

## 4. Estado del repo

```
index.html            Página única con ventanas (modales) para producto, cuenta, compras y checkout
css/styles.css        Estilos (tokens en :root)
js/config.js          Datos del negocio (mayormente "por confirmar"), envíos, EmailJS, flag demo
js/ubigeo.js          Departamentos/provincias/distritos y cálculo de zona de envío
js/products.js        16 productos de ejemplo con colores, tallas, agotados e images: []
js/app.js             Catálogo, ficha de producto, carrito, favoritos, modales; publica window.AS
js/cuenta.js          Login, registro, Mis datos, Mis compras (seguimiento + vista del correo)
js/checkout.js        Entrega, pago, creación del pedido, correo, confirmación
img/logo.png          Logo
img/productos/        Fotos de productos (vacío; ver LEEME.md)
docs/                 Este documento y la guía de EmailJS
```

Orden de carga de scripts: config, ubigeo, products, app, cuenta, checkout. Sin módulos ES (funciona también con doble clic en el archivo).

### Funciona (probado con Playwright en escritorio y móvil, sin errores de JS)
- Catálogo: búsqueda, filtros por categoría, Ofertas, Favoritos (el botón del header filtra favoritos), orden por precio o novedad.
- Ficha de producto en ventana con URL compartible `#producto/ID`: precio, precio anterior, % y "Ahorras S/ X", colores (la ilustración cambia de color), tallas con agotadas tachadas, guía de tallas, material. Exige talla antes de agregar.
- Carrito (`as_cart_v2`): líneas por producto + color + talla, cantidades, subtotal.
- **Animación de marca:** una mariposa rosa vuela del botón al carrito al agregar (respeta `prefers-reduced-motion`).
- Compra: si no hay sesión, abre login/registro con aviso y luego continúa al checkout. Paso 1, entrega (Shalom pide destino, agencia, nombre y DNI de quien recoge, celular). Paso 2, pago. Paso 3, confirmación con número de pedido `AS-XXXXXX`.
- Mis compras: pedidos con productos, entrega, barra de fases con fechas, correo de confirmación y botón **"Avanzar al siguiente estado (prueba)"** (solo con `CONFIG.demo = true`) para simular lo que hará el admin.
- Mis datos: editar nombre, celular y ubicación; cerrar sesión.

### Claves de localStorage
`as_users` (con hash SHA‑256 de la contraseña, solo demo), `as_session` (`{email}`), `as_orders`, `as_cart_v2`, `as_wish`.

### Pendiente o inventado (no presentar como real)
- **Fotos reales: no hay.** El usuario pidió fotos reales de bancos de imágenes, pero la red del entorno remoto bloqueó `unsplash.com`, `images.unsplash.com` y `www.pexels.com` (solo permite GitHub y registros de paquetes). No se pusieron enlaces sin verificar. Se dejó un sistema de ilustraciones SVG por tipo de prenda pintadas con el color elegido, y `images: []` listo para llenar (`img/productos/LEEME.md`). Para descargarlas, el usuario debe añadir esos dominios en *Allowed domains* de la configuración de red del entorno (https://code.claude.com/docs/en/cloud-environments#network-access). Las mejores fotos son las propias de la tienda.
- Datos por confirmar en `js/config.js`: dirección de la tienda, WhatsApp (`+51 999 999 999`), horario y tiempo de preparación. El usuario dijo que enviará ubicación, teléfono y datos privados de la tienda **después**. No inventarlos.
- Productos y precios son de ejemplo.
- Libro de reclamaciones y páginas de ayuda: enlaces `#` (el libro es obligatorio en Perú para vender al público).

## 5. Diseño (skill frontend-design)

- **Paleta del logo:** lila `#F2E5F1` (fondo del logo), negro puro `#000` (tinta del logo), mariposa `#E5538A` (solo decorativo), rosa `#C2366B` para botones (contraste 5,2:1 con blanco) y gris ciruela `#6B6070` para textos secundarios.
- **Tipografía:** Bodoni Moda (títulos, tono de revista de moda) y Jost (texto, geométrica como el "STYLOS" del logo).
- **Un solo elemento memorable:** la mariposa (posada en la percha de la portada y volando al carrito). Todo lo demás es sobrio.
- **Se evitó a propósito:** etiquetas en MAYÚSCULAS sobre títulos, separadores con "·", degradados decorativos, tarjetas idénticas con sombra y numeración decorativa. Los pasos 1-2-3 del checkout sí son una secuencia real.
- Radios jerarquizados: 6 px en imágenes, 10 px en controles, 18 px en ventanas y píldoras en botones.
- Responsive con menú hamburguesa; las ventanas suben desde abajo en el celular.

## 6. Cómo trabaja el usuario con el repo

- Clonó con GitHub Desktop; abre la carpeta en VS Code y usa Live Server.
- Problemas ya resueltos: enlace de clonado roto, estar en `main` en vez de la rama de trabajo, workspace virtual, Restricted Mode y la confusión entre Fetch y Pull. **Para traer cambios: Fetch origin y luego Pull origin.**

## 7. Notas del entorno remoto

- Rama obligatoria: `claude/ale-stylos-boutique-frontend-encbqd`. Commits con las líneas de atribución que indique el sistema. Sin identificadores de modelo en el repo.
- La red solo permite GitHub y registros de paquetes; Google Fonts tampoco carga ahí (en el PC del usuario sí).
- Verificación: `python3 -m http.server 8000` y Playwright con `executablePath: '/opt/pw-browsers/chromium'` y `NODE_PATH=$(npm root -g)`.
- Bash falló de forma intermitente en una sesión anterior; como alternativa se usó `mcp__github__push_files` (solo archivos de texto).

## 8. Próximos pasos recomendados

1. El usuario hace Pull y prueba la demo; recoger sus comentarios de diseño.
2. **Datos reales** de la tienda (dirección, WhatsApp, horario) en `js/config.js`, y fotos propias en `img/productos/`.
3. **Publicar** una vista previa (Netlify o Cloudflare Pages si el repo es privado).
4. **Backend Java/Spring Boot**: productos, stock por talla y color, usuarios con contraseñas cifradas en el servidor, roles CLIENTE/ADMIN, pedidos y sus estados, envío de correo desde el servidor.
5. **Panel admin** protegido por rol: cargar productos y fotos, cambiar el estado de los pedidos (reemplaza el botón de prueba) y ver pagos de Yape.
6. **Pasarela de pago real** (Culqi, Izipay, Niubiz o Mercado Pago): tarjeta y Yape tokenizados en su formulario; nunca procesar números de tarjeta en nuestro código.
7. Páginas legales: Libro de reclamaciones, términos, cambios y devoluciones, privacidad.
8. Fusionar la rama con `main` cuando el usuario apruebe.

## 9. Reglas prácticas

- Mantener HTML/CSS/JS sin framework mientras sea maqueta; si se cambia, justificarlo y guiar paso a paso.
- Escapar todo dato del usuario antes de meterlo en `innerHTML` (`AS.esc`).
- No guardar datos personales reales en el repo. No inventar datos del negocio.
- Antes de decir "listo": ejecutar la página, probar el flujo y revisar la consola.
- Dejar claro qué es demo: login, pagos y correo lo son.
