import {
    applyGlobalTheme,
    resetGlobalTheme,
    setActiveNav,
    resetActiveNav
} from './serviceTheme.js';

export function initCards() {
    const container = document.querySelector('.services-cards');
    const servicesHeader = document.querySelector('#servicesHeader');
    const containerServices = document.querySelector('.container-services');
    const navLinks = document.querySelectorAll('.header__link[data-service]');

    if (!container) return;

    const cards = Array.from(container.querySelectorAll('.card'));

    cards.forEach(card => {
        if (card.dataset.color) {
            card.style.setProperty('--card-color', card.dataset.color);
        }
    });

    let activeCard = null;
    let isAnimating = false;

    const FADE_DURATION = 500;
    const EXPAND_DELAY = 200;

    container.addEventListener('click', async (e) => {
        const card = e.target.closest('.card');
        if (!card) return;
        if (isAnimating) return;

        isAnimating = true;

        try {
            if (card === activeCard) {
                await closeAll();
            } else if (activeCard) {
                await switchCard(card);
            } else {
                await open(card);
            }
        } finally {
            isAnimating = false;
        }
    });

    navLinks.forEach(link => {
        link.addEventListener('click', async (e) => {
            e.preventDefault();
            if (isAnimating) return;

            const serviceKey = link.dataset.service;
            const target = cards.find(c => c.dataset.service === serviceKey);
            if (!target) return;

            if (target === activeCard) return;

            isAnimating = true;

            try {
                if (activeCard) {
                    await switchCard(target);
                } else {
                    await open(target);
                }
            } finally {
                isAnimating = false;
            }
        });
    });

    async function open(target) {
        activeCard = target;

        // Фаза 1: hero и описание карточек исчезают
        if (servicesHeader) servicesHeader.classList.add('is-collapsed');
        if (containerServices) containerServices.classList.add('is-expanded');

        target.classList.add('is-opening');

        cards.forEach(card => {
            if (card !== target) {
                card.classList.add('fading-out');
            }
        });

        await wait(FADE_DURATION);

        // Фаза 2: скрываем остальные карточки, расширяем выбранную
        cards.forEach(card => {
            if (card !== target) {
                card.classList.add('hidden');
            }
        });

        target.classList.remove('is-opening');
        target.classList.add('active');

        applyColor(target);
        updateIcons(target);
        applyGlobalTheme(target.dataset.color);
        setActiveNav(target.dataset.service);

        // Фаза 3: detail-контент появляется (CSS transition-delay)
        await wait(EXPAND_DELAY);
    }

    async function switchCard(target) {
        const prev = activeCard;
        activeCard = target;

        prev.classList.remove('active');
        prev.classList.add('fading-out');

        await wait(FADE_DURATION / 2);

        prev.classList.add('hidden');
        prev.classList.remove('fading-out');
        resetCard(prev);

        target.classList.remove('hidden', 'fading-out');
        target.classList.add('is-opening');

        await nextFrame();

        target.classList.remove('is-opening');
        target.classList.add('active');

        applyColor(target);
        updateIcons(target);
        applyGlobalTheme(target.dataset.color);
        setActiveNav(target.dataset.service);
    }

    async function closeAll() {
        activeCard = null;

        cards.forEach(card => {
            card.classList.remove('active', 'hidden', 'is-opening');
        });

        if (servicesHeader) servicesHeader.classList.remove('is-collapsed');
        if (containerServices) containerServices.classList.remove('is-expanded');

        await nextFrame();

        cards.forEach(card => {
            card.classList.remove('fading-out');
        });

        resetIcons();
        resetGlobalTheme();
        resetActiveNav();
        cards.forEach(resetCard);
    }

    function applyColor(card) {
        card.style.setProperty('--card-color', card.dataset.color);
    }

    function resetCard(card) {
        if (card.dataset.color) {
            card.style.setProperty('--card-color', card.dataset.color);
        } else {
            card.style.removeProperty('--card-color');
        }
    }

    function updateIcons(active) {
        cards.forEach(card => {
            const img = card.querySelector('.ic-card');
            if (!img || !img.dataset.active || !img.dataset.default) return;

            img.src = card === active
                ? img.dataset.active
                : img.dataset.default;
        });
    }

    function resetIcons() {
        cards.forEach(card => {
            const img = card.querySelector('.ic-card');
            if (!img || !img.dataset.default) return;
            img.src = img.dataset.default;
        });
    }

    function wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function nextFrame() {
        return new Promise(resolve => requestAnimationFrame(resolve));
    }
}
