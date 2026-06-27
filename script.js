const dateDisplay = document.getElementById('current-date');
const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
dateDisplay.textContent = new Date().toLocaleDateString('en-US', dateOptions);
const habitForm = document.getElementById('habit-form');
const habitInput = document.getElementById('habit-input');
const habitsContainer = document.getElementById('habits-container');
const emptyState = document.getElementById('empty-state');

const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

let habits = JSON.parse(localStorage.getItem('habitFlowData')) || [];

function saveHabits() {
    localStorage.setItem('habitFlowData', JSON.stringify(habits));
}

habitForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const habitName = habitInput.value.trim();

    if (habitName !== '') {
        const newHabit = {
            id: Date.now().toString(),
            name: habitName,
            completedDays: []
        };

        habits.unshift(newHabit); // يضيف العادة الجديدة في بداية القائمة
        saveHabits();
        renderHabits();
        habitInput.value = '';
    }
});

function toggleDay(habitId, dayIndex) {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const dayPosition = habit.completedDays.indexOf(dayIndex);
    
    if (dayPosition > -1) {
        habit.completedDays.splice(dayPosition, 1);
    } else {
        habit.completedDays.push(dayIndex);
    }

    saveHabits();
    renderHabits();
}

// إضافة ميزة الحذف (Delete) التي طلبناها
window.deleteHabit = function(habitId) {
    if(confirm("Are you sure you want to delete this habit?")) {
        habits = habits.filter(h => h.id !== habitId);
        saveHabits();
        renderHabits();
    }
}

function renderHabits() {
    habitsContainer.innerHTML = '';

    if (habits.length === 0) {
        emptyState.style.display = 'block';
    } else {
        emptyState.style.display = 'none';
    }

    habits.forEach(habit => {
        const streakCount = habit.completedDays.length;
        const progressPercentage = (streakCount / 7) * 100;

        const card = document.createElement('div');
        card.className = 'habit-card';

        // استخدام الـ HTML المتقدم لإنشاء مكونات الكارت الداخلية
        card.innerHTML = `
            <div class="card-header">
                <div>
                    <h3 class="habit-title">${habit.name}</h3>
                    <div class="progress-container">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progressPercentage}%"></div>
                        </div>
                        <span class="progress-text">${streakCount}/7</span>
                    </div>
                </div>
                <div class="card-actions">
                    <button class="delete-btn" onclick="deleteHabit('${habit.id}')" title="Delete Habit">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                    <div class="streak-badge">
                        <i class="fa-solid fa-fire"></i> ${streakCount}
                    </div>
                </div>
            </div>
            <div class="days-container"></div>
        `;

        const daysContainer = card.querySelector('.days-container');

        daysOfWeek.forEach((day, index) => {
            const btn = document.createElement('button');
            btn.className = 'day-btn';
            btn.textContent = day;
            
            if (habit.completedDays.includes(index)) {
                btn.classList.add('completed');
            }

            btn.addEventListener('click', () => toggleDay(habit.id, index));
            daysContainer.appendChild(btn);
        });

        habitsContainer.appendChild(card);
    });
}

renderHabits();