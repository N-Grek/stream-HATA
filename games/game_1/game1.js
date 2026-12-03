// ============================================
// ИГРА 1: СВОЯ ИГРА (командная версия + таймер + финал + JSON)
// ============================================

document.addEventListener('DOMContentLoaded', async function () {
    console.log('=== game1.js запущен ===');

    // === КОМАНДЫ ===
    const teams = [
        { name: 'Красная команда', color: 'red', score: 0 },
        { name: 'Синяя команда', color: 'blue', score: 0 },
        { name: 'Жёлтая команда', color: 'yellow', score: 0 },
        { name: 'Зелёная команда', color: 'green', score: 0 },
        { name: 'Фиолетовая команда', color: 'purple', score: 0 }
    ];

    let currentTeamIndex = 0;
    let activeCell = null;
    let questionsData = {}; // Сюда загрузим вопросы из JSON

    // === ТАЙМЕР ===
    const READING_TIME = 5;
    let rafId = null;
    let timerMode = null;
    let endTime = 0;
    let totalDuration = 0;

    // === ЭЛЕМЕНТЫ DOM ===
    const cells = document.querySelectorAll('.question-cell');
    const modal = document.getElementById('question-modal');
    const closeBtn = document.querySelector('.close-btn');
    const showAnswerBtn = document.getElementById('show-answer-btn');
    const correctBtn = document.getElementById('correct-btn');
    const wrongBtn = document.getElementById('wrong-btn');
    const skipBtn = document.getElementById('skip-btn');
    
    const modalCategory = document.getElementById('modal-category');
    const modalPoints = document.getElementById('modal-points');
    const modalQuestion = document.getElementById('modal-question');
    const modalAnswer = document.getElementById('modal-answer');
    const modalTeamName = document.getElementById('modal-team-name');
    const modalTeamDot = document.getElementById('modal-team-dot');
    const scoreboard = document.getElementById('team-scoreboard');

    const timerContainer = document.getElementById('timer-container');
    const timerPhaseEl = document.getElementById('timer-phase');
    const timerDisplay = document.getElementById('timer-display');
    const timerBarFill = document.getElementById('timer-bar-fill');

    // === ЗАГРУЗКА ВОПРОСОВ ИЗ JSON ===
    async function loadQuestions() {
        try {
            const response = await fetch('questions.json');
            const data = await response.json();
            
            // Преобразуем структурированный JSON в плоский словарь для мгновенного поиска по ключу "категория-очки"
            data.forEach((catData, catIndex) => {
                const catId = catIndex + 1; // 1, 2, 3, 4, 5 (соответствует data-category в HTML)
                catData.questions.forEach(q => {
                    questionsData[`${catId}-${q.points}`] = {
                        question: q.question,
                        answer: q.answer
                    };
                });
            });
            console.log('✅ Вопросы успешно загружены из JSON');
        } catch (error) {
            console.error('❌ Ошибка загрузки вопросов:', error);
            alert('Не удалось загрузить вопросы. Проверьте файл questions.json');
        }
    }

    // === ОПРЕДЕЛЕНИЕ ВРЕМЕНИ НА ОТВЕТ ===
    function getTimeLimit(points) {
        const p = parseInt(points, 10);
        if (p === 500 || p === 1000) return 30;
        return 15;
    }

    // === РАБОТА С ТАЙМЕРОМ ===
    function clearTimer() {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        timerMode = null;
    }

    function updateTimerDisplay() {
        const remaining = Math.max(0, (endTime - Date.now()) / 1000);
        const displaySeconds = Math.ceil(remaining);
        timerDisplay.textContent = displaySeconds;

        const percent = totalDuration > 0 ? (remaining / totalDuration) * 100 : 0;
        timerBarFill.style.width = percent + '%';

        timerDisplay.className = 'timer-display';
        if (timerMode === 'reading') {
            timerDisplay.classList.add('phase-reading');
        } else if (remaining <= 0) {
            timerDisplay.classList.add('phase-expired');
        } else if (remaining > totalDuration * 0.5) {
            timerDisplay.classList.add('phase-safe');
        } else if (remaining > totalDuration * 0.25) {
            timerDisplay.classList.add('phase-warning');
        } else {
            timerDisplay.classList.add('phase-danger');
        }
    }

    function runTimerLoop(onExpire) {
        function tick() {
            const remaining = (endTime - Date.now()) / 1000;
            updateTimerDisplay();

            if (remaining <= 0) {
                clearTimer();
                onExpire();
                return;
            }
            rafId = requestAnimationFrame(tick);
        }
        rafId = requestAnimationFrame(tick);
    }

    function startReadingPhase() {
        timerMode = 'reading';
        totalDuration = READING_TIME;
        endTime = Date.now() + READING_TIME * 1000;

        timerContainer.classList.remove('hidden', 'expired');
        timerPhaseEl.textContent = '⏳ Чтение вопроса...';
        updateTimerDisplay();

        runTimerLoop(() => {
            startAnsweringPhase();
        });
    }

    function startAnsweringPhase() {
        const points = activeCell ? activeCell.dataset.points : '100';
        const limit = getTimeLimit(points);

        timerMode = 'answering';
        totalDuration = limit;
        endTime = Date.now() + limit * 1000;

        timerContainer.classList.remove('expired');
        timerPhaseEl.textContent = '⏱ Время на подумать!';
        updateTimerDisplay();

        runTimerLoop(() => {
            timerContainer.classList.add('expired');
            timerPhaseEl.textContent = '⏰ Ответ?';
        });
    }

    // === РЕНДЕР ТАБЛО ===
    function renderScoreboard() {
        if (!scoreboard) return;
        scoreboard.innerHTML = teams.map((team, i) => `
            <div class="team-card ${i === currentTeamIndex && modal.classList.contains('active') ? 'active' : ''}">
                <div class="team-card-header">
                    <span class="team-color-dot team-color-${team.color}"></span>
                    <span class="team-card-name">${team.name}</span>
                </div>
                <div class="team-card-score">${team.score}</div>
            </div>
        `).join('');
    }

    function updateTeamIndicator() {
        const team = teams[currentTeamIndex];
        modalTeamName.textContent = team.name;
        modalTeamDot.className = 'team-color-dot team-color-' + team.color;
        renderScoreboard();
    }

    // === ПРОВЕРКА ОКОНЧАНИЯ ИГРЫ ===
    function checkGameEnd() {
        const allPlayed = Array.from(cells).every(cell => cell.classList.contains('played'));
        if (allPlayed) {
            setTimeout(() => renderEndScreen(), 500);
        }
    }

    // === ПЕРЕХОД К СЛЕДУЮЩЕЙ КОМАНДЕ ===
    function advanceTeam(markAsPlayed = false) {
        clearTimer();
        timerContainer.classList.add('hidden');
        timerContainer.classList.remove('expired');

        if (markAsPlayed && activeCell) {
            activeCell.classList.add('played');
        }

        currentTeamIndex++;
        if (currentTeamIndex >= teams.length) {
            currentTeamIndex = 0;
            if (activeCell && !activeCell.classList.contains('played')) {
                activeCell.classList.add('played');
            }
        }

        closeModal();
        renderScoreboard();
        checkGameEnd();
    }

    // === ОБРАБОТЧИКИ КНОПОК ===
    function handleCorrect() {
        if (!activeCell) return;
        clearTimer();
        const points = parseInt(activeCell.dataset.points, 10);
        teams[currentTeamIndex].score += points;
        advanceTeam(true);
    }

    function handleWrong() {
        clearTimer();
        advanceTeam(true);
    }

    function handleSkip() {
        clearTimer();
        advanceTeam(false);
    }

    // === ОТКРЫТИЕ ВОПРОСА ===
    cells.forEach(cell => {
        cell.addEventListener('click', function () {
            if (this.classList.contains('played')) return;

            const category = this.dataset.category;
            const points = this.dataset.points;
            const key = `${category}-${points}`;
            
            // Берем вопрос из загруженного JSON или ставим заглушку, если что-то пошло не так
            const questionData = questionsData[key] || {
                question: `Вопрос по категории ${category} за ${points} очков (не найден в JSON)`,
                answer: 'Проверьте файл questions.json'
            };

            activeCell = this;

            modalCategory.textContent = `Категория ${category}`;
            modalPoints.textContent = points;
            modalQuestion.textContent = questionData.question;
            modalAnswer.textContent = questionData.answer;
            modalAnswer.classList.add('hidden');
            showAnswerBtn.textContent = 'Показать ответ';

            updateTeamIndicator();
            modal.classList.add('active');

            startReadingPhase();
        });
    });

    correctBtn.addEventListener('click', handleCorrect);
    wrongBtn.addEventListener('click', handleWrong);
    skipBtn.addEventListener('click', handleSkip);

    showAnswerBtn.addEventListener('click', function () {
        modalAnswer.classList.remove('hidden');
    });

    function closeModal() {
        clearTimer();
        timerContainer.classList.add('hidden');
        modal.classList.remove('active');
    }

    closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', function (e) {
        if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

    // === ФИНАЛЬНЫЙ ЭКРАН ===
    function renderEndScreen() {
        const sortedTeams = [...teams].sort((a, b) => b.score - a.score);

        const endScreen = document.createElement('div');
        endScreen.className = 'end-screen-overlay';
        endScreen.innerHTML = `
            <div class="end-screen-content">
                <button class="close-end-btn" onclick="this.parentElement.parentElement.remove()">✕</button>
                <h1 class="end-title">🏆 ИГРА ОКОНЧЕНА!</h1>
                <div class="final-leaderboard">
                    <h2>Итоговая таблица</h2>
                    ${sortedTeams.map((team, index) => `
                        <div class="leaderboard-item ${index === 0 && team.score > 0 ? 'winner' : ''}">
                            <div class="leaderboard-rank">${index + 1}</div>
                            <div class="team-color-dot team-color-${team.color}"></div>
                            <div class="leaderboard-info">
                                <div class="leaderboard-name">${team.name}</div>
                                <div class="leaderboard-stats">
                                    ${team.score > 0 ? 'Отличная игра!' : 'Попробуйте ещё раз'}
                                </div>
                            </div>
                            <div class="leaderboard-score">${team.score} очков</div>
                        </div>
                    `).join('')}
                </div>
                <div class="end-buttons">
                    <button class="restart-btn" onclick="location.reload()">ИГРАТЬ СНОВА</button>
                    <a href="../../select-game.html" class="back-to-games-btn-large">К ВЫБОРУ ИГР</a>
                </div>
            </div>
        `;
        document.body.appendChild(endScreen);
    }

    // === ЗАПУСК ===
    await loadQuestions(); // Ждем загрузку вопросов перед стартом
    renderScoreboard();
});