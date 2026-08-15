/**
 * Единый источник accent-цветов для услуг.
 * Используется во всех модулях: services, testCase, contactForm, header.
 */
export const SERVICE_THEME = {
    design: {
        key: 'design',
        accent: '#ff6a00',
        glow: 'rgba(255, 106, 0, 0.45)',
        label: 'DESIGN'
    },
    web: {
        key: 'web',
        accent: '#a855f7',
        glow: 'rgba(168, 85, 247, 0.45)',
        label: 'WEB'
    },
    production: {
        key: 'production',
        accent: '#d4ff00',
        glow: 'rgba(212, 255, 0, 0.35)',
        label: 'PRODUCTION'
    }
};

export const SERVICE_ORDER = ['design', 'web', 'production'];

export function getThemeByIndex(index) {
    const key = SERVICE_ORDER[index];
    return key ? SERVICE_THEME[key] : null;
}

export function getThemeByKey(key) {
    return SERVICE_THEME[key] || null;
}

/**
 * Применяет accent-цвет ко всем связанным элементам интерфейса.
 */
export function applyGlobalTheme(color) {
    const root = document.documentElement;
    root.style.setProperty('--accent-color', color);
    root.style.setProperty('--glow-color', color);

    const mars = document.querySelector('.mars');
    const button = document.querySelector('.button--primary');
    const contactSection = document.querySelector('.contact-section');

    if (mars) mars.style.setProperty('--glow-color', color);
    if (button) button.style.setProperty('--btn-color', color);
    if (contactSection) contactSection.style.setProperty('--theme-color', color);
}

export function resetGlobalTheme() {
    const root = document.documentElement;
    root.style.removeProperty('--accent-color');
    root.style.removeProperty('--glow-color');

    const mars = document.querySelector('.mars');
    const button = document.querySelector('.button--primary');
    const contactSection = document.querySelector('.contact-section');

    if (mars) mars.style.removeProperty('--glow-color');
    if (button) button.style.removeProperty('--btn-color');
    if (contactSection) contactSection.style.removeProperty('--theme-color');
}

export function setActiveNav(serviceKey) {
    const links = document.querySelectorAll('.header__link[data-service]');
    links.forEach(link => {
        const isActive = link.dataset.service === serviceKey;
        link.classList.toggle('header__link--active', isActive);
        link.setAttribute('aria-current', isActive ? 'true' : 'false');
    });
}

export function resetActiveNav() {
    setActiveNav(null);
}
