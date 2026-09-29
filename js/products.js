// Catálogo de ejemplo. Más adelante estos datos vendrán del backend (API).
// Para usar fotos reales: agrega "img": "img/productos/archivo.jpg" a cada producto.
const CATEGORIES = [
  { id: "vestidos",   name: "Vestidos",           color: ["#d9b3de", "#b57fc4"] },
  { id: "blusas",     name: "Blusas y tops",      color: ["#f7a8c4", "#ec5b8e"] },
  { id: "pantalones", name: "Jeans y pantalones", color: ["#9db4d8", "#6f8cc0"] },
  { id: "faldas",     name: "Faldas",             color: ["#f2c6a8", "#e39a78"] },
  { id: "abrigos",    name: "Casacas",            color: ["#b8c9b0", "#8aa681"] },
  { id: "accesorios", name: "Accesorios",         color: ["#e8d3ea", "#c9a3cf"] },
];

const PRODUCTS = [
  { id: 1,  name: "Vestido floral midi",       cat: "vestidos",   price: 129.90, old: 169.90, isNew: true },
  { id: 2,  name: "Vestido negro elegante",    cat: "vestidos",   price: 149.90, isNew: true },
  { id: 3,  name: "Vestido corto rosa",        cat: "vestidos",   price: 99.90,  old: 129.90 },
  { id: 4,  name: "Blusa satinada crema",      cat: "blusas",     price: 69.90,  isNew: true },
  { id: 5,  name: "Top básico de algodón",     cat: "blusas",     price: 34.90 },
  { id: 6,  name: "Blusa manga globo",         cat: "blusas",     price: 79.90,  old: 99.90 },
  { id: 7,  name: "Jean mom fit",              cat: "pantalones", price: 109.90, isNew: true },
  { id: 8,  name: "Pantalón palazzo",          cat: "pantalones", price: 89.90 },
  { id: 9,  name: "Jean skinny azul",          cat: "pantalones", price: 99.90,  old: 139.90 },
  { id: 10, name: "Falda plisada",             cat: "faldas",     price: 74.90 },
  { id: 11, name: "Falda jean mini",           cat: "faldas",     price: 64.90,  old: 84.90 },
  { id: 12, name: "Casaca de jean oversize",   cat: "abrigos",    price: 159.90, isNew: true },
  { id: 13, name: "Blazer beige",              cat: "abrigos",    price: 179.90 },
  { id: 14, name: "Cartera de mano",           cat: "accesorios", price: 89.90 },
  { id: 15, name: "Aretes dorados",            cat: "accesorios", price: 24.90,  old: 34.90 },
  { id: 16, name: "Cinturón cadena",           cat: "accesorios", price: 39.90 },
];
