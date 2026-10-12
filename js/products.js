// Catálogo de ejemplo. Más adelante estos datos vendrán del backend (API).
//
// Fotos: guarda las fotos en img/productos/ y escribe sus rutas en "images".
//   images: ["img/productos/vestido-floral-1.jpg", "img/productos/vestido-floral-2.jpg"]
// Si cada color tiene sus propias fotos, ponlas dentro del color:
//   { name: "Rosa palo", hex: "#E8A9BE", images: ["img/productos/vestido-floral-rosa.jpg"] }
// Mientras no haya fotos se muestra una ilustración con el color elegido.

const TALLAS = ["XS", "S", "M", "L", "XL"];
const TALLAS_JEAN = ["26", "28", "30", "32", "34"];
const TALLA_UNICA = ["Única"];

const CATEGORIES = [
  { id: "vestidos",   name: "Vestidos",           shape: "vestido" },
  { id: "blusas",     name: "Blusas y tops",      shape: "blusa" },
  { id: "pantalones", name: "Jeans y pantalones", shape: "pantalon" },
  { id: "faldas",     name: "Faldas",             shape: "falda" },
  { id: "abrigos",    name: "Casacas y blazers",  shape: "casaca" },
  { id: "accesorios", name: "Accesorios",         shape: "cartera" },
];

const C = {
  negro: { name: "Negro", hex: "#161616" },
  blanco: { name: "Blanco", hex: "#FAFAF7" },
  rosaPalo: { name: "Rosa palo", hex: "#E8A9BE" },
  lila: { name: "Lila", hex: "#B79AD0" },
  beige: { name: "Beige", hex: "#D8C3A5" },
  azul: { name: "Azul clásico", hex: "#5A7BA6" },
  dorado: { name: "Dorado", hex: "#D4AF37" },
  plateado: { name: "Plateado", hex: "#C3C4CC" },
};

const PRODUCTS = [
  { id: 1, name: "Vestido floral midi", cat: "vestidos", price: 129.90, old: 169.90, isNew: true,
    colors: [C.rosaPalo, C.lila, C.negro], sizes: TALLAS, agotado: ["XL"],
    desc: "Vestido midi con escote en V y falda con vuelo. Va bien de día y para una salida.",
    material: "Viscosa 100 %. Lavar a mano en agua fría y secar a la sombra.", images: [] },
  { id: 2, name: "Vestido negro de noche", cat: "vestidos", price: 149.90, isNew: true,
    colors: [C.negro, { name: "Vino", hex: "#6E1F3A" }], sizes: TALLAS, agotado: ["XS"],
    desc: "Vestido ceñido de largo midi con tirantes finos, para eventos y cenas.",
    material: "Poliéster 95 %, elastano 5 %. Lavar a mano.", images: [] },
  { id: 3, name: "Vestido corto rosa", cat: "vestidos", price: 99.90, old: 129.90,
    colors: [{ name: "Rosa", hex: "#E5538A" }, { name: "Celeste", hex: "#9CC3E4" }], sizes: TALLAS, agotado: [],
    desc: "Vestido corto con mangas abullonadas y cintura marcada.",
    material: "Algodón 100 %. Lavar a máquina en ciclo suave.", images: [] },
  { id: 4, name: "Blusa satinada", cat: "blusas", price: 69.90, isNew: true,
    colors: [{ name: "Crema", hex: "#F1E6D2" }, { name: "Champagne", hex: "#D9BFA0" }, C.negro], sizes: TALLAS, agotado: [],
    desc: "Blusa de satén con caída suave y botones forrados.",
    material: "Poliéster satinado. Planchar a temperatura baja por el revés.", images: [] },
  { id: 5, name: "Top básico de algodón", cat: "blusas", shape: "top", price: 34.90,
    colors: [C.blanco, C.negro, { name: "Lila claro", hex: "#C9B3DE" }, { name: "Rosa claro", hex: "#F1B6C9" }], sizes: TALLAS, agotado: [],
    desc: "Top de tiras de algodón suave. El básico que combina con todo.",
    material: "Algodón 95 %, elastano 5 %.", images: [] },
  { id: 6, name: "Blusa manga globo", cat: "blusas", price: 79.90, old: 99.90,
    colors: [C.blanco, C.lila], sizes: TALLAS, agotado: ["S"],
    desc: "Blusa con mangas globo y puños elásticos.",
    material: "Algodón 100 %.", images: [] },
  { id: 7, name: "Jean mom fit", cat: "pantalones", price: 109.90, isNew: true,
    colors: [C.azul, { name: "Celeste", hex: "#9DB7D5" }], sizes: TALLAS_JEAN, agotado: [],
    desc: "Jean de tiro alto y corte relajado, con cinco bolsillos.",
    material: "Denim de algodón 100 %.", images: [] },
  { id: 8, name: "Pantalón palazzo", cat: "pantalones", price: 89.90,
    colors: [C.negro, C.beige, { name: "Verde oliva", hex: "#7A7F4F" }], sizes: TALLAS, agotado: [],
    desc: "Pantalón de pierna ancha con pretina elástica. Cómodo y elegante.",
    material: "Lino 55 %, viscosa 45 %.", images: [] },
  { id: 9, name: "Jean skinny", cat: "pantalones", price: 99.90, old: 139.90,
    colors: [{ name: "Azul oscuro", hex: "#2F4A70" }, C.negro], sizes: TALLAS_JEAN, agotado: ["26"],
    desc: "Jean pitillo de tiro alto con elasticidad.",
    material: "Algodón 98 %, elastano 2 %.", images: [] },
  { id: 10, name: "Falda plisada midi", cat: "faldas", price: 74.90,
    colors: [C.rosaPalo, C.negro, { name: "Verde salvia", hex: "#9CB39A" }], sizes: TALLAS, agotado: [],
    desc: "Falda plisada de largo midi con pretina elástica.",
    material: "Poliéster 100 %.", images: [] },
  { id: 11, name: "Falda jean mini", cat: "faldas", price: 64.90, old: 84.90,
    colors: [C.azul, C.blanco], sizes: TALLAS, agotado: ["XS"],
    desc: "Falda corta de denim con bolsillos delanteros.",
    material: "Algodón 100 %.", images: [] },
  { id: 12, name: "Casaca de jean oversize", cat: "abrigos", price: 159.90, isNew: true,
    colors: [C.azul, C.negro], sizes: TALLAS, agotado: [],
    desc: "Casaca de jean de corte amplio para llevar sobre todo.",
    material: "Denim de algodón 100 %.", images: [] },
  { id: 13, name: "Blazer clásico", cat: "abrigos", price: 179.90,
    colors: [C.beige, C.negro, C.rosaPalo], sizes: TALLAS, agotado: ["XL"],
    desc: "Blazer entallado con solapa clásica y bolsillos con tapa.",
    material: "Poliéster 70 %, viscosa 30 %. Forrado.", images: [] },
  { id: 14, name: "Cartera de mano", cat: "accesorios", shape: "cartera", price: 89.90,
    colors: [C.negro, { name: "Caramelo", hex: "#B07A4A" }, C.lila], sizes: TALLA_UNICA, agotado: [],
    desc: "Cartera estructurada con asa corta y correa larga que se puede quitar.",
    material: "Cuero sintético.", images: [] },
  { id: 15, name: "Aretes dorados", cat: "accesorios", shape: "aretes", price: 24.90, old: 34.90,
    colors: [C.dorado, C.plateado], sizes: TALLA_UNICA, agotado: [],
    desc: "Aretes colgantes y livianos.",
    material: "Aleación con baño de color. Evitar el contacto con agua y perfume.", images: [] },
  { id: 16, name: "Cinturón cadena", cat: "accesorios", shape: "cinturon", price: 39.90,
    colors: [C.dorado, C.plateado], sizes: ["S/M", "L/XL"], agotado: [],
    desc: "Cinturón de cadena ajustable para vestidos y jeans.",
    material: "Metal con baño de color.", images: [] },
];
