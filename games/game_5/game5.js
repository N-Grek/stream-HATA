// ============================================
// ИГРА 5: МЕМАЧ
// ============================================

class MemeGame {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.timer = null;
        this.timeLeft = 0;
        this.phase = null; // 'creation' | 'voting'

        this.votes = {}; // votingTeamIndex -> votedForMemeIndex
        this.currentVotingTeamIndex = 0;

        // Мемы, которые показывает стример.
        // Заполните src ссылками на картинки, когда они появятся.
        // Если src пуст — на экране будет заглушка с номером.
        this.memes = [
            { index: 0, teamName: 'Красная команда', teamColor: 'red',    src: '' },
            { index: 1, teamName: 'Синяя команда',   teamColor: 'blue',   src: '' },
            { index: 2, teamName: 'Жёлтая команда',  teamColor: 'yellow', src: '' },
            { index: 3, teamName: 'Зелёная команда', teamColor: 'green',  src: '' },
            { index: 4, teamName: 'Фиолетовая команда', teamColor: 'purple', src: '' }
        ];

        this.teams = [
            { name: 'Красная команда', color: 'red' },
            { name: 'Синяя команда', color: 'blue' },
            { name: 'Жёлтая команда', color: 'yellow' },
            { name: 'Зелёная команда', color: 'green' },
            { name: 'Фиолетовая команда', color: 'purple' }
        ];

        this.init();
    }

    init() {
        this.renderRulesScreen();
    }

    // ==================== ЭКРАН ПРАВИЛ ====================
    renderRulesScreen() {
        this.clearTimer();
        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="rules-screen">
                <h1 class="game-title">МЕМАЧ</h1>
                <h2 class="rules-subtitle">Правила игры</h2>
                
                <div class="rules-list">
                    <div class="rule-item">
                        <span class="rule-icon">🎨</span>
                        <div class="rule-text">У команд есть <strong>10 минут</strong>, чтобы создать мем по шаблону кота. Используйте любой редактор: Paint, Photoshop, мобильные приложения.</div>
                    </div>
                    <div class="rule-item">
                        <span class="rule-icon">📤</span>
                        <div class="rule-text">Готовый мем нужно <strong>отправить стримеру</strong> (в чат трансляции или организаторам). На сайт ничего загружать не нужно.</div>
                    </div>
                    <div class="rule-item highlight-rule">
                        <span class="rule-icon">🗳️</span>
                        <div class="rule-text">Стример показывает все мемы, а команды <strong>голосуют за лучший</strong>. У каждой команды один голос. Голосовать за свой мем нельзя.</div>
                    </div>
                    <div class="rule-item">
                        <span class="rule-icon">🏆</span>
                        <div class="rule-text">Побеждает команда с <strong>наибольшим количеством голосов</strong>.</div>
                    </div>
                </div>
                
                <button class="start-btn" onclick="game.startMemeCreation()">НАЧАТЬ СОЗДАНИЕ МЕМОВ</button>
            </div>
        `;
    }

    // ==================== СОЗДАНИЕ МЕМОВ ====================
    startMemeCreation() {
    this.phase = 'creation';
    this.timeLeft = 600; // 10 минут

    this.container.innerHTML = `
        <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
        
        <div class="creation-screen">
            <h1 class="game-title">СОЗДАЙТЕ МЕМ</h1>

            <div class="timer-container" id="timerContainer">
                <div class="timer-display" id="timerDisplay">10:00</div>
                <div class="timer-label">минут на создание</div>
            </div>

            <div class="cat-photo-container">
                <img src="cat-mem.png" alt="Кот" class="cat-photo">
            </div>


            <button class="start-btn" onclick="game.startVoting()">ГОТОВО, К ГОЛОСОВАНИЮ →</button>
        </div>
    `;

    this.startTimer();
}

    // ==================== ГОЛОСОВАНИЕ ====================
    startVoting() {
        this.phase = 'voting';
        this.timeLeft = 300; // 5 минут
        this.votes = {};
        this.currentVotingTeamIndex = 0;
        this.showVotingScreen();
    }

    showVotingScreen() {
        // Все команды проголосовали
        if (this.currentVotingTeamIndex >= this.teams.length) {
            this.showResults();
            return;
        }

        const votingTeam = this.teams[this.currentVotingTeamIndex];

        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="voting-screen">
                <h1 class="game-title">ГОЛОСОВАНИЕ</h1>
                <h2 class="rules-subtitle">Выберите лучший мем</h2>

                <div class="timer-container" id="timerContainer">
                    <div class="timer-display" id="timerDisplay">5:00</div>
                    <div class="timer-label">минут на голосование</div>
                </div>

                <div class="voting-instruction">
                    Голосует: <span class="voting-team">${votingTeam.name}</span>
                </div>

                <div class="memes-grid">
                    ${this.memes.map((meme, i) => {
                        const isOwn = meme.teamColor === votingTeam.color;
                        const content = meme.src
                            ? `<img src="${meme.src}" alt="Мем ${i + 1}">`
                            : `<div class="meme-placeholder">МЕМ ${i + 1}</div>`;
                        return `
                            <div class="meme-card ${isOwn ? 'own' : ''}">
                                ${content}
                                <div class="team-name">
                                    <span class="color-dot team-color-${meme.teamColor}"></span>
                                    ${meme.teamName}
                                </div>
                                <button class="vote-btn" onclick="game.castVote(${i})" ${isOwn ? 'disabled' : ''}>
                                    ${isOwn ? 'СВОЙ МЕМ' : 'ГОЛОСОВАТЬ'}
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;

        this.startTimer();
    }

    castVote(memeIndex) {
        this.votes[this.currentVotingTeamIndex] = memeIndex;
        this.currentVotingTeamIndex++;
        this.clearTimer();
        this.showVotingScreen();
    }

    // ==================== РЕЗУЛЬТАТЫ ====================
    showResults() {
        this.clearTimer();

        const voteCounts = {};
        this.memes.forEach((meme, i) => { voteCounts[i] = 0; });
        Object.values(this.votes).forEach(votedFor => {
            if (voteCounts[votedFor] !== undefined) voteCounts[votedFor]++;
        });

        const sorted = this.memes
            .map((meme, i) => ({ ...meme, votes: voteCounts[i] }))
            .sort((a, b) => b.votes - a.votes);

        const totalVotes = Object.keys(this.votes).length;

        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="results-screen">
                <h1 class="game-title">РЕЗУЛЬТАТЫ</h1>
                <h2 class="rules-subtitle">Победитель определён</h2>

                <div class="results-list">
                    ${sorted.map((meme, rank) => `
                        <div class="result-item ${rank === 0 ? 'winner' : ''}">
                            <div class="result-rank">${rank + 1}</div>
                            <div class="result-team">
                                <div class="result-team-name">
                                    <span class="color-dot team-color-${meme.teamColor}"></span>
                                    ${meme.teamName}
                                </div>
                                <div class="result-meme-label">Мем ${meme.index + 1}</div>
                            </div>
                            <div class="result-votes">${meme.votes} / ${totalVotes}</div>
                        </div>
                    `).join('')}
                </div>

                <button class="start-btn" onclick="game.renderRulesScreen()">ИГРАТЬ СНОВА</button>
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
        if (this.timer) { clearInterval(this.timer); this.timer = null; }
    }

    updateTimerDisplay() {
        const display = document.getElementById('timerDisplay');
        const container = document.getElementById('timerContainer');
        if (display) {
            const m = Math.floor(this.timeLeft / 60);
            const s = this.timeLeft % 60;
            display.textContent = `${m}:${s.toString().padStart(2, '0')}`;
        }
        if (container) {
            container.classList.toggle('urgent', this.timeLeft <= 60);
        }
    }

    onTimerExpired() {
        if (this.phase === 'creation') {
            this.startVoting();
        } else if (this.phase === 'voting') {
            // Время вышло — показываем результаты по уже собранным голосам
            this.showResults();
        }
    }

    goToSelectGame() {
        this.clearTimer();
        window.location.href = '../../select-game.html';
    }
}

const game = new MemeGame('game-container');