const fs = require('fs');
const path = require('path');

const dataDirArg = process.argv.find((arg) => arg.startsWith('--calendar-data-dir='));
const dataDir = dataDirArg
    ? dataDirArg.slice('--calendar-data-dir='.length)
    : __dirname;
const dataPath = path.join(dataDir, 'events.json');

if (!fs.existsSync(dataDir)) {
    try { fs.mkdirSync(dataDir, { recursive: true }); } catch (e) { /* ignore */ }
}

const legacyPath = path.join(__dirname, 'events.json');
if (!fs.existsSync(dataPath) && fs.existsSync(legacyPath)) {
    try { fs.copyFileSync(legacyPath, dataPath); } catch (e) { /* ignore */ }
}

let events = {};
if (fs.existsSync(dataPath)) {
    try { events = JSON.parse(fs.readFileSync(dataPath, 'utf8')); } catch (e) { events = {}; }
}
if (!events || typeof events !== 'object' || Array.isArray(events)) events = {};

// Async debounced save - memory update first (0 ms), write disk in background
let saveTimeout = null;
function saveEvents() {
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
        fs.writeFile(dataPath, JSON.stringify(events, null, 2), (err) => {
            if (err) console.error('Gagal menyimpan event:', err);
        });
    }, 200);
}

// Flush disk if app quits
window.addEventListener('beforeunload', () => {
    clearTimeout(saveTimeout);
    try {
        fs.writeFileSync(dataPath, JSON.stringify(events, null, 2));
    } catch (e) { /* ignore */ }
});

const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

function formatLocalDate(year, monthIndex, day) {
    return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const now = new Date();
const todayYear = now.getFullYear();
const todayMonth = now.getMonth();
const todayDay = now.getDate();
const todayStr = formatLocalDate(todayYear, todayMonth, todayDay);

let currentYear = todayYear;
let currentMonth = todayMonth;
let selectedDate = null;

const monthTitleEl = document.getElementById('month-year-title');
const gridEl = document.getElementById('days-grid');
const selectedTitleEl = document.getElementById('selected-date-title');
const eventListEl = document.getElementById('event-list');
const eventInputEl = document.getElementById('event-input');
const addBtnEl = document.getElementById('add-btn');

function renderCalendar() {
    monthTitleEl.textContent = `${monthNames[currentMonth]} ${currentYear}`;
    gridEl.innerHTML = '';

    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();

    for (let i = 0; i < firstDayIndex; i++) {
        gridEl.appendChild(document.createElement('div'));
    }

    for (let i = 1; i <= totalDays; i++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'day';
        dayDiv.textContent = i;

        const dateStr = formatLocalDate(currentYear, currentMonth, i);
        dayDiv.dataset.date = dateStr;

        if (dateStr === todayStr) dayDiv.classList.add('today');
        if (dateStr === selectedDate) dayDiv.classList.add('selected');
        if (events[dateStr] && events[dateStr].length > 0) dayDiv.classList.add('has-event');

        dayDiv.onclick = () => selectDate(dateStr, i, currentMonth, currentYear);
        gridEl.appendChild(dayDiv);
    }
}

function selectDate(dateStr, dayNum, monthIndex, yearNum) {
    if (selectedDate) {
        const prevSelectedEl = gridEl.querySelector(`.day[data-date="${selectedDate}"]`);
        if (prevSelectedEl) prevSelectedEl.classList.remove('selected');
    }

    selectedDate = dateStr;
    const curSelectedEl = gridEl.querySelector(`.day[data-date="${dateStr}"]`);
    if (curSelectedEl) curSelectedEl.classList.add('selected');

    selectedTitleEl.textContent = `${dayNum} ${monthNames[monthIndex]} ${yearNum}`;
    renderEvents();
    eventInputEl.focus();
}

function renderEvents() {
    eventListEl.innerHTML = '';
    if (!selectedDate || !events[selectedDate]) return;

    events[selectedDate].forEach((ev, index) => {
        const item = document.createElement('div');
        item.className = 'event-item';

        const textSpan = document.createElement('span');
        textSpan.textContent = ev;

        const delBtn = document.createElement('button');
        delBtn.textContent = '×';
        delBtn.onclick = () => deleteEvent(index);

        item.appendChild(textSpan);
        item.appendChild(delBtn);
        eventListEl.appendChild(item);
    });
}

function updateDayBadge(dateStr) {
    const dayEl = gridEl.querySelector(`.day[data-date="${dateStr}"]`);
    if (!dayEl) return;
    const hasAny = events[dateStr] && events[dateStr].length > 0;
    dayEl.classList.toggle('has-event', !!hasAny);
}

function deleteEvent(index) {
    if (!selectedDate || !events[selectedDate]) return;
    events[selectedDate].splice(index, 1);
    if (events[selectedDate].length === 0) delete events[selectedDate];

    saveEvents();
    updateDayBadge(selectedDate);
    renderEvents();
}

function addEvent() {
    if (!selectedDate) return alert('Pilih tanggal terlebih dahulu!');
    const val = eventInputEl.value.trim();
    if (!val) return;

    if (!events[selectedDate]) events[selectedDate] = [];
    events[selectedDate].push(val);
    eventInputEl.value = '';

    saveEvents();
    updateDayBadge(selectedDate);
    renderEvents();
}

addBtnEl.onclick = addEvent;
eventInputEl.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addEvent();
});

document.getElementById('prev-btn').onclick = () => {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    onMonthNavigated();
};

document.getElementById('next-btn').onclick = () => {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    onMonthNavigated();
};

function onMonthNavigated() {
    selectedDate = null;
    selectedTitleEl.textContent = 'Event';
    eventListEl.innerHTML = '';
    renderCalendar();
}

// Initial boot: render calendar, auto-select today, focus input
renderCalendar();
selectDate(todayStr, todayDay, todayMonth, todayYear);
