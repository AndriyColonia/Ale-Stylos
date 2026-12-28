# Correo de confirmación con EmailJS

Una página estática no puede enviar correos por sí sola. EmailJS los envía por nosotros y su plan gratuito alcanza para empezar. Mientras no lo configures, el correo se simula y se puede ver en **Mis compras → Ver el correo de confirmación**.

## Pasos

1. Crea una cuenta en https://www.emailjs.com.
2. En **Email Services**, conecta el correo de la tienda (por ejemplo, Gmail) y copia el **Service ID**.
3. En **Email Templates**, crea una plantilla:
   - **To Email:** `{{to_email}}`
   - **Subject:** `Confirmamos tu compra {{order_id}} en Ale Stylos`
   - **Contenido** (puedes cambiar el texto):

```
Hola, {{to_name}}:

Recibimos tu pago y tu pedido {{order_id}} del {{order_date}} ya está en preparación.

{{order_items}}

Subtotal: {{order_subtotal}}
Envío: {{order_shipping}}
Total: {{order_total}}

Entrega: {{delivery}}
Pago: {{payment}}

Puedes seguir tu pedido en Mis compras. Estas son sus fases:
{{next_steps}}

Gracias por comprar en Ale Stylos.
```

   Copia el **Template ID**.
4. En **Account → General**, copia tu **Public Key**.
5. Pega los tres datos en `js/config.js`:

```js
emailjs: {
  publicKey: "tu_public_key",
  serviceId: "tu_service_id",
  templateId: "tu_template_id",
},
```

Listo: cada compra enviará el correo a la clienta.

## Cuando exista el backend

Lo ideal es que el servidor envíe el correo después de confirmar el pago con la pasarela. Así nadie puede disparar correos falsos desde el navegador. EmailJS sirve mientras tanto.
