# Ale Stylos
**Estado:** en desarrollo. **Demo:** https://andriycolonia.github.io/Ale-Stylos/
Tienda online de Ale Stylos, boutique de moda femenina en Lima, Perú.

Es un sitio estático (HTML, CSS y JavaScript, sin instalación). Para verlo, abre `index.html` con la extensión **Live Server** de VS Code.

## Qué incluye

- Catálogo con filtros, búsqueda, ofertas y favoritos.
- Ficha de producto con precio, descuento, colores, tallas y guía de tallas.
- Carrito que guarda color y talla.
- Cuenta de cliente con registro (incluye departamento, provincia y distrito), "Mis datos" y "Mis compras".
- Compra en 3 pasos: entrega (recojo en tienda gratis o Shalom: S/ 20 Lima y Callao, S/ 30 provincias), pago (Visa, Mastercard, American Express, Diners o Yape) y confirmación.
- Seguimiento del pedido: 2 fases para recojo en tienda y 3 fases para Shalom.
- Correo de confirmación con EmailJS (opcional).

## Versión de prueba

Por ahora todo se guarda en el navegador y el pago se simula. Antes de vender de verdad hacen falta un backend (Java con Spring Boot) y una pasarela de pago peruana.

## Archivos

```
index.html            Página
css/styles.css        Estilos
js/config.js          Datos del negocio: dirección, WhatsApp, costos de envío, EmailJS
js/products.js        Productos, colores, tallas y fotos
js/ubigeo.js          Departamentos, provincias y distritos
js/app.js             Catálogo, ficha de producto y carrito
js/cuenta.js          Ingreso, registro, Mis datos y Mis compras
js/checkout.js        Entrega, pago y confirmación
img/productos/        Fotos de productos (ver LEEME.md)
docs/                 Documentación del proyecto
```
