// Interactive example data for the PayScope product page.
(() => {
    const $ = (selector) => document.querySelector(selector);
    const totalMinutes = 8 * 60;
    const hourlyRate = 14.5;
    const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });

    const duration = (minutes) => `${Math.floor(minutes / 60)}h ${String(Math.round(minutes % 60)).padStart(2, '0')}m`;
    const clock = (minutesAfterNine) => {
        const total = 9 * 60 + minutesAfterNine;
        return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
    };

    const range = $('#shift-range');

    function updateShift() {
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
        $('#break-value').textContent = hadBreak ? '30 min' : 'Not yet';
    }

    range?.addEventListener('input', updateShift);
    if (range) updateShift();

    // Weekly chart
    const data = {
        hours: { values: [7.5, 6, 8, 0, 7.5, 6.5, 4], title: 'Hours · last 7 days', format: (v) => `${v.toFixed(1)} h` },
        pay: { values: [108.75, 87, 116, 0, 108.75, 94.25, 58], title: 'Expected pay · last 7 days', format: (v) => euro.format(v) }
    };

    const chart = $('#bar-chart');
    if (!chart) return;

    const bars = data.hours.values.map(() => chart.appendChild(document.createElement('span')));

    function render(metric) {
        const { values, title, format } = data[metric];
        const max = Math.max(...values);
        bars.forEach((bar, index) => {
            bar.style.height = `${Math.max(4, values[index] / max * 100)}%`;
            bar.classList.toggle('muted', values[index] === 0);
        });
        $('#chart-title').textContent = title;
        $('#chart-total').textContent = format(values.reduce((sum, value) => sum + value, 0));
    }

    render('hours');
    $('#chart-picker')?.addEventListener('change', (event) => render(event.detail));
})();
