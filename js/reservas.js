/* ============================================================
   LUMIÈRE STUDIO — reservas.js
   Sistema de agendamiento con localStorage
   ============================================================ */

// ── Config ──
const HORARIOS = ['10:00', '11:00', '12:00', '13:00', '15:00', '16:00', '17:00', '18:00'];

const SERVICIOS = [
  { id: 'mani-clasico',    nombre: 'Manicure Clásico',          precio: 12000, duracion: '45 min',  categoria: 'manicure' },
  { id: 'mani-semiperm',   nombre: 'Semipermanente',            precio: 18000, duracion: '60 min',  categoria: 'manicure' },
  { id: 'mani-acrilico',   nombre: 'Uñas Acrílicas',           precio: 28000, duracion: '90 min',  categoria: 'manicure' },
  { id: 'mani-gel',        nombre: 'Esculpidas en Gel',         precio: 32000, duracion: '90 min',  categoria: 'manicure' },
  { id: 'pedi-clasico',    nombre: 'Pedicure Clásico',          precio: 15000, duracion: '60 min',  categoria: 'manicure' },
  { id: 'pedi-spa',        nombre: 'Pedicure Spa Premium',      precio: 22000, duracion: '75 min',  categoria: 'manicure' },
  { id: 'pesta-clasicas',  nombre: 'Pestañas Clásicas',         precio: 25000, duracion: '90 min',  categoria: 'pestanas' },
  { id: 'pesta-volumen',   nombre: 'Volumen Ruso',              precio: 35000, duracion: '120 min', categoria: 'pestanas' },
  { id: 'pesta-hybrid',    nombre: 'Efecto Híbrido',            precio: 30000, duracion: '105 min', categoria: 'pestanas' },
  { id: 'pesta-lifting',   nombre: 'Lifting + Tinte',           precio: 22000, duracion: '60 min',  categoria: 'pestanas' },
  { id: 'cejas-diseno',    nombre: 'Diseño de Cejas',           precio: 12000, duracion: '30 min',  categoria: 'otros' },
  { id: 'cejas-laminado',  nombre: 'Laminado de Cejas',         precio: 18000, duracion: '45 min',  categoria: 'otros' },
];

window.SERVICIOS = SERVICIOS;

// ── Estado de la reserva actual ──
let reservaState = {
  step: 1,
  nombre: '',
  telefono: '',
  servicio: null,
  fecha: '',
  hora: '',
};

// ── Storage helpers ──
function getReservas() {
  try {
    return JSON.parse(localStorage.getItem('lumiere_reservas') || '[]');
  } catch { return []; }
}

function saveReservas(reservas) {
  localStorage.setItem('lumiere_reservas', JSON.stringify(reservas));
}

function getHorasOcupadas(fecha) {
  const reservas = getReservas();
  return reservas
    .filter(r => r.fecha === fecha && r.estado !== 'cancelada')
    .map(r => r.hora);
}

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  if (!document.querySelector('.reservas-form-container')) return;

  initServicioSelect();
  initFechaInput();
  initSteps();
  updateSidebar();
});

// ── Selector de servicio ──
function initServicioSelect() {
  const select = document.getElementById('servicio-select');
  if (!select) return;

  SERVICIOS.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${s.nombre} — $${s.precio.toLocaleString('es-CL')} (${s.duracion})`;
    select.appendChild(opt);
  });

  select.addEventListener('change', () => {
    reservaState.servicio = SERVICIOS.find(s => s.id === select.value);
    updateSidebar();
    // Si ya hay fecha, actualizar slots
    if (reservaState.fecha) renderTimeSlots(reservaState.fecha);
  });
}

// ── Fecha ──
function initFechaInput() {
  const fechaInput = document.getElementById('fecha-input');
  if (!fechaInput) return;

  // Min: hoy
  const today = new Date();
  today.setHours(0,0,0,0);
  fechaInput.min = today.toISOString().split('T')[0];

  // Max: 60 días
  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + 60);
  fechaInput.max = maxDate.toISOString().split('T')[0];

  fechaInput.addEventListener('change', () => {
    reservaState.fecha = fechaInput.value;
    reservaState.hora = '';
    renderTimeSlots(fechaInput.value);
    updateSidebar();
  });
}

// ── Time Slots ──
function renderTimeSlots(fecha) {
  const container = document.getElementById('time-slots');
  if (!container) return;

  const ocupadas = getHorasOcupadas(fecha);
  container.innerHTML = '';

  HORARIOS.forEach(hora => {
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'time-slot';
    slot.textContent = hora;
    slot.dataset.hora = hora;

    if (ocupadas.includes(hora)) {
      slot.classList.add('disabled');
      slot.disabled = true;
    } else {
      slot.addEventListener('click', () => selectSlot(slot, hora));
    }

    if (hora === reservaState.hora) slot.classList.add('selected');
    container.appendChild(slot);
  });
}

function selectSlot(el, hora) {
  document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
  el.classList.add('selected');
  reservaState.hora = hora;
  updateSidebar();
}

// ── Steps ──
function initSteps() {
  const nextBtns = document.querySelectorAll('[data-next-step]');
  const prevBtns = document.querySelectorAll('[data-prev-step]');

  nextBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (validateCurrentStep()) goToStep(reservaState.step + 1);
    });
  });
  prevBtns.forEach(btn => {
    btn.addEventListener('click', () => goToStep(reservaState.step - 1));
  });

  // Submit final
  const confirmBtn = document.getElementById('confirm-reserva');
  if (confirmBtn) confirmBtn.addEventListener('click', submitReserva);
}

function goToStep(step) {
  const sections = document.querySelectorAll('.form-section');
  const stepItems = document.querySelectorAll('.step-item');

  sections.forEach(s => s.classList.remove('active'));
  const target = document.querySelector(`.form-section[data-step="${step}"]`);
  if (target) {
    target.classList.add('active');
    target.style.animation = 'fadeUp .4s ease';
  }

  stepItems.forEach((item, i) => {
    item.classList.remove('active', 'done');
    if (i + 1 < step) item.classList.add('done');
    if (i + 1 === step) item.classList.add('active');
  });

  reservaState.step = step;

  // Preview en paso 3
  if (step === 3) renderPreview();
}

function validateCurrentStep() {
  if (reservaState.step === 1) {
    const nombre = document.getElementById('nombre-input')?.value.trim();
    const telefono = document.getElementById('telefono-input')?.value.trim();
    if (!nombre || nombre.length < 2) {
      showToast('Ingresa tu nombre completo', '⚠️');
      return false;
    }
    if (!telefono || telefono.length < 8) {
      showToast('Ingresa un teléfono válido', '⚠️');
      return false;
    }
    reservaState.nombre = nombre;
    reservaState.telefono = telefono;
    return true;
  }

  if (reservaState.step === 2) {
    if (!reservaState.servicio) {
      showToast('Selecciona un servicio', '⚠️');
      return false;
    }
    if (!reservaState.fecha) {
      showToast('Selecciona una fecha', '⚠️');
      return false;
    }
    if (!reservaState.hora) {
      showToast('Selecciona un horario disponible', '⚠️');
      return false;
    }
    return true;
  }

  return true;
}

function renderPreview() {
  const s = reservaState;
  const service = s.servicio;
  if (!service) return;

  const fechaFormatted = formatFecha(s.fecha);

  document.getElementById('preview-nombre').textContent  = s.nombre;
  document.getElementById('preview-servicio').textContent = service.nombre;
  document.getElementById('preview-fecha').textContent   = fechaFormatted;
  document.getElementById('preview-hora').textContent    = s.hora + ' hrs';
  document.getElementById('preview-precio').textContent  = `$${service.precio.toLocaleString('es-CL')}`;
}

// ── Submit ──
function submitReserva() {
  const s = reservaState;
  const id = `LUM-${Date.now().toString(36).toUpperCase()}`;

  const reserva = {
    id,
    nombre: s.nombre,
    telefono: s.telefono,
    servicio: s.servicio.id,
    servicioNombre: s.servicio.nombre,
    precio: s.servicio.precio,
    duracion: s.servicio.duracion,
    fecha: s.fecha,
    hora: s.hora,
    estado: 'pendiente',
    creadaEn: new Date().toISOString(),
  };

  const reservas = getReservas();
  reservas.push(reserva);
  saveReservas(reservas);

  showConfirmation(reserva);
}

// ── Confirmación + Abono ──
function showConfirmation(reserva) {
  const overlay = document.getElementById('confirmation-overlay');
  if (!overlay) return;

  // Datos resumen
  document.getElementById('conf-nombre').textContent   = reserva.nombre;
  document.getElementById('conf-servicio').textContent = reserva.servicioNombre;
  document.getElementById('conf-fecha').textContent    = formatFecha(reserva.fecha);
  document.getElementById('conf-hora').textContent     = reserva.hora + ' hrs';
  document.getElementById('conf-id').textContent       = reserva.id;
  document.getElementById('conf-precio').textContent   = `$${reserva.precio.toLocaleString('es-CL')}`;

  overlay.classList.add('show');

  // Copiar datos bancarios
  const copyBtn = document.getElementById('copy-bank-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', copyBankData);
  }

  // Enviar por WhatsApp
  const waBtn = document.getElementById('wa-comprobante-btn');
  if (waBtn) {
    waBtn.addEventListener('click', () => sendWhatsAppComprobante(reserva));
  }
}

function copyBankData() {
  const bankText = `
Datos de transferencia — Lumière Studio
━━━━━━━━━━━━━━━━━━━━━━━━━━
Nombre: Valentina Pérez
RUT: 12.345.678-9
Banco: Banco Estado
Tipo: Cuenta Vista
N° Cuenta: 123456789
Monto abono: $${NEGOCIO.abono.toLocaleString('es-CL')}
━━━━━━━━━━━━━━━━━━━━━━━━━━`.trim();

  navigator.clipboard.writeText(bankText)
    .then(() => showToast('Datos copiados al portapapeles', '✅'))
    .catch(() => showToast('No se pudo copiar. Copia manualmente.', '⚠️'));
}

function sendWhatsAppComprobante(reserva) {
  const msg = encodeURIComponent(
    `Hola! 🙌 Ya realicé el abono de mi reserva.\n\n` +
    `📋 Datos:\n` +
    `• Nombre: ${reserva.nombre}\n` +
    `• Servicio: ${reserva.servicioNombre}\n` +
    `• Fecha: ${formatFecha(reserva.fecha)} a las ${reserva.hora}\n` +
    `• ID Reserva: ${reserva.id}\n\n` +
    `Adjunto el comprobante de transferencia 💳`
  );
  window.open(`https://wa.me/${NEGOCIO.whatsapp}?text=${msg}`, '_blank');
}

// ── Sidebar preview ──
function updateSidebar() {
  const s = reservaState;

  const servicioEl = document.getElementById('sidebar-servicio');
  const fechaEl    = document.getElementById('sidebar-fecha');
  const horaEl     = document.getElementById('sidebar-hora');
  const precioEl   = document.getElementById('sidebar-precio');

  if (servicioEl) servicioEl.textContent = s.servicio ? s.servicio.nombre : '—';
  if (fechaEl)    fechaEl.textContent    = s.fecha    ? formatFecha(s.fecha) : '—';
  if (horaEl)     horaEl.textContent     = s.hora     ? s.hora + ' hrs'      : '—';
  if (precioEl)   precioEl.textContent   = s.servicio ? `$${s.servicio.precio.toLocaleString('es-CL')}` : '—';
}

// ── Util ──
function formatFecha(str) {
  if (!str) return '';
  const [y, m, d] = str.split('-');
  const months = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const days   = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  const date   = new Date(+y, +m - 1, +d);
  return `${days[date.getDay()]} ${+d} de ${months[+m - 1]}, ${y}`;
}

window.formatFecha   = formatFecha;
window.getReservas   = getReservas;
window.saveReservas  = saveReservas;
