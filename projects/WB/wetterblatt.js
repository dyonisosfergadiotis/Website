// Shows the sun by day and the current moon phase at night.
(() => {
    const sky = document.querySelector('[data-sky]');
    const icon = document.querySelector('[data-celestial-icon]');
    const caption = document.querySelector('[data-celestial-caption]');
    if (!sky || !icon || !caption) return;

    const phases = [
        ['moon-new', 'New moon'],
        ['moon-waxing-crescent', 'Waxing crescent'],
        ['moon-first-quarter', 'First quarter'],
        ['moon-waxing-gibbous', 'Waxing gibbous'],
        ['moon-full', 'Full moon'],
        ['moon-waning-gibbous', 'Waning gibbous'],
        ['moon-last-quarter', 'Last quarter'],
        ['moon-waning-crescent', 'Waning crescent']
    ];

    const phaseIndex = (date) => {
        const synodicMonth = 29.530588853;
        const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14);
        const days = (date.getTime() - knownNewMoon) / 86400000;
        const position = ((days % synodicMonth) + synodicMonth) % synodicMonth;
        return Math.floor((position / synodicMonth) * 8 + 0.5) % 8;
    };

    const update = () => {
        const now = new Date();
        const isNight = now.getHours() < 7 || now.getHours() >= 19;
        const [file, label] = isNight ? phases[phaseIndex(now)] : ['sun', 'Daylight'];

        sky.classList.toggle('night', isNight);
        icon.src = `celestial/${file}.png`;
        icon.alt = isNight ? label : 'Sun';
        caption.textContent = `Your local time · ${label}`;
    };

    update();
    setInterval(update, 60000);
})();
