// Fitur Ganti Bahasa (ID / EN)
const langToggleBtn = document.getElementById('lang-toggle');
let currentLang = 'id';

langToggleBtn.addEventListener('click', () => {
  currentLang = currentLang === 'id' ? 'en' : 'id';
  langToggleBtn.textContent = currentLang === 'id' ? 'EN' : 'ID';
  document.documentElement.lang = currentLang;

  const translatableElements = document.querySelectorAll('[data-id][data-en]');
  translatableElements.forEach((el) => {
    el.textContent = el.getAttribute(`data-${currentLang}`);
  });
});

// Fitur Perbesar Gambar Peta (Modal)
const modal = document.getElementById('img-modal');
const modalImg = document.getElementById('modal-img');
const closeBtn = document.querySelector('.close-modal');
const zoomableImages = document.querySelectorAll('.zoomable');

zoomableImages.forEach((img) => {
  img.addEventListener('click', () => {
    modal.style.display = 'flex';
    modalImg.src = img.src;
  });
});

closeBtn.addEventListener('click', () => {
  modal.style.display = 'none';
});

modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.style.display = 'none';
  }
});