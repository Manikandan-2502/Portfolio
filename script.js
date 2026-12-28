const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Theme toggle
$('[aria-label="Toggle theme"]').onclick = () => {
  const d = document.documentElement;
  d.dataset.theme = d.dataset.theme === 'light' ? 'dark' : 'light';
};

// Mobile menu
const menu = $('[aria-label="Menu"]'), nav = $('nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.onclick = () => setMenu(!nav.classList.contains('open'));
$$('nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));

// Active navigation link
function markActive() {
  let current = 'home';
  $$('#home, section').forEach(el => { if (el.getBoundingClientRect().top < innerHeight * 0.4) current = el.id; });
  if (innerHeight + scrollY >= document.body.scrollHeight - 4) current = 'contact';
  $$('nav a').forEach(a => a.hash === '#' + current ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
addEventListener('scroll', markActive, { passive: true });
markActive();

// Scroll reveal
if (!still) {
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
  }), { threshold: 0.08 });
  $$('section').forEach(s => { s.classList.add('reveal'); io.observe(s); });
}

// Particle sphere
const canvas = $('canvas'), ctx = canvas.getContext('2d'), S = 520;
canvas.width = canvas.height = S;
const points = Array.from({ length: 420 }, (_, i) => {
  const y = 1 - (i / 419) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
});
let t = 0;
function draw() {
  ctx.clearRect(0, 0, S, S);
  t += 0.003;
  const q = points.map(([a, y, b]) => {
    const x = a * Math.cos(t) - b * Math.sin(t), z = a * Math.sin(t) + b * Math.cos(t);
    return [S / 2 + x * 185, S / 2 + y * 185, z, x];
  });
  q.forEach(([px, py, z, x], i) => {
    ctx.fillStyle = ctx.strokeStyle = x < 0 ? '#FF304F' : '#2563FF';
    ctx.globalAlpha = 0.25 + (z + 1) * 0.37;
    ctx.beginPath(); ctx.arc(px, py, 1 + (z + 1) * 1.1, 0, 7); ctx.fill();
    if (i % 9 === 0 && z > 0) {
      const n = q[(i + 21) % 420];
      ctx.globalAlpha = 0.25;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(n[0], n[1]); ctx.stroke();
    }
  });
  if (!still) requestAnimationFrame(draw);
}
draw();

// Contact form: validates, then opens a draft in the visitor's email app
const form = $('form');
form.addEventListener('submit', e => {
  e.preventDefault();
  const fields = [...form.querySelectorAll('input, textarea')];
  let ok = true;
  fields.forEach((f, i) => {
    const value = f.value.trim();
    let error = !value ? 'Please fill in this field.' : i === 1 && !/^\S+@\S+\.\S+$/.test(value) ? 'Enter a valid email address.' : '';
    f.parentElement.querySelector('small')?.remove();
    if (error) { f.insertAdjacentHTML('afterend', '<small role="alert">' + error + '</small>'); ok = false; }
    f.setAttribute('aria-invalid', !!error);
  });
  const note = form.querySelector('[aria-live]');
  note.textContent = '';
  if (!ok) return;
  const [name, email, subject, message] = fields.map(f => f.value);
  location.href = 'mailto:manikandans8728@gmail.com?subject=' + encodeURIComponent(subject) +
    '&body=' + encodeURIComponent(message + '\n\nFrom: ' + name + ' (' + email + ')');
  note.textContent = 'Your email app should open with this draft. Press Send there to deliver it.';
});
