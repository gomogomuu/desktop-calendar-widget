const fs = require('fs');
const path = require('path');
const dataPath = path.join(__dirname, 'events.json');

let events = {};
if (fs.existsSync(dataPath)) {
    try { events = JSON.parse(fs.readFileSync(dataPath, 'utf8')); } catch (e) { events = {}; }
}

function saveEvents() {
    fs.writeFileSync(dataPath, JSON.stringify(events, null, 2));
}

let currentDate = new Date();
let currentYear = currentDate.getFullYear();
let currentMonth = currentDate.getMonth();
let selectedDate = null;

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function renderCalendar() {
    document.getElementById('month-year-title').innerText = `${monthNames[currentMonth]} ${currentYear}`;
    const grid = document.getElementById('days-grid');
    grid.innerHTML = '';

    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
    const todayStr = new Date().toISOString().split('T')[0];

    for (let i = 0; i < firstDayIndex; i++) {
        grid.appendChild(document.createElement('div'));
    }

    for (let i = 1; i <= totalDays; i++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'day';
        dayDiv.innerText = i;

        const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;

        if (dateStr === todayStr) dayDiv.classList.add('today');
        if (dateStr === selectedDate) dayDiv.classList.add('selected');
        if (events[dateStr] && events[dateStr].length > 0) dayDiv.classList.add('has-event');

        dayDiv.onclick = () => selectDate(dateStr, i);
        grid.appendChild(dayDiv);
    }
}

function selectDate(dateStr, dayNum) {
    selectedDate = dateStr;
    document.getElementById('selected-date-title').innerText = `${dayNum} ${monthNames[currentMonth]} ${currentYear}`;
    renderCalendar();
    renderEvents();
}

function renderEvents() {
    const list = document.getElementById('event-list');
    list.innerHTML = '';
    if (!selectedDate || !events[selectedDate]) return;

    events[selectedDate].forEach((ev, index) => {
        const item = document.createElement('div');
        item.className = 'event-item';
        item.innerHTML = `<span>${ev}</span><button onclick="deleteEvent('${selectedDate}', ${index})">×</button>`;
        list.appendChild(item);
    });
}

window.deleteEvent = function(dateStr, index) {
    events[dateStr].splice(index, 1);
    if (events[dateStr].length === 0) delete events[dateStr];
    saveEvents();
    renderCalendar();
    renderEvents();
}

document.getElementById('prev-btn').onclick = () => {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    renderCalendar();
};

document.getElementById('next-btn').onclick = () => {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    renderCalendar();
};

document.getElementById('add-btn').onclick = () => {
    if (!selectedDate) return alert('Pilih tanggal terlebih dahulu!');
    const input = document.getElementById('event-input');
    const val = input.value.trim();
    if (!val) return;

    if (!events[selectedDate]) events[selectedDate] = [];
    events[selectedDate].push(val);
    input.value = '';
    
    saveEvents();
    renderCalendar();
    renderEvents();
};

document.getElementById('event-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') document.getElementById('add-btn').click();
});

renderCalendar();