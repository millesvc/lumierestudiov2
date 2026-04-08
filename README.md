# 💅 Lumière Studio — Sistema Web Premium para Negocio de Estética

Sistema web completo, elegante y funcional para negocio de uñas y pestañas.

## 📁 Estructura de archivos

```
/
├── index.html          → Landing page principal
├── servicios.html      → Catálogo de servicios con filtros
├── reservas.html       → Sistema de agendamiento online
├── panel.html          → Panel admin (contraseña: lumiere2024)
├── contacto.html       → Página de contacto + FAQ
├── css/
│   └── styles.css      → Hoja de estilos completa
├── js/
│   ├── app.js          → Funciones globales (navbar, loader, WA)
│   ├── reservas.js     → Lógica del sistema de reservas
│   └── admin.js        → Panel de administración
└── README.md
```

## 🎨 Diseño

- **Estilo**: Luxury Minimal femenino
- **Paleta**: Crema · Blush nude · Negro elegante · Dorado sutil
- **Tipografías**: Playfair Display (títulos) + Poppins (texto)
- **Animaciones**: Fade, scale, scroll reveals, microinteracciones

## ✅ Funcionalidades incluidas

### Landing Page
- Hero con floating cards animadas
- Sección de beneficios con hover effects
- Cards de servicios destacados
- Testimonios (simulados)
- Galería con overlay
- CTA final potente
- Botón WhatsApp flotante con tooltip
- Navbar sticky con animación

### Sistema de Reservas
- Formulario en 3 pasos con indicador de progreso
- Selector de horarios (botones visuales)
- Bloqueo automático de horas ocupadas
- Persistencia en localStorage
- Sidebar con resumen de reserva en tiempo real
- Modal de confirmación con datos bancarios
- Botón "Copiar datos" bancarios
- Botón "Enviar comprobante por WhatsApp"
- Mensaje pre-llenado para WA

### Catálogo de Servicios
- 12 servicios en 3 categorías
- Filtros por categoría (Manicure, Pestañas, Otros)
- Cards con precio, duración y descripción
- Botón directo de reserva con servicio pre-seleccionado

### Panel Admin
- Login con contraseña (demo: lumiere2024)
- Estadísticas: total, hoy, confirmadas, pendientes
- Tabla de todas las reservas
- Buscar/filtrar reservas
- Confirmar reserva ✅
- Contactar cliente por WhatsApp 💬
- Eliminar reserva 🗑️
- Exportar CSV 📥

### Contacto
- Formulario de contacto
- Información de contacto
- FAQ interactivo (acordeón)
- Links a redes sociales

## ⚙️ Personalización

Edita la configuración en `js/app.js`:

```javascript
const NEGOCIO = {
  nombre: "Lumière Studio",
  whatsapp: "56912345678",   // Tu número de WhatsApp
  instagram: "...",
  horario: "Lunes a Sábado, 10:00 - 19:00",
  ubicacion: "Santiago, Chile",
  abono: 5000,               // Monto del abono en CLP
  email: "hola@lumierestudio.cl"
};
```

Datos bancarios en `reservas.html` (busca "bank-details").

Horarios disponibles en `js/reservas.js`:
```javascript
const HORARIOS = ['10:00', '11:00', '12:00', ...];
```

## 🚀 Deploy

### GitHub Pages (gratis)
1. Crea un repositorio en GitHub
2. Sube todos los archivos
3. Ve a Settings → Pages → Branch: main
4. Tu web estará en: `https://tuusuario.github.io/repositorio`

### Netlify (recomendado)
1. Arrastra la carpeta a netlify.com/drop
2. Listo. URL personalizada gratuita.

## 🔐 Panel Admin

- URL: `/panel.html`
- Contraseña demo: `lumiere2024`
- Cambiar en `js/admin.js`: `const ADMIN_PASS = 'nueva-password';`

## 💾 Almacenamiento

- **Modo Demo**: localStorage (datos en el navegador)
- **Producción**: Conectar Firebase Firestore (reemplazar funciones getReservas/saveReservas)

## 📱 Mobile First

Totalmente responsive. Probado en:
- iPhone SE / 12 / 14
- Samsung Galaxy
- iPad
- Desktop

---

Desarrollado con ❤️ para negocios de belleza modernos.
