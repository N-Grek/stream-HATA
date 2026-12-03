// ============================================
// ИГРА 4: ИНТЕРВЬЮ С КОТОМ
// ============================================

class CatInterviewGame {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.timer = null;
        this.timeLeft = 0;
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
                <h1 class="game-title">ИНТЕРВЬЮ С КОТОМ</h1>
                <h2 class="rules-subtitle">Правила игры</h2>
                
                <div class="rules-list">
                    <div class="rule-item">
                        <span class="rule-icon">🎤</span>
                        <div class="rule-text">Каждая команда по очереди задаёт <strong>любой вопрос</strong> коту. Вопросы могут быть абсолютно любыми — от серьёзных до абсурдных.</div>
                    </div>
                    <div class="rule-item">
                        <span class="rule-icon">🐱</span>
                        <div class="rule-text">Кот <strong>всегда отвечает правду</strong>. Он видел всё, знает всё и не боится говорить об этом.</div>
                    </div>
                    <div class="rule-item highlight-rule">
                        <span class="rule-icon">📸</span>
                        <div class="rule-text">После всех вопросов будет показано <strong>фото кота</strong> — того самого, который отвечает на ваши вопросы.</div>
                    </div>
                    <div class="rule-item">
                        <span class="rule-icon">⚠️</span>
                        <div class="rule-text"><strong>Внимание:</strong> кот не несёт ответственности за последствия услышанного. Вопросы без цензуры.</div>
                    </div>
                </div>
                
                <button class="start-btn" onclick="game.showCatPhoto()">ПОКАЗАТЬ КОТА</button>
            </div>
        `;
    }

    // ==================== ЭКРАН С ФОТО КОТА ====================
    showCatPhoto() {
        this.timeLeft = 300; // 5 минут = 300 секунд

        this.container.innerHTML = `
            <button class="back-to-games-btn" onclick="game.goToSelectGame()">← К выбору игр</button>
            
            <div class="cat-screen">
                
                <div class="timer-container" id="timerContainer">
                    <div class="timer-display" id="timerDisplay">5:00</div>
                    <div class="timer-label">минут на вопросы</div>
                </div>
                
                <div class="cat-photo-container">
                    <img src="cat.png" alt="Кот" class="cat-photo">
                </div>
                

                
                <button class="start-btn" onclick="game.renderRulesScreen()">
                    ← НАЗАД К ПРАВИЛАМ
                </button>
            </div>
        `;

        this.startTimer();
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
        
        if (display) {
            const minutes = Math.floor(this.timeLeft / 60);
            const seconds = this.timeLeft % 60;
            display.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        }
        
        if (container) {
            if (this.timeLeft <= 60) {
                container.classList.add('urgent');
            } else {
                container.classList.remove('urgent');
            }
        }
    }

    onTimerExpired() {
        const display = document.getElementById('timerDisplay');
        const container = document.getElementById('timerContainer');
        
        if (display) display.textContent = '0:00';
        if (container) {
            container.classList.add('urgent');
            container.innerHTML = `
                <div class="timer-display" style="color: var(--red);">0:00</div>
                <div class="timer-label">время вышло!</div>
            `;
        }
    }

    goToSelectGame() {
        this.clearTimer();
        window.location.href = '../../select-game.html';
    }
}

const game = new CatInterviewGame('game-container');