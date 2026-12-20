// Shared behaviour for the portfolio and all product pages.
(() => {
    const root = document.documentElement;
    root.classList.add('js');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Navigation bar: material background + inline title once the large title scrolls away.
    const navBar = document.querySelector('.nav-bar');
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    const updateNavBar = () => navBar?.classList.toggle('is-scrolled', window.scrollY > 24);
    updateNavBar();
    window.addEventListener('scroll', updateNavBar, { passive: true });

    const setMenu = (open) => {
        navLinks?.classList.toggle('open', open);
        navBar?.classList.toggle('is-open', open);
        navToggle?.setAttribute('aria-expanded', String(open));
        const use = navToggle?.querySelector('use');
        if (use) use.setAttribute('href', use.getAttribute('href').replace(/#.*$/, open ? '#xmark' : '#menu'));
    };

    navToggle?.addEventListener('click', () => setMenu(!navLinks?.classList.contains('open')));
    navLinks?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') setMenu(false);
    });

    // Highlight the section currently in view (the last one whose top passed 40 % of the viewport).
    const sectionLinks = [...(navLinks?.querySelectorAll('a[href^="#"]') ?? [])]
        .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
        .filter((item) => item.section);

    const updateActiveLink = () => {
        const line = window.innerHeight * 0.4;
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        let current = null;
        sectionLinks.forEach((item) => {
            if (item.section.getBoundingClientRect().top <= line) current = item;
        });
        if (atBottom && sectionLinks.length) current = sectionLinks[sectionLinks.length - 1];
        sectionLinks.forEach((item) => item.link.classList.toggle('active', item === current));
    };

    if (sectionLinks.length) {
        updateActiveLink();
        window.addEventListener('scroll', updateActiveLink, { passive: true });
        window.addEventListener('resize', updateActiveLink);
    }

    // Reveal on scroll (spring-like transition defined in CSS).
    const revealItems = [...document.querySelectorAll('.reveal')];
    if (reducedMotion || !('IntersectionObserver' in window)) {
        revealItems.forEach((item) => item.classList.add('is-visible'));
    } else {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

        revealItems.forEach((item) => {
            const siblings = [...item.parentElement.children].filter((child) => child.classList.contains('reveal'));
            item.style.setProperty('--delay', `${Math.min(siblings.indexOf(item), 3) * 70}ms`);
            revealObserver.observe(item);
        });
    }

    // Segmented pickers: <div class="segmented" data-picker="name"> with buttons carrying data-value.
    document.querySelectorAll('.segmented').forEach((picker) => {
        const buttons = [...picker.querySelectorAll('button')];
        buttons.forEach((button) => {
            button.addEventListener('click', () => {
                buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
                picker.dispatchEvent(new CustomEvent('change', { detail: button.dataset.value }));
            });
        });
    });

    // Project filter on the portfolio page.
    const projectPicker = document.querySelector('[data-picker="platform"]');
    projectPicker?.addEventListener('change', (event) => {
        const filter = event.detail;
        document.querySelectorAll('[data-platforms]').forEach((card) => {
            card.hidden = filter !== 'all' && !card.dataset.platforms.split(' ').includes(filter);
        });
    });

    document.querySelectorAll('[data-year]').forEach((element) => {
        element.textContent = String(new Date().getFullYear());
    });
})();
