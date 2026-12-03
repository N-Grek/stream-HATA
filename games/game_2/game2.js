// ============================================
// ИГРА 2: МЕДИАГИК (командная версия с цветами)
// ============================================

class MediaGikGame {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.questions = [];
        this.teams = [];
        this.currentQuestionIndex = 0;
        this.currentTeamIndex = 0;
        this.answers = [];
        this.isLoading = false;

        this.defaultTeams = [
            { name: 'Красная команда', color: 'red' },
            { name: 'Синяя команда', color: 'blue' },
            { name: 'Жёлтая команда', color: 'yellow' },
            { name: 'Зелёная команда', color: 'green' },
            { name: 'Фиолетовая команда', color: 'purple' }
        ];

        this.init();
    }

    async init() {
        await this.loadQuestions();
        this.renderRulesScreen(); // <-- Изменено: теперь сначала показываем правила
    }

    // === НОВЫЙ МЕТОД: Экран правил ===
        // === ЭКРАН ПРАВИЛ ===
    renderRulesScreen() {
        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="rules-screen">
                <h1 class="game-title">РЕДКИЙ ОТВЕТ</h1>
                <h2 class="rules-subtitle">Правила игры</h2>
                
                <div class="rules-list">
                    <div class="rule-item">
                        <span class="rule-icon">📺</span>
                        <div class="rule-text">Вас ждет <strong>5 раундов</strong> с вопросами о медиасфере (телеканалы, стриминг, соцсети, радио и интернет-СМИ).</div>
                    </div>
                    <div class="rule-item">
                        <span class="rule-icon">👥</span>
                        <div class="rule-text">Команды отвечают <strong>по очереди</strong>. У каждой команды свой независимый счетчик очков.</div>
                    </div>
                    <div class="rule-item">
                        <span class="rule-icon">💎</span>
                        <div class="rule-text">Чем <strong>реже и неожиданнее</strong> ваш ответ, тем больше очков: <strong>10, 25, 50 или 100</strong>.</div>
                    </div>
                    <div class="rule-item highlight-rule">
                        <span class="rule-icon">🏆</span>
                        <div class="rule-text"><strong>СУПЕР-БОНУС:</strong> Если вашего ответа нет в нашей базе, но это реальное слово по теме вопроса (мы это проверим!), вы получаете <strong>100 очков</strong> за креативность!</div>
                    </div>
                    <div class="rule-item">
                        <span class="rule-icon">⚠️</span>
                        <div class="rule-text">Несуществующие слова, опечатки или ответы не по теме дают <strong>0 очков</strong>.</div>
                    </div>
                </div>
                
                <button class="start-btn" onclick="game.renderTeamSetup()">ПОНЯТНО, НАСТРОИТЬ КОМАНДЫ</button>
            </div>
        `;
    }

    async loadQuestions() {
        try {
            const response = await fetch('questions.json');
            this.questions = await response.json();
        } catch (error) {
            console.error('Ошибка загрузки вопросов:', error);
            this.container.innerHTML = '<div class="error">Не удалось загрузить вопросы</div>';
        }
    }

    // Возврат к выбору игр
    goToSelectGame() {
        window.location.href = '../../select-game.html';
    }

    renderTeamSetup() {
        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="team-setup">
                <h1 class="game-title">🎮 МЕДИАГИК</h1>
                <p class="game-subtitle">Командная версия</p>
                
                <div class="team-inputs">
                    <h3>Названия команд (можно изменить):</h3>
                    ${this.defaultTeams.map((team, i) => `
                        <div class="team-input-group">
                            <div class="color-indicator team-color-${team.color}"></div>
                            <label>Команда ${i + 1}:</label>
                            <input 
                                type="text" 
                                class="team-name-input" 
                                value="${team.name}"
                                data-color="${team.color}"
                                data-index="${i}"
                            >
                        </div>
                    `).join('')}
                </div>
                
                <button class="start-btn" onclick="game.startGame()">НАЧАТЬ ИГРУ</button>
            </div>
        `;

        document.querySelector('.team-name-input').focus();
    }

    startGame() {
        const inputs = document.querySelectorAll('.team-name-input');
        this.teams = Array.from(inputs).map((input, index) => ({
            name: input.value.trim() || this.defaultTeams[index].name,
            color: input.dataset.color,
            score: 0,
            answers: []
        }));

        this.currentQuestionIndex = 0;
        this.currentTeamIndex = 0;
        this.answers = []; // <-- ИСПРАВЛЕНО: было "trenderhis.answers"
        this.renderQuestion();
    }
    renderQuestion() {
        const question = this.questions[this.currentQuestionIndex];
        const currentTeam = this.teams[this.currentTeamIndex];

        this.container.innerHTML = `
        <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
        
        <div class="question-screen">
            <!-- Главный вопрос -->
            <div class="main-question-block">
                <div class="question-meta">
                    <span class="question-number">Вопрос ${this.currentQuestionIndex + 1} из ${this.questions.length}</span>
                    <span class="current-team-badge">
                        <span class="team-color-indicator team-color-${currentTeam.color}"></span>
                        Отвечает: <strong>${currentTeam.name}</strong>
                    </span>
                </div>
                
                <h2 class="main-question-text">${question.question}</h2>
            </div>
            
            <!-- Компактное табло команд -->
            <div class="compact-scoreboard">
                ${this.teams.map((team, i) => `
                    <div class="compact-team ${i === this.currentTeamIndex ? 'active team-color-' + team.color : ''}">
                        <div class="compact-team-header">
                            <div class="color-dot team-color-${team.color}"></div>
                            <span class="compact-team-name">${team.name}</span>
                        </div>
                        <div class="compact-team-score">${team.score}</div>
                    </div>
                `).join('')}
            </div>
            
            <!-- Зона ответа -->
            <div class="answer-zone">
                <div class="answer-input-wrapper">
                    <div class="color-indicator-large team-color-${currentTeam.color}"></div>
                    <input 
                        type="text" 
                        class="answer-input" 
                        placeholder="${currentTeam.name}, введи ответ..."
                        id="answerInput"
                    />
                </div>
                <button class="submit-btn" id="submitBtn">ОТВЕТИТЬ</button>
            </div>
            
            <!-- Список ответов команды -->
            <div class="answers-list" id="answersList">
                ${this.getTeamAnswersHTML()}
            </div>
            
            <!-- Кнопка следующей команды -->
            <div class="question-footer">
                <button class="next-btn" id="nextBtn" style="display: none;">
                    СЛЕДУЮЩАЯ КОМАНДА →
                </button>
            </div>
        </div>
    `;

        const input = document.getElementById('answerInput');
        const submitBtn = document.getElementById('submitBtn');
        const nextBtn = document.getElementById('nextBtn');

        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !submitBtn.disabled) {
                this.submitAnswer();
            }
        });

        submitBtn.addEventListener('click', () => {
            if (!submitBtn.disabled) {
                this.submitAnswer();
            }
        });

        nextBtn.addEventListener('click', () => {
            this.nextTeam();
        });

        input.focus();
    }

    getTeamAnswersHTML() {
        const teamAnswers = this.answers.filter(a =>
            a.questionIndex === this.currentQuestionIndex &&
            a.teamIndex === this.currentTeamIndex
        );

        if (teamAnswers.length === 0) return '';

        return teamAnswers.map(a => `
            <div class="answer-item ${a.animation}">
                <div class="answer-text">${a.answer}</div>
                <div class="answer-points">+${a.points}</div>
                <div class="answer-message">${a.message}</div>
            </div>
        `).join('');
    }

    async submitAnswer() {
        const input = document.getElementById('answerInput');
        const submitBtn = document.getElementById('submitBtn');
        const answer = input.value.trim().toLowerCase();

        if (!answer || this.isLoading) return;

        const validation = this.validateAnswer(answer);
        if (!validation.valid) {
            this.showValidationError(validation.message);
            input.value = '';
            input.focus();
            return;
        }

        this.isLoading = true;
        input.disabled = true;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Проверяем...';

        const question = this.questions[this.currentQuestionIndex];
        const answerData = question.answers[answer];

        let points = 0;
        let message = '';
        let animation = '';

        if (answerData) {
            points = answerData.points;
            message = this.getMessageByLevel(answerData.level);
            animation = this.getAnimationByPoints(points);
        } else {
            // Проверяем через Викисловарь (существует ли слово)
            const existsInWiktionary = await this.checkWiktionary(answer);

            if (existsInWiktionary) {
                // Проверяем через Wikidata (относится ли к категории вопроса)
                const matchesCategory = await this.checkWikidataCategory(answer, this.currentQuestionIndex);

                if (matchesCategory) {
                    points = 100;
                    message = '🏆 СУПЕР-РЕДКИЙ ОТВЕТ!';
                    animation = 'super-rare';
                } else {
                    points = 0;
                    message = '❌ Это слово существует, но не относится к категории вопроса';
                    animation = 'wrong';
                }
            } else {
                points = 0;
                message = '❌ Слово не найдено';
                animation = 'wrong';
            }
        }

        this.teams[this.currentTeamIndex].score += points;

        this.answers.push({
            questionIndex: this.currentQuestionIndex,
            teamIndex: this.currentTeamIndex,
            answer,
            points,
            message,
            animation
        });

        this.renderAnswerResult(answer, points, message, animation);

        this.isLoading = false;
    }

    // ===== НОВЫЙ МЕТОД: ВАЛИДАЦИЯ ОТВЕТА =====
    validateAnswer(answer) {
        // 1. Минимальная длина — 2 символа (одиночные буквы не принимаем)
        if (answer.length < 2) {
            return {
                valid: false,
                message: '⚠️ Слишком короткий ответ! Минимум 2 символа.'
            };
        }

        // 2. Максимальная длина — 50 символов (защита от спама)
        if (answer.length > 50) {
            return {
                valid: false,
                message: '⚠️ Слишком длинный ответ! Максимум 50 символов.'
            };
        }

        // 3. Проверка на повторяющиеся символы ("аааа", "щщщщ")
        if (/^(.)\1+$/.test(answer)) {
            return {
                valid: false,
                message: '⚠️ Ответ не может состоять из одинаковых символов!'
            };
        }

        // 4. Проверка на "мусор" — только спецсимволы/цифры без букв
        if (!/[а-яёa-z]/i.test(answer)) {
            return {
                valid: false,
                message: '⚠️ Ответ должен содержать хотя бы одну букву!'
            };
        }

        // 5. Проверка на явный спам (слишком много небуквенных символов)
        const lettersCount = (answer.match(/[а-яёa-z]/gi) || []).length;
        if (lettersCount < answer.length * 0.5) {
            return {
                valid: false,
                message: '⚠️ Слишком много спецсимволов или цифр!'
            };
        }

        return { valid: true };
    }

    // ===== НОВЫЙ МЕТОД: ПОКАЗ ОШИБКИ ВАЛИДАЦИИ =====
    showValidationError(message) {
        const input = document.getElementById('answerInput');

        // Создаём временное сообщение об ошибке
        const errorEl = document.createElement('div');
        errorEl.className = 'validation-error';
        errorEl.textContent = message;

        input.parentElement.appendChild(errorEl);

        // Анимация тряски поля ввода
        input.classList.add('shake');

        // Убираем через 2.5 секунды
        setTimeout(() => {
            errorEl.remove();
            input.classList.remove('shake');
        }, 2500);
    }

    async checkWiktionary(word) {
        try {
            const url = `https://ru.wiktionary.org/w/api.php?action=query&titles=${encodeURIComponent(word)}&format=json&origin=*`;
            const response = await fetch(url);
            const data = await response.json();

            const pages = data.query.pages;
            const pageId = Object.keys(pages)[0];

            return pageId !== '-1' && pages[pageId].missing !== '';
        } catch (error) {
            console.error('Ошибка проверки Викисловаря:', error);
            return false;
        }
    }

    // Проверка через Wikidata — относится ли слово к категории вопроса
    async checkWikidataCategory(word, questionIndex) {
        try {
            // Маппинг вопросов к Wikidata типам (P31 — instance of)
            const categoryTypes = {
                0: ['Q124714', 'Q2004784', 'Q1100215'], // телеканал, телесеть, телевизионная станция
                1: ['Q111713081', 'Q111713082'], // стриминговый сервис, видеохостинг
                2: ['Q171', 'Q202833'], // социальная сеть, мессенджер
                3: ['Q14350', 'Q11032'], // радиостанция, радиовещание
                4: ['Q11032', 'Q11032'] // медиапортал, интернет-издание
            };

            const types = categoryTypes[questionIndex] || [];
            if (types.length === 0) return false;

            // Ищем сущность в Wikidata по названию
            const searchUrl = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(word)}&language=ru&format=json&origin=*`;
            const searchResponse = await fetch(searchUrl);
            const searchData = await searchResponse.json();

            if (!searchData.search || searchData.search.length === 0) {
                return false;
            }

            // Берём первый результат и проверяем его тип
            const entityId = searchData.search[0].id;
            const entityUrl = `https://www.wikidata.org/wiki/Special:EntityData/${entityId}.json`;
            const entityResponse = await fetch(entityUrl);
            const entityData = await entityResponse.json();

            const entity = entityData.entities[entityId];
            if (!entity || !entity.claims || !entity.claims.P31) {
                return false;
            }

            // Проверяем, есть ли среди типов сущности нужный нам
            const instanceTypes = entity.claims.P31.map(claim => claim.mainsnak.datavalue.value.id);

            return types.some(type => instanceTypes.includes(type));
        } catch (error) {
            console.error('Ошибка проверки Wikidata:', error);
            return false;
        }
    }

    getMessageByLevel(level) {
        const messages = {
            'обычный': '⭐ Обычный ответ',
            'необычный': '🌟 Необычный ответ',
            'редкий': '💎 Редкий ответ',
            'неожиданный': '🏆 Неожиданный ответ'
        };
        return messages[level] || '';
    }

    getAnimationByPoints(points) {
        if (points >= 100) return 'super-rare';
        if (points >= 50) return 'rare';
        if (points >= 25) return 'uncommon';
        if (points >= 10) return 'common';
        return 'wrong';
    }

    renderAnswerResult(answer, points, message, animation) {
        const answersList = document.getElementById('answersList');
        const nextBtn = document.getElementById('nextBtn');
        const submitBtn = document.getElementById('submitBtn');
        const input = document.getElementById('answerInput');

        const answerItem = document.createElement('div');
        answerItem.className = `answer-item ${animation}`;
        answerItem.innerHTML = `
            <div class="answer-text">${answer}</div>
            <div class="answer-points">+${points}</div>
            <div class="answer-message">${message}</div>
        `;

        answersList.appendChild(answerItem);
        answersList.scrollTop = answersList.scrollHeight;

        this.updateScoreboard();

        if (points > 0) {
            input.disabled = true;
            submitBtn.disabled = true;
            submitBtn.textContent = '✓ Ответ принят';
            submitBtn.classList.add('disabled');
            nextBtn.style.display = 'block';
            nextBtn.focus();
        } else {
            input.disabled = false;
            submitBtn.disabled = false;
            submitBtn.textContent = 'ОТВЕТИТЬ';
            submitBtn.classList.remove('disabled');
            input.value = '';
            input.focus();
        }
    }

    updateScoreboard() {
        const scoreboard = document.querySelector('.scoreboard');
        if (scoreboard) {
            scoreboard.innerHTML = this.teams.map((team, i) => `
                <div class="team-score ${i === this.currentTeamIndex ? 'active team-color-' + team.color : ''}">
                    <div class="color-dot team-color-${team.color}"></div>
                    <div class="team-name">${team.name}</div>
                    <div class="team-points">${team.score}</div>
                </div>
            `).join('');
        }
    }

    nextTeam() {
        this.currentTeamIndex++;

        if (this.currentTeamIndex >= this.teams.length) {
            this.currentTeamIndex = 0;
            this.currentQuestionIndex++;
        }

        if (this.currentQuestionIndex < this.questions.length) {
            this.renderQuestion();
        } else {
            this.renderEndScreen();
        }
    }

    renderEndScreen() {
        const sortedTeams = [...this.teams].sort((a, b) => b.score - a.score);

        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="end-screen">
                <h1 class="end-title">🎉 ИГРА ОКОНЧЕНА!</h1>
                
                <div class="final-leaderboard">
                    <h2>Итоговая таблица</h2>
                    ${sortedTeams.map((team, index) => `
                        <div class="leaderboard-item ${index === 0 ? 'winner' : ''}">
                            <div class="leaderboard-rank">${index + 1}</div>
                            <div class="color-indicator team-color-${team.color}"></div>
                            <div class="leaderboard-info">
                                <div class="leaderboard-name">${team.name}</div>
                                <div class="leaderboard-stats">
                                    ${this.answers.filter(a => a.teamIndex === this.teams.indexOf(team) && a.points > 0).length} правильных ответов
                                </div>
                            </div>
                            <div class="leaderboard-score">${team.score} очков</div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="detailed-stats">
                    <h3>Детальная статистика по командам:</h3>
                    ${this.teams.map(team => `
                        <div class="team-details">
                            <h4>
                                <span class="color-dot team-color-${team.color}"></span>
                                ${team.name} (${team.score} очков)
                            </h4>
                            <div class="team-answers">
                                ${this.answers
                .filter(a => a.teamIndex === this.teams.indexOf(team))
                .map(a => `
                                        <div class="detail-answer ${a.points > 0 ? 'correct' : 'wrong'}">
                                            <span>${a.answer}</span>
                                            <span>+${a.points}</span>
                                        </div>
                                    `).join('') || '<div class="no-answers">Нет ответов</div>'}
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="end-buttons">
                    <button class="restart-btn" onclick="game.restart()">ИГРАТЬ СНОВА</button>
                    <button class="back-to-games-btn-large" onclick="game.goToSelectGame()">К ВЫБОРУ ИГР</button>
                </div>
            </div>
        `;
    }

    restart() {
        this.renderTeamSetup();
    }
}

const game = new MediaGikGame('game-container');