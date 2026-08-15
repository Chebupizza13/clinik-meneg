/**
 * Комета и синхронизация цвета формы с активной услугой.
 * Цвет управляется централизованно через serviceTheme.js.
 */
export function initContactForm() {
    const section = document.querySelector('.contact-section');
    const cardsContainer = document.querySelector('.services-cards');

    if (!section) return;

    if (cardsContainer) {
        const cards = Array.from(cardsContainer.querySelectorAll('.card'));

        const observer = new MutationObserver(() => {
            const active = cards.find(c => c.classList.contains('active'));
            if (active) {
                section.style.setProperty('--theme-color', active.dataset.color);
            } else {
                section.style.removeProperty('--theme-color');
            }
        });

        observer.observe(cardsContainer, {
            attributes: true,
            subtree: true,
            attributeFilter: ['class']
        });
    }
}
