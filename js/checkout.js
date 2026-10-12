// Finalizar compra: entrega (tienda o Shalom), pago (tarjeta o Yape) y confirmación.
// VERSIÓN DE PRUEBA: el pago se simula. Para cobrar de verdad hay que conectar una
// pasarela peruana (Culqi, Izipay, Niubiz o Mercado Pago) desde el backend; los datos
// de tarjeta nunca deben llegar a nuestro servidor ni guardarse en el navegador.
(() => {
  const { $, $$, esc, money, toast, openModal, closeModal, media } = AS;

  const co = { entrega: "tienda", pay: "card", user: null, shipping: 0, lines: [] };
  const BRANDS = { visa: "Visa", mc: "Mastercard", amex: "American Express", diners: "Diners Club" };

  // ---------- Resumen ----------
  function snapshot() {
    return AS.cartLines().map(l => ({
      id: l.id, name: l.p.name, color: l.p.colors[l.color].name, colorIndex: l.color,
      size: l.size, qty: l.qty, price: l.p.price, p: l.p,
    }));
  }
  const subtotal = () => co.lines.reduce((s, l) => s + l.price * l.qty, 0);

  function renderSummary() {
    $("#coItems").innerHTML = co.lines.map(l => `
      <div class="sum-line">
        <span class="sum-line__img">${media(l.p, l.colorIndex)}<b>${l.qty}</b></span>
        <span class="sum-line__name">${l.name}<br><span class="muted">${l.color}, talla ${l.size}</span></span>
        <span>${money(l.price * l.qty)}</span>
      </div>`).join("");
    $("#coSubtotal").textContent = money(subtotal());
    $("#coShipping").textContent = co.shipping === null ? "Elige el destino" : co.shipping === 0 ? "Gratis" : money(co.shipping);
    $("#coTotal").textContent = money(subtotal() + (co.shipping || 0));
    $("#payBtn").textContent = `Pagar ${money(subtotal() + (co.shipping || 0))}`;
  }

  function updateShipping() {
    if (co.entrega === "tienda") {
      co.shipping = CONFIG.envio.tienda;
    } else {
      const zona = UBIGEO.zona(UBIGEO.read($("#coLoc")));
      co.shipping = zona ? CONFIG.envio[zona] : null;
      $("#coShalomPrice").textContent = zona ? `${money(co.shipping)} ${zona === "distrital" ? "en Lima y Callao" : "a provincia"}` : `S/ ${CONFIG.envio.distrital} o S/ ${CONFIG.envio.provincial}`;
    }
    renderSummary();
  }

  // ---------- Pasos ----------
  function setStep(n) {
    $("#coEntrega").hidden = n !== 1;
    $("#coPago").hidden = n !== 2;
    $("#coDone").hidden = n !== 3;
    $$("#coSteps li").forEach(li => {
      const s = +li.dataset.step;
      li.className = s < n ? "done" : s === n ? "now" : "";
      s === n ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current");
    });
    $$("#checkoutModal .form__error").forEach(p => (p.textContent = ""));
    $("#checkoutModal .modal__box").scrollTop = 0;
  }

  function openCheckout(user) {
    co.user = user;
    co.lines = snapshot();
    co.entrega = "tienda";
    const f = $("#coEntrega");
    f.reset();
    $("#coPago").reset();
    $("#cardBrand").hidden = true;
    setPay("card");
    $("#coTiendaText").textContent = `${CONFIG.tienda.direccion}. ${CONFIG.tienda.horario}. Lo tendremos listo en ${CONFIG.tienda.preparacion}.`;
    f.receptor.value = user.name;
    f.phone.value = user.phone || "";
    UBIGEO.render($("#coLoc"), user, updateShipping);
    $("#coShalom").hidden = true;
    setStep(1);
    updateShipping();
    openModal("checkoutModal");
  }

  AS.startCheckout = () => {
    if (!AS.cartLines().length) return toast("Tu carrito está vacío");
    AS.openCart(false);
    AS.requireLogin(openCheckout, "Para terminar tu compra ingresa o crea tu cuenta. Así podrás seguir tu pedido en Mis compras.");
  };

  // ---------- Paso 1: entrega ----------
  $("#coEntrega").addEventListener("change", e => {
    if (e.target.name !== "entrega") return;
    co.entrega = e.target.value;
    $("#coShalom").hidden = co.entrega !== "shalom";
    updateShipping();
  });

  $("#coEntrega").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target;
    const err = $(".form__error", f);
    if (co.entrega === "shalom") {
      const loc = UBIGEO.read($("#coLoc"));
      if (!loc.dep || !loc.prov || !loc.dist) return (err.textContent = "Completa departamento, provincia y distrito de destino.");
      if (f.agencia.value.trim().length < 3) return (err.textContent = "Escribe la agencia Shalom donde recogerás tu pedido.");
      if (f.receptor.value.trim().length < 3) return (err.textContent = "Escribe el nombre de quien recogerá el pedido.");
      if (!/^\d{8}$/.test(f.dni.value.trim())) return (err.textContent = "El DNI debe tener 8 dígitos.");
      if (!/^9\d{8}$/.test(f.phone.value.replace(/\D/g, ""))) return (err.textContent = "El celular debe tener 9 dígitos y empezar con 9.");
    }
    setStep(2);
  });

  // ---------- Paso 2: pago ----------
  function setPay(method) {
    co.pay = method;
    $$(".paytab").forEach(t => {
      t.classList.toggle("active", t.dataset.pay === method);
      t.setAttribute("aria-selected", t.dataset.pay === method);
    });
    $("#payCard").hidden = method !== "card";
    $("#payYape").hidden = method !== "yape";
    $("#coPago .form__error").textContent = "";
  }
  $$(".paytab").forEach(t => t.addEventListener("click", () => setPay(t.dataset.pay)));
  $("#coBack").addEventListener("click", () => setStep(1));

  const digits = s => s.replace(/\D/g, "");
  function brandOf(n) {
    if (/^4/.test(n)) return "visa";
    if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(n)) return "mc";
    if (/^3[47]/.test(n)) return "amex";
    if (/^3(0[0-5]|[689])/.test(n)) return "diners";
    return null;
  }
  function luhn(n) {
    let sum = 0;
    for (let i = 0; i < n.length; i++) {
      let d = +n[n.length - 1 - i];
      if (i % 2) { d *= 2; if (d > 9) d -= 9; }
      sum += d;
    }
    return n.length > 0 && sum % 10 === 0;
  }
  function formatCard(n, brand) {
    if (brand === "amex") return [n.slice(0, 4), n.slice(4, 10), n.slice(10, 15)].filter(Boolean).join(" ");
    if (brand === "diners" && n.length <= 14) return [n.slice(0, 4), n.slice(4, 10), n.slice(10, 14)].filter(Boolean).join(" ");
    return n.slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
  }

  const pay = $("#coPago");
  pay.cardNumber.addEventListener("input", e => {
    const n = digits(e.target.value);
    const brand = brandOf(n);
    e.target.value = formatCard(n, brand);
    const badge = $("#cardBrand");
    badge.hidden = !brand;
    badge.className = `brand cardnum__brand${brand ? ` brand--${brand}` : ""}`;
    badge.innerHTML = brand === "mc" ? "<b></b><b></b>" : brand === "amex" ? "AMEX" : brand === "diners" ? "Diners" : "VISA";
  });
  pay.cardExp.addEventListener("input", e => {
    const n = digits(e.target.value).slice(0, 4);
    e.target.value = n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n;
  });
  ["cardCvv", "yapePhone", "yapeCode"].forEach(n => pay[n].addEventListener("input", e => (e.target.value = digits(e.target.value))));
  ["dni", "phone"].forEach(n => $("#coEntrega")[n].addEventListener("input", e => (e.target.value = digits(e.target.value))));

  function validatePayment() {
    if (co.pay === "yape") {
      if (!/^9\d{8}$/.test(pay.yapePhone.value)) return { error: "Escribe el celular de tu Yape: 9 dígitos que empiezan con 9." };
      if (!/^\d{6}$/.test(pay.yapeCode.value)) return { error: "El código de aprobación tiene 6 dígitos. Lo encuentras en el menú de Yape." };
      return { method: "yape", phoneEnd: pay.yapePhone.value.slice(-3) };
    }
    const n = digits(pay.cardNumber.value);
    const brand = brandOf(n);
    if (!brand) return { error: "Aceptamos Visa, Mastercard, American Express y Diners Club. Revisa el número de tu tarjeta." };
    if (n.length < 14 || !luhn(n)) return { error: "El número de tarjeta no es válido. Revísalo." };
    if (pay.cardName.value.trim().length < 3) return { error: "Escribe el nombre como figura en la tarjeta." };
    const m = pay.cardExp.value.match(/^(\d{2})\/(\d{2})$/);
    const month = m ? +m[1] : 0;
    const end = m ? new Date(2000 + +m[2], month, 1) : null;
    if (!m || month < 1 || month > 12 || end <= new Date()) return { error: "Revisa la fecha de vencimiento (MM/AA). La tarjeta no puede estar vencida." };
    const cvvLen = brand === "amex" ? 4 : 3;
    if (pay.cardCvv.value.length !== cvvLen) return { error: `El código de seguridad tiene ${cvvLen} dígitos y está al reverso de la tarjeta.` };
    return { method: "card", brand: BRANDS[brand], last4: n.slice(-4) };
  }

  pay.addEventListener("submit", async e => {
    e.preventDefault();
    const err = $(".form__error", pay);
    const result = validatePayment();
    if (result.error) return (err.textContent = result.error);
    err.textContent = "";
    const btn = $("#payBtn");
    btn.disabled = true;
    btn.textContent = "Procesando pago…";
    await new Promise(r => setTimeout(r, 1300)); // aquí iría la llamada a la pasarela
    const order = createOrder(result);
    pay.reset();
    const mail = await sendOrderEmail(order, co.user);
    AS.orders.update(order.id, o => ({ ...o, mail }));
    btn.disabled = false;
    renderDone(order, mail);
    setStep(3);
  });

  // ---------- Pedido ----------
  function createOrder(payment) {
    const f = $("#coEntrega");
    const now = new Date().toISOString();
    const delivery = co.entrega === "tienda"
      ? { type: "tienda" }
      : {
          type: "shalom", ...UBIGEO.read($("#coLoc")), zona: UBIGEO.zona(UBIGEO.read($("#coLoc"))),
          agencia: f.agencia.value.trim(), receptor: f.receptor.value.trim(), dni: f.dni.value.trim(),
          phone: digits(f.phone.value),
        };
    const order = {
      id: "AS-" + Date.now().toString(36).toUpperCase().slice(-6),
      email: co.user.email,
      date: now,
      items: co.lines.map(({ p, ...rest }) => rest),
      subtotal: subtotal(),
      shipping: co.shipping || 0,
      total: subtotal() + (co.shipping || 0),
      delivery,
      payment,
      status: 0,
      history: [now],
    };
    AS.orders.add(order);
    AS.clearCart();
    // Si el perfil no tenía ubicación, guardamos la del envío.
    if (delivery.type === "shalom" && !co.user.dep) AS.updateUser({ dep: delivery.dep, prov: delivery.prov, dist: delivery.dist });
    return order;
  }

  // ---------- Correo ----------
  function loadEmailJS() {
    if (window.emailjs) return Promise.resolve();
    return new Promise((ok, fail) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
      s.onload = ok;
      s.onerror = fail;
      document.head.append(s);
    });
  }

  async function sendOrderEmail(order, user) {
    const cfg = CONFIG.emailjs;
    if (!(cfg.publicKey && cfg.serviceId && cfg.templateId)) return "simulado";
    try {
      await loadEmailJS();
      emailjs.init({ publicKey: cfg.publicKey });
      await emailjs.send(cfg.serviceId, cfg.templateId, AS.emailData(order, user));
      return "enviado";
    } catch (e) {
      console.warn("No se pudo enviar el correo", e);
      return "error";
    }
  }

  // ---------- Paso 3: confirmación ----------
  function renderDone(order, mail) {
    const correo = esc(co.user.email);
    const mailText = mail === "error"
      ? `No pudimos enviar el correo de confirmación a ${correo}, pero tu pedido quedó registrado.`
      : `Te enviamos la confirmación a <b>${correo}</b>.`;
    const next = order.delivery.type === "tienda"
      ? `Te avisaremos cuando esté listo para recoger en tienda, en ${CONFIG.tienda.preparacion}.`
      : `Te avisaremos cuando salga por Shalom hacia la agencia ${esc(order.delivery.agencia)}.`;
    $("#coDone").innerHTML = `
      <span class="done__icon">${AS.BUTTERFLY}</span>
      <h3>¡Gracias por tu compra!</h3>
      <p>Tu pedido <b>${order.id}</b> está pagado y ya lo estamos preparando.</p>
      <p>${mailText}</p>
      ${mail === "simulado" && CONFIG.demo ? `<p class="demo-note">Versión de prueba: el correo no se envía de verdad todavía. Puedes verlo en Mis compras.</p>` : ""}
      <p>${next} Sigue cada fase en Mis compras.</p>
      <div class="form__row">
        <button class="btn btn--primary" id="goOrders">Ver mis compras</button>
        <button class="btn btn--ghost" data-close>Seguir comprando</button>
      </div>`;
    $("#goOrders").addEventListener("click", () => {
      closeModal("checkoutModal");
      AS.openAccount("compras");
    });
  }
})();
