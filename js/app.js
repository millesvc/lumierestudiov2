/* ============================================================
   LUMIÈRE STUDIO — app.js
   Funciones globales: loader, navbar, scroll, WhatsApp, etc.
   ============================================================ */

// ── Configuración del negocio (editar aquí) ──
const NEGOCIO = {
  nombre: "Lumière Studio",
  whatsapp: "56912345678", // Número sin + ni espacios
  instagram: "https://instagram.com/lumierestudio",
  facebook:  "https://facebook.com/lumierestudio",
  horario: "Lunes a Sábado, 10:00 - 19:00",
  ubicacion: "Santiago, Chile",
  abono: 5000,
  email: "hola@lumierestudio.cl"
};

window.NEGOCIO = NEGOCIO;

// ── Loader ──
document.addEventListener('DOMContentLoaded', () => {
  const loader = document.getElementById('loader');
  if (loader) {
    setTimeout(() => loader.classList.add('hidden'), 900);
  }

  initNavbar();
  initScrollAnimations();
  initWhatsApp();
  initMobileMenu();

  // Página específica
  const page = document.body.dataset.page;
  if (page === 'home') initHome();
});

// ── Navbar sticky ──
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const onScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Active link
  const links = navbar.querySelectorAll('.nav-links a');
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// ── Mobile menu ──
function initMobileMenu() {
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const spans = hamburger.querySelectorAll('span');
    hamburger.classList.toggle('active');
    if (hamburger.classList.contains('active')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px,5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px,-5px)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.opacity = '';
      spans[2].style.transform = '';
    }
  });
}

// ── Scroll animations ──
function initScrollAnimations() {
  const elements = document.querySelectorAll('.reveal, .reveal-left, .reveal-scale');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay * 100);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
}

// ── WhatsApp float ──
function initWhatsApp() {
  const btn = document.querySelector('.whatsapp-btn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const msg = encodeURIComponent(`Hola! Me comunico desde su web. Quisiera más información sobre sus servicios 💅`);
    window.open(`https://wa.me/${NEGOCIO.whatsapp}?text=${msg}`, '_blank');
  });
}

// ── Home page ──
function initHome() {
  initGallery();
}

function initGallery() {
  const items = document.querySelectorAll('.gallery-item');
  items.forEach(item => {
    item.addEventListener('click', () => {
      // Lightbox simple
      const label = item.querySelector('.gallery-label')?.textContent || '';
      showToast(`📸 ${label}`);
    });
  });
}

// ── Toast ──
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

window.showToast = showToast;
