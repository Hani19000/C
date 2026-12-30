const yes = document.getElementById('yes');
const no = document.getElementById('no');
const question = document.getElementById('question');
const love = document.getElementById('love');
const petals = document.getElementById('petals');

let scale = 1;
let lastDodge = 0;

const overlaps = (a, b) =>
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

// Le « Non » s'enfuit, le « Oui » grandit sans bouger
function dodge() {
    if (Date.now() - lastDodge < 250) return;
    lastDodge = Date.now();

    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const from = no.getBoundingClientRect();
    const w = no.offsetWidth;
    const h = no.offsetHeight;

    // Taille maximale du « Oui » pour rester entièrement à l'écran
    const y = yes.getBoundingClientRect();
    const cx = y.left + y.width / 2;
    const cy = y.top + y.height / 2;
    const max = Math.max(1, Math.min(2.4, (2 * Math.min(cx - 8, vw - cx - 8)) / yes.offsetWidth));
    scale = Math.min(max, scale + 0.2);
    yes.style.transform = `scale(${scale})`;

    const halfW = (yes.offsetWidth * scale) / 2 + 12;
    const halfH = (yes.offsetHeight * scale) / 2 + 12;
    const forbidden = [
        { left: cx - halfW, right: cx + halfW, top: cy - halfH, bottom: cy + halfH },
        document.querySelector('h1').getBoundingClientRect(),
        document.querySelector('.name').getBoundingClientRect(),
    ];

    const margin = 16;
    let x = margin;
    let top = vh - h - margin * 2; // position de secours
    for (let i = 0; i < 80; i++) {
        const tx = margin + Math.random() * (vw - w - margin * 2);
        const ty = margin * 2 + Math.random() * (vh - h - margin * 4);
        const box = { left: tx, right: tx + w, top: ty, bottom: ty + h };
        const farEnough = Math.hypot(tx - from.left, ty - from.top) > 110;
        if (farEnough && !forbidden.some((f) => overlaps(box, f))) {
            x = tx;
            top = ty;
            break;
        }
    }

    if (!no.classList.contains('runaway')) {
        no.style.left = `${from.left}px`;
        no.style.top = `${from.top}px`;
        no.classList.add('runaway');
        no.offsetWidth; // force le navigateur à prendre la position de départ
    }
    no.style.left = `${x}px`;
    no.style.top = `${top}px`;
}

no.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && dodge());
no.addEventListener('pointerdown', (e) => { e.preventDefault(); dodge(); });
// Empêche le « clic fantôme » sur mobile
no.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
no.addEventListener('click', dodge); // clavier

window.addEventListener('resize', () => {
    if (!no.classList.contains('runaway')) return;
    const maxX = document.documentElement.clientWidth - no.offsetWidth - 16;
    const maxY = window.innerHeight - no.offsetHeight - 16;
    no.style.left = `${Math.min(parseFloat(no.style.left), maxX)}px`;
    no.style.top = `${Math.min(parseFloat(no.style.top), maxY)}px`;
});

function rain(count) {
    for (let i = 0; i < count; i++) {
        const s = document.createElement('span');
        s.textContent = '❤';
        s.style.left = `${Math.random() * 100}%`;
        s.style.fontSize = `${0.7 + Math.random() * 1.4}rem`;
        s.style.animationDuration = `${6 + Math.random() * 7}s`;
        s.style.animationDelay = `${-Math.random() * 10}s`;
        petals.appendChild(s);
    }
}

yes.addEventListener('click', () => {
    if (Date.now() - lastDodge < 400) return;
    question.hidden = true;
    love.hidden = false;
    window.scrollTo(0, 0);
    rain(30);
    love.querySelector('.letter').focus({ preventScroll: true });
});

rain(10);

// Lettre : glisser ou utiliser les flèches
const pages = document.querySelector('.pages');
const dots = document.querySelector('.dots');
const prev = document.querySelector('.prev');
const next = document.querySelector('.next');

for (let i = 0; i < pages.children.length; i++) {
    dots.appendChild(document.createElement('span'));
}

function updatePager() {
    const i = Math.round(pages.scrollLeft / pages.clientWidth) || 0;
    [...dots.children].forEach((dot, n) => dot.classList.toggle('active', n === i));
    prev.disabled = i === 0;
    next.disabled = i === pages.children.length - 1;
}

prev.addEventListener('click', () => pages.scrollBy({ left: -pages.clientWidth }));
next.addEventListener('click', () => pages.scrollBy({ left: pages.clientWidth }));
pages.addEventListener('scroll', updatePager, { passive: true });
updatePager();