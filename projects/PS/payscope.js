// Interactive example shift on the PayScope page (illustrative data).
(() => {
    const $ = (selector) => document.querySelector(selector);
    const range = $('#shift-range');
    if (!range) return;

    const totalMinutes = 8 * 60;
    const hourlyRate = 14.5;
    const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
    const duration = (minutes) => `${Math.floor(minutes / 60)}h ${String(Math.round(minutes % 60)).padStart(2, '0')}m`;
    const clock = (minutesAfterNine) => {
        const total = 9 * 60 + minutesAfterNine;
        return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
    };

    function update() {
        const percent = Number(range.value);
        const elapsed = Math.round(totalMinutes * percent / 100);
        const hadBreak = elapsed >= 6 * 60;
        const paid = Math.max(0, elapsed - (hadBreak ? 30 : 0));

        $('#shift-bar').style.width = `${percent}%`;
        $('#shift-percent').textContent = `${percent} %`;
        $('#shift-state').textContent = percent === 0 ? 'Upcoming' : percent === 100 ? 'Complete' : 'In progress';
        $('#current-time').textContent = clock(elapsed);
        $('#worked-time').textContent = duration(paid);
        $('#remaining-time').textContent = duration(totalMinutes - elapsed);
        $('#earned-value').textContent = euro.format(paid / 60 * hourlyRate);
        $('#break-label').textContent = hadBreak ? 'Break deducted' : 'Break scheduled';
        $('#break-value').textContent = hadBreak ? '30 min' : 'not yet';
    }

    range.addEventListener('input', update);
    update();
})();
