const cardSlots = document.querySelectorAll('.card-slot');
const overlay = document.getElementById('card-overlay');
const stage = document.getElementById('card-stage');
const viewerImg = document.getElementById('viewer-img');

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
    viewerImg.style.transform = 'rotateX(0deg) rotateY(0deg)';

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

    viewerImg.style.transition = 'transform 0.2s ease-out';
    viewerImg.style.transform = 'rotateX(0deg) rotateY(0deg)';

    const { dx, dy, scale } = getDelta(slotToRestore);

    stage.style.transition = 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)';
    stage.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
    overlay.classList.remove('active');

    setTimeout(() => {
        slotToRestore.style.visibility = 'visible';
        stage.style.transition = 'none';
        stage.style.transform = '';
        viewerImg.style.transition = 'transform 0.12s ease-out';
    }, 360);
}

// Mouvement 3D de l'image au curseur
viewerImg.addEventListener('mousemove', (e) => {
    if (!isOpen) return;
    const rect = viewerImg.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * 28;
    const rotateX = (0.5 - py) * 28;

    viewerImg.style.transition = 'transform 0.08s ease-out';
    viewerImg.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
});

viewerImg.addEventListener('mouseleave', () => {
    viewerImg.style.transition = 'transform 0.25s ease-out';
    viewerImg.style.transform = 'rotateX(0deg) rotateY(0deg)';
});

cardSlots.forEach((slot) => {
    slot.addEventListener('click', () => openCard(slot));
});

overlay.addEventListener('click', (e) => {
    if (e.target !== viewerImg) {
        closeCard();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCard();
});