import { TEST_CASE_DATA, SERVICE_KEYS, CASES_COUNT } from './testCaseData.js';
import { applyGlobalTheme } from './serviceTheme.js';

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const TRANSITION_MS = 550;
const WHEEL_THRESHOLD = 45;
const TOUCH_THRESHOLD = 40;

/** Центральная зона viewport для активации scroll-lock */
const ZONE_CENTER_RATIO = 0.42;
const ZONE_TOLERANCE_RATIO = 0.18;
const ZONE_HYSTERESIS = 60;

export function initTestCase() {
    const root = document.querySelector('.test-case');
    const cardsContainer = document.querySelector('.services-cards');

    if (!root || !cardsContainer) return;

    const cards = Array.from(cardsContainer.querySelectorAll('.card'));

    let activeService = null;
    let activeColor = null;
    let currentIndex = 0;
    let isTransitioning = false;
    let isScrollZone = false;
    let wheelAccum = 0;
    let touchStartY = 0;

    buildMarkup(root);

    const panel = root.querySelector('.test-case__panel');
    const progressFill = root.querySelector('.test-case__progress-fill');
    const progressTicks = root.querySelectorAll('.test-case__tick');
    const tagEl = root.querySelector('.test-case__tag');
    const titleEl = root.querySelector('.test-case__title');
    const descEl = root.querySelector('.test-case__description');
    const mediaEl = root.querySelector('.test-case__media');

    watchActiveCard(cardsContainer, cards);
    bindScrollHandlers();

    function buildMarkup(container) {
        container.innerHTML = `
            <div class="test-case__panel" aria-hidden="true">
                <div class="test-case__progress">
                    <span class="test-case__progress-num test-case__progress-num--top">01</span>
                    <div class="test-case__progress-track">
                        <div class="test-case__progress-line"></div>
                        <div class="test-case__progress-fill"></div>
                        ${Array.from({ length: CASES_COUNT }, (_, i) =>
                            `<span class="test-case__tick" data-index="${i}"></span>`
                        ).join('')}
                    </div>
                    <span class="test-case__progress-num test-case__progress-num--bottom">08</span>
                </div>

                <div class="test-case__body">
                    <div class="test-case__content">
                        <span class="test-case__tag"></span>
                        <h3 class="test-case__title"></h3>
                        <p class="test-case__description"></p>
                        <a href="#" class="test-case__cta">
                            <span class="test-case__cta-icon">+</span>
                            <span class="test-case__cta-text">ВСЕ КЕЙСЫ</span>
                        </a>
                    </div>

                    <div class="test-case__media">
                        <div class="test-case__media-inner"></div>
                    </div>
                </div>
            </div>
        `;
    }

    function watchActiveCard(container, cardList) {
        const observer = new MutationObserver(() => {
            const activeCard = cardList.find(c => c.classList.contains('active'));

            if (activeCard) {
                const idx = cardList.indexOf(activeCard);
                const service = SERVICE_KEYS[idx];
                if (service && service !== activeService) {
                    showForService(service, activeCard.dataset.color);
                }
            } else if (activeService) {
                hideTestCase();
            }
        });

        observer.observe(container, {
            attributes: true,
            subtree: true,
            attributeFilter: ['class']
        });
    }

    /**
     * Проверяет, находится ли блок portfolio в центральной зоне viewport.
     * Использует hysteresis для предотвращения flickering.
     */
    function updateScrollZone() {
        if (!activeService) {
            isScrollZone = false;
            return;
        }

        const rect = root.getBoundingClientRect();
        const vh = window.innerHeight;
        const blockCenter = rect.top + rect.height * 0.5;
        const optimalY = vh * ZONE_CENTER_RATIO;
        const tolerance = vh * ZONE_TOLERANCE_RATIO;
        const distance = Math.abs(blockCenter - optimalY);

        const blockVisible = rect.top < vh * 0.75 && rect.bottom > vh * 0.25;
        const inOptimalZone = blockVisible && distance < tolerance;

        if (!isScrollZone) {
            if (inOptimalZone && rect.top < vh * 0.55) {
                isScrollZone = true;
            }
        } else {
            if (distance > tolerance + ZONE_HYSTERESIS || rect.top > vh * 0.7) {
                isScrollZone = false;
            }
        }
    }

    function bindScrollHandlers() {
        window.addEventListener('scroll', updateScrollZone, { passive: true });
        window.addEventListener('resize', updateScrollZone, { passive: true });
        window.addEventListener('wheel', onWheel, { passive: false });
        root.addEventListener('touchstart', onTouchStart, { passive: true });
        root.addEventListener('touchmove', onTouchMove, { passive: false });
    }

    function onWheel(e) {
        updateScrollZone();

        if (!activeService || !isScrollZone) return;

        if (isTransitioning) {
            e.preventDefault();
            return;
        }

        wheelAccum += e.deltaY;

        if (Math.abs(wheelAccum) < WHEEL_THRESHOLD) {
            if (shouldCaptureWheel(e.deltaY)) e.preventDefault();
            return;
        }

        const direction = wheelAccum > 0 ? 1 : -1;
        wheelAccum = 0;

        if (direction > 0) {
            if (currentIndex < CASES_COUNT - 1) {
                e.preventDefault();
                goToCase(currentIndex + 1);
            } else {
                releaseScroll('down');
            }
        } else {
            if (currentIndex > 0) {
                e.preventDefault();
                goToCase(currentIndex - 1);
            } else {
                releaseScroll('up');
            }
        }
    }

    function shouldCaptureWheel(deltaY) {
        if (deltaY > 0 && currentIndex < CASES_COUNT - 1) return true;
        if (deltaY < 0 && currentIndex > 0) return true;
        return isScrollZone;
    }

    function onTouchStart(e) {
        touchStartY = e.touches[0].clientY;
    }

    function onTouchMove(e) {
        updateScrollZone();

        if (!activeService || !isScrollZone || isTransitioning) return;

        const delta = touchStartY - e.touches[0].clientY;

        if (Math.abs(delta) < TOUCH_THRESHOLD) {
            if (shouldCaptureWheel(delta)) e.preventDefault();
            return;
        }

        touchStartY = e.touches[0].clientY;

        if (delta > 0) {
            if (currentIndex < CASES_COUNT - 1) {
                e.preventDefault();
                goToCase(currentIndex + 1);
            } else {
                releaseScroll('down');
            }
        } else {
            if (currentIndex > 0) {
                e.preventDefault();
                goToCase(currentIndex - 1);
            } else {
                releaseScroll('up');
            }
        }
    }

    function releaseScroll(direction) {
        isScrollZone = false;
        wheelAccum = 0;

        requestAnimationFrame(() => {
            const offset = direction === 'down' ? 80 : -80;
            window.scrollBy({ top: offset, behavior: 'smooth' });

            setTimeout(() => {
                updateScrollZone();
            }, 700);
        });
    }

    async function showForService(service, color) {
        activeService = service;
        activeColor = color;
        currentIndex = 0;

        applyTheme(color);
        renderCase(0, false);

        root.classList.add('test-case--visible');
        panel.setAttribute('aria-hidden', 'false');

        panel.style.transition = `opacity 0.9s ${EASE}, transform 0.9s ${EASE}, filter 0.9s ease`;
        panel.style.opacity = '0';
        panel.style.transform = 'translateY(40px) scale(0.96)';
        panel.style.filter = 'blur(12px)';

        await nextFrame();

        panel.style.opacity = '1';
        panel.style.transform = 'translateY(0) scale(1)';
        panel.style.filter = 'blur(0)';

        updateScrollZone();
    }

    function hideTestCase() {
        activeService = null;
        activeColor = null;
        currentIndex = 0;
        isScrollZone = false;
        wheelAccum = 0;

        root.classList.remove('test-case--visible');
        panel.setAttribute('aria-hidden', 'true');

        panel.style.opacity = '0';
        panel.style.transform = 'translateY(30px) scale(0.97)';
        panel.style.filter = 'blur(8px)';
    }

    async function goToCase(index) {
        if (isTransitioning || index === currentIndex || !activeService) return;

        isTransitioning = true;

        const content = root.querySelector('.test-case__content');
        content.classList.add('is-exiting');
        mediaEl.classList.add('is-exiting');

        await wait(TRANSITION_MS);

        renderCase(index, true);
        currentIndex = index;
        updateProgress(index);

        content.classList.remove('is-exiting');
        content.classList.add('is-entering');
        mediaEl.classList.remove('is-exiting');
        mediaEl.classList.add('is-entering');

        await wait(TRANSITION_MS);

        content.classList.remove('is-entering');
        mediaEl.classList.remove('is-entering');

        isTransitioning = false;
    }

    function renderCase(index, animate) {
        const data = TEST_CASE_DATA[activeService];
        const caseItem = data.cases[index];

        tagEl.textContent = `[ ${data.tag} ]`;

        titleEl.innerHTML = caseItem.title
            .map((line, i) => {
                const isAccent = i >= caseItem.accentFrom;
                return `<span class="test-case__title-line${isAccent ? ' test-case__title-line--accent' : ''}">${line}</span>`;
            })
            .join('');

        descEl.textContent = caseItem.description;

        const label = String(index + 1).padStart(2, '0');
        const mediaInner = root.querySelector('.test-case__media-inner');
        mediaInner.innerHTML = `
            <div class="test-case__placeholder" aria-label="Кейс ${label}">
                <span class="test-case__placeholder-num">${label}</span>
            </div>
        `;

        if (!animate) updateProgress(index);
    }

    function updateProgress(index) {
        const ratio = index / (CASES_COUNT - 1);
        progressFill.style.height = `${ratio * 100}%`;

        progressTicks.forEach((tick, i) => {
            tick.classList.toggle('is-active', i <= index);
        });
    }

    function applyTheme(color) {
        root.style.setProperty('--tc-color', color);
        applyGlobalTheme(color);
    }

    function wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function nextFrame() {
        return new Promise(resolve => requestAnimationFrame(resolve));
    }
}
