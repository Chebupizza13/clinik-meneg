import { initCards } from './modules/services.js';
import { initTestCase } from './modules/testCase.js';
import { initContactForm } from './modules/contactForm.js';

document.addEventListener('DOMContentLoaded', () => {
    initCards();
    initTestCase();
    initContactForm();
});
