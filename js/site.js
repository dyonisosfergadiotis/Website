/*
 * Scroll choreography for the portfolio and product pages.
 *
 *   [data-scene]        Tall section with a sticky stage. Gets --p (0 → 1) while it scrolls by.
 *   [data-step="a b"]   Inside a scene: fades/flows in and out between scene progress a and b.
 *   [data-flow]         Anywhere: flows in from below and out to the top as it crosses the viewport.
 *   [data-speed="0.2"]  Parallax drift relative to the viewport centre.
 *   [data-show="a b"]   Inside a scene: visible between a and b with a short cross-fade (screens).
 *   [data-focus]        Fades and settles as it nears the horizontal/vertical centre (track panels).
 *   [data-theme]        Full-page block colour; the navigation bar adapts to it.
 */
(() => {
    const root = document.documentElement;
    root.classList.add('js');

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
    const ease = (t) => 1 - Math.pow(1 - t, 3);

    const scenes = [...document.querySelectorAll('[data-scene]')];
    const steps = [...document.querySelectorAll('[data-step]')].map((el) => {
        const [a, b] = el.dataset.step.split(' ').map(Number);
        return { el, a, b, scene: el.closest('[data-scene]') };
    });
    const shows = [...document.querySelectorAll('[data-show]')].map((el) => {
        const [a, b] = el.dataset.show.split(' ').map(Number);
        return { el, a, b, scene: el.closest('[data-scene]') };
    });
    const focusItems = [...document.querySelectorAll('[data-focus]')];
    const flows = [...document.querySelectorAll('[data-flow]')];
    const drifts = [...document.querySelectorAll('[data-speed]')];
    const themed = [...document.querySelectorAll('[data-theme]')];
    const nav = document.querySelector('.nav');

    if (reduced) {
        root.classList.add('reduced');
        scenes.forEach((scene) => scene.style.setProperty('--p', '1'));
    }

    const progressOf = new Map();
    let vh = window.innerHeight;

    function frame() {
        vh = window.innerHeight;

        scenes.forEach((scene) => {
            const rect = scene.getBoundingClientRect();
            const distance = rect.height - vh;
            const p = distance > 0 ? clamp(-rect.top / distance) : clamp((vh - rect.top) / (vh + rect.height));
            progressOf.set(scene, p);
            if (!reduced) scene.style.setProperty('--p', p.toFixed(4));
            scene.classList.toggle('is-active', rect.top < vh && rect.bottom > 0);
        });

        // Navigation colour follows the full-page block underneath it.
        if (nav) {
            const probe = 30;
            const under = themed.find((block) => {
                const rect = block.getBoundingClientRect();
                return rect.top <= probe && rect.bottom > probe;
            });
            nav.dataset.on = under?.dataset.theme ?? 'light';
            nav.classList.toggle('is-scrolled', window.scrollY > 10);
        }

        if (reduced) return;

        steps.forEach(({ el, a, b, scene }) => {
            const p = progressOf.get(scene) ?? 0;
            const local = clamp((p - a) / (b - a));
            const edge = 0.22;
            let fadeIn = a <= 0 ? 1 : clamp(local / edge);
            let fadeOut = b >= 1 ? 1 : clamp((1 - local) / edge);
            if (p < a) fadeIn = a <= 0 ? 1 : 0;
            if (p > b) fadeOut = b >= 1 ? 1 : 0;
            const opacity = Math.min(fadeIn, fadeOut);
            const shift = (a <= 0 && local < 0.5) || (b >= 1 && local > 0.5) ? 0 : (0.5 - local) * 60;
            el.style.opacity = opacity.toFixed(3);
            el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
            el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
        });

        shows.forEach(({ el, a, b, scene }) => {
            const p = progressOf.get(scene) ?? 0;
            const fade = 0.035;
            const inn = a <= 0 ? 1 : clamp((p - a) / fade + 0.5);
            const out = b >= 1 ? 1 : clamp((b - p) / fade + 0.5);
            el.style.opacity = Math.min(inn, out).toFixed(3);
        });

        focusItems.forEach((el) => {
            const rect = el.getBoundingClientRect();
            const dx = (rect.left + rect.width / 2 - window.innerWidth / 2) / window.innerWidth;
            const distance = clamp((Math.abs(dx) - 0.12) * 2.2);
            el.style.opacity = (1 - distance * 0.7).toFixed(3);
        });

        flows.forEach((el) => {
            const rect = el.getBoundingClientRect();
            const top = rect.top - (el._shift || 0);
            const t = ease(clamp((vh - top) / (vh * 0.4)));
            const out = el.hasAttribute('data-flow-out') ? ease(clamp((top + rect.height) / (vh * 0.3))) : 1;
            el._shift = (1 - t) * 48 - (1 - out) * 24;
            el.style.opacity = Math.min(t, out).toFixed(3);
            el.style.transform = `translate3d(0, ${el._shift.toFixed(1)}px, 0)`;
        });

        drifts.forEach((el) => {
            const rect = el.parentElement.getBoundingClientRect();
            const centre = rect.top + rect.height / 2 - vh / 2;
            el.style.transform = `translate3d(0, ${(centre * -Number(el.dataset.speed)).toFixed(1)}px, 0)`;
        });
    }

    let queued = false;
    const request = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            frame();
        });
    };

    frame();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    window.addEventListener('load', request);

    // Mobile menu
    const toggle = document.querySelector('.nav-toggle');
    toggle?.addEventListener('click', () => {
        const open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(open));
    });
    nav?.querySelectorAll('.nav-links a').forEach((link) => link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        toggle?.setAttribute('aria-expanded', 'false');
    }));

    // Hero: a line of SwiftUI is typed token by token, the first name appears
    // as its "preview", then the surname is typed. The caret follows along.
    const typers = [...document.querySelectorAll('[data-type]')]
        .sort((x, y) => Number(x.dataset.type) - Number(y.dataset.type));
    const caret = document.querySelector('.caret');
    const heroName = document.querySelector('.hero-name');
    if (typers.length && !reduced) {
        const tokens = typers.map((el) => {
            const parts = el.querySelectorAll('[data-tok]');
            return (parts.length ? [...parts] : [el]).map((tok) => [tok, tok.textContent]);
        });
        tokens.flat().forEach(([tok]) => { tok.textContent = ''; });
        heroName?.classList.add('is-awaiting');
        const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        (async () => {
            for (let n = 0; n < typers.length; n += 1) {
                await wait(n === 0 ? 600 : 380);
                // A typer is either plain text or a row of coloured tokens.
                for (const [tok, text] of tokens[n]) {
                    if (caret) tok.after(caret);
                    for (let i = 1; i <= text.length; i += 1) {
                        tok.textContent = text.slice(0, i);
                        await wait(45 + Math.random() * 55);
                    }
                }
                if (n === 0) {
                    await wait(260);
                    heroName?.classList.remove('is-awaiting');
                }
            }
        })();
    }

    // Labels "decode" from random glyphs when they scroll into view.
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_#*';
    const decode = (el) => {
        const start = performance.now();
        const duration = 520;
        const step = (now) => {
            const target = el._target ?? el.textContent;
            const t = Math.min(1, (now - start) / duration);
            const fixed = Math.floor(target.length * t);
            el.textContent = target.split('').map((ch, i) => (
                i < fixed || ch === ' ' ? ch : glyphs[Math.floor(Math.random() * glyphs.length)]
            )).join('');
            if (t < 1) requestAnimationFrame(step);
            else { el.textContent = target; el._target = null; }
        };
        el._target = el.textContent;
        requestAnimationFrame(step);
    };
    if (!reduced && 'IntersectionObserver' in window) {
        const labels = [...document.querySelectorAll('.label')]
            .filter((el) => el.children.length === 0 && !el.closest('.hero-meta, .print-only, .statement-line'));
        const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            io.unobserve(entry.target);
            decode(entry.target);
        }), { threshold: 0.6 });
        labels.forEach((el) => io.observe(el));
    }

    // Language: English is written in the HTML, German sits in data-de.
    const translatable = [...document.querySelectorAll('[data-de]')];
    translatable.forEach((el) => { el._en = el.innerHTML; });
    const setLang = (lang) => {
        translatable.forEach((el) => {
            el.innerHTML = lang === 'de' ? el.dataset.de : el._en;
            if (el._target) el._target = el.textContent;
        });
        document.documentElement.lang = lang;
        document.querySelectorAll('[data-lang]').forEach((button) => {
            button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
        });
        try { localStorage.setItem('lang', lang); } catch (e) { /* private mode */ }
    };
    let saved = null;
    try { saved = localStorage.getItem('lang'); } catch (e) { /* private mode */ }
    const initial = saved || ((navigator.language || '').toLowerCase().startsWith('de') ? 'de' : 'en');
    if (translatable.length && initial === 'de') setLang('de');
    document.querySelectorAll('[data-lang]').forEach((button) => {
        button.addEventListener('click', () => setLang(button.dataset.lang));
    });

    // Appearance: sun, moon or auto (follow the system, the default).
    const schemeButtons = document.querySelectorAll('[data-scheme-set]');
    const setScheme = (scheme) => {
        if (scheme === 'auto') delete document.documentElement.dataset.scheme;
        else document.documentElement.dataset.scheme = scheme;
        schemeButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.schemeSet === scheme)));
        try {
            if (scheme === 'auto') localStorage.removeItem('scheme');
            else localStorage.setItem('scheme', scheme);
        } catch (e) { /* private mode */ }
    };
    setScheme(document.documentElement.dataset.scheme || 'auto');
    schemeButtons.forEach((button) => button.addEventListener('click', () => setScheme(button.dataset.schemeSet)));

    // "Save as PDF" prints the CV layout.
    document.querySelectorAll('[data-print]').forEach((button) => button.addEventListener('click', () => window.print()));

    document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });
})();
