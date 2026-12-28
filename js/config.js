// Datos del negocio. Todo lo que diga "por confirmar" hay que reemplazarlo por lo real.
const CONFIG = {
  // true = versión de prueba: muestra avisos y el botón para avanzar pedidos.
  // Pásalo a false cuando el backend y la pasarela de pago estén conectados.
  demo: true,

  tienda: {
    nombre: "Ale Stylos",
    direccion: "Dirección de la tienda por confirmar",
    horario: "Lunes a sábado, de 10:00 a 20:00",
    whatsapp: "51999999999", // con código de país, sin espacios
    whatsappTexto: "+51 999 999 999",
    preparacion: "1 a 2 días hábiles", // tiempo para tener el pedido listo en tienda
  },

  // Costos de envío por Shalom (en soles)
  envio: {
    tienda: 0,      // recojo en tienda
    distrital: 20,  // Lima Metropolitana y Callao
    provincial: 30, // resto del país
  },

  // Correo de confirmación con EmailJS (https://www.emailjs.com). Mientras estén
  // vacíos, el correo se simula y se puede ver en "Mis compras".
  emailjs: {
    publicKey: "",
    serviceId: "",
    templateId: "",
  },
};
