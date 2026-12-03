// ============================================
// ИГРА 3: НАШШПИОНАЖ (Guesspionage)
// ============================================

class GuesspionageGame {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.teams = [];
        this.questions = null;

        this.currentRound = 1;
        this.currentQuestionIndex = 0;
        this.currentTeamIndex = 0;

        this.phase = 'leader';
        this.timer = null;
        this.timeLeft = 0;
        this.isLoading = false;

        this.leaderAnswer = null;
        this.bets = {};
        this.finalSelections = {};

        this.defaultTeams = [
            { name: 'Красная команда', color: 'red' },
            { name: 'Синяя команда', color: 'blue' },
            { name: 'Жёлтая команда', color: 'yellow' },
            { name: 'Зелёная команда', color: 'green' },
            { name: 'Фиолетовая команда', color: 'purple' }
        ];

        this.init();
    }

    // ==================== ЗАГРУЗКА ВОПРОСОВ ====================
    async loadQuestions() {
        try {
            const response = await fetch('questions.json');
            if (!response.ok) throw new Error('Не удалось загрузить questions3.json');
            this.questions = await response.json();
        } catch (error) {
            console.error('Ошибка загрузки вопросов:', error);
            this.container.innerHTML = `
                <div class="error" style="padding: 40px; text-align: center; color: var(--red); border: 3px solid var(--red); box-shadow: 8px 8px 0 var(--red); font-size: 1rem; text-transform: uppercase; letter-spacing: 2px;">
                    Не удалось загрузить вопросы. Проверьте файл questions3.json
                </div>
            `;
        }
    }

    async init() {
        await this.loadQuestions();
        this.renderRulesScreen();
    }

    // ==================== ПРАВИЛА ====================
    renderRulesScreen() {
        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="rules-screen">
                <h1 class="game-title">НАШШПИОНАЖ</h1>
                <h2 class="rules-subtitle">Правила игры</h2>
                
                <div class="rules-list">
                    <div class="rule-item">
                        <span class="rule-icon">🎯</span>
                        <div class="rule-text">Вас ждут <strong>2 раунда</strong>. В каждом раунде каждая команда по очереди становится <strong>«лидером»</strong> и получает свой вопрос-опрос.</div>
                    </div>
                    <div class="rule-item">
                        <span class="rule-icon">⚖️</span>
                        <div class="rule-text">Лидер называет процент от 0 до 100. У него <strong>30 секунд</strong>. Остальные команды ставят: <strong>выше или ниже</strong> названного числа.</div>
                    </div>
                    <div class="rule-item highlight-rule">
                        <span class="rule-icon">🔥</span>
                        <div class="rule-text"><strong>ДВОЙНЫЕ ОЧКИ:</strong> Кнопки «НАМНОГО ВЫШЕ / НИЖЕ» дают <strong>500 очков</strong>, если реальный ответ отличается от ответа лидера больше чем на 15%.</div>
                    </div>
                    <div class="rule-item">
                        <span class="rule-icon">💯</span>
                        <div class="rule-text"><strong>Лидер</strong> получает до 1000 очков за точность. Ошибка больше 30% = 0 очков.</div>
                    </div>
                    <div class="rule-item">
                        <span class="rule-icon">🏆</span>
                        <div class="rule-text"><strong>ФИНАЛ:</strong> 9 вариантов ответа. Каждая команда выбирает <strong>3 самых популярных</strong> за 40 секунд. Очки = сумма процентов × 10.</div>
                    </div>
                </div>
                
                <button class="start-btn" onclick="game.renderTeamSetup()">ПОНЯТНО, НАСТРОИТЬ КОМАНДЫ</button>
            </div>
        `;
    }

    goToSelectGame() {
        this.clearTimer();
        window.location.href = '../../select-game.html';
    }

    // ==================== НАСТРОЙКА КОМАНД ====================
    renderTeamSetup() {
        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="team-setup">
                <h1 class="game-title">НАШШПИОНАЖ</h1>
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
            score: 0
        }));

        this.currentRound = 1;
        this.currentQuestionIndex = 0;
        this.currentTeamIndex = 0;
        this.phase = 'leader';
        this.leaderAnswer = null;
        this.bets = {};
        this.finalSelections = {};

        this.startRound();
    }

    // ==================== РАУНД ====================
    startRound() {
        this.currentQuestionIndex = 0;
        this.currentTeamIndex = 0;
        this.startLeaderPhase();
    }

    getCurrentQuestions() {
        return this.currentRound === 1 ? this.questions.round1 : this.questions.round2;
    }

    // ==================== ФАЗА ЛИДЕРА ====================
    startLeaderPhase() {
        this.phase = 'leader';
        this.leaderAnswer = null;
        this.bets = {};
        this.timeLeft = 30;

        const questions = this.getCurrentQuestions();
        const question = questions[this.currentQuestionIndex];
        const leaderTeam = this.teams[this.currentTeamIndex];

        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="question-screen">
                <div class="jackbox-layout">
                    <div class="jackbox-header">
                        <div class="jackbox-topic">Раунд ${this.currentRound} • Вопрос для команды ${this.currentTeamIndex + 1}</div>
                        <h2 class="jackbox-question">${question.question}</h2>
                    </div>

                    <div class="leader-panel">
                        <div class="leader-avatar" style="background: var(--c-${leaderTeam.color}); border-color: var(--c-${leaderTeam.color}); box-shadow: 0 0 20px var(--c-${leaderTeam.color});">
                            <span style="font-size: 2.5rem;">\</span>
                        </div>
                        <div class="leader-name">${leaderTeam.name}</div>
                        <div style="font-size: 0.8rem; color: var(--gray); text-transform: uppercase; letter-spacing: 1px; margin-top: -8px;">лидер</div>
                        <div class="leader-score">${leaderTeam.score} очков</div>
                    </div>

                    <div class="chart-panel">
                        <div class="timer-container" id="timerContainer">
                            <div class="timer-display" id="timerDisplay">${this.timeLeft}</div>
                            <div class="timer-label">секунд на ответ</div>
                        </div>

                        <div class="interactive-chart-container" id="interactiveChart">
                            <svg class="interactive-chart" viewBox="0 0 200 200">
                                <circle class="chart-bg" cx="100" cy="100" r="80" />
                                <circle class="chart-fill" id="chartFill" cx="100" cy="100" r="80"
                                        stroke-dasharray="0 502.65" />
                            </svg>
                            <div class="chart-center-box">
                                <div class="chart-percent-value" id="chartPercentValue">0%</div>
                                <div class="chart-percent-label">двигайте мышью</div>
                            </div>
                        </div>
                    </div>

                    <div class="bets-panel">
                        ${this.teams.map((team, i) => `
                            <div class="bet-team-item ${i === this.currentTeamIndex ? 'current' : ''}">
                                <div class="bet-arrow pending">—</div>
                                <div class="bet-team-info">
                                    <div class="bet-team-name">${team.name}</div>
                                    <div class="bet-team-score">${team.score} очков</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="chart-hint">
                    Зажмите левую кнопку мыши и двигайте по кругу. <strong>Кликните кнопку ниже</strong> для подтверждения.
                </div>

                <button class="confirm-answer-btn" id="confirmAnswerBtn" disabled>
                    ЗАФИКСИРОВАТЬ ОТВЕТ
                </button>
            </div>
        `;

        this.setupInteractiveChart();
        this.startTimer();
    }

    setupInteractiveChart() {
        const container = document.getElementById('interactiveChart');
        const chartFill = document.getElementById('chartFill');
        const percentValue = document.getElementById('chartPercentValue');
        const confirmBtn = document.getElementById('confirmAnswerBtn');

        if (!container || !chartFill || !percentValue || !confirmBtn) {
            console.error('Элементы диаграммы не найдены');
            return;
        }

        const cx = 100, cy = 100, r = 80;
        const circumference = 2 * Math.PI * r;
        let currentPercent = 0;
        let isDragging = false;

        const updateChart = (clientX, clientY) => {
            const rect = container.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            const dx = clientX - centerX;
            const dy = clientY - centerY;

            let angle = Math.atan2(dy, dx);
            angle = angle + Math.PI / 2;
            if (angle < 0) angle += 2 * Math.PI;

            currentPercent = Math.round((angle / (2 * Math.PI)) * 100);
            currentPercent = Math.max(0, Math.min(100, currentPercent));

            const filled = (currentPercent / 100) * circumference;
            chartFill.setAttribute('stroke-dasharray', `${filled} ${circumference}`);

            percentValue.textContent = currentPercent + '%';

            this.leaderAnswer = currentPercent;
            confirmBtn.disabled = false;
        };

        container.addEventListener('mousedown', (e) => {
            if (e.button === 0) {
                isDragging = true;
                updateChart(e.clientX, e.clientY);
            }
        });

        container.addEventListener('mousemove', (e) => {
            if (isDragging) {
                updateChart(e.clientX, e.clientY);
            }
        });

        const stopDragging = () => {
            isDragging = false;
        };

        container.addEventListener('mouseup', stopDragging);
        container.addEventListener('mouseleave', stopDragging);
        document.addEventListener('mouseup', stopDragging);

        // Обработчик кнопки подтверждения
        confirmBtn.addEventListener('click', () => {
            console.log('Кнопка нажата, leaderAnswer:', this.leaderAnswer);
            if (this.leaderAnswer !== null) {
                this.clearTimer();
                this.startBettingPhase();
            }
        });

        // Touch-поддержка
        container.addEventListener('touchstart', (e) => {
            e.preventDefault();
            isDragging = true;
            const touch = e.touches[0];
            updateChart(touch.clientX, touch.clientY);
        }, { passive: false });

        container.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (isDragging) {
                const touch = e.touches[0];
                updateChart(touch.clientX, touch.clientY);
            }
        }, { passive: false });

        container.addEventListener('touchend', () => {
            isDragging = false;
        });
    }

    submitLeaderAnswer() {
        if (this.leaderAnswer !== null) {
            this.clearTimer();
            this.startBettingPhase();
        }
    }

    // ==================== ФАЗА СТАВОК ====================
    startBettingPhase() {
        this.phase = 'betting';
        this.currentBettingTeamIndex = 0;
        this.showNextBettingTeam();
    }

    showNextBettingTeam() {
        while (this.currentBettingTeamIndex === this.currentTeamIndex) {
            this.currentBettingTeamIndex++;
        }

        if (this.currentBettingTeamIndex >= this.teams.length) {
            this.showRoundResult();
            return;
        }

        const questions = this.getCurrentQuestions();
        const question = questions[this.currentQuestionIndex];
        const leaderTeam = this.teams[this.currentTeamIndex];

        const leaderAngle = (this.leaderAnswer / 100) * 360;
        const r = 90;
        const cx = 100, cy = 100;
        const leaderRad = (leaderAngle - 90) * Math.PI / 180;
        const leaderPath = `M ${cx} ${cy} L ${cx + r * Math.cos(-Math.PI/2)} ${cy + r * Math.sin(-Math.PI/2)} A ${r} ${r} 0 ${leaderAngle > 180 ? 1 : 0} 1 ${cx + r * Math.cos(leaderRad)} ${cy + r * Math.sin(leaderRad)} Z`;

        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="question-screen">
                <div class="jackbox-layout">
                    <div class="jackbox-header">
                        <div class="jackbox-topic">${question.topic} • Раунд ${this.currentRound} • Вопрос ${this.currentQuestionIndex + 1}</div>
                        <h2 class="jackbox-question">${question.question}</h2>
                    </div>

                    <div class="leader-panel">
                        <div class="leader-avatar" style="background: var(--c-${leaderTeam.color}); border-color: var(--c-${leaderTeam.color}); box-shadow: 0 0 20px var(--c-${leaderTeam.color});">
                            <span style="font-size: 2.5rem;">🎯</span>
                        </div>
                        <div class="leader-name">${leaderTeam.name}</div>
                        <div style="font-size: 0.8rem; color: var(--gray); text-transform: uppercase; letter-spacing: 1px; margin-top: -8px;">лидер</div>
                        <div class="leader-score">${leaderTeam.score} очков</div>
                    </div>

                    <div class="chart-panel">
                        <div class="pie-chart-container">
                            <svg class="pie-chart" viewBox="0 0 200 200">
                                <circle cx="100" cy="100" r="90" fill="none" stroke="#3a3a3a" stroke-width="20" />
                                <path d="${leaderPath}" fill="var(--lime)" opacity="0.9" />
                            </svg>
                            <div class="chart-labels" style="flex-direction: column; gap: 6px;">
                                <div style="font-size: 0.7rem; color: var(--gray); text-transform: uppercase; letter-spacing: 2px;">Ответ лидера</div>
                                <div class="chart-leader-value" style="font-size: 2rem;">${this.leaderAnswer}%</div>
                                <div style="font-size: 0.7rem; color: var(--gray); text-transform: uppercase; letter-spacing: 1px; margin-top: 4px;">Реальный % скрыт</div>
                            </div>
                        </div>
                    </div>

                    <div class="bets-panel">
                        ${this.teams.map((team, i) => {
                            if (i === this.currentTeamIndex) return '';
                            const bet = this.bets[i];
                            const isCurrent = i === this.currentBettingTeamIndex;
                            let arrowClass = 'pending';
                            let arrowSymbol = '?';
                            if (bet) {
                                arrowClass = bet.choice;
                                const symbols = { higher: '↑', lower: '↓', muchHigher: '↑↑', muchLower: '↓↓' };
                                arrowSymbol = symbols[bet.choice];
                            }
                            return `
                                <div class="bet-team-item ${isCurrent ? 'current' : ''}">
                                    <div class="bet-arrow ${arrowClass}">${arrowSymbol}</div>
                                    <div class="bet-team-info">
                                        <div class="bet-team-name">${team.name}</div>
                                        <div class="bet-team-score">${team.score} очков</div>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>

                <div style="margin-top: 30px;">
                    <div style="font-size: 1rem; color: var(--lime); text-transform: uppercase; letter-spacing: 2px; margin-bottom: 16px; text-align: center;">
                        Ставку делает: ${this.teams[this.currentBettingTeamIndex].name}
                    </div>
                    <div class="bet-actions">
                        <button class="bet-action-btn higher" onclick="game.submitBet('higher')">
                            <span>↑ ВЫШЕ</span>
                            <span class="bet-hint">реальный % больше, чем ${this.leaderAnswer}%</span>
                            <span class="bet-points">+250 очков</span>
                        </button>
                        <button class="bet-action-btn lower" onclick="game.submitBet('lower')">
                            <span>↓ НИЖЕ</span>
                            <span class="bet-hint">реальный % меньше, чем ${this.leaderAnswer}%</span>
                            <span class="bet-points">+250 очков</span>
                        </button>
                        <button class="bet-action-btn muchHigher" onclick="game.submitBet('muchHigher')">
                            <span>↑↑ НАМНОГО ВЫШЕ</span>
                            <span class="bet-hint">реальный % больше на 15+ пунктов</span>
                            <span class="bet-points">+500 очков</span>
                        </button>
                        <button class="bet-action-btn muchLower" onclick="game.submitBet('muchLower')">
                            <span>↓↓ НАМНОГО НИЖЕ</span>
                            <span class="bet-hint">реальный % меньше на 15+ пунктов</span>
                            <span class="bet-points">+500 очков</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    submitBet(choice) {
        this.bets[this.currentBettingTeamIndex] = { choice };
        this.currentBettingTeamIndex++;
        this.showNextBettingTeam();
    }

    // ==================== РЕЗУЛЬТАТ РАУНДА ====================
    showRoundResult() {
        this.phase = 'result';
        const questions = this.getCurrentQuestions();
        const question = questions[this.currentQuestionIndex];
        const realAnswer = question.correctAnswer;
        const leaderDiff = Math.abs(this.leaderAnswer - realAnswer);

        let leaderPoints = 0;
        if (leaderDiff <= 30) {
            leaderPoints = Math.round(1000 * (1 - leaderDiff / 30));
        }
        this.teams[this.currentTeamIndex].score += leaderPoints;

        const betResults = [];
        for (let i = 0; i < this.teams.length; i++) {
            if (i === this.currentTeamIndex) continue;
            const bet = this.bets[i];
            if (!bet) continue;

            let points = 0;
            let correct = false;
            let isBonus = false;

            const diff = realAnswer - this.leaderAnswer;

            if (bet.choice === 'higher' && realAnswer > this.leaderAnswer) {
                points = 250;
                correct = true;
            } else if (bet.choice === 'lower' && realAnswer < this.leaderAnswer) {
                points = 250;
                correct = true;
            } else if (bet.choice === 'muchHigher' && diff >= 15) {
                points = 500;
                correct = true;
                isBonus = true;
            } else if (bet.choice === 'muchLower' && diff <= -15) {
                points = 500;
                correct = true;
                isBonus = true;
            }

            this.teams[i].score += points;
            betResults.push({
                teamIndex: i,
                choice: bet.choice,
                points,
                correct,
                isBonus
            });
        }

        const choiceLabels = {
            higher: 'Выше',
            lower: 'Ниже',
            muchHigher: 'Намного выше',
            muchLower: 'Намного ниже'
        };

        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="question-screen">
                <div class="jackbox-header" style="text-align: center;">
                    <div class="jackbox-topic">${question.topic} • Раунд ${this.currentRound} • Вопрос ${this.currentQuestionIndex + 1}</div>
                    <h2 class="jackbox-question">${question.question}</h2>
                </div>

                <div class="round-result">
                    <div class="real-answer-label">Реальный ответ</div>
                    <div class="real-answer">${realAnswer}%</div>
                    <div style="font-size: 0.9rem; color: var(--gray); margin-top: 10px;">
                        Лидер (${this.teams[this.currentTeamIndex].name}) назвал: ${this.leaderAnswer}%
                    </div>
                    <div style="font-family: var(--font-display); font-size: 1.1rem; color: var(--lime); text-transform: uppercase; margin-top: 20px; letter-spacing: 1px;">
                        Очки лидера: +${leaderPoints}
                    </div>
                    
                    ${betResults.map(r => `
                        <div class="team-result-item ${r.correct ? (r.isBonus ? 'bonus' : 'correct') : 'wrong'}">
                            <div>
                                <div class="team-result-name">
                                    <span class="color-dot team-color-${this.teams[r.teamIndex].color}" style="margin-right: 8px;"></span>
                                    ${this.teams[r.teamIndex].name}
                                </div>
                                <div class="team-result-bet">${choiceLabels[r.choice]}</div>
                            </div>
                            <div class="team-result-points">${r.correct ? '+' + r.points : '0'}</div>
                        </div>
                    `).join('')}
                </div>

                <div class="compact-scoreboard">
                    ${this.teams.map((team) => `
                        <div class="compact-team">
                            <div class="compact-team-header">
                                <div class="color-dot team-color-${team.color}"></div>
                                <span class="compact-team-name">${team.name}</span>
                            </div>
                            <div class="compact-team-score">${team.score}</div>
                        </div>
                    `).join('')}
                </div>

                <button class="next-btn" onclick="game.nextQuestion()" style="margin-top: 20px;">
                    ${this.currentTeamIndex < this.teams.length - 1 ? 'СЛЕДУЮЩАЯ КОМАНДА →' : (this.currentRound === 1 ? 'РАУНД 2 →' : 'К ФИНАЛУ →')}
                </button>
            </div>
        `;
    }

    nextQuestion() {
        const questions = this.getCurrentQuestions();
        this.currentTeamIndex++;

        if (this.currentTeamIndex >= this.teams.length || this.currentTeamIndex >= questions.length) {
            if (this.currentRound === 1) {
                this.currentRound = 2;
                this.currentTeamIndex = 0;
                this.currentQuestionIndex = 0;
                this.startRound();
            } else {
                this.startFinalRound();
            }
        } else {
            this.currentQuestionIndex = this.currentTeamIndex;
            this.startLeaderPhase();
        }
    }

    // ==================== ФАЙНАЛ ====================
    startFinalRound() {
        this.phase = 'final';
        this.currentFinalTeamIndex = 0;
        this.finalSelections = {};
        this.timeLeft = 40;
        this.showFinalQuestion();
    }

    showFinalQuestion() {
        const final = this.questions.final;
        const team = this.teams[this.currentFinalTeamIndex];

        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="question-screen">
                <div class="jackbox-header" style="text-align: center;">
                    <div class="jackbox-topic">ФИНАЛЬНЫЙ РАУНД • ${final.topic}</div>
                    <h2 class="jackbox-question">${final.question}</h2>
                </div>

                <div class="timer-container" id="timerContainer">
                    <div class="timer-display" id="timerDisplay">${this.timeLeft}</div>
                    <div class="timer-label">секунд на выбор 3 ответов</div>
                </div>

                <div class="final-selection-info">
                    <div class="count" id="selectionCount">0 / 3</div>
                    <div class="label">выбрано вариантов</div>
                </div>

                <div class="final-options-grid" id="finalOptionsGrid">
                    ${final.options.map((opt, i) => `
                        <div class="final-option" data-index="${i}" onclick="game.toggleFinalOption(${i})">
                            <span class="final-option-number">#${i + 1}</span>
                            <div class="final-option-text">${opt.text}</div>
                        </div>
                    `).join('')}
                </div>

                <button class="submit-btn" id="finalSubmitBtn" disabled onclick="game.submitFinalSelection()">
                    ЗАФИКСИРОВАТЬ ВЫБОР
                </button>

                <div class="compact-scoreboard" style="margin-top: 30px;">
                    ${this.teams.map((t, i) => `
                        <div class="compact-team ${i === this.currentFinalTeamIndex ? 'active team-color-' + t.color : ''}">
                            <div class="compact-team-header">
                                <div class="color-dot team-color-${t.color}"></div>
                                <span class="compact-team-name">${t.name}</span>
                            </div>
                            <div class="compact-team-score">${t.score}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        this.startTimer();
    }

    toggleFinalOption(index) {
        if (!this.finalSelections[this.currentFinalTeamIndex]) {
            this.finalSelections[this.currentFinalTeamIndex] = [];
        }
        const selections = this.finalSelections[this.currentFinalTeamIndex];
        const pos = selections.indexOf(index);

        if (pos >= 0) selections.splice(pos, 1);
        else if (selections.length < 3) selections.push(index);

        this.updateFinalUI();
    }

    updateFinalUI() {
        const selections = this.finalSelections[this.currentFinalTeamIndex] || [];
        const countEl = document.getElementById('selectionCount');
        const submitBtn = document.getElementById('finalSubmitBtn');
        const options = document.querySelectorAll('.final-option');

        if (countEl) countEl.textContent = `${selections.length} / 3`;
        if (submitBtn) submitBtn.disabled = selections.length !== 3;

        options.forEach((opt, i) => {
            if (selections.includes(i)) {
                opt.classList.add('selected');
                opt.classList.remove('disabled');
            } else {
                opt.classList.remove('selected');
                if (selections.length >= 3) opt.classList.add('disabled');
                else opt.classList.remove('disabled');
            }
        });
    }

    submitFinalSelection() {
        const selections = this.finalSelections[this.currentFinalTeamIndex];
        if (!selections || selections.length !== 3) return;

        this.clearTimer();
        this.currentFinalTeamIndex++;

        if (this.currentFinalTeamIndex >= this.teams.length) {
            this.showFinalResult();
        } else {
            this.showFinalQuestion();
        }
    }

    showFinalResult() {
        const final = this.questions.final;

        const teamResults = this.teams.map((team, i) => {
            const selections = this.finalSelections[i] || [];
            const totalPercent = selections.reduce((sum, idx) => sum + final.options[idx].percent, 0);
            const points = totalPercent * 10;
            team.score += Math.round(points);
            return { team, selections, totalPercent, points: Math.round(points) };
        });

        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="question-screen">
                <div class="jackbox-header" style="text-align: center;">
                    <div class="jackbox-topic">РЕЗУЛЬТАТ ФИНАЛА • ${final.topic}</div>
                    <h2 class="jackbox-question">${final.question}</h2>
                </div>

                <div class="final-options-grid" style="margin-bottom: 30px;">
                    ${final.options.map((opt, i) => {
                        const selectedBy = teamResults.filter(r => r.selections.includes(i));
                        const isSelected = selectedBy.length > 0;
                        return `
                            <div class="final-option revealed ${isSelected ? 'selected' : ''}">
                                <span class="final-option-number">#${i + 1}</span>
                                <div class="final-option-text">${opt.text}</div>
                                <div class="percent-bar" style="width: ${opt.percent}%;"></div>
                                <div class="percent-value">${opt.percent}%</div>
                            </div>
                        `;
                    }).join('')}
                </div>

                <div class="round-result">
                    ${teamResults.map(r => `
                        <div class="team-result-item ${r.points >= 1500 ? 'bonus' : 'correct'}">
                            <div>
                                <div class="team-result-name">
                                    <span class="color-dot team-color-${r.team.color}" style="margin-right: 8px;"></span>
                                    ${r.team.name}
                                </div>
                                <div class="team-result-bet">Сумма процентов: ${r.totalPercent}%</div>
                            </div>
                            <div class="team-result-points">+${r.points}</div>
                        </div>
                    `).join('')}
                </div>

                <div class="compact-scoreboard">
                    ${this.teams.map((team) => `
                        <div class="compact-team">
                            <div class="compact-team-header">
                                <div class="color-dot team-color-${team.color}"></div>
                                <span class="compact-team-name">${team.name}</span>
                            </div>
                            <div class="compact-team-score">${team.score}</div>
                        </div>
                    `).join('')}
                </div>

                <button class="next-btn" onclick="game.showEndScreen()" style="margin-top: 20px;">ПОКАЗАТЬ ИТОГИ →</button>
            </div>
        `;
    }

    // ==================== ТАЙМЕР ====================
    startTimer() {
        this.clearTimer();
        this.updateTimerDisplay();
        this.timer = setInterval(() => {
            this.timeLeft--;
            this.updateTimerDisplay();
            if (this.timeLeft <= 0) {
                this.clearTimer();
                this.onTimerExpired();
            }
        }, 1000);
    }

    clearTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    updateTimerDisplay() {
        const display = document.getElementById('timerDisplay');
        const container = document.getElementById('timerContainer');
        if (display) display.textContent = this.timeLeft;
        if (container) {
            if (this.timeLeft <= 10) container.classList.add('urgent');
            else container.classList.remove('urgent');
        }
    }

    onTimerExpired() {
        if (this.phase === 'leader') {
            if (this.leaderAnswer === null) {
                this.leaderAnswer = 50;
            }
            this.startBettingPhase();
        } else if (this.phase === 'final') {
            if (!this.finalSelections[this.currentFinalTeamIndex] || 
                this.finalSelections[this.currentFinalTeamIndex].length < 3) {
                const all = [0,1,2,3,4,5,6,7,8];
                const selected = this.finalSelections[this.currentFinalTeamIndex] || [];
                const remaining = all.filter(i => !selected.includes(i));
                while (selected.length < 3 && remaining.length > 0) {
                    const rand = Math.floor(Math.random() * remaining.length);
                    selected.push(remaining.splice(rand, 1)[0]);
                }
                this.finalSelections[this.currentFinalTeamIndex] = selected;
            }
            this.submitFinalSelection();
        }
    }

    // ==================== ФИНАЛЬНЫЙ ЭКРАН ====================
    showEndScreen() {
        const sortedTeams = [...this.teams].sort((a, b) => b.score - a.score);

        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="end-screen">
                <h1 class="end-title">ИГРА ОКОНЧЕНА!</h1>
                
                <div class="final-leaderboard">
                    <h2>Итоговая таблица</h2>
                    ${sortedTeams.map((team, index) => `
                        <div class="leaderboard-item ${index === 0 ? 'winner' : ''}">
                            <div class="leaderboard-rank">${index + 1}</div>
                            <div class="color-indicator team-color-${team.color}"></div>
                            <div class="leaderboard-info">
                                <div class="leaderboard-name">${team.name}</div>
                            </div>
                            <div class="leaderboard-score">${team.score} очков</div>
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

const game = new GuesspionageGame('game-container');