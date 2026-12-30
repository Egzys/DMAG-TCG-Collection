const cardSlots = document.querySelectorAll('.card-slot');
const overlay = document.getElementById('card-overlay');
const stage = document.getElementById('card-stage');
const viewerImg = document.getElementById('viewer-img');

// Cadre 3D autour de l'image, avec les couches d'effet (créé ici : index.html ne change pas)
const viewerCard = document.createElement('div');
viewerCard.className = 'viewer-card';
viewerImg.classList.remove('viewer-card');
viewerImg.draggable = false;
stage.appendChild(viewerCard);
viewerCard.appendChild(viewerImg);
['sheen', 'foil', 'sparkles', 'glare'].forEach((nom) => {
    const couche = document.createElement('div');
    couche.className = nom;
    viewerCard.appendChild(couche);
});

// 18 à 34 : métallique, 35 à 51 : holographique
function getRarity(slot) {
    const n = Number(slot.dataset.card);
    if (n >= 35 && n <= 51) return 'ultra';
    if (n >= 18 && n <= 34) return 'rare';
    return 'common';
}

let maxTilt = 14;

function resetTilt() {
    viewerCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
    viewerCard.style.setProperty('--mx', '50%');
    viewerCard.style.setProperty('--my', '50%');
    viewerCard.classList.remove('playing');
}

let activeSlot = null;
let isOpen = false;

function getDelta(slot) {
    const slotRect = slot.getBoundingClientRect();
    const targetRect = viewerImg.getBoundingClientRect();

    const slotCx = slotRect.left + slotRect.width / 2;
    const slotCy = slotRect.top + slotRect.height / 2;
    const targetCx = window.innerWidth / 2;
    const targetCy = window.innerHeight / 2;

    const scale = targetRect.width
        ? slotRect.width / targetRect.width
        : 0.25;

    return {
        dx: slotCx - targetCx,
        dy: slotCy - targetCy,
        scale
    };
}

function openCard(slot) {
    const img = slot.querySelector('img');
    if (!img) return;

    activeSlot = slot;
    isOpen = true;

    viewerImg.src = img.currentSrc || img.src;
    viewerImg.alt = img.alt || '';
    const rarity = getRarity(slot);
    viewerCard.className = `viewer-card ${rarity}`;
    maxTilt = rarity === 'rare' ? 9 : 14;
    resetTilt();

    overlay.classList.add('active');

    // Attend que l'image ait ses dimensions affichées pour calculer le départ exact
    requestAnimationFrame(() => {
        const { dx, dy, scale } = getDelta(slot);

        stage.style.transition = 'none';
        stage.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
        slot.style.visibility = 'hidden';

        requestAnimationFrame(() => {
            stage.style.transition = 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)';
            stage.style.transform = 'translate(0px, 0px) scale(1)';
        });
    });
}

function closeCard() {
    if (!activeSlot || !isOpen) return;
    isOpen = false;

    const slotToRestore = activeSlot;
    activeSlot = null;

    resetTilt();

    const { dx, dy, scale } = getDelta(slotToRestore);

    stage.style.transition = 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)';
    stage.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
    overlay.classList.remove('active');

    setTimeout(() => {
        slotToRestore.style.visibility = 'visible';
        stage.style.transition = 'none';
        stage.style.transform = '';
    }, 360);
}

// Mouvement 3D et reflets (souris et doigt)
viewerCard.addEventListener('pointermove', (e) => {
    if (!isOpen) return;
    const rect = viewerCard.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    viewerCard.style.transform =
        `rotateX(${(0.5 - y) * maxTilt * 2}deg) rotateY(${(x - 0.5) * maxTilt * 2}deg)`;
    viewerCard.style.setProperty('--mx', `${x * 100}%`);
    viewerCard.style.setProperty('--my', `${y * 100}%`);
    viewerCard.style.setProperty('--halo', `${rect.width * 0.53}px`);
    viewerCard.classList.add('playing');
});

viewerCard.addEventListener('pointerleave', resetTilt);
viewerCard.addEventListener('pointercancel', resetTilt);

cardSlots.forEach((slot) => {
    slot.addEventListener('click', () => openCard(slot));
});

overlay.addEventListener('click', (e) => {
    if (!viewerCard.contains(e.target)) {
        closeCard();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCard();
});