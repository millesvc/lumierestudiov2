/* ============================================================
   LUMIÈRE STUDIO — admin.js
   Panel de administración con localStorage
   ============================================================ */

const ADMIN_PASS = 'lumiere2024'; // Contraseña de demo

document.addEventListener('DOMContentLoaded', () => {
  if (!document.querySelector('.admin-layout')) return;
  checkLogin();
});

// ── Login ──
function checkLogin() {
  const logged = sessionStorage.getItem('lumiere_admin');
  if (logged !== 'true') {
    showLoginOverlay();
  } else {
    initAdmin();
  }
}

function showLoginOverlay() {
  const overlay = document.getElementById('login-overlay');
  if (overlay) overlay.style.display = 'flex';

  const form = document.getElementById('login-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const pass = document.getElementById('admin-password').value;
      if (pass === ADMIN_PASS) {
        sessionStorage.setItem('lumiere_admin', 'true');
        overlay.style.display = 'none';
        initAdmin();
      } else {
        showToast('Contraseña incorrecta', '❌');
        document.getElementById('admin-password').value = '';
      }
    });
  }
}

function initAdmin() {
  loadStats();
  loadReservasTable();
  initSearch();
  initNav();
  initLogout();
}

// ── Stats ──
function loadStats() {
  const reservas = getReservas();
  const today = new Date().toISOString().split('T')[0];

  const total       = reservas.length;
  const hoy         = reservas.filter(r => r.fecha === today).length;
  const confirmadas = reservas.filter(r => r.estado === 'confirmada').length;
  const pendientes  = reservas.filter(r => r.estado === 'pendiente').length;

  setText('stat-total',       total);
  setText('stat-hoy',         hoy);
  setText('stat-confirmadas', confirmadas);
  setText('stat-pendientes',  pendientes);
}

// ── Tabla ──
function loadReservasTable(filtro = '') {
  const tbody = document.getElementById('reservas-tbody');
  if (!tbody) return;

  let reservas = getReservas();

  // Filtrar
  if (filtro) {
    const q = filtro.toLowerCase();
    reservas = reservas.filter(r =>
      r.nombre.toLowerCase().includes(q) ||
      r.servicioNombre.toLowerCase().includes(q) ||
      r.id.toLowerCase().includes(q)
    );
  }

  // Ordenar por fecha más reciente
  reservas.sort((a, b) => new Date(b.creadaEn) - new Date(a.creadaEn));

  if (reservas.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center;padding:3rem;color:var(--taupe);">
          ${filtro ? 'No se encontraron reservas con ese criterio.' : 'Aún no hay reservas registradas.'}
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = reservas.map(r => {
    const fechaFormatted = formatFechaShort(r.fecha);
    const statusClass  = { pendiente:'status-pending', confirmada:'status-confirmed', cancelada:'status-cancelled' }[r.estado] || 'status-pending';
    const statusLabel  = { pendiente:'Pendiente', confirmada:'Confirmada', cancelada:'Cancelada' }[r.estado] || 'Pendiente';
    const statusEmoji  = { pendiente:'⏳', confirmada:'✅', cancelada:'❌' }[r.estado] || '⏳';

    return `
      <tr data-id="${r.id}">
        <td>
          <div style="font-weight:600;color:var(--noir)">${r.nombre}</div>
          <div style="font-size:.76rem;color:var(--taupe)">${r.telefono}</div>
        </td>
        <td>
          <div>${r.servicioNombre}</div>
          <div style="font-size:.76rem;color:var(--taupe)">${r.duracion || ''}</div>
        </td>
        <td>${fechaFormatted}</td>
        <td>${r.hora} hrs</td>
        <td style="font-weight:600">$${r.precio.toLocaleString('es-CL')}</td>
        <td><span class="status-badge ${statusClass}">${statusEmoji} ${statusLabel}</span></td>
        <td>
          <div style="display:flex;gap:.35rem">
            ${r.estado !== 'confirmada' ? `<button class="action-btn action-confirm" title="Confirmar" onclick="confirmarReserva('${r.id}')">✅</button>` : ''}
            <button class="action-btn" title="WhatsApp" onclick="contactarCliente('${r.id}')">💬</button>
            <button class="action-btn action-delete" title="Eliminar" onclick="eliminarReserva('${r.id}')">🗑️</button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

// ── Acciones ──
window.confirmarReserva = function(id) {
  const reservas = getReservas();
  const idx = reservas.findIndex(r => r.id === id);
  if (idx === -1) return;
  reservas[idx].estado = 'confirmada';
  saveReservas(reservas);
  loadReservasTable();
  loadStats();
  showToast('Reserva confirmada', '✅');
};

window.eliminarReserva = function(id) {
  if (!confirm('¿Eliminar esta reserva? Esta acción no se puede deshacer.')) return;
  const reservas = getReservas().filter(r => r.id !== id);
  saveReservas(reservas);
  loadReservasTable();
  loadStats();
  showToast('Reserva eliminada', '🗑️');
};

window.contactarCliente = function(id) {
  const reservas = getReservas();
  const r = reservas.find(res => res.id === id);
  if (!r) return;
  const msg = encodeURIComponent(
    `Hola ${r.nombre}! 💅 Te escribimos de Lumière Studio para confirmar tu reserva:\n\n` +
    `📅 ${formatFechaShort(r.fecha)} a las ${r.hora}\n` +
    `✨ ${r.servicioNombre}\n\n` +
    `Recuerda realizar el abono de $${NEGOCIO.abono.toLocaleString('es-CL')} para confirmar tu hora. ¡Te esperamos!`
  );
  window.open(`https://wa.me/${r.telefono.replace(/\D/g,'')}?text=${msg}`, '_blank');
};

// ── Búsqueda ──
function initSearch() {
  const input = document.getElementById('admin-search-input');
  if (!input) return;

  let timeout;
  input.addEventListener('input', () => {
    clearTimeout(timeout);
    timeout = setTimeout(() => loadReservasTable(input.value), 250);
  });
}

// ── Nav tabs ──
function initNav() {
  const navItems = document.querySelectorAll('.admin-nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      // Para demo: sólo reservas funciona
      const section = item.dataset.section;
      if (section && section !== 'reservas') {
        showToast('Esta sección estará disponible pronto', '🔧');
      }
    });
  });
}

// ── Logout ──
function initLogout() {
  const btn = document.getElementById('logout-btn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    sessionStorage.removeItem('lumiere_admin');
    location.reload();
  });
}

// ── Helpers ──
function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function formatFechaShort(str) {
  if (!str) return '';
  const [y, m, d] = str.split('-');
  const months = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  return `${+d} ${months[+m-1]} ${y}`;
}

// Re-export desde reservas.js
function getReservas() {
  try { return JSON.parse(localStorage.getItem('lumiere_reservas') || '[]'); }
  catch { return []; }
}
function saveReservas(r) {
  localStorage.setItem('lumiere_reservas', JSON.stringify(r));
}
function showToast(message, icon = '✨') {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `${icon} ${message}`;
  toast.classList.add('show');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => toast.classList.remove('show'), 3500);
}
