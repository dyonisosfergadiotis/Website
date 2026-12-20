/*
 * Scroll choreography for the portfolio and product pages.
 *
 *   [data-scene]        Tall section with a sticky stage. Gets --p (0 → 1) while it scrolls by.
 *   [data-step="a b"]   Inside a scene: fades/flows in and out between scene progress a and b.
 *   [data-flow]         Anywhere: flows in from below and out to the top as it crosses the viewport.
 *   [data-speed="0.2"]  Parallax drift relative to the viewport centre.
 *   [data-show="a b"]   Inside a scene: visible between a and b with a short cross-fade (screens).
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

    // Write a style only when it changes: unchanged writes still cost style work.
    const put = (el, prop, value) => {
        const key = `_${prop}`;
        if (el[key] === value) return;
        el[key] = value;
        if (prop.startsWith('--')) el.style.setProperty(prop, value);
        else el.style[prop] = value;
    };

    // Layout is measured once (and again on resize), not on every scroll frame.
    // Transforms do not move layout, so document offsets stay valid while
    // scrolling; frames only read window.scrollY. Elements inside a sticky
    // stage move with the scroll and are measured live, in one read pass.
    const geo = new Map();
    const inSticky = (el) => Boolean(el.closest('.stage'));
    const measure = () => {
        vh = window.innerHeight;
        const y = window.scrollY;
        const box = (el, shift = 0) => {
            const rect = el.getBoundingClientRect();
            return { top: rect.top + y - shift, height: rect.height };
        };
        scenes.forEach((el) => geo.set(el, box(el)));
        themed.forEach((el) => geo.set(el, box(el)));
        flows.forEach((el) => { if (!inSticky(el)) geo.set(el, box(el, el._shift || 0)); });
        drifts.forEach((el) => geo.set(el, box(el.parentElement)));
    };

    function frame() {
        const y = window.scrollY;

        // Read phase: everything that needs layout, before any write.
        const liveFlows = new Map();
        flows.forEach((el) => {
            if (inSticky(el)) {
                const rect = el.getBoundingClientRect();
                liveFlows.set(el, { top: rect.top + y - (el._shift || 0), height: rect.height });
            }
        });

        // Write phase.
        scenes.forEach((scene) => {
            const { top, height } = geo.get(scene);
            const rectTop = top - y;
            const distance = height - vh;
            const p = distance > 0 ? clamp(-rectTop / distance) : clamp((vh - rectTop) / (vh + height));
            progressOf.set(scene, p);
            if (!reduced) put(scene, '--p', p.toFixed(4));
            const active = rectTop < vh && rectTop + height > 0;
            if (scene._active !== active) {
                scene._active = active;
                scene.classList.toggle('is-active', active);
            }
        });

        // Navigation colour follows the full-page block underneath it.
        if (nav) {
            const probe = y + 30;
            const under = themed.find((block) => {
                const { top, height } = geo.get(block);
                return top <= probe && top + height > probe;
            });
            const on = under?.dataset.theme ?? 'light';
            if (nav.dataset.on !== on) nav.dataset.on = on;
            const scrolled = y > 10;
            if (nav._scrolled !== scrolled) {
                nav._scrolled = scrolled;
                nav.classList.toggle('is-scrolled', scrolled);
            }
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
            put(el, 'opacity', opacity.toFixed(3));
            put(el, 'transform', `translate3d(0, ${shift.toFixed(1)}px, 0)`);
            put(el, 'visibility', opacity < 0.01 ? 'hidden' : 'visible');
        });

        shows.forEach(({ el, a, b, scene }) => {
            const p = progressOf.get(scene) ?? 0;
            const fade = 0.035;
            const inn = a <= 0 ? 1 : clamp((p - a) / fade + 0.5);
            const out = b >= 1 ? 1 : clamp((b - p) / fade + 0.5);
            put(el, 'opacity', Math.min(inn, out).toFixed(3));
        });

        flows.forEach((el) => {
            const { top: docTop, height } = liveFlows.get(el) || geo.get(el);
            const top = docTop - y;
            const t = ease(clamp((vh - top) / (vh * 0.4)));
            const out = el.hasAttribute('data-flow-out') ? ease(clamp((top + height) / (vh * 0.3))) : 1;
            el._shift = (1 - t) * 48 - (1 - out) * 24;
            put(el, 'opacity', Math.min(t, out).toFixed(3));
            put(el, 'transform', `translate3d(0, ${el._shift.toFixed(1)}px, 0)`);
        });

        drifts.forEach((el) => {
            const { top, height } = geo.get(el);
            const centre = top - y + height / 2 - vh / 2;
            put(el, 'transform', `translate3d(0, ${(centre * -Number(el.dataset.speed)).toFixed(1)}px, 0)`);
        });
    }

    let queued = false;
    let dirty = true;
    const request = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            if (dirty) { measure(); dirty = false; }
            frame();
        });
    };
    const remeasure = () => { dirty = true; request(); };

    request();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', remeasure);
    window.addEventListener('load', remeasure);
    // Content height can change without a resize (fonts, language switch).
    if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(document.body);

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

    // Hero: the first name stands, the surname is typed after it.
    // A typer may hold coloured [data-tok] tokens; the caret follows along.
    const typers = [...document.querySelectorAll('[data-type]')]
        .sort((x, y) => Number(x.dataset.type) - Number(y.dataset.type));
    const caret = document.querySelector('.caret');
    if (typers.length && !reduced) {
        const tokens = typers.map((el) => {
            const parts = el.querySelectorAll('[data-tok]');
            return (parts.length ? [...parts] : [el]).map((tok) => [tok, tok.textContent]);
        });
        tokens.flat().forEach(([tok]) => { tok.textContent = ''; });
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
        root.dispatchEvent(new Event('langchange'));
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

    // Appearance: one button cycles auto (follow the system), light and dark.
    const schemeToggle = document.querySelector('[data-scheme-toggle]');
    const schemeNames = {
        en: { auto: 'automatic', light: 'light', dark: 'dark' },
        de: { auto: 'automatisch', light: 'hell', dark: 'dunkel' },
    };
    const labelScheme = () => {
        if (!schemeToggle) return;
        const lang = root.lang === 'de' ? 'de' : 'en';
        const text = `${lang === 'de' ? 'Darstellung' : 'Appearance'}: ${schemeNames[lang][schemeToggle.dataset.mode]}`;
        schemeToggle.setAttribute('aria-label', text);
        schemeToggle.title = text;
    };
    const setScheme = (scheme) => {
        if (scheme === 'auto') delete root.dataset.scheme;
        else root.dataset.scheme = scheme;
        if (schemeToggle) schemeToggle.dataset.mode = scheme;
        labelScheme();
        try {
            if (scheme === 'auto') localStorage.removeItem('scheme');
            else localStorage.setItem('scheme', scheme);
        } catch (e) { /* private mode */ }
    };
    setScheme(root.dataset.scheme || 'auto');
    root.addEventListener('langchange', labelScheme);
    // From auto, the first tap always goes to the opposite of what the system
    // shows, so every tap visibly changes something: auto → opposite → same → auto.
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
    schemeToggle?.addEventListener('click', () => {
        const system = systemDark.matches ? 'dark' : 'light';
        const opposite = system === 'dark' ? 'light' : 'dark';
        const mode = schemeToggle.dataset.mode;
        setScheme(mode === 'auto' ? opposite : mode === opposite ? system : 'auto');
    });

    // "Save as PDF" prints the CV layout.
    document.querySelectorAll('[data-print]').forEach((button) => button.addEventListener('click', () => window.print()));

    document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });
})();
