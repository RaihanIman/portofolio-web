const langToggleBtn = document.getElementById('lang-toggle');
let currentLang = 'id';
let savedExpScroll = null;
let savedGridScroll = { project: null, org: null, cert: null };
let activeGridCards = { project: null, org: null, cert: null };

// Helper: Cek apakah pengguna baru saja menyeleksi (drag) teks
function hasTextSelection() {
  const selection = window.getSelection();
  return selection && selection.toString().trim().length > 0;
}

// 1. Fungsi Sinkronisasi Bahasa (ID / EN)
function syncDetailLanguage() {
  document.querySelectorAll('.detail-id').forEach((el) => {
    el.style.display = currentLang === 'id' ? 'block' : 'none';
  });
  document.querySelectorAll('.detail-en').forEach((el) => {
    el.style.display = currentLang === 'en' ? 'block' : 'none';
  });

  document.querySelectorAll('.clickable-card').forEach((card) => {
    const hint = card.querySelector('.click-hint');
    if (hint) {
      hint.textContent = hint.getAttribute(`data-${currentLang}`);
    }
  });
}

langToggleBtn.addEventListener('click', () => {
  currentLang = currentLang === 'id' ? 'en' : 'id';
  langToggleBtn.textContent = currentLang === 'id' ? 'EN' : 'ID';
  document.documentElement.lang = currentLang;

  document.querySelectorAll('[data-id][data-en]').forEach((el) => {
    if (!el.classList.contains('click-hint')) {
      el.textContent = el.getAttribute(`data-${currentLang}`);
    }
  });

  // Perbarui judul panel pratinjau jika sedang terbuka
  ['project', 'org', 'cert'].forEach((type) => {
    const activeCard = activeGridCards[type];
    const panel = document.getElementById(`${type}-preview-panel`);
    if (activeCard && panel && panel.classList.contains('open')) {
      const titleEl = activeCard.querySelector('.item-title');
      const subEl = activeCard.querySelector('.item-subtitle');
      const panelTitle = panel.querySelector('.grid-preview-header h3');
      const panelSub = panel.querySelector('.grid-preview-subtitle');
      if (titleEl && panelTitle) {
        panelTitle.textContent = titleEl.getAttribute(`data-${currentLang}`) || titleEl.textContent;
      }
      if (subEl && panelSub) {
        panelSub.textContent = subEl.getAttribute(`data-${currentLang}`) || subEl.textContent;
      }
    }
  });

  syncDetailLanguage();
});

// 2. Bungkus isi .modal-hidden-content ke dalam .accordion-inner (untuk Pengalaman & Pendidikan)
document.querySelectorAll('.timeline .modal-hidden-content').forEach((content) => {
  if (!content.querySelector('.accordion-inner')) {
    const inner = document.createElement('div');
    inner.className = 'accordion-inner';
    while (content.firstChild) {
      inner.appendChild(content.firstChild);
    }
    content.appendChild(inner);
  }
});

// 3. Ubah setiap <img> di dalam .detail-images menjadi <figure> + <figcaption>
document.querySelectorAll('.detail-images').forEach((gallery) => {
  const imgs = Array.from(gallery.querySelectorAll('img'));
  imgs.forEach((img) => {
    const figure = document.createElement('figure');
    img.parentNode.insertBefore(figure, img);
    figure.appendChild(img);

    const captionText = img.getAttribute('alt');
    if (captionText) {
      const figcaption = document.createElement('figcaption');
      figcaption.textContent = captionText;
      figure.appendChild(figcaption);
    }
  });
});

// 4. Accordion Khusus Bagian Pengalaman Profesional & Pendidikan (.timeline)
document.querySelectorAll('.timeline .clickable-card').forEach((card) => {
  card.addEventListener('click', (e) => {
    if (e.target.closest('.detail-images figure')) {
      return;
    }

    if (hasTextSelection()) {
      return;
    }

    const isCurrentlyOpen = card.classList.contains('active');
    const anyOtherOpen = document.querySelector('.timeline .clickable-card.active');

    if (isCurrentlyOpen) {
      card.classList.remove('active');
      if (savedExpScroll !== null) {
        window.scrollTo({ top: savedExpScroll, behavior: 'smooth' });
        savedExpScroll = null;
      }
      return;
    }

    if (!anyOtherOpen) {
      savedExpScroll = window.scrollY;
    }

    document.querySelectorAll('.timeline .clickable-card.active').forEach((openCard) => {
      openCard.classList.remove('active');
    });

    card.classList.add('active');

    setTimeout(() => {
      const navbarOffset = 88;
      const cardTop = card.getBoundingClientRect().top + window.scrollY - navbarOffset;
      window.scrollTo({ top: cardTop, behavior: 'smooth' });
    }, 180);
  });
});

// 5. Panel Pratinjau Besar Tepat di Atas Baris Kartu yang Diklik
function setupGridPreview(type, gridSelector, cardSelector, panelId) {
  const grid = document.querySelector(gridSelector);
  const panel = document.getElementById(panelId);
  const cards = Array.from(document.querySelectorAll(cardSelector));
  if (!grid || !panel || !cards.length) return;

  function closePanel() {
    panel.classList.remove('open');
    cards.forEach((c) => c.classList.remove('active'));
    activeGridCards[type] = null;

    if (savedGridScroll[type] !== null) {
      window.scrollTo({ top: savedGridScroll[type], behavior: 'smooth' });
      savedGridScroll[type] = null;
    }
  }

  cards.forEach((card) => {
    card.addEventListener('click', (e) => {
      e.stopPropagation();

      if (hasTextSelection()) {
        return;
      }

      const isSameCard = activeGridCards[type] === card && panel.classList.contains('open');

      if (isSameCard) {
        closePanel();
        return;
      }

      if (!panel.classList.contains('open')) {
        savedGridScroll[type] = window.scrollY;
      }

      panel.classList.remove('open');
      cards.forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      activeGridCards[type] = card;

      const targetRowTop = card.offsetTop;
      const firstCardInRow = cards.find((c) => Math.abs(c.offsetTop - targetRowTop) < 12) || card;

      grid.insertBefore(panel, firstCardInRow);

      const titleEl = card.querySelector('.item-title');
      const subEl = card.querySelector('.item-subtitle');
      const hiddenContent = card.querySelector('.modal-hidden-content');

      const titleText = titleEl
        ? (titleEl.getAttribute(`data-${currentLang}`) || titleEl.textContent)
        : '';
      const subText = subEl
        ? (subEl.getAttribute(`data-${currentLang}`) || subEl.textContent)
        : '';

      panel.innerHTML = `
        <div class="grid-preview-inner">
          <div class="grid-preview-box" title="Klik di mana saja pada kotak ini untuk menutup">
            <div class="grid-preview-header">
              <div>
                <h3>${titleText}</h3>
                ${subText ? `<p class="grid-preview-subtitle">${subText}</p>` : ''}
              </div>
              <button type="button" class="close-preview-btn" aria-label="Tutup">&times;</button>
            </div>
            <div class="grid-preview-body">
              ${hiddenContent ? hiddenContent.innerHTML : ''}
            </div>
          </div>
        </div>
      `;

      syncDetailLanguage();

      requestAnimationFrame(() => {
        panel.classList.add('open');
      });

      const previewBox = panel.querySelector('.grid-preview-box');
      if (previewBox) {
        previewBox.addEventListener('click', (ev) => {
          if (ev.target.closest('.detail-images figure')) {
            return;
          }
          if (hasTextSelection()) {
            return;
          }
          ev.stopPropagation();
          closePanel();
        });
      }

      setTimeout(() => {
        const navbarOffset = 88;
        const panelTop = panel.getBoundingClientRect().top + window.scrollY - navbarOffset;
        window.scrollTo({ top: panelTop, behavior: 'smooth' });
      }, 180);
    });
  });
}

setupGridPreview('project', '.project-grid', '.project-grid .clickable-card', 'project-preview-panel');
setupGridPreview('org', '.org-grid', '.org-grid .clickable-card', 'org-preview-panel');
setupGridPreview('cert', '.cert-list', '.cert-list .clickable-card', 'cert-preview-panel');

// 6. Fitur Pop-up Perbesar Gambar Dokumentasi (Lightbox)
const lightbox = document.getElementById('image-lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.querySelector('.lightbox-close');

document.addEventListener('click', (e) => {
  if (e.target.matches('.detail-images img')) {
    e.stopPropagation();
    lightboxImg.src = e.target.getAttribute('src');
    lightboxCaption.textContent = e.target.getAttribute('alt') || '';
    lightbox.style.display = 'flex';
  }
});

function closeLightbox() {
  lightbox.style.display = 'none';
}

lightbox.addEventListener('click', (e) => {
  if (e.target !== lightboxImg) {
    closeLightbox();
  }
});

lightboxClose.addEventListener('click', closeLightbox);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox.style.display === 'flex') {
    closeLightbox();
  }
});

// 7. Fitur Buka-Tutup Floating Activity Log
const floatingWidget = document.getElementById('floating-activity');
const floatingToggle = document.getElementById('floating-toggle');

if (floatingToggle && floatingWidget) {
  floatingToggle.addEventListener('click', () => {
    floatingWidget.classList.toggle('open');
  });
}

// 8. Fitur Transisi Scroll Reveal & Active Navbar (Scroll-Spy Akurat)
const sections = document.querySelectorAll('section[id], footer[id]');
const navLinks = document.querySelectorAll('.nav-links a');

sections.forEach((sec) => {
  if (sec.id !== 'about') {
    sec.classList.add('reveal-section');
  }
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      } else {
        entry.target.classList.remove('is-visible');
      }
    });
  },
  {
    threshold: 0.1
  }
);

sections.forEach((sec) => revealObserver.observe(sec));

function updateActiveNav() {
  const scrollPos = window.scrollY + 140;
  let currentId = 'about';

  sections.forEach((sec) => {
    const top = sec.offsetTop;
    const height = sec.offsetHeight;
    if (scrollPos >= top && scrollPos < top + height) {
      currentId = sec.getAttribute('id');
    }
  });

  navLinks.forEach((link) => {
    link.classList.remove('active-nav');
    if (link.getAttribute('href') === `#${currentId}`) {
      link.classList.add('active-nav');
    }
  });
}

window.addEventListener('scroll', updateActiveNav, { passive: true });
updateActiveNav();

// 9. Tombol Panah Scroll Melayang (Turun ke Section Berikutnya / Naik ke Atas di Akhir Halaman)
const scrollNavBtn = document.getElementById('scroll-nav-btn');

if (scrollNavBtn) {
  const orderedSections = Array.from(document.querySelectorAll('section[id], footer[id]'));
  const footerEl = document.getElementById('contact');

  function updateScrollNavBtn() {
    let isAtBottom = false;

    if (footerEl) {
      const rect = footerEl.getBoundingClientRect();
      // Jika bagian atas footer sudah masuk ke dalam area layar
      isAtBottom = rect.top <= window.innerHeight - 60;
    }

    if (isAtBottom) {
      scrollNavBtn.classList.add('to-top');
      scrollNavBtn.setAttribute('aria-label', 'Kembali ke atas');
    } else {
      scrollNavBtn.classList.remove('to-top');
      scrollNavBtn.setAttribute('aria-label', 'Lanjut ke bagian berikutnya');
    }
  }

  scrollNavBtn.addEventListener('click', () => {
    if (scrollNavBtn.classList.contains('to-top')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
      document.body.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const nextSection = orderedSections.find((sec) => sec.getBoundingClientRect().top > 120);
      if (nextSection) {
        nextSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });

  window.addEventListener('scroll', updateScrollNavBtn, { passive: true });
  document.addEventListener('scroll', updateScrollNavBtn, { passive: true, capture: true });
  updateScrollNavBtn();
}

// Jalankan saat halaman dimuat
syncDetailLanguage();