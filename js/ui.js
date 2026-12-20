// Shared behaviour for the portfolio and all product pages.
(() => {
    const root = document.documentElement;
    root.classList.add('js');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scrollDriven = window.CSS?.supports?.('animation-timeline: view()') && !reducedMotion;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // ---------------------------------------------------------------------
    // Navigation bar: material background, inline title, reading progress.
    // ---------------------------------------------------------------------
    const navBar = document.querySelector('.nav-bar');
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (navBar) {
        const progress = document.createElement('span');
        progress.className = 'scroll-progress';
        progress.setAttribute('aria-hidden', 'true');
        navBar.append(progress);
    }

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

    // ---------------------------------------------------------------------
    // Sliding highlight that follows the section currently in view.
    // ---------------------------------------------------------------------
    const sectionLinks = [...(navLinks?.querySelectorAll('a[href^="#"]') ?? [])]
        .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
        .filter((item) => item.section);

    let navPill;
    if (navLinks && sectionLinks.length) {
        navPill = document.createElement('span');
        navPill.className = 'nav-pill';
        navPill.setAttribute('aria-hidden', 'true');
        navLinks.prepend(navPill);
        navLinks.classList.add('has-pill');
    }

    const placeHighlight = (highlight, target) => {
        if (!highlight) return;
        highlight.classList.toggle('is-shown', Boolean(target));
        if (!target) return;
        highlight.style.width = `${target.offsetWidth}px`;
        highlight.style.transform = `translateX(${target.offsetLeft}px)`;
    };

    const updateActiveLink = () => {
        const line = window.innerHeight * 0.4;
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        let current = null;
        sectionLinks.forEach((item) => {
            if (item.section.getBoundingClientRect().top <= line) current = item;
        });
        if (atBottom) current = sectionLinks[sectionLinks.length - 1];
        sectionLinks.forEach((item) => item.link.classList.toggle('active', item === current));
        placeHighlight(navPill, current?.link);
    };

    if (sectionLinks.length) {
        updateActiveLink();
        window.addEventListener('scroll', updateActiveLink, { passive: true });
        window.addEventListener('resize', updateActiveLink);
    }

    // ---------------------------------------------------------------------
    // Reveal fallback for browsers without scroll-driven animations.
    // ---------------------------------------------------------------------
    const revealItems = [...document.querySelectorAll('.reveal')];
    if (scrollDriven || reducedMotion || !('IntersectionObserver' in window)) {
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

    // ---------------------------------------------------------------------
    // Segmented pickers with a sliding thumb.
    // <div class="segmented"> with buttons carrying data-value.
    // ---------------------------------------------------------------------
    document.querySelectorAll('.segmented').forEach((picker) => {
        const buttons = [...picker.querySelectorAll('button')];
        const thumb = document.createElement('span');
        thumb.className = 'seg-thumb';
        thumb.setAttribute('aria-hidden', 'true');
        picker.prepend(thumb);
        picker.classList.add('has-thumb');

        const sync = () => placeHighlight(thumb, buttons.find((button) => button.getAttribute('aria-pressed') === 'true'));
        sync();
        window.addEventListener('resize', sync);
        document.fonts?.ready.then(sync);

        buttons.forEach((button) => {
            button.addEventListener('click', () => {
                buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
                sync();
                picker.dispatchEvent(new CustomEvent('change', { detail: button.dataset.value }));
            });
        });
    });

    // Project filter on the portfolio page, animated with a view transition.
    const projectPicker = document.querySelector('[data-picker="platform"]');
    projectPicker?.addEventListener('change', (event) => {
        const filter = event.detail;
        const apply = () => document.querySelectorAll('[data-platforms]').forEach((card) => {
            card.hidden = filter !== 'all' && !card.dataset.platforms.split(' ').includes(filter);
        });

        if (document.startViewTransition && !reducedMotion) {
            document.querySelectorAll('[data-platforms]').forEach((card, index) => {
                card.style.viewTransitionName = `project-${index}`;
            });
            root.classList.add('in-page-transition');
            const transition = document.startViewTransition(apply);
            transition.ready.catch(() => {});
            transition.finished.catch(() => {}).finally(() => {
                root.classList.remove('in-page-transition');
                document.querySelectorAll('[data-platforms]').forEach((card) => {
                    card.style.viewTransitionName = '';
                });
            });
        } else {
            apply();
        }
    });

    // ---------------------------------------------------------------------
    // Soft spotlight that follows the pointer across cards.
    // ---------------------------------------------------------------------
    if (finePointer && !reducedMotion) {
        document.querySelectorAll('.card').forEach((card) => {
            card.addEventListener('pointermove', (event) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
                card.style.setProperty('--my', `${event.clientY - rect.top}px`);
            });
        });
    }

    document.querySelectorAll('[data-year]').forEach((element) => {
        element.textContent = String(new Date().getFullYear());
    });
})();
