// Ale Stylos: catálogo, ficha de producto, carrito, favoritos y utilidades compartidas.
// Las demás partes (cuenta.js, checkout.js) usan lo que se publica en window.AS.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = n => "S/ " + n.toFixed(2);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const catOf = id => CATEGORIES.find(c => c.id === id);
  const findProduct = id => PRODUCTS.find(p => p.id === id);
  const offPct = p => (p.old ? Math.round((1 - p.price / p.old) * 100) : 0);
  const shapeOf = p => p.shape || catOf(p.cat).shape;

  const state = {
    cat: "todos",
    query: "",
    sort: "nuevo",
    cart: store.get("as_cart_v2", []), // [{key, id, color, size, qty}]
    wish: store.get("as_wish", []),
  };

  // ---------- Ilustraciones (se usan mientras no haya fotos) ----------
  const ink = `stroke="rgba(0,0,0,.3)" stroke-width="1.5" stroke-linejoin="round"`;
  const line = `fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1.5" stroke-linecap="round"`;
  const SHAPES = {
    vestido: h => `<path fill="${h}" ${ink} d="M48 12 L44 40 Q40 52 42 58 L20 146 Q60 156 100 146 L78 58 Q80 52 76 40 L72 12 Q66 20 60 20 Q54 20 48 12 Z"/><path ${line} d="M42 58 Q60 64 78 58"/>`,
    top: h => `<path fill="${h}" ${ink} d="M46 14 L44 32 Q34 42 34 58 L32 134 Q60 140 88 134 L86 58 Q86 42 76 32 L74 14 Q60 28 46 14 Z"/>`,
    blusa: h => `<path fill="${h}" ${ink} d="M44 22 Q60 32 76 22 L96 30 Q106 40 108 58 L92 64 L88 52 L88 132 Q60 138 32 132 L32 52 L28 64 L12 58 Q14 40 24 30 Z"/><path ${line} d="M60 30 V128"/>`,
    pantalon: h => `<path fill="${h}" ${ink} d="M34 14 H86 L94 150 H68 L60 64 L52 150 H26 Z"/><path ${line} d="M34 26 H86 M60 26 V60"/>`,
    falda: h => `<path fill="${h}" ${ink} d="M40 28 H80 L104 132 Q60 142 16 132 Z"/><path ${line} d="M40 38 H80 M52 38 L42 134 M60 38 V138 M68 38 L78 134"/>`,
    casaca: h => `<path fill="${h}" ${ink} d="M44 16 L60 38 L76 16 L98 26 L108 132 L88 136 L84 72 L84 146 H36 L36 72 L32 136 L12 132 L22 26 Z"/><path ${line} d="M60 38 V146 M60 38 L50 74 M60 38 L70 74"/>`,
    cartera: h => `<path ${line} stroke-width="4" d="M42 64 Q42 28 60 28 Q78 28 78 64"/><path fill="${h}" ${ink} d="M22 62 H98 L104 138 Q60 146 16 138 Z"/><path ${line} d="M22 80 H98"/>`,
    aretes: h => `<circle cx="40" cy="44" r="6" fill="${h}" ${ink}/><path fill="${h}" ${ink} d="M40 50 L28 100 Q40 116 52 100 Z"/><circle cx="80" cy="44" r="6" fill="${h}" ${ink}/><path fill="${h}" ${ink} d="M80 50 L68 100 Q80 116 92 100 Z"/>`,
    cinturon: h => `<path fill="${h}" ${ink} d="M8 70 Q60 62 112 70 V88 Q60 80 8 88 Z"/><rect x="48" y="62" width="24" height="34" rx="4" fill="none" stroke="${h}" stroke-width="5"/><rect x="48" y="62" width="24" height="34" rx="4" ${line}/>`,
  };
  const art = (shape, hex, label = "") =>
    `<svg class="art" viewBox="0 0 120 160" ${label ? `role="img" aria-label="${esc(label)}"` : `aria-hidden="true"`}>${SHAPES[shape](hex)}</svg>`;

  const BUTTERFLY = `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor">
    <path d="M31 30C25 14 12 5 6 11c-5 6 1 19 16 22Z"/><path d="M33 30c6-16 19-25 25-19 5 6-1 19-16 22Z"/>
    <path d="M31 33c-8 1-19 7-17 16 2 7 12 4 16-11Z"/><path d="M33 33c8 1 19 7 17 16-2 7-12 4-16-11Z"/>
    <rect x="30.6" y="24" width="2.8" height="20" rx="1.4"/></g>
    <path d="M31 25q-3-7-7-9M33 25q3-7 7-9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;

  const imagesOf = (p, color) => (color && color.images && color.images.length ? color.images : p.images) || [];

  // Foto del producto (con una segunda al pasar el mouse) o ilustración del color elegido.
  function media(p, colorIndex = 0, { hover = false } = {}) {
    const c = p.colors[colorIndex];
    const imgs = imagesOf(p, c);
    if (!imgs.length) return art(shapeOf(p), c.hex, `${p.name} en color ${c.name}`);
    return `<img src="${esc(imgs[0])}" alt="${esc(p.name)} en color ${esc(c.name)}" loading="lazy">` +
      (hover && imgs[1] ? `<img class="alt" src="${esc(imgs[1])}" alt="" loading="lazy">` : "");
  }

  // ---------- Portada y categorías ----------
  $("#heroArt").innerHTML = `
    <div class="arch">
      <svg class="hanger" viewBox="0 0 120 40" aria-hidden="true"><path d="M60 14 V8 a5 5 0 1 1 5 -5" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/><path d="M60 14 L14 34 H106 Z" fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round"/></svg>
      <div class="arch__dress">${art("vestido", "#000")}</div>
      <span class="arch__butterfly">${BUTTERFLY}</span>
    </div>`;

  $("#cats").innerHTML = CATEGORIES.map(c => {
    const p = PRODUCTS.find(x => x.cat === c.id);
    return `<a href="#catalogo" class="cat" data-cat="${c.id}">
      <span class="cat__img">${media(p)}</span>
      <span class="cat__name">${c.name}</span>
    </a>`;
  }).join("");

  // ---------- Catálogo ----------
  function chips() {
    const list = [{ id: "todos", name: "Todo" }, ...CATEGORIES, { id: "ofertas", name: "Ofertas" }];
    if (state.wish.length) list.push({ id: "favoritos", name: `Favoritos (${state.wish.length})` });
    $("#chips").innerHTML = list.map(c =>
      `<button class="chip${c.id === state.cat ? " active" : ""}" data-cat="${c.id}" aria-pressed="${c.id === state.cat}">${c.name}</button>`).join("");
  }

  function visibleProducts() {
    const q = state.query.trim().toLowerCase();
    const inCat = p =>
      state.cat === "todos" ||
      (state.cat === "ofertas" && p.old) ||
      (state.cat === "favoritos" && state.wish.includes(p.id)) ||
      p.cat === state.cat;
    let list = PRODUCTS.filter(p => inCat(p) && (!q || `${p.name} ${catOf(p.cat).name}`.toLowerCase().includes(q)));
    if (state.sort === "precio-asc") list.sort((a, b) => a.price - b.price);
    else if (state.sort === "precio-desc") list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    return list;
  }

  function priceHTML(p) {
    const off = offPct(p);
    return `<strong>${money(p.price)}</strong>${p.old ? `<s>${money(p.old)}</s><span class="off">-${off} %</span>` : ""}`;
  }

  function renderGrid() {
    const list = visibleProducts();
    $("#grid").innerHTML = list.map(p => `
      <article class="card">
        <a class="card__link" href="#producto/${p.id}">
          <span class="card__media${imagesOf(p, p.colors[0]).length > 1 ? " has-alt" : ""}">
            ${media(p, 0, { hover: true })}
            ${p.old ? `<span class="tag">-${offPct(p)} %</span>` : p.isNew ? `<span class="tag tag--new">Nuevo</span>` : ""}
          </span>
          <span class="card__name">${p.name}</span>
        </a>
        <button class="card__fav${state.wish.includes(p.id) ? " on" : ""}" data-fav="${p.id}"
          aria-label="${state.wish.includes(p.id) ? "Quitar de favoritos" : "Agregar a favoritos"}: ${p.name}">
          <svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11Z"/></svg>
        </button>
        <div class="price">${priceHTML(p)}</div>
        <div class="dots" aria-label="${p.colors.length} colores">
          ${p.colors.map(c => `<span class="dot" style="--c:${c.hex}" title="${esc(c.name)}"></span>`).join("")}
        </div>
      </article>`).join("");

    const titles = { todos: "Catálogo", ofertas: "Ofertas", favoritos: "Tus favoritos" };
    $("#catalogTitle").textContent = state.query ? `Resultados para “${state.query}”` : titles[state.cat] || catOf(state.cat).name;
    $("#emptyText").textContent = state.cat === "favoritos"
      ? "Aún no tienes favoritos. Toca el corazón de una prenda para guardarla aquí."
      : "No encontramos productos con esa búsqueda. Prueba con otra palabra.";
    $("#empty").hidden = list.length > 0;
    $("#resultCount").textContent = `${list.length} producto${list.length === 1 ? "" : "s"}`;
    chips();
    $$(".nav a").forEach(a => a.classList.toggle("active", a.dataset.cat === state.cat));
  }

  function setCat(cat) {
    state.cat = cat;
    state.query = "";
    $("#searchInput").value = "";
    renderGrid();
  }

  // ---------- Ficha de producto ----------
  const pm = { id: null, color: 0, size: null, img: 0 };

  function openProduct(id) {
    const p = findProduct(id);
    if (!p) return;
    Object.assign(pm, { id, color: 0, size: p.sizes.length === 1 ? p.sizes[0] : null, img: 0 });
    renderProduct();
    openModal("productModal");
  }

  function renderProduct(added = false) {
    const p = findProduct(pm.id);
    const c = p.colors[pm.color];
    const imgs = imagesOf(p, c);
    const fav = state.wish.includes(p.id);
    const ropa = p.sizes === TALLAS;
    $("#pmBody").innerHTML = `
      <div class="pd">
        <div class="pd__gallery">
          <div class="pd__main">
            ${imgs.length ? `<img src="${esc(imgs[pm.img] || imgs[0])}" alt="${esc(p.name)} en color ${esc(c.name)}">` : art(shapeOf(p), c.hex, `${p.name} en color ${c.name}`)}
            ${p.old ? `<span class="tag">-${offPct(p)} %</span>` : p.isNew ? `<span class="tag tag--new">Nuevo</span>` : ""}
          </div>
          ${imgs.length > 1 ? `<div class="pd__thumbs">${imgs.map((src, i) =>
            `<button class="${i === pm.img ? "on" : ""}" data-img="${i}" aria-label="Ver foto ${i + 1}"><img src="${esc(src)}" alt=""></button>`).join("")}</div>` : ""}
        </div>

        <div class="pd__info">
          <button class="pd__cat" data-cat="${p.cat}" data-close>${catOf(p.cat).name}</button>
          <h2 id="pmTitle">${p.name}</h2>
          <div class="pd__price">${priceHTML(p)}</div>
          ${p.old ? `<p class="pd__save">Ahorras ${money(p.old - p.price)}</p>` : ""}
          <p class="pd__desc">${p.desc}</p>

          <fieldset class="opt">
            <legend>Color: <b>${c.name}</b></legend>
            <div class="swatches">${p.colors.map((k, i) =>
              `<button class="sw${i === pm.color ? " on" : ""}" style="--c:${k.hex}" data-color="${i}" aria-label="${esc(k.name)}" aria-pressed="${i === pm.color}"></button>`).join("")}</div>
          </fieldset>

          <fieldset class="opt">
            <legend>Talla${pm.size ? `: <b>${pm.size}</b>` : ""}</legend>
            <div class="sizes">${p.sizes.map(s => {
              const out = p.agotado.includes(s);
              return `<button class="size${pm.size === s ? " on" : ""}" data-size="${s}" aria-pressed="${pm.size === s}" ${out ? `disabled aria-label="Talla ${s}, agotada"` : ""}>${s}</button>`;
            }).join("")}</div>
            ${ropa ? `<details class="guide"><summary>¿Cuál es mi talla?</summary>
              <table><thead><tr><th>Talla</th><th>Busto</th><th>Cintura</th><th>Cadera</th></tr></thead><tbody>
              <tr><td>XS</td><td>80–84</td><td>62–66</td><td>86–90</td></tr>
              <tr><td>S</td><td>84–88</td><td>66–70</td><td>90–94</td></tr>
              <tr><td>M</td><td>88–92</td><td>70–74</td><td>94–98</td></tr>
              <tr><td>L</td><td>92–98</td><td>74–80</td><td>98–104</td></tr>
              <tr><td>XL</td><td>98–104</td><td>80–86</td><td>104–110</td></tr>
              </tbody></table><p class="hint">Medidas en centímetros.</p></details>` : ""}
          </fieldset>

          <p class="form__error" id="pmError" role="alert"></p>
          <div class="pd__actions">
            <button class="btn btn--primary" data-add-pm>Agregar al carrito</button>
            <button class="icon-btn pd__fav${fav ? " on" : ""}" data-fav="${p.id}" aria-label="${fav ? "Quitar de favoritos" : "Agregar a favoritos"}">
              <svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11Z"/></svg>
            </button>
          </div>
          ${added ? `<p class="pd__added">Listo, está en tu carrito. <button class="link-btn" data-open-cart>Ver carrito</button></p>` : ""}

          <ul class="pd__ship">
            <li>Recojo gratis en tienda, listo en ${CONFIG.tienda.preparacion}.</li>
            <li>Envío por Shalom: ${money(CONFIG.envio.distrital)} en Lima y Callao, ${money(CONFIG.envio.provincial)} a provincias.</li>
          </ul>
          <details class="pd__more"><summary>Material y cuidado</summary><p>${p.material}</p></details>
        </div>
      </div>`;
  }

  $("#pmBody").addEventListener("click", e => {
    const t = e.target.closest("[data-color],[data-size],[data-img],[data-add-pm],[data-open-cart]");
    if (!t) return;
    const d = t.dataset;
    if (d.color) { pm.color = +d.color; pm.img = 0; renderProduct(); }
    else if (d.size) { pm.size = d.size; renderProduct(); }
    else if (d.img) { pm.img = +d.img; renderProduct(); }
    else if ("openCart" in d) { closeModal("productModal"); openCart(true); }
    else if ("addPm" in d) {
      if (!pm.size) { $("#pmError").textContent = "Elige una talla para agregarla al carrito."; return; }
      addToCart(pm.id, pm.color, pm.size, t);
      renderProduct(true);
    }
  });

  // ---------- Carrito ----------
  const saveCart = () => store.set("as_cart_v2", state.cart);
  const cartCount = () => state.cart.reduce((n, l) => n + l.qty, 0);
  const cartLines = () => state.cart
    .map(l => ({ ...l, p: findProduct(l.id) }))
    .filter(l => l.p && l.p.colors[l.color]);
  const cartSubtotal = () => cartLines().reduce((s, l) => s + l.p.price * l.qty, 0);

  function renderCart() {
    const lines = cartLines();
    $("#cartItems").innerHTML = lines.length ? lines.map(l => `
      <div class="line">
        <div class="line__img">${media(l.p, l.color)}</div>
        <div>
          <p class="line__name">${l.p.name}</p>
          <p class="line__meta">${l.p.colors[l.color].name}, talla ${l.size}</p>
          <div class="qty">
            <button data-dec="${l.key}" aria-label="Quitar una unidad">−</button>
            <span aria-label="Cantidad">${l.qty}</span>
            <button data-inc="${l.key}" aria-label="Agregar una unidad">+</button>
          </div>
        </div>
        <div class="line__end">
          <strong>${money(l.p.price * l.qty)}</strong>
          <button class="link-btn line__rm" data-rm="${l.key}">Quitar</button>
        </div>
      </div>`).join("") : `
      <div class="cart-empty">
        <p>Tu carrito está vacío.</p>
        <button class="btn btn--ghost" data-close-cart data-cat="todos">Ver catálogo</button>
      </div>`;
    $("#cartFoot").hidden = !lines.length;
    $("#cartTotal").textContent = money(cartSubtotal());
    const b = $("#cartCount");
    b.textContent = cartCount();
    b.dataset.zero = cartCount() === 0;
  }

  function addToCart(id, color, size, fromEl) {
    const key = `${id}|${color}|${size}`;
    const line = state.cart.find(l => l.key === key);
    line ? line.qty++ : state.cart.push({ key, id, color, size, qty: 1 });
    saveCart();
    flyToCart(fromEl, () => renderCart());
  }

  function changeQty(key, d) {
    const line = state.cart.find(l => l.key === key);
    if (!line) return;
    line.qty += d;
    if (line.qty <= 0) state.cart = state.cart.filter(l => l !== line);
    saveCart(); renderCart();
  }

  function clearCart() { state.cart = []; saveCart(); renderCart(); }

  function openCart(open) {
    $("#drawer").classList.toggle("open", open);
    $("#drawer").setAttribute("aria-hidden", !open);
    $("#overlay").hidden = !open;
    document.body.classList.toggle("locked", open || openStack.length > 0);
    if (open) $("#closeCart").focus();
  }

  // La mariposa del logo vuela desde el botón hasta el carrito.
  function flyToCart(fromEl, done) {
    const target = $("#cartBtn");
    const finish = () => {
      done && done();
      target.classList.remove("bump");
      void target.offsetWidth;
      target.classList.add("bump");
    };
    if (reduceMotion || !fromEl || !fromEl.getBoundingClientRect) return finish();
    const a = fromEl.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const fly = document.createElement("div");
    fly.className = "fly";
    fly.innerHTML = BUTTERFLY;
    document.body.append(fly);
    const x0 = a.left + a.width / 2 - 18, y0 = a.top + a.height / 2 - 18;
    const x1 = b.left + b.width / 2 - 18, y1 = b.top + b.height / 2 - 18;
    const mx = (x0 + x1) / 2 - 60, my = Math.min(y0, y1) - 90;
    fly.animate([
      { transform: `translate(${x0}px,${y0}px) scale(.6) rotate(-20deg)`, opacity: 0 },
      { transform: `translate(${x0 - 10}px,${y0 - 40}px) scale(1) rotate(-12deg)`, opacity: 1, offset: 0.18 },
      { transform: `translate(${mx}px,${my}px) scale(1.1) rotate(14deg)`, offset: 0.55 },
      { transform: `translate(${x1}px,${y1}px) scale(.45) rotate(0deg)`, opacity: 0.85 },
    ], { duration: 1050, easing: "cubic-bezier(.45,.05,.35,1)" }).onfinish = () => { fly.remove(); finish(); };
  }

  // ---------- Favoritos ----------
  function renderWish() {
    const b = $("#wishCount");
    b.textContent = state.wish.length;
    b.dataset.zero = state.wish.length === 0;
  }
  function toggleWish(id) {
    const had = state.wish.includes(id);
    state.wish = had ? state.wish.filter(x => x !== id) : [...state.wish, id];
    store.set("as_wish", state.wish);
    renderWish(); renderGrid();
    if (!$("#productModal").hidden && pm.id === id) renderProduct();
    toast(had ? "Quitado de favoritos" : "Guardado en favoritos");
  }

  // ---------- Ventanas (modales) ----------
  const openStack = [];
  function openModal(id) {
    const m = $("#" + id);
    if (!m.hidden) return;
    m.hidden = false;
    openStack.push({ id, back: document.activeElement });
    document.body.classList.add("locked");
    const f = m.querySelector("input:not([type=hidden]):not([disabled]), .modal__close");
    f && f.focus();
  }
  function closeModal(id) {
    const m = $("#" + id);
    if (!m || m.hidden) return;
    m.hidden = true;
    const i = openStack.findIndex(x => x.id === id);
    const entry = i >= 0 ? openStack.splice(i, 1)[0] : null;
    if (!openStack.length && !$("#drawer").classList.contains("open")) document.body.classList.remove("locked");
    if (id === "productModal" && location.hash.startsWith("#producto/")) history.replaceState(null, "", location.pathname + location.search);
    entry && entry.back && entry.back.focus && entry.back.focus();
  }
  $$(".modal").forEach(m => {
    m.addEventListener("click", e => {
      if (e.target === m || e.target.closest("[data-close]")) closeModal(m.id);
    });
  });

  // Un mensaje de error desaparece en cuanto la persona corrige el campo.
  document.addEventListener("input", e => {
    const err = e.target.form && e.target.form.querySelector(".form__error");
    if (err) err.textContent = "";
  });

  // ---------- Avisos ----------
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  // ---------- Eventos generales ----------
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-cat],[data-fav],[data-inc],[data-dec],[data-rm],[data-close-cart]");
    if (!t) return;
    const d = t.dataset;
    if (d.fav) { e.preventDefault(); toggleWish(+d.fav); return; }
    if (d.inc) return changeQty(d.inc, 1);
    if (d.dec) return changeQty(d.dec, -1);
    if (d.rm) return changeQty(d.rm, -999);
    if ("closeCart" in d) openCart(false);
    if (d.cat) {
      setCat(d.cat);
      $("#nav").classList.remove("open");
      $("#menuToggle").setAttribute("aria-expanded", "false");
      if (t.tagName === "BUTTON") $("#catalogo").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
  });

  function route() {
    const m = location.hash.match(/^#producto\/(\d+)$/);
    if (m) openProduct(+m[1]);
  }
  window.addEventListener("hashchange", route);

  $("#cartBtn").addEventListener("click", () => openCart(true));
  $("#closeCart").addEventListener("click", () => openCart(false));
  $("#overlay").addEventListener("click", () => openCart(false));
  $("#checkoutBtn").addEventListener("click", () => AS.startCheckout());
  $("#wishBtn").addEventListener("click", () => {
    setCat("favoritos");
    $("#catalogo").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (openStack.length) closeModal(openStack[openStack.length - 1].id);
    else openCart(false);
  });
  $("#menuToggle").addEventListener("click", e => {
    const open = $("#nav").classList.toggle("open");
    e.currentTarget.setAttribute("aria-expanded", open);
  });
  $("#sortSelect").addEventListener("change", e => { state.sort = e.target.value; renderGrid(); });
  $("#searchForm").addEventListener("submit", e => {
    e.preventDefault();
    state.query = $("#searchInput").value;
    state.cat = "todos";
    renderGrid();
    $("#catalogo").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });
  $("#searchInput").addEventListener("input", e => { if (!e.target.value) { state.query = ""; renderGrid(); } });

  // Datos de contacto desde config.js
  const wa = `https://wa.me/${CONFIG.tienda.whatsapp}`;
  $("#whatsappFab").href = wa;
  $("#footerWhatsapp").href = wa;
  $("#footerWhatsapp").textContent = `WhatsApp ${CONFIG.tienda.whatsappTexto}`;
  $("#footerHorario").textContent = CONFIG.tienda.horario;
  $("#footerDireccion").textContent = CONFIG.tienda.direccion;
  $("#year").textContent = new Date().getFullYear();
  if (!CONFIG.demo) $$("[data-demo]").forEach(el => el.remove());

  // Lo que usan cuenta.js y checkout.js
  window.AS = {
    $, $$, money, esc, store, toast, openModal, closeModal, openCart,
    findProduct, media, cartLines, cartSubtotal, clearCart, BUTTERFLY,
    startCheckout: () => {},
  };

  renderGrid(); renderCart(); renderWish(); route();
})();
