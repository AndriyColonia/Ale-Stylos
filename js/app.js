(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const money = n => "S/ " + n.toFixed(2);
  const catOf = id => CATEGORIES.find(c => c.id === id);
  const gradient = p => { const [a, b] = catOf(p.cat).color; return `linear-gradient(160deg, ${a}, ${b})`; };
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };

  const state = {
    cat: "todos",
    query: "",
    sort: "nuevo",
    cart: store.get("as_cart", []),   // [{id, qty}]
    wish: store.get("as_wish", []),   // [id]
  };

  // ---------- Categorías ----------
  $("#cats").innerHTML = CATEGORIES.map(c => `
    <a href="#catalogo" class="cat" data-cat="${c.id}" style="background:linear-gradient(160deg, ${c.color[0]}, ${c.color[1]})">
      <span>${c.name}</span>
    </a>`).join("");

  const chipList = [{ id: "todos", name: "Todo" }, ...CATEGORIES, { id: "ofertas", name: "Ofertas" }];
  $("#chips").innerHTML = chipList.map(c => `<button class="chip" data-cat="${c.id}">${c.name}</button>`).join("");

  // ---------- Catálogo ----------
  function visibleProducts() {
    const q = state.query.trim().toLowerCase();
    let list = PRODUCTS.filter(p =>
      (state.cat === "todos" || (state.cat === "ofertas" ? p.old : p.cat === state.cat)) &&
      (!q || (p.name + " " + catOf(p.cat).name).toLowerCase().includes(q)));
    if (state.sort === "precio-asc") list.sort((a, b) => a.price - b.price);
    else if (state.sort === "precio-desc") list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    return list;
  }

  function renderGrid() {
    const list = visibleProducts();
    $("#grid").innerHTML = list.map(p => {
      const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
      return `
      <article class="card">
        <div class="card__img" style="background:${gradient(p)}">
          <svg viewBox="0 0 24 24"><path d="M8 3 3 7l2 3 2-1v12h10V9l2 1 2-3-5-4a4 4 0 0 1-8 0Z"/></svg>
          ${p.old ? `<span class="card__tag">-${off}%</span>` : p.isNew ? `<span class="card__tag card__tag--new">Nuevo</span>` : ""}
          <button class="card__fav ${state.wish.includes(p.id) ? "on" : ""}" data-fav="${p.id}" aria-label="Agregar a favoritos">
            <svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11Z"/></svg>
          </button>
          <button class="card__add" data-add="${p.id}">Agregar al carrito</button>
        </div>
        <p class="card__cat">${catOf(p.cat).name}</p>
        <h3 class="card__name">${p.name}</h3>
        <div class="price"><strong>${money(p.price)}</strong>${p.old ? `<s>${money(p.old)}</s><em>-${off}%</em>` : ""}</div>
      </article>`;
    }).join("");
    $("#empty").hidden = list.length > 0;
    $("#resultCount").textContent = `${list.length} producto${list.length === 1 ? "" : "s"}`;
    document.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c.dataset.cat === state.cat));
    document.querySelectorAll(".nav a").forEach(a => a.classList.toggle("active", a.dataset.cat === state.cat));
  }

  // ---------- Carrito ----------
  const saveCart = () => store.set("as_cart", state.cart);
  const cartCount = () => state.cart.reduce((n, i) => n + i.qty, 0);

  function renderCart() {
    const box = $("#cartItems");
    if (!state.cart.length) {
      box.innerHTML = `<p class="cart-empty">Tu carrito está vacío</p>`;
    } else {
      box.innerHTML = state.cart.map(i => {
        const p = PRODUCTS.find(x => x.id === i.id);
        return `
        <div class="line">
          <div class="line__img" style="background:${gradient(p)}"></div>
          <div>
            <p class="line__name">${p.name}</p>
            <div class="qty">
              <button data-dec="${p.id}" aria-label="Menos">−</button>
              <span>${i.qty}</span>
              <button data-inc="${p.id}" aria-label="Más">+</button>
            </div>
          </div>
          <div><strong>${money(p.price * i.qty)}</strong>
            <button class="line__rm" data-rm="${p.id}">Quitar</button></div>
        </div>`;
      }).join("");
    }
    const total = state.cart.reduce((s, i) => s + PRODUCTS.find(x => x.id === i.id).price * i.qty, 0);
    $("#cartTotal").textContent = money(total);
    const badge = $("#cartCount");
    badge.textContent = cartCount();
    badge.dataset.zero = cartCount() === 0;
  }

  function addToCart(id) {
    const line = state.cart.find(i => i.id === id);
    line ? line.qty++ : state.cart.push({ id, qty: 1 });
    saveCart(); renderCart(); toast("Agregado al carrito");
  }
  function changeQty(id, d) {
    const line = state.cart.find(i => i.id === id);
    if (!line) return;
    line.qty += d;
    if (line.qty <= 0) state.cart = state.cart.filter(i => i !== line);
    saveCart(); renderCart();
  }

  function openCart(open) {
    $("#drawer").classList.toggle("open", open);
    $("#drawer").setAttribute("aria-hidden", !open);
    $("#overlay").hidden = !open;
  }

  // ---------- Favoritos ----------
  function renderWish() {
    const b = $("#wishCount");
    b.textContent = state.wish.length;
    b.dataset.zero = state.wish.length === 0;
  }
  function toggleWish(id) {
    state.wish = state.wish.includes(id) ? state.wish.filter(x => x !== id) : [...state.wish, id];
    store.set("as_wish", state.wish);
    renderWish(); renderGrid();
  }

  // ---------- UI ----------
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
  }
  function setCat(cat) { state.cat = cat; renderGrid(); }

  document.addEventListener("click", e => {
    const t = e.target.closest("[data-cat],[data-add],[data-fav],[data-inc],[data-dec],[data-rm]");
    if (!t) return;
    const d = t.dataset;
    if (d.cat) { setCat(d.cat); $("#nav").classList.remove("open"); }
    else if (d.add) addToCart(+d.add);
    else if (d.fav) toggleWish(+d.fav);
    else if (d.inc) changeQty(+d.inc, 1);
    else if (d.dec) changeQty(+d.dec, -1);
    else if (d.rm) changeQty(+d.rm, -99);
  });

  $("#cartBtn").addEventListener("click", () => openCart(true));
  $("#closeCart").addEventListener("click", () => openCart(false));
  $("#overlay").addEventListener("click", () => openCart(false));
  document.addEventListener("keydown", e => e.key === "Escape" && openCart(false));
  $("#menuToggle").addEventListener("click", () => $("#nav").classList.toggle("open"));
  $("#sortSelect").addEventListener("change", e => { state.sort = e.target.value; renderGrid(); });
  $("#searchForm").addEventListener("submit", e => {
    e.preventDefault();
    state.query = $("#searchInput").value; state.cat = "todos"; renderGrid();
    $("#catalogo").scrollIntoView();
  });
  $("#searchInput").addEventListener("input", e => { if (!e.target.value) { state.query = ""; renderGrid(); } });
  $("#wishBtn").addEventListener("click", e => { e.preventDefault(); toast(`Tienes ${state.wish.length} favorito(s)`); });
  $("#checkoutBtn").addEventListener("click", () => toast(state.cart.length ? "Próximamente: pago en línea" : "Tu carrito está vacío"));
  $("#year").textContent = new Date().getFullYear();


  // ---------- Cuenta (DEMO) ----------
  // Solo para probar el diseño: los usuarios viven en el navegador (localStorage).
  // Cuando exista el backend, estas funciones llamarán a la API y el servidor
  // decidirá los roles (cliente / administrador).
  const auth = {
    users: () => store.get("as_users", []),
    session: () => store.get("as_session", null),
    hash: async s => {
      if (!(window.crypto && crypto.subtle)) return btoa(unescape(encodeURIComponent(s)));
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
    },
  };
  const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  function renderAccount() {
    const u = auth.session();
    $("#accountLabel").textContent = u ? u.name.split(" ")[0] : "Mi cuenta";
    $("#authGuest").hidden = !!u;
    $("#authUser").hidden = !u;
    if (u) {
      $("#profileInitial").textContent = u.name.charAt(0).toUpperCase();
      $("#profileName").textContent = u.name;
      $("#profileEmail").textContent = u.email;
      $("#profilePhone").textContent = u.phone || "";
    }
  }
  function openAuth(open) {
    $("#authModal").hidden = !open;
    if (open) { renderAccount(); setTab("login"); }
  }
  function setTab(tab) {
    document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === tab));
    $("#loginForm").hidden = tab !== "login";
    $("#registerForm").hidden = tab !== "register";
    document.querySelectorAll(".form__error").forEach(p => (p.textContent = ""));
  }

  document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => setTab(t.dataset.tab)));
  $("#accountBtn").addEventListener("click", e => { e.preventDefault(); openAuth(true); });
  $("#authClose").addEventListener("click", () => openAuth(false));
  $("#authModal").addEventListener("click", e => { if (e.target.id === "authModal") openAuth(false); });
  document.addEventListener("keydown", e => e.key === "Escape" && openAuth(false));

  $("#registerForm").addEventListener("submit", async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const err = $(".form__error", e.target);
    const email = f.email.trim().toLowerCase();
    if (f.name.trim().length < 2) return (err.textContent = "Escribe tu nombre completo.");
    if (!emailOk(email)) return (err.textContent = "Ingresa un correo válido.");
    if (f.password.length < 6) return (err.textContent = "La contraseña debe tener al menos 6 caracteres.");
    if (f.password !== f.password2) return (err.textContent = "Las contraseñas no coinciden.");
    const users = auth.users();
    if (users.some(u => u.email === email)) return (err.textContent = "Ese correo ya tiene una cuenta.");
    const user = { name: f.name.trim(), email, phone: f.phone.trim(), role: "cliente", pass: await auth.hash(f.password) };
    store.set("as_users", [...users, user]);
    store.set("as_session", { name: user.name, email, phone: user.phone, role: user.role });
    e.target.reset(); renderAccount(); toast("¡Cuenta creada! Bienvenida");
    openAuth(false);
  });

  $("#loginForm").addEventListener("submit", async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const err = $(".form__error", e.target);
    const email = f.email.trim().toLowerCase();
    const user = auth.users().find(u => u.email === email);
    if (!user || user.pass !== await auth.hash(f.password)) return (err.textContent = "Correo o contraseña incorrectos.");
    store.set("as_session", { name: user.name, email, phone: user.phone, role: user.role });
    e.target.reset(); renderAccount(); toast(`Hola, ${user.name.split(" ")[0]}`);
    openAuth(false);
  });

  $("#logoutBtn").addEventListener("click", () => {
    store.set("as_session", null); renderAccount(); openAuth(false); toast("Sesión cerrada");
  });

  renderAccount();

  renderGrid(); renderCart(); renderWish();
})();
