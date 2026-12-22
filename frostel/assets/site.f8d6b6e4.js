const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const press = (list, on) => list.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));
/** Runs fn at most once per frame. */
const perFrame = (fn) => { let id = 0; return () => { id ||= requestAnimationFrame(() => { id = 0; fn(); }); }; };
/** Calls fn(true / false) as el enters and leaves the screen. */
const whenSeen = (el, fn, margin = '0px') => new IntersectionObserver((es) => fn(es.at(-1).isIntersecting), { rootMargin: margin }).observe(el);
const menu = $('.menu'), burger = $('.burger');
const openMenu = (on) => { menu.classList.toggle('is-open', on); burger.setAttribute('aria-expanded', String(on)); };
burger.addEventListener('click', () => openMenu(!menu.classList.contains('is-open')));
menu.addEventListener('click', () => openMenu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { openMenu(false); burger.focus(); } });
const hero = $('.hero');
if (hero) {
const top = $('.top'), stage = $('.hero-stage');
requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-in')));
let heroSeen = true;
const onScroll = perFrame(() => {
const end = hero.offsetHeight - 70;
top.classList.toggle('is-dark', scrollY < end);
if (heroSeen && !calm.matches) stage.style.setProperty('--p', Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * 0.6))).toFixed(3));
});
whenSeen(hero, (on) => { heroSeen = on; });
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const glide = (el) => {
let x = 0, y = 0, tx = 0, ty = 0, id = 0;
const step = () => {
x += (tx - x) * 0.12; y += (ty - y) * 0.12;
el.style.setProperty('--mx', x.toFixed(3)); el.style.setProperty('--my', y.toFixed(3));
id = Math.abs(tx - x) + Math.abs(ty - y) > 0.004 ? requestAnimationFrame(step) : 0;
};
return (nx, ny) => { if (calm.matches) return; tx = Math.max(-1, Math.min(1, nx)); ty = Math.max(-1, Math.min(1, ny)); id ||= requestAnimationFrame(step); };
};
const heroTo = glide(stage);
hero.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') heroTo(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); });
const phone = $('.places-phone'), track = $('.track'), blur = $('.wp-blur', phone), chrome = $('.chrome', phone), places = $$('.place-list button');
const PAGE = { side: 0, home: 1, folder: 2, library: 3, search: 1, edit: 1 }, NAMES = ['side', 'home', 'folder', 'library'];
let over = '', steering = 0;
const showOver = (name) => {
over = name;
$$('.over', phone).forEach((o) => { const on = o.dataset.over === name; o.classList.toggle('is-on', on); o.inert = !on; });
track.inert = !!name; chrome.inert = !!name;
};
const paint = () => {
const at = track.scrollLeft / track.clientWidth, side = Math.max(0, 1 - at, at - 2);
blur.style.opacity = Math.min(1, side); chrome.style.opacity = Math.max(0, 1 - side * 1.6); chrome.style.visibility = side > 0.62 ? 'hidden' : '';
return at;
};
const go = (page, smooth = true) => track.scrollTo({ left: page * track.clientWidth, behavior: smooth && !calm.matches ? 'smooth' : 'instant' });
const settle = () => { const at = Math.round(track.scrollLeft / track.clientWidth); if (!over && performance.now() > steering) press(places, places.find((b) => b.dataset.place === NAMES[at])); };
track.addEventListener('scroll', perFrame(() => { paint(); settle(); }), { passive: true });
const openPlace = (name) => {
showOver(''); steering = performance.now() + 900;
press(places, places.find((b) => b.dataset.place === name)); go(PAGE[name]);
if (name === 'folder' || name === 'search' || name === 'edit') setTimeout(() => showOver(name), Math.round(track.scrollLeft / track.clientWidth) === PAGE[name] || calm.matches ? 0 : 480);
};
places.forEach((b) => b.addEventListener('click', () => openPlace(b.dataset.place)));
$('.hot-folder').addEventListener('click', () => openPlace('folder'));
$('.hot-search').addEventListener('click', () => openPlace('search'));
$$('.over', phone).forEach((o) => o.addEventListener('click', () => { showOver(''); steering = 0; settle(); }));
new ResizeObserver(() => { go(PAGE[places.find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.place ?? 'home'], false); paint(); }).observe(track);
let drag = null;
track.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && !e.target.closest('.hot')) drag = { x: e.clientX, left: track.scrollLeft, page: Math.round(track.scrollLeft / track.clientWidth) }; });
addEventListener('pointermove', (e) => { if (!drag) return; track.classList.add('is-drag'); track.scrollLeft = drag.left - (e.clientX - drag.x); });
addEventListener('pointerup', (e) => {
if (!drag) return;
const d = e.clientX - drag.x, page = Math.max(0, Math.min(3, drag.page + (Math.abs(d) > 45 ? -Math.sign(d) : 0)));
drag = null; go(page); setTimeout(() => track.classList.remove('is-drag'), 420);
});
const controls = $('.controls'), note = $('.note'), player = $('.player');
const say = (el) => { if (el.dataset.note) note.textContent = el.dataset.note; };
$$('.panel .ctl').forEach((b) => b.addEventListener('click', () => {
if (b.classList.contains('play')) { const on = player.dataset.playing !== 'true'; player.dataset.playing = String(on); b.setAttribute('aria-label', on ? 'Pause' : 'Play'); }
else if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
say(b);
}));
$$('.panel .slider').forEach((box) => {
const input = $('input', box), sun = box.classList.contains('a-sun');
const show = () => { box.style.setProperty('--v', `${input.value}%`); if (sun) controls.style.setProperty('--sun', input.value / 100); };
input.addEventListener('input', () => { show(); say(input); }); show();
let from = null;
box.addEventListener('pointerdown', (e) => { from = { y: e.clientY, v: +input.value }; box.setPointerCapture(e.pointerId); input.focus({ preventScroll: true }); e.preventDefault(); });
box.addEventListener('pointermove', (e) => { if (!from) return; input.value = from.v + (from.y - e.clientY) / box.clientHeight * 100; show(); say(input); });
const end = () => { from = null; };
box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
box.addEventListener('click', (e) => e.preventDefault());
});
whenSeen(controls, (on) => { if (!on) { player.dataset.playing = 'false'; $('.play').setAttribute('aria-label', 'Play'); } });
const walls = $('.walls'), buttons = $$('.strip button'), frames = [$('.walls-bg'), $('.wp-move')];
const wallTo = glide(walls);
let wallsSeen = false, last = '';
const pick = async (b) => {
const id = last = b.dataset.wall, src = $('img', b).src.replace('-s.webp', '.webp');
press(buttons, b); $('.wall-name').textContent = b.getAttribute('aria-label');
const probe = new Image(); probe.src = src; await probe.decode().catch(() => {});
if (last !== id) return;
const r = b.getBoundingClientRect(); walls.style.setProperty('--bx', `${(r.left + r.width / 2) / innerWidth * 100}%`);
walls.dataset.tone = b.dataset.tone;
for (const f of frames) {
while (f.children.length > 1) f.firstElementChild.remove();
const next = f.firstElementChild.cloneNode(); next.src = src; next.loading = 'eager'; f.append(next);
next.addEventListener('animationend', () => { while (f.firstElementChild !== next && next.isConnected) f.firstElementChild.remove(); });
if (calm.matches) f.firstElementChild.remove();
}
};
buttons.forEach((b) => b.addEventListener('click', () => pick(b)));
$$('input[name=move]').forEach((r) => r.addEventListener('change', () => walls.style.setProperty('--amp', [0, 6, 14, 24][r.value])));
walls.addEventListener('pointermove', (e) => { const r = walls.getBoundingClientRect(); wallTo((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
let rest = null;
const tilt = (e) => {
if (e.gamma == null || e.beta == null) return;
rest ??= [e.gamma, e.beta];
wallTo((e.gamma - rest[0]) / 18, (e.beta - rest[1]) / 18);
};
whenSeen(walls, (on) => {
if (on === wallsSeen) return;
wallsSeen = on; rest = null;
const canAsk = typeof DeviceOrientationEvent !== 'undefined' && !DeviceOrientationEvent.requestPermission && matchMedia('(hover: none)').matches;
if (canAsk && !calm.matches) (on ? addEventListener : removeEventListener)('deviceorientation', tilt);
});
const stack = $('.stack');
$('#stack-next').addEventListener('click', () => { const n = Math.round(stack.scrollTop / stack.clientHeight) + 1; stack.scrollTo({ top: (n % stack.children.length) * stack.clientHeight, behavior: calm.matches ? 'instant' : 'smooth' }); });
const themes = $('.themes'), themeButtons = $$('.theme-list button'), blades = $$('.blade');
const theme = (n) => {
const i = (n + blades.length) % blades.length, id = blades[i].dataset.shot;
press(themeButtons, themeButtons[i]); themes.dataset.theme = id;
blades.forEach((b, k) => { let d = k - i; if (d > 2) d -= 4; if (d < -1) d += 4; b.style.setProperty('--d', d); });
$$('[data-shot]', themes).forEach((s) => s.classList.toggle('is-on', s.dataset.shot === id));
};
const shown = () => blades.findIndex((b) => b.classList.contains('is-on'));
themeButtons.forEach((b, i) => b.addEventListener('click', () => theme(i)));
blades.forEach((b, i) => b.addEventListener('click', () => theme(i)));
let grab = null;
$('.fan').addEventListener('pointerdown', (e) => { grab = e.clientX; });
addEventListener('pointerup', (e) => { if (grab !== null && Math.abs(e.clientX - grab) > 40) theme(shown() - Math.sign(e.clientX - grab)); grab = null; });
theme(0);
const live = $('.live'), skies = $$('canvas.sky', live), hour = $('.hour input'), clock = $('.hour output');
const sheet = new Image(), FW = 206, FH = 440;
const paintSky = perFrame(() => {
if (!sheet.naturalWidth) return;
const t = +hour.value, a = Math.floor(t), b = (a + 1) % 48;
for (const c of skies) {
const g = c.getContext('2d');
g.globalAlpha = 1; g.drawImage(sheet, (a % 8) * FW, Math.floor(a / 8) * FH, FW, FH, 0, 0, FW, FH);
g.globalAlpha = t - a; g.drawImage(sheet, (b % 8) * FW, Math.floor(b / 8) * FH, FW, FH, 0, 0, FW, FH);
}
const m = Math.round(t * 30 / 5) * 5 % 1440, h = Math.floor(m / 60);
clock.textContent = `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; hour.setAttribute('aria-valuetext', clock.textContent);
});
sheet.onload = paintSky;
hour.addEventListener('input', paintSky);
whenSeen(live, (on) => { if (on && !sheet.src) sheet.src = skies[0].dataset.sheet; }, '800px');
const icons = $('.icons');
$$('input[name=icons]').forEach((r) => r.addEventListener('change', () => {
icons.dataset.icons = r.value; $('#hue').disabled = r.value !== 'tinted';
$$('[data-icon]', icons).forEach((i) => i.classList.toggle('is-on', i.dataset.icon === r.value));
}));
$('#hue').disabled = true;
$('#hue').addEventListener('input', (e) => icons.style.setProperty('--hue', `${e.target.value - 265}deg`));
}
if (!navigator.connection?.saveData) addEventListener('scroll', () => $$('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }), { once: true, passive: true });
