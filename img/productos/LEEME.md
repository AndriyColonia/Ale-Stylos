# Fotos de productos

Guarda aquí las fotos de las prendas y escribe sus rutas en `js/products.js`.

## Pasos

1. Usa fotos verticales (proporción 3:4, por ejemplo 900 × 1200 px), en formato `.jpg` o `.webp`, de menos de 300 KB cada una.
2. Ponles nombres simples, sin espacios ni tildes: `vestido-floral-1.jpg`, `vestido-floral-2.jpg`.
3. En `js/products.js`, busca el producto y llena `images`:

```js
images: ["img/productos/vestido-floral-1.jpg", "img/productos/vestido-floral-2.jpg"]
```

La primera foto es la principal y la segunda aparece al pasar el mouse sobre la tarjeta. En la ficha del producto se ven todas como miniaturas.

## Una foto por color

Si cada color tiene su propia foto, colócala dentro del color. Al elegir ese color en la ficha, la foto cambia:

```js
colors: [
  { name: "Rosa palo", hex: "#E8A9BE", images: ["img/productos/vestido-floral-rosa.jpg"] },
  { name: "Lila", hex: "#B79AD0", images: ["img/productos/vestido-floral-lila.jpg"] },
],
```

Mientras un producto no tenga fotos, la tienda muestra una ilustración de la prenda pintada con el color elegido.

## Fotos de bancos gratuitos

Si usas fotos de Unsplash o Pexels mientras tienes las tuyas, revisa que la licencia permita el uso comercial y anota aquí de dónde salió cada una. Para vender, lo mejor son fotos propias de las prendas reales: la clienta compra lo que ve.
