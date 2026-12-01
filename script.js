/* ---------- Theme (initial theme is set inline in <head> to avoid a flash) ---------- */
const root = document.documentElement;
const themeButton = document.getElementById('theme');

function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
  themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
}

setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
themeButton.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(theme);
  try { localStorage.setItem('theme', theme); } catch {}
});

document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- Highlight the current section in the navigation ---------- */
const links = document.querySelectorAll('.topbar nav a');
const sections = Array.from(links, link => document.querySelector(link.getAttribute('href')));
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => {
        const active = link.hash === `#${entry.target.id}`;
        link.classList.toggle('active', active);
        if (active) {
          link.setAttribute('aria-current', 'location');
          // On phones the nav row scrolls sideways: keep the active link visible
          const nav = link.parentElement;
          if (nav.scrollWidth > nav.clientWidth) {
            const left = link.offsetLeft - nav.offsetLeft;
            if (left < nav.scrollLeft || left + link.offsetWidth > nav.scrollLeft + nav.clientWidth) {
              nav.scrollTo({ left: left - 16, behavior: 'smooth' });
            }
          }
        } else {
          link.removeAttribute('aria-current');
        }
      });
    });
  }, { rootMargin: '-10% 0px -55% 0px' });
  sections.forEach(section => section && observer.observe(section));
}

/* ---------- Header: border once scrolled; on phones, hide while scrolling down ---------- */
const topbar = document.getElementById('topbar');
const smallScreen = matchMedia('(max-width: 760px)');
let lastY = window.scrollY;
let ticking = false;

function updateHeader() {
  const y = window.scrollY;
  topbar.classList.toggle('is-scrolled', y > 8);
  const hide = smallScreen.matches && y > 160 && y > lastY && !document.querySelector('.lightbox[open]');
  topbar.classList.toggle('is-hidden', hide);
  lastY = y;
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { requestAnimationFrame(updateHeader); ticking = true; }
}, { passive: true });
updateHeader();

/* ---------- Respect reduced-motion for the looping demo video ---------- */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.paper-art video').forEach(video => {
  if (reduceMotion.matches) { video.removeAttribute('autoplay'); video.pause(); }
});

/* ---------- Lightbox for publication figures ---------- */
const lightbox = document.getElementById('lightbox');
if (lightbox && typeof lightbox.showModal === 'function') {
  const media = lightbox.querySelector('.lightbox-media');
  const caption = lightbox.querySelector('figcaption');

  document.querySelectorAll('[data-lightbox]').forEach(trigger => {
    const title = trigger.closest('.paper')?.querySelector('h3')?.textContent.trim() || '';
    const isVideo = trigger.dataset.lightbox === 'video';
    trigger.setAttribute('aria-label', `${isVideo ? 'Play video' : 'Enlarge figure'}: ${title}`);

    trigger.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return; // allow opening in a new tab
      event.preventDefault();
      media.replaceChildren();
      if (isVideo) {
        const source = trigger.querySelector('video');
        const video = document.createElement('video');
        video.controls = true;
        video.autoplay = true;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.poster = source.getAttribute('poster') || '';
        source.querySelectorAll('source').forEach(s => video.appendChild(s.cloneNode()));
        media.appendChild(video);
      } else {
        const img = document.createElement('img');
        img.src = trigger.getAttribute('href');
        img.alt = trigger.querySelector('img')?.alt || '';
        media.appendChild(img);
      }
      caption.textContent = title;
      lightbox.showModal();
    });
  });

  const close = () => lightbox.close();
  lightbox.querySelector('.lightbox-close').addEventListener('click', close);
  lightbox.addEventListener('click', event => { if (event.target === lightbox) close(); });
  lightbox.addEventListener('close', () => media.replaceChildren());
}

/* ---------- Copy button for BibTeX entries ---------- */
document.querySelectorAll('.paper-links details pre').forEach(pre => {
  const wrapper = document.createElement('div');
  wrapper.className = 'bib';
  pre.replaceWith(wrapper);
  wrapper.appendChild(pre);

  if (!navigator.clipboard) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-button';
  const label = (icon, text) =>
    `<svg class="icon" aria-hidden="true"><use href="#i-${icon}"/></svg><span>${text}</span>`;
  button.innerHTML = label('copy', 'Copy');
  button.setAttribute('aria-label', 'Copy BibTeX');
  wrapper.appendChild(button);

  let timer;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent);
      button.innerHTML = label('check', 'Copied');
      button.classList.add('copied');
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.innerHTML = label('copy', 'Copy');
        button.classList.remove('copied');
      }, 1800);
    } catch {}
  });
});

/* ---------- "Hear my name" pronunciation ---------- */
const sayName = document.getElementById('say-name');
const nameAudio = document.getElementById('name-audio');
if (sayName && nameAudio && nameAudio.canPlayType('audio/mpeg')) {
  sayName.hidden = false;
  sayName.addEventListener('click', () => {
    nameAudio.currentTime = 0;
    nameAudio.play().catch(() => {});
  });
  nameAudio.addEventListener('play', () => sayName.classList.add('is-playing'));
  ['pause', 'ended'].forEach(type => nameAudio.addEventListener(type, () => sayName.classList.remove('is-playing')));
}
