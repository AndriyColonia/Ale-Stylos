# Ale Stylos — Documento de traspaso para otro Claude

> Léelo completo antes de tocar nada. Resume la conversación previa entre el usuario y otra sesión de Claude: qué se quiere, qué se decidió, qué ya existe, qué se le explicó y cómo conviene trabajar con esta persona. El código está en el repo; aquí está lo que el código no cuenta.

Última actualización: 2026-10-12 · Rama de trabajo: `claude/ale-stylos-boutique-frontend-encbqd` · Último commit antes de este documento: `512f71d`

---

## 1. Resumen en 30 segundos

El usuario está creando la **tienda online de una boutique de ropa femenina llamada "Ale Stylos"** (Perú, precios en soles `S/`). Es un puesto físico ya establecido, no tan pequeño, que quiere dar el salto a un mercado más formal con presencia web. Ya compraron el nombre y el logo. Referencia visual: **https://pe.todomoda.com/** (cabecera con buscador, cuenta, favoritos y carrito; menú de categorías; catálogo en cuadrícula).

Estamos en la **fase 1: frontend**. Existe una tienda estática funcional (HTML/CSS/JS puro, sin framework ni build) con catálogo, filtros, favoritos, carrito y un login/registro **de demostración** guardado en el navegador. **No hay backend todavía.**

## 2. Quién es el usuario y cómo hablarle

- **Habla español** (Perú). Responde siempre en español.
- **Es principiante.** No conocía la diferencia entre frontend y backend, ni cómo clonar un repo, ni el "Restricted Mode" de VS Code. Piensa que una web "se hace en Java". Explica con pasos numerados, nombres exactos de botones y menús, y sin jerga sin definir.
- Manda **capturas de pantalla** cuando algo falla. Pídele una captura si no se entiende el problema; resolvió varios bloqueos así.
- Usa **GitHub Desktop + VS Code en Windows**. Quería probar en NetBeans o IntelliJ, y aceptó VS Code + Live Server.
- Pregunta lo que no entiende ("no la veo clara esa idea"). Valora que le digas con franqueza si algo no es buena idea.
- Pide cosas con frases sueltas y varias a la vez; hay que separar las peticiones y contestar todas.
- Prefiere que **veas tú mismo que funciona** (lo hicimos con Playwright y capturas) antes de decirle "listo".

## 3. Objetivo del proyecto y alcance

1. **Frontend de la tienda** (hecho en gran parte): catálogo, categorías, carrito, cuenta de usuario.
2. **Backend en Java** (pendiente, el usuario lo da por hecho): se le explicó que el frontend no se hace en Java y que Java entra después como API, recomendando **Spring Boot + base de datos**.
3. **Panel de administración** (pendiente): para que la dueña gestione productos, precios y pedidos.
4. **Publicación** (pendiente): hosting gratis para el frontend; luego hosting para el backend.
5. **Pagos** (pendiente, aún no hablado a fondo): el frontend menciona Yape, Plin y tarjeta, pero nada está integrado.

## 3.1 Decisiones tomadas en la conversación

| Tema | Decisión / explicación dada |
|---|---|
| ¿Frontend en Java? | No. HTML + CSS + JavaScript. Java será el backend más adelante (Spring Boot). |
| Editor | **VS Code + extensión Live Server.** IntelliJ/NetBeans sirven pero son menos cómodos para HTML/JS. No hace falta Antigravity. |
| Hosting gratis del frontend | Opciones explicadas: **GitHub Pages, Netlify, Cloudflare Pages**. El amigo del usuario le dijo que la primera web sale gratis en la nube; es cierto para sitios estáticos. Para backend: Render o Railway. Dominio propio sí cuesta (~S/ 50–70 al año). |
| Login de administrador | Se acordó **NO hacer un login aparte**. Un solo login con **roles** (cliente / administrador); el backend asigna el rol y el panel solo aparece para el admin. No se puso ninguna contraseña de admin en el frontend porque cualquiera la leería. |
| Newsletter | Se **eliminó** el bloque "Únete a Ale Stylos" a petición del usuario. No reintroducirlo salvo que lo pida. |
| Caveman | El usuario pidió estudiarlo (https://github.com/JuliusBrussee/caveman). Es una skill que hace que el agente responda en estilo telegráfico para gastar menos tokens (`npx skills add JuliusBrussee/caveman -g`, `/caveman lite|full|ultra`, `stop caveman` para salir). Ahorro modesto (~8,5 % de tokens de salida según el repo), añade ~1.000 tokens de instrucciones por llamada. **Se le recomendó no usarlo por ahora** porque está aprendiendo y necesita explicaciones largas. No está instalado. Si el usuario insiste, es decisión suya. |
| Skills de frontend | Se mencionó que existe una skill de diseño frontend en el marketplace de plugins de Claude Code (`/plugin`). No se instaló ni se probó. |

## 4. Estado actual del repo

Repo: `AndriyColonia/Ale-Stylos` (GitHub). Rama `main` solo tiene `README.md` y `.gitignore` (plantilla de Java). **Todo el trabajo está en la rama `claude/ale-stylos-boutique-frontend-encbqd`**; todavía no se ha fusionado con `main` (se le ofreció hacerlo cuando esté conforme con el diseño). No se ha creado ningún Pull Request y no se debe crear sin que lo pida.

```
index.html          Página única (SPA simple con anclas)
css/styles.css      Todos los estilos
js/products.js      Datos de ejemplo: CATEGORIES y PRODUCTS (16 productos)
js/app.js           Lógica: catálogo, filtros, carrito, favoritos, cuenta (demo)
img/logo.png        Logo de la marca (el que subió el usuario)
docs/               Este documento
```

### Qué funciona (probado con Playwright, sin errores de consola)
- Barra superior de envíos, cabecera sticky con logo, buscador, **Mi cuenta / Favoritos / Carrito** (con contadores), menú de categorías.
- Portada con degradado lila y mariposa animada, franja de ventajas, categorías, catálogo con chips, orden por precio/novedad, etiquetas "Nuevo" y "-X %".
- **Carrito lateral** persistido en `localStorage` (`as_cart`), favoritos (`as_wish`).
- **Cuenta (demo):** modal con pestañas Ingresar / Crear cuenta, validación (contraseñas iguales, correo válido, mínimo 6 caracteres, correo duplicado), perfil con cerrar sesión. Usuarios en `localStorage` (`as_users`, `as_session`), contraseña con SHA‑256 vía `crypto.subtle` (con respaldo en `btoa` si no hay contexto seguro). **Es solo maqueta; no es seguridad real.** Todos los usuarios nuevos reciben `role: "cliente"`.
- Responsive (menú hamburguesa en móvil).
- Botón flotante de WhatsApp.

### Qué NO existe aún
Páginas de producto individual, checkout/pagos, recuperación de contraseña, panel admin, backend, base de datos, fotos reales, páginas legales, SEO real, favoritos como página.

### Datos inventados que hay que reemplazar por reales
WhatsApp `+51 999 999 999` (y el enlace `wa.me/51999999999`), redes sociales (texto sin enlaces), horario "Lun–Sáb 10:00–20:00", envío gratis desde `S/ 199`, cambios "hasta 7 días", todos los productos y precios, textos de la portada. **Pregúntale al usuario los datos reales antes de darlos por buenos.**

## 5. Identidad visual

El logo es "Ale" en caligrafía negra con una **mariposa rosada** sobre fondo lila, y "STYLOS" en mayúsculas espaciadas. Paleta usada (variables CSS en `:root`):

- Lila de fondo `#f3e6f3`, lila oscuro `#e8d3ea`
- Rosa acento `#ec5b8e` (hover `#d4437a`)
- Tinta `#141414`, gris `#6d6570`, línea `#eadfec`
- Tipografías: **Playfair Display** (títulos) y **Jost** (texto), vía Google Fonts. En el sandbox de Claude no cargan las fuentes de Google (sin red), así que las capturas allí muestran otra tipografía; en el equipo del usuario sí se ven bien.

El logo se recorta en círculo en la cabecera (`object-fit: cover`); se vio pequeño en la captura, posible mejora.

## 6. Cómo trabaja el usuario con el repo (importante)

- Clonó con **GitHub Desktop** y abre la carpeta en VS Code. Ve la página con **Live Server** (clic derecho en `index.html` → *Open with Live Server*) o con "Open in Integrated Browser".
- **Problemas ya resueltos con él** (no los repitas, pero ten en cuenta que pueden reaparecer):
  1. Enlace de clonado roto (`git-client:/clone` daba 404): se le indicó clonar desde GitHub Desktop.
  2. Solo veía `.gitignore` y `README.md`: estaba en `main`. **Hay que cambiar a la rama `claude/ale-stylos-boutique-frontend-encbqd`.**
  3. Live Server "no soporta virtual workspaces": había abierto el repo como workspace virtual de GitHub. Necesita la copia local clonada.
  4. Live Server no aparecía por **Restricted Mode** de VS Code: se le dijo que confíe en la carpeta (Trust).
  5. Confusión entre **Fetch** y **Pull** en GitHub Desktop: "Fetch origin" solo descarga info; para aplicar los cambios hay que pulsar **Pull origin**. En su última captura el botón seguía diciendo "Fetch origin" y no había cambios locales; no se confirmó que ya hiciera el pull del último commit (login). Verifica con él.
- Aclaración que se le dio sobre privacidad: si el repo es privado solo lo ven colaboradores invitados (Settings → Collaborators); para que cualquiera vea la **tienda funcionando** hay que publicarla (GitHub Pages desde la rama, en *Settings → Pages*; el sitio quedaría en `https://andriycolonia.github.io/Ale-Stylos/`). En plan gratis, Pages exige repo público; con repo privado usar Netlify o Cloudflare Pages. **No se ha publicado nada todavía y no se sabe si el repo es público o privado** (en GitHub Desktop sale con candado, lo que sugiere privado).

## 7. Notas técnicas del entorno donde se trabajó (sesión anterior)

- La sesión corría en un contenedor remoto de Claude Code en la web, con acceso a GitHub vía herramientas MCP (no `gh`). Rama de desarrollo obligatoria: `claude/ale-stylos-boutique-frontend-encbqd`; no se debe empujar a otra sin permiso.
- **La herramienta Bash falló de forma intermitente** (clasificador de permisos sin veredicto) y volvió a funcionar. Cuando no funcionó, se subieron archivos de texto con `mcp__github__push_files`. Los binarios (logo) no se pueden subir así; se esperó a que Bash volviera para copiar `img/logo.png`.
- Verificación: `python3 -m http.server 8000` + Playwright con Chromium en `/opt/pw-browsers/chromium` (`executablePath`), usando `NODE_PATH=$(npm root -g)`.
- Convención de commits: terminar con las líneas de atribución que indique el sistema (Co-Authored-By y Claude-Session). No incluir identificadores de modelo en artefactos del repo.
- No crear Pull Request salvo petición explícita.

## 8. Próximos pasos propuestos (en orden)

El usuario no eligió todavía; la última propuesta fue "página de producto o carrito/checkout". Mi recomendación:

1. **Confirmar con el usuario que ya ve el login** (Pull origin + recargar) y qué opina del diseño; recoger cambios de colores, portada y textos.
2. **Datos reales**: WhatsApp, redes, horarios, políticas de envío/cambio, categorías reales y algunos productos con fotos.
3. **Página de producto** (galería, tallas, colores, "agregar al carrito") y ordenar la navegación (hoy todo es una sola página con anclas).
4. **Publicar** una vista previa pública (Netlify/Cloudflare Pages o GitHub Pages) para que otras personas la vean sin cuenta de GitHub.
5. **Backend con Java/Spring Boot**: API de productos, autenticación real (con hash de contraseñas en servidor, no en el navegador), roles `CLIENTE`/`ADMIN`, pedidos, base de datos (PostgreSQL o MySQL). Migrar `products.js` y el login demo a la API.
6. **Panel admin** protegido por rol.
7. **Pagos y entrega** (Yape/Plin/tarjeta, costos de envío) y páginas legales (incluido el Libro de Reclamaciones, obligatorio en Perú para negocios que venden al público).
8. Cuando el diseño esté aprobado, **fusionar la rama con `main`**.

## 9. Reglas prácticas para continuar

- Mantén HTML/CSS/JS **sin framework** mientras sea una maqueta; si se introduce uno (React, Vite…) justifícalo y guíalo paso a paso, porque el usuario es principiante.
- Respeta el estilo existente: BEM ligero en CSS, variables en `:root`, sin dependencias, accesibilidad básica (`aria-label`, foco visible).
- Cualquier dato personal real (correos, teléfonos de clientes) **no debe guardarse en el repo**.
- Antes de decir "listo": ejecuta la página, prueba el flujo y revisa la consola.
- No inventes datos del negocio ni los presentes como reales; márcalos como pendientes.
- Comunica con claridad cuándo algo es una demo (el login actual lo es) para que no se publique pensando que es seguro.
