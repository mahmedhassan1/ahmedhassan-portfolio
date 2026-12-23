/* Ahmed Hassan — Portfolio interactions. No dependencies or inline style injection. */
(() => {
    'use strict';
    function init() {
        document.documentElement.classList.add('js');
        const navbar = document.querySelector('.navbar');
        const menuToggle = document.querySelector('.menu-toggle');
        const navMenu = document.querySelector('.nav-menu');
        const navLinks = [...document.querySelectorAll('.nav-menu a[href^="#"]')];
        const sections = [...document.querySelectorAll('section[id]')];
        const mobile = window.matchMedia('(max-width: 1000px)');
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const scrollBehavior = () => reducedMotion.matches ? 'auto' : 'smooth';

        function setMenu(open) {
            if (!menuToggle || !navMenu) return;
            navMenu.classList.toggle('active', open);
            menuToggle.classList.toggle('active', open);
            menuToggle.setAttribute('aria-expanded', String(open));
        }
        if (menuToggle && navMenu) {
            setMenu(false);
            menuToggle.addEventListener('click', () => setMenu(!navMenu.classList.contains('active')));
            navLinks.forEach(link => link.addEventListener('click', () => setMenu(false)));
            document.addEventListener('keydown', event => {
                if (event.key === 'Escape' && navMenu.classList.contains('active')) {
                    setMenu(false);
                    menuToggle.focus();
                }
            });
            document.addEventListener('click', event => {
                if (!navbar?.contains(event.target) && navMenu.classList.contains('active')) setMenu(false);
            });
            mobile.addEventListener?.('change', () => setMenu(false));
        }

        // Native anchor navigation preserves URL hashes, back/forward and browser focus.
        const year = document.getElementById('year');
        if (year) year.textContent = new Date().getFullYear();

        const topButton = document.createElement('button');
        topButton.type = 'button';
        topButton.textContent = '↑';
        topButton.className = 'scroll-to-top';
        topButton.setAttribute('aria-label', 'Scroll to top');
        topButton.hidden = true;
        document.body.append(topButton);
        topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: scrollBehavior() }));

        // One passive scroll handler with requestAnimationFrame scheduling.
        let pending = false;
        let currentSection = '';
        function updateScrollUI() {
            pending = false;
            const y = window.scrollY;
            navbar?.classList.toggle('scrolled', y > 20);
            topButton.hidden = y < 500;
            const offset = (navbar?.offsetHeight || 0) + 35;
            let active = sections[0]?.id || '';
            for (const section of sections) {
                if (section.getBoundingClientRect().top <= offset) active = section.id;
                else break;
            }
            if (Math.ceil(y + window.innerHeight) >= document.documentElement.scrollHeight - 3) {
                active = sections.at(-1)?.id || active;
            }
            if (active !== currentSection) {
                currentSection = active;
                navLinks.forEach(link => {
                    const isActive = link.hash === '#' + active;
                    link.classList.toggle('active', isActive);
                    if (isActive) link.setAttribute('aria-current', 'location');
                    else link.removeAttribute('aria-current');
                });
            }
        }
        function scheduleUpdate() {
            if (!pending) {
                pending = true;
                requestAnimationFrame(updateScrollUI);
            }
        }
        window.addEventListener('scroll', scheduleUpdate, { passive: true });
        window.addEventListener('resize', scheduleUpdate, { passive: true });
        updateScrollUI();

        // Optional filtering; content remains available when JS is disabled.
        const filters = document.querySelector('.project-filters');
        const cards = [...document.querySelectorAll('.project-card[data-category]')];
        if (filters && cards.length) {
            filters.hidden = false;
            const buttons = [...filters.querySelectorAll('button[data-filter]')];
            filters.addEventListener('click', event => {
                const button = event.target.closest('button[data-filter]');
                if (!button || !filters.contains(button)) return;
                const category = button.dataset.filter;
                buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
                cards.forEach(card => {
                    card.hidden = category !== 'all' && !card.dataset.category.split(/\s+/).includes(category);
                });
                scheduleUpdate();
            });
        }

        // Native lazy loading with support for legacy data-src images.
        document.querySelectorAll('img[data-src]').forEach(img => {
            if (!img.loading) img.loading = 'lazy';
            img.decoding = 'async';
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();
