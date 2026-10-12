// Cuenta de usuario: ingreso, registro, "Mis datos" y "Mis compras" con seguimiento.
// VERSIÓN DE PRUEBA: usuarios y pedidos viven en el navegador (localStorage).
// Con el backend, estas funciones llamarán a la API y el servidor guardará todo.
(() => {
  const { $, $$, esc, money, store, toast, openModal, closeModal, findProduct, media } = AS;

  // ---------- Datos ----------
  const users = () => store.get("as_users", []);
  const saveUsers = list => store.set("as_users", list);
  const sessionEmail = () => (store.get("as_session", null) || {}).email || null;
  const currentUser = () => users().find(u => u.email === sessionEmail()) || null;
  const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  const phoneOk = p => /^9\d{8}$/.test(p);
  const hash = async s => {
    if (!(window.crypto && crypto.subtle)) return btoa(unescape(encodeURIComponent(s)));
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  };

  function updateUser(changes) {
    const list = users();
    const i = list.findIndex(u => u.email === sessionEmail());
    if (i < 0) return null;
    list[i] = { ...list[i], ...changes };
    saveUsers(list);
    renderAccountLabel();
    return list[i];
  }

  const orders = {
    all: () => store.get("as_orders", []),
    mine: () => orders.all().filter(o => o.email === sessionEmail()).sort((a, b) => b.date.localeCompare(a.date)),
    add: o => store.set("as_orders", [...orders.all(), o]),
    update: (id, fn) => store.set("as_orders", orders.all().map(o => (o.id === id ? fn({ ...o }) : o))),
  };

  // Fases del seguimiento. Recojo en tienda: 2 fases. Shalom: 3 fases.
  const FASES = {
    tienda: [
      { t: "Pagado", d: "Tu orden se generó y estamos preparando tus prendas para que las recojas en tienda." },
      { t: "Listo para recoger", d: "Tu pedido te espera en tienda. Acércate con tu DNI y tu número de pedido." },
    ],
    shalom: [
      { t: "Pagado", d: "Tu orden se generó y estamos preparando tu paquete para enviarlo por Shalom." },
      { t: "Enviado por Shalom", d: "Tu paquete salió de nuestra tienda y va camino a la agencia Shalom de destino." },
      { t: "Listo en agencia Shalom", d: "Tu paquete llegó a la agencia. Recógelo con el DNI de la persona indicada." },
    ],
  };

  const fecha = iso => new Date(iso).toLocaleDateString("es-PE", { day: "numeric", month: "short", year: "numeric" });
  const fechaCorta = iso => new Date(iso).toLocaleDateString("es-PE", { day: "numeric", month: "short" });

  function entregaTexto(o) {
    if (o.delivery.type === "tienda") return "Recojo en tienda";
    return `Shalom, agencia ${o.delivery.agencia} (${UBIGEO.texto(o.delivery)})`;
  }

  // Correo de confirmación (el mismo texto sirve para EmailJS y para la vista previa)
  function emailData(o, u) {
    const fases = FASES[o.delivery.type];
    return {
      to_email: u.email,
      to_name: u.name,
      order_id: o.id,
      order_date: fecha(o.date),
      order_items: o.items.map(i => `${i.qty} x ${i.name} (${i.color}, talla ${i.size}) - ${money(i.price * i.qty)}`).join("\n"),
      order_subtotal: money(o.subtotal),
      order_shipping: o.shipping ? money(o.shipping) : "Gratis",
      order_total: money(o.total),
      delivery: entregaTexto(o),
      payment: o.payment.method === "card" ? `Tarjeta ${o.payment.brand} terminada en ${o.payment.last4}` : "Yape",
      next_steps: fases.map((f, i) => `${i + 1}. ${f.t}`).join("\n"),
    };
  }

  function emailPreview(o, u) {
    const d = emailData(o, u);
    return `
      <div class="mail">
        <p class="mail__head"><b>Para:</b> ${esc(d.to_email)}<br><b>Asunto:</b> Confirmamos tu compra ${esc(d.order_id)} en Ale Stylos</p>
        <p>Hola, ${esc(u.name.split(" ")[0])}:</p>
        <p>Recibimos tu pago y tu pedido <b>${esc(d.order_id)}</b> ya está en preparación.</p>
        <pre>${esc(d.order_items)}</pre>
        <p>Subtotal: ${d.order_subtotal}<br>Envío: ${d.order_shipping}<br><b>Total: ${d.order_total}</b></p>
        <p>Entrega: ${esc(d.delivery)}<br>Pago: ${esc(d.payment)}</p>
        <p>Puedes seguir tu pedido en Mis compras. Estas son sus fases:</p>
        <pre>${esc(d.next_steps)}</pre>
        <p>Gracias por comprar en Ale Stylos.</p>
      </div>`;
  }

  // ---------- Etiqueta del botón "Mi cuenta" ----------
  function renderAccountLabel() {
    const u = currentUser();
    $("#accountLabel").textContent = u ? u.name.split(" ")[0] : "Mi cuenta";
  }

  // ---------- Ingresar / crear cuenta ----------
  let afterLogin = null;

  function setTab(tab) {
    $$("#authModal .tab").forEach(t => {
      t.classList.toggle("active", t.dataset.tab === tab);
      t.setAttribute("aria-selected", t.dataset.tab === tab);
    });
    $("#loginForm").hidden = tab !== "login";
    $("#registerForm").hidden = tab !== "register";
    $$("#authModal .form__error").forEach(p => (p.textContent = ""));
  }

  function openAuth(tab = "login", notice = "") {
    $("#authNotice").textContent = notice;
    $("#authNotice").hidden = !notice;
    UBIGEO.render($("#regLoc"));
    setTab(tab);
    openModal("authModal");
  }

  function loggedIn(u, msg) {
    store.set("as_session", { email: u.email });
    renderAccountLabel();
    closeModal("authModal");
    toast(msg);
    const cb = afterLogin;
    afterLogin = null;
    cb && cb(u);
  }

  $$("#authModal .tab").forEach(t => t.addEventListener("click", () => setTab(t.dataset.tab)));

  $("#registerForm").addEventListener("submit", async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const err = $(".form__error", e.target);
    const email = f.email.trim().toLowerCase();
    const loc = UBIGEO.read($("#regLoc"));
    const phone = f.phone.replace(/\D/g, "");
    if (f.name.trim().length < 3) return (err.textContent = "Escribe tu nombre completo.");
    if (!emailOk(email)) return (err.textContent = "Escribe un correo válido, por ejemplo nombre@gmail.com.");
    if (!phoneOk(phone)) return (err.textContent = "El celular debe tener 9 dígitos y empezar con 9.");
    if (!loc.dep || !loc.prov || !loc.dist) return (err.textContent = "Completa departamento, provincia y distrito.");
    if (f.password.length < 6) return (err.textContent = "La contraseña debe tener al menos 6 caracteres.");
    if (f.password !== f.password2) return (err.textContent = "Las contraseñas no coinciden.");
    const list = users();
    if (list.some(u => u.email === email)) return (err.textContent = "Ese correo ya tiene una cuenta. Ingresa con tu contraseña.");
    const user = { name: f.name.trim(), email, phone, ...loc, role: "cliente", pass: await hash(f.password) };
    saveUsers([...list, user]);
    e.target.reset();
    loggedIn(user, `Cuenta creada. Bienvenida, ${user.name.split(" ")[0]}`);
  });

  $("#loginForm").addEventListener("submit", async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const err = $(".form__error", e.target);
    const user = users().find(u => u.email === f.email.trim().toLowerCase());
    if (!user || user.pass !== (await hash(f.password))) return (err.textContent = "Correo o contraseña incorrectos.");
    e.target.reset();
    loggedIn(user, `Hola, ${user.name.split(" ")[0]}`);
  });

  // ---------- Mi cuenta ----------
  function setAccTab(tab) {
    $$("#accountModal .tab").forEach(t => {
      t.classList.toggle("active", t.dataset.acc === tab);
      t.setAttribute("aria-selected", t.dataset.acc === tab);
    });
    $("#accCompras").hidden = tab !== "compras";
    $("#accDatos").hidden = tab !== "datos";
  }

  function trackHTML(o) {
    const fases = FASES[o.delivery.type];
    return `
      <ol class="track" style="--n:${fases.length}">
        ${fases.map((f, i) => `
          <li class="${i < o.status ? "done" : i === o.status ? "now" : ""}" ${i === o.status ? 'aria-current="step"' : ""}>
            <span class="track__dot"></span>
            <span class="track__label">${f.t}</span>
            <span class="track__date">${o.history[i] ? fechaCorta(o.history[i]) : ""}</span>
          </li>`).join("")}
      </ol>
      <p class="track__now">${fases[o.status].d}</p>`;
  }

  function renderOrders() {
    const u = currentUser();
    const list = orders.mine();
    $("#accCompras").innerHTML = list.length ? list.map(o => {
      const last = o.status >= FASES[o.delivery.type].length - 1;
      return `
      <article class="order">
        <header class="order__head">
          <div><h3>Pedido ${o.id}</h3><p class="muted">${fecha(o.date)}</p></div>
          <strong>${money(o.total)}</strong>
        </header>
        <div class="order__items">
          ${o.items.map(i => {
            const p = findProduct(i.id);
            return `<div class="order__item">
              <span class="order__thumb">${p ? media(p, i.colorIndex || 0) : ""}</span>
              <span>${i.qty} × ${esc(i.name)}<br><span class="muted">${esc(i.color)}, talla ${esc(i.size)}</span></span>
            </div>`;
          }).join("")}
        </div>
        <p class="order__ship">${esc(entregaTexto(o))}</p>
        ${trackHTML(o)}
        <details class="order__mail">
          <summary>Ver el correo de confirmación</summary>
          ${o.mail === "simulado" && CONFIG.demo ? `<p class="demo-note">Versión de prueba: este correo no se envió de verdad. Así le llegará al cliente cuando se configure EmailJS.</p>` : ""}
          ${emailPreview(o, u)}
        </details>
        ${CONFIG.demo && !last ? `<button class="link-btn" data-advance="${o.id}">Avanzar al siguiente estado (prueba)</button>` : ""}
      </article>`;
    }).join("") : `
      <div class="empty-state">
        <p>Aún no tienes compras. Cuando compres, aquí verás en qué fase está tu pedido.</p>
        <button class="btn btn--ghost" data-close data-cat="todos">Ver catálogo</button>
      </div>`;
  }

  function renderDatos() {
    const u = currentUser();
    const form = $("#accDatos");
    form.name.value = u.name;
    form.phone.value = u.phone || "";
    $(".form__error", form).textContent = "";
    UBIGEO.render($("#accLoc"), u);
  }

  function openAccount(tab = "compras") {
    const u = currentUser();
    if (!u) return openAuth();
    $("#accInitial").textContent = u.name.charAt(0).toUpperCase();
    $("#accTitle").textContent = u.name;
    $("#accEmail").textContent = u.email;
    renderOrders();
    renderDatos();
    setAccTab(tab);
    openModal("accountModal");
  }

  $$("#accountModal .tab").forEach(t => t.addEventListener("click", () => setAccTab(t.dataset.acc)));

  $("#accCompras").addEventListener("click", e => {
    const b = e.target.closest("[data-advance]");
    if (!b) return;
    orders.update(b.dataset.advance, o => {
      const max = FASES[o.delivery.type].length - 1;
      o.status = Math.min(o.status + 1, max);
      o.history = [...o.history];
      o.history[o.status] = new Date().toISOString();
      return o;
    });
    renderOrders();
  });

  $("#accDatos").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target;
    const err = $(".form__error", f);
    const loc = UBIGEO.read($("#accLoc"));
    const phone = f.phone.value.replace(/\D/g, "");
    if (f.name.value.trim().length < 3) return (err.textContent = "Escribe tu nombre completo.");
    if (!phoneOk(phone)) return (err.textContent = "El celular debe tener 9 dígitos y empezar con 9.");
    if (!loc.dep || !loc.prov || !loc.dist) return (err.textContent = "Completa departamento, provincia y distrito.");
    const u = updateUser({ name: f.name.value.trim(), phone, ...loc });
    err.textContent = "";
    $("#accTitle").textContent = u.name;
    $("#accInitial").textContent = u.name.charAt(0).toUpperCase();
    toast("Datos guardados");
  });

  $("#logoutBtn").addEventListener("click", () => {
    store.set("as_session", null);
    renderAccountLabel();
    closeModal("accountModal");
    toast("Sesión cerrada");
  });

  $("#accountBtn").addEventListener("click", () => (currentUser() ? openAccount() : openAuth()));

  // ---------- Lo que usa checkout.js ----------
  Object.assign(AS, {
    user: currentUser,
    updateUser,
    orders,
    FASES,
    emailData,
    openAccount,
    requireLogin(cb, notice) {
      const u = currentUser();
      if (u) return cb(u);
      afterLogin = cb;
      openAuth("login", notice);
    },
  });

  renderAccountLabel();
})();
