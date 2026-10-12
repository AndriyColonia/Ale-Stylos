// Ubicaciones del Perú para el registro y el envío.
// Lima y Callao tienen la lista completa de distritos; para el resto se escribe a mano.
const UBIGEO = (() => {
  const DEPARTAMENTOS = [
    "Amazonas", "Áncash", "Apurímac", "Arequipa", "Ayacucho", "Cajamarca", "Callao",
    "Cusco", "Huancavelica", "Huánuco", "Ica", "Junín", "La Libertad", "Lambayeque",
    "Lima", "Loreto", "Madre de Dios", "Moquegua", "Pasco", "Piura", "Puno",
    "San Martín", "Tacna", "Tumbes", "Ucayali",
  ];
  const PROVINCIAS = {
    Lima: ["Lima", "Barranca", "Cajatambo", "Canta", "Cañete", "Huaral", "Huarochirí", "Huaura", "Oyón", "Yauyos"],
    Callao: ["Callao"],
  };
  const DISTRITOS = {
    Lima: [
      "Ancón", "Ate", "Barranco", "Breña", "Carabayllo", "Cercado de Lima", "Chaclacayo",
      "Chorrillos", "Cieneguilla", "Comas", "El Agustino", "Independencia", "Jesús María",
      "La Molina", "La Victoria", "Lince", "Los Olivos", "Lurigancho-Chosica", "Lurín",
      "Magdalena del Mar", "Miraflores", "Pachacámac", "Pucusana", "Pueblo Libre",
      "Puente Piedra", "Punta Hermosa", "Punta Negra", "Rímac", "San Bartolo", "San Borja",
      "San Isidro", "San Juan de Lurigancho", "San Juan de Miraflores", "San Luis",
      "San Martín de Porres", "San Miguel", "Santa Anita", "Santa María del Mar", "Santa Rosa",
      "Santiago de Surco", "Surquillo", "Villa El Salvador", "Villa María del Triunfo",
    ],
    Callao: ["Callao", "Bellavista", "Carmen de la Legua Reynoso", "La Perla", "La Punta", "Mi Perú", "Ventanilla"],
  };

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const options = (list, val) =>
    `<option value="">Elige una opción</option>` +
    list.map(x => `<option${x === val ? " selected" : ""}>${esc(x)}</option>`).join("");

  function provControl(dep, val) {
    if (PROVINCIAS[dep]) return `<select name="prov" required>${options(PROVINCIAS[dep], val)}</select>`;
    return `<input name="prov" required value="${esc(val)}" placeholder="${dep ? "Escribe tu provincia" : "Primero elige el departamento"}" ${dep ? "" : "disabled"}>`;
  }
  function distControl(dep, prov, val) {
    const list = dep === "Callao" ? DISTRITOS.Callao : dep === "Lima" && prov === "Lima" ? DISTRITOS.Lima : null;
    if (list) return `<select name="dist" required>${options(list, val)}</select>`;
    return `<input name="dist" required value="${esc(val)}" placeholder="${dep ? "Escribe tu distrito" : "Primero elige el departamento"}" ${dep ? "" : "disabled"}>`;
  }

  // Dibuja los tres campos dentro de `box` y los mantiene enlazados.
  function render(box, v = {}, onChange) {
    box.innerHTML = `
      <label class="loc__dep">Departamento<select name="dep" required>${options(DEPARTAMENTOS, v.dep)}</select></label>
      <label>Provincia<span data-slot="prov">${provControl(v.dep, v.prov || (v.dep === "Callao" ? "Callao" : ""))}</span></label>
      <label>Distrito<span data-slot="dist">${distControl(v.dep, v.prov, v.dist)}</span></label>`;
    box.onchange = e => {
      const dep = box.querySelector("[name=dep]").value;
      if (e.target.name === "dep") {
        box.querySelector("[data-slot=prov]").innerHTML = provControl(dep, dep === "Callao" ? "Callao" : "");
        box.querySelector("[data-slot=dist]").innerHTML = distControl(dep, dep === "Callao" ? "Callao" : "", "");
      } else if (e.target.name === "prov" && PROVINCIAS[dep]) {
        // Solo Lima y Callao cambian la lista de distritos; el resto sigue siendo texto libre.
        box.querySelector("[data-slot=dist]").innerHTML = distControl(dep, e.target.value, "");
      }
      onChange && onChange(read(box));
    };
    box.oninput = () => onChange && onChange(read(box));
  }

  function read(box) {
    const val = n => (box.querySelector(`[name=${n}]`)?.value || "").trim();
    return { dep: val("dep"), prov: val("prov"), dist: val("dist") };
  }

  // Lima Metropolitana y Callao pagan envío distrital; el resto, provincial.
  function zona(loc) {
    if (!loc || !loc.dep) return null;
    return loc.dep === "Callao" || (loc.dep === "Lima" && loc.prov === "Lima") ? "distrital" : "provincial";
  }

  const texto = loc => (loc && loc.dep ? [loc.dist, loc.prov, loc.dep].filter(Boolean).join(", ") : "");

  return { render, read, zona, texto };
})();
