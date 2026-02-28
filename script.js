// const menuBtn = document.getElementById('menuBtn');
// const navLinks = document.getElementById('navLinks');

// menuBtn.addEventListener('click', () => {
//     navLinks.classList.toggle('active');
// });

// document.querySelectorAll('.nav-links li a').forEach(link => {
//     link.addEventListener('click', () => {
//         navLinks.classList.remove('active');
//     });
// });


// function toggleItems(){
//     var items =document.getElementById("shiv");
//     items.classList.toggle("show");
// } 
 





// const slider = document.getElementById("slider");
//         let isDown = false, startX, scrollLeft, animationFrame, speed = 0.5;

//         const step = () => {
//             if (!isDown) {
//                 slider.scrollLeft += speed;
//                 const max = slider.scrollWidth - slider.clientWidth;
//                 if (slider.scrollLeft >= max - 1) slider.scrollLeft = 0;
//             }
//             animationFrame = requestAnimationFrame(step);
//         };

//         slider.addEventListener("mousedown", e => {
//             isDown = true; startX = e.pageX - slider.offsetLeft; scrollLeft = slider.scrollLeft;
//             slider.style.cursor = "grabbing";
//         });
//         window.addEventListener("mouseup", () => { isDown = false; slider.style.cursor = "pointer"; });
//         slider.addEventListener("mousemove", e => {
//             if (!isDown) return;
//             const x = e.pageX - slider.offsetLeft;
//             slider.scrollLeft = scrollLeft - (x - startX) * 2;
//         });
        
//         animationFrame = requestAnimationFrame(step);














// ── Nav ────────────────────────────────────────────────────────────────────
const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');
menuBtn.addEventListener('click', () => navLinks.classList.toggle('active'));
document.querySelectorAll('.nav-links li a').forEach(a =>
    a.addEventListener('click', () => navLinks.classList.remove('active'))
);

// ── Manual sliders (drag only, no auto-scroll) ─────────────────────────────
document.querySelectorAll('.slider').forEach(el => {
    let down = false, startX, startScroll;

    el.addEventListener('mousedown', e => {
        if (e.target.closest('img')) return;
        down = true; startX = e.pageX; startScroll = el.scrollLeft;
        el.style.cursor = 'grabbing'; e.preventDefault();
    });
    window.addEventListener('mouseup', () => { down = false; el.style.cursor = 'grab'; });
    el.addEventListener('mousemove', e => {
        if (!down) return;
        el.scrollLeft = startScroll - (e.pageX - startX) * 1.6;
    });

    // Touch
    let tx, ts;
    el.addEventListener('touchstart', e => { tx = e.touches[0].pageX; ts = el.scrollLeft; }, { passive: true });
    el.addEventListener('touchmove',  e => { el.scrollLeft = ts - (e.touches[0].pageX - tx); }, { passive: true });
});

// ── Gallery / Lightbox ─────────────────────────────────────────────────────
const galleries = {
    design:        { title: 'Draft & Design Gallery',       images: ['004979adf5a07867fa246e6f0d0ae039.jpg','004979adf5a07867fa246e6f0d0ae039.jpg','004979adf5a07867fa246e6f0d0ae039.jpg','004979adf5a07867fa246e6f0d0ae039.jpg'] },
    construction:  { title: 'Construction Gallery',         images: ['004979adf5a07867fa246e6f0d0ae039.jpg','004979adf5a07867fa246e6f0d0ae039.jpg','004979adf5a07867fa246e6f0d0ae039.jpg','004979adf5a07867fa246e6f0d0ae039.jpg'] },
    calculations:  { title: 'Estimation & Costing Gallery', images: ['004979adf5a07867fa246e6f0d0ae039.jpg','004979adf5a07867fa246e6f0d0ae039.jpg','004979adf5a07867fa246e6f0d0ae039.jpg','004979adf5a07867fa246e6f0d0ae039.jpg'] }
};

let cur = null, idx = 0;
const lb     = document.getElementById('lightbox');
const lbImg  = document.getElementById('lightboxImg');
const lbDots = document.getElementById('lightboxDots');
const lbTitle= document.getElementById('lightboxTitle');

function openGallery(key) {
    cur = galleries[key]; idx = 0;
    lbTitle.textContent = cur.title;
    lbDots.innerHTML = '';
    cur.images.forEach((_, i) => {
        const d = document.createElement('span');
        d.className = 'lb-dot' + (i === 0 ? ' active' : '');
        d.onclick = () => { idx = i; show(); };
        lbDots.appendChild(d);
    });
    show();
    lb.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function show() {
    lbImg.style.opacity = 0;
    setTimeout(() => { lbImg.src = cur.images[idx]; lbImg.style.opacity = 1; }, 130);
    document.querySelectorAll('.lb-dot').forEach((d, i) => d.classList.toggle('active', i === idx));
}

function slide(dir) { idx = (idx + dir + cur.images.length) % cur.images.length; show(); }

function closeLightbox() { lb.classList.remove('active'); document.body.style.overflow = ''; }

document.getElementById('lightboxClose').onclick   = closeLightbox;
document.getElementById('lightboxOverlay').onclick  = closeLightbox;
document.getElementById('lightboxPrev').onclick     = () => slide(-1);
document.getElementById('lightboxNext').onclick     = () => slide(1);
document.addEventListener('keydown', e => {
    if (!lb.classList.contains('active')) return;
    if (e.key === 'ArrowLeft')  slide(-1);
    if (e.key === 'ArrowRight') slide(1);
    if (e.key === 'Escape')     closeLightbox();
});

// Touch swipe inside lightbox
let lbSX = 0;
document.querySelector('.lightbox-box').addEventListener('touchstart', e => lbSX = e.touches[0].clientX, { passive: true });
document.querySelector('.lightbox-box').addEventListener('touchend',   e => { const dx = lbSX - e.changedTouches[0].clientX; if (Math.abs(dx) > 40) slide(dx > 0 ? 1 : -1); });

// Single click/tap on card opens gallery
[['card-design','design'],['card-construction','construction'],['card-calculations','calculations']].forEach(([id, key]) => {
    const card = document.getElementById(id);
    card.addEventListener('click', e => { if (!e.target.closest('.gallery-wrapper')) openGallery(key); });
    // Mobile single tap
    let moved = false;
    card.addEventListener('touchstart', () => moved = false, { passive: true });
    card.addEventListener('touchmove',  () => moved = true,  { passive: true });
    card.addEventListener('touchend', e => { if (!moved && !e.target.closest('.gallery-wrapper')) openGallery(key); });
});

// ── Services canvas background ─────────────────────────────────────────────
const canvas = document.getElementById('buildingCanvas');
const ctx    = canvas.getContext('2d');

function resize() {
    const s = document.getElementById('services');
    canvas.width  = s.offsetWidth;
    canvas.height = s.offsetHeight;
}
resize();
window.addEventListener('resize', resize);

let t = 0;
function draw() {
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Transparent — let the global .const-bg show through
    ctx.clearRect(0, 0, W, H);

    // Blueprint grid only
    ctx.strokeStyle = `rgba(0,180,220,${0.05 + Math.sin(t * 0.01) * 0.02})`;
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += 50) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for (let y = 0; y < H; y += 50) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

   
}



