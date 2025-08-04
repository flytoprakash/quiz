// KBC Quiz Game - Main JavaScript File

class KBCQuiz {
    constructor() {
        this.players = [];
        this.currentPlayer = null;
        this.currentQuestionIndex = 0;
        this.questions = [];
        this.gameState = 'welcome'; // welcome, game, results, final
        this.timer = null;
        this.timeLeft = 15;
        this.questionStartTime = null;
        this.playerResponses = [];
        this.gameStats = {};
        
        this.initializeQuestions();
        this.initializeEventListeners();
        this.showNotification('Welcome to KBC Quiz!', 'info');
    }

    initializeQuestions() {
        // Sample question database - in a real app, this would come from a server
        this.questions = [
            {
                question: "What is the capital of India?",
                options: ["Mumbai", "New Delhi", "Kolkata", "Chennai"],
                correct: 1,
                difficulty: "easy"
            },
            {
                question: "Which planet is known as the Red Planet?",
                options: ["Venus", "Mars", "Jupiter", "Saturn"],
                correct: 1,
                difficulty: "easy"
            },
            {
                question: "Who wrote the famous novel 'Pride and Prejudice'?",
                options: ["Charlotte Brontë", "Jane Austen", "Emily Dickinson", "Virginia Woolf"],
                correct: 1,
                difficulty: "medium"
            },
            {
                question: "What is the largest mammal in the world?",
                options: ["African Elephant", "Blue Whale", "Giraffe", "Hippopotamus"],
                correct: 1,
                difficulty: "easy"
            },
            {
                question: "In which year did World War II end?",
                options: ["1944", "1945", "1946", "1947"],
                correct: 1,
                difficulty: "medium"
            },
            {
                question: "What is the chemical symbol for gold?",
                options: ["Go", "Gd", "Au", "Ag"],
                correct: 2,
                difficulty: "medium"
            },
            {
                question: "Which programming language was created by James Gosling?",
                options: ["Python", "Java", "C++", "JavaScript"],
                correct: 1,
                difficulty: "hard"
            },
            {
                question: "What is the smallest prime number?",
                options: ["0", "1", "2", "3"],
                correct: 2,
                difficulty: "medium"
            },
            {
                question: "Which ocean is the largest?",
                options: ["Atlantic", "Indian", "Arctic", "Pacific"],
                correct: 3,
                difficulty: "easy"
            },
            {
                question: "Who painted the Mona Lisa?",
                options: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Michelangelo"],
                correct: 2,
                difficulty: "easy"
            }
        ];

        // Shuffle questions for variety
        this.questions = this.shuffleArray(this.questions);
        document.getElementById('total-questions').textContent = this.questions.length;
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    initializeEventListeners() {
        // Welcome screen events
        document.getElementById('join-btn').addEventListener('click', () => this.addPlayer());
        document.getElementById('player-name').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addPlayer();
        });
        document.getElementById('start-game-btn').addEventListener('click', () => this.startGame());

        // Game screen events
        document.querySelectorAll('.option').forEach(option => {
            option.addEventListener('click', (e) => this.selectOption(e.currentTarget));
        });

        // Results screen events
        document.getElementById('next-question-btn').addEventListener('click', () => this.nextQuestion());

        // Final screen events
        document.getElementById('play-again-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('new-game-btn').addEventListener('click', () => this.newGame());

        // Keyboard shortcuts
        document.addEventListener('keypress', (e) => {
            if (this.gameState === 'game') {
                const key = e.key.toLowerCase();
                if (['a', 'b', 'c', 'd'].includes(key)) {
                    const optionIndex = key.charCodeAt(0) - 97; // Convert a,b,c,d to 0,1,2,3
                    const option = document.querySelectorAll('.option')[optionIndex];
                    if (option && !option.classList.contains('selected')) {
                        this.selectOption(option);
                    }
                }
            }
        });
    }

    addPlayer() {
        const nameInput = document.getElementById('player-name');
        const playerName = nameInput.value.trim();

        if (!playerName) {
            this.showNotification('Please enter a name!', 'error');
            return;
        }

        if (this.players.find(p => p.name === playerName)) {
            this.showNotification('Name already taken!', 'error');
            return;
        }

        if (this.players.length >= 8) {
            this.showNotification('Maximum 8 players allowed!', 'error');
            return;
        }

        const player = {
            id: Date.now() + Math.random(),
            name: playerName,
            score: 0,
            fastestResponses: 0,
            totalResponseTime: 0,
            responseTimes: [],
            responses: []
        };

        this.players.push(player);
        this.currentPlayer = player; // For demo purposes, last joined player is current
        nameInput.value = '';

        this.updatePlayersDisplay();
        this.showNotification(`${playerName} joined the game!`, 'success');

        // Show start button if we have at least 2 players
        if (this.players.length >= 1) { // Changed to 1 for demo purposes
            document.getElementById('start-game-btn').style.display = 'block';
        }
    }

    updatePlayersDisplay() {
        const playersList = document.getElementById('players-list');
        const playerCount = document.getElementById('player-count');
        
        playerCount.textContent = this.players.length;
        playersList.innerHTML = '';

        this.players.forEach(player => {
            const playerChip = document.createElement('div');
            playerChip.className = 'player-chip';
            playerChip.innerHTML = `
                <i class="fas fa-user"></i>
                <span>${player.name}</span>
            `;
            playersList.appendChild(playerChip);
        });
    }

    startGame() {
        if (this.players.length === 0) {
            this.showNotification('Need at least 1 player to start!', 'error');
            return;
        }

        this.gameState = 'game';
        this.currentQuestionIndex = 0;
        this.initializeGameStats();
        this.showScreen('game-screen');
        this.loadQuestion();
        this.showNotification('Game Started! Good Luck!', 'success');
    }

    initializeGameStats() {
        this.players.forEach(player => {
            player.score = 0;
            player.fastestResponses = 0;
            player.totalResponseTime = 0;
            player.responseTimes = [];
            player.responses = [];
        });
    }

    loadQuestion() {
        const question = this.questions[this.currentQuestionIndex];
        
        // Update UI
        document.getElementById('current-question').textContent = this.currentQuestionIndex + 1;
        document.getElementById('question-text').textContent = question.question;
        document.getElementById('current-player-name').textContent = this.currentPlayer.name;

        // Load options
        const optionTexts = ['option-a', 'option-b', 'option-c', 'option-d'];
        optionTexts.forEach((id, index) => {
            document.getElementById(id).textContent = question.options[index];
        });

        // Reset option states
        document.querySelectorAll('.option').forEach(option => {
            option.classList.remove('selected', 'correct', 'incorrect');
        });

        // Reset timer and responses
        this.timeLeft = 15;
        this.playerResponses = [];
        this.questionStartTime = Date.now();
        this.startTimer();

        // Update response status
        document.getElementById('response-status').innerHTML = `
            <i class="fas fa-clock"></i>
            <span>Waiting for your answer...</span>
        `;
    }

    startTimer() {
        this.updateTimerDisplay();
        
        this.timer = setInterval(() => {
            this.timeLeft--;
            this.updateTimerDisplay();

            if (this.timeLeft <= 0) {
                this.timeUp();
            }
        }, 1000);
    }

    updateTimerDisplay() {
        const timerElement = document.getElementById('timer-display');
        timerElement.textContent = this.timeLeft;
        
        // Change color based on time left
        const timer = document.querySelector('.timer');
        if (this.timeLeft <= 5) {
            timer.style.background = 'linear-gradient(45deg, #dc3545, #e74c3c)';
        } else if (this.timeLeft <= 10) {
            timer.style.background = 'linear-gradient(45deg, #ffc107, #fd7e14)';
        } else {
            timer.style.background = 'linear-gradient(45deg, #ff6b6b, #ee5a24)';
        }
    }

    selectOption(optionElement) {
        if (optionElement.classList.contains('selected')) {
            return; // Already selected
        }

        const responseTime = Date.now() - this.questionStartTime;
        const selectedOption = optionElement.dataset.option;
        const optionIndex = ['A', 'B', 'C', 'D'].indexOf(selectedOption);

        // Mark as selected
        optionElement.classList.add('selected');

        // Simulate other players responding (for demo purposes)
        this.simulateOtherPlayerResponses(responseTime);

        // Record current player's response
        const playerResponse = {
            playerId: this.currentPlayer.id,
            playerName: this.currentPlayer.name,
            option: selectedOption,
            optionIndex: optionIndex,
            responseTime: responseTime,
            timestamp: Date.now()
        };

        this.playerResponses.push(playerResponse);

        // Update response status
        document.getElementById('response-status').innerHTML = `
            <i class="fas fa-check"></i>
            <span>Answer submitted! (${(responseTime / 1000).toFixed(2)}s)</span>
        `;

        // Stop timer and show results after a short delay
        clearInterval(this.timer);
        setTimeout(() => {
            this.showQuestionResults();
        }, 1500);
    }

    simulateOtherPlayerResponses(userResponseTime) {
        // Simulate responses from other players for demo purposes
        const otherPlayers = this.players.filter(p => p.id !== this.currentPlayer.id);
        
        otherPlayers.forEach((player, index) => {
            // Generate random response times and answers
            const baseTime = userResponseTime + (Math.random() * 3000) - 1500; // ±1.5 seconds from user
            const responseTime = Math.max(500, Math.min(15000, baseTime)); // Between 0.5s and 15s
            
            const correctAnswer = this.questions[this.currentQuestionIndex].correct;
            let optionIndex;
            
            // 70% chance of correct answer, 30% random
            if (Math.random() < 0.7) {
                optionIndex = correctAnswer;
            } else {
                optionIndex = Math.floor(Math.random() * 4);
            }

            const response = {
                playerId: player.id,
                playerName: player.name,
                option: ['A', 'B', 'C', 'D'][optionIndex],
                optionIndex: optionIndex,
                responseTime: responseTime,
                timestamp: this.questionStartTime + responseTime
            };

            this.playerResponses.push(response);
        });

        // Sort responses by response time
        this.playerResponses.sort((a, b) => a.responseTime - b.responseTime);
    }

    timeUp() {
        clearInterval(this.timer);
        
        // If no response from current player, add a default one
        if (!this.playerResponses.find(r => r.playerId === this.currentPlayer.id)) {
            this.playerResponses.push({
                playerId: this.currentPlayer.id,
                playerName: this.currentPlayer.name,
                option: 'No Answer',
                optionIndex: -1,
                responseTime: 15000,
                timestamp: Date.now()
            });
        }

        this.showNotification('Time\'s up!', 'error');
        setTimeout(() => {
            this.showQuestionResults();
        }, 1000);
    }

    showQuestionResults() {
        const question = this.questions[this.currentQuestionIndex];
        const correctOption = ['A', 'B', 'C', 'D'][question.correct];
        
        // Show correct answer in game screen
        document.querySelectorAll('.option').forEach((option, index) => {
            if (index === question.correct) {
                option.classList.add('correct');
            } else if (option.classList.contains('selected')) {
                option.classList.add('incorrect');
            }
        });

        // Update scores and stats
        this.updatePlayerStats();

        // Switch to results screen
        setTimeout(() => {
            this.displayResultsScreen(question, correctOption);
        }, 2000);
    }

    updatePlayerStats() {
        const question = this.questions[this.currentQuestionIndex];
        const fastestResponse = this.playerResponses.length > 0 ? this.playerResponses[0] : null;

        this.playerResponses.forEach(response => {
            const player = this.players.find(p => p.id === response.playerId);
            if (!player) return;

            // Record response
            player.responses.push({
                questionIndex: this.currentQuestionIndex,
                correct: response.optionIndex === question.correct,
                responseTime: response.responseTime,
                option: response.option
            });

            // Update score for correct answers
            if (response.optionIndex === question.correct) {
                player.score += 1;
            }

            // Track response time
            player.responseTimes.push(response.responseTime);
            player.totalResponseTime += response.responseTime;

            // Mark fastest response
            if (fastestResponse && response.playerId === fastestResponse.playerId) {
                player.fastestResponses += 1;
            }
        });
    }

    displayResultsScreen(question, correctOption) {
        this.gameState = 'results';
        this.showScreen('results-screen');

        // Show correct answer
        document.getElementById('correct-option-label').textContent = correctOption;
        document.getElementById('correct-answer-text').textContent = question.options[question.correct];

        // Show fastest response
        if (this.playerResponses.length > 0) {
            const fastest = this.playerResponses[0];
            document.getElementById('fastest-player-name').textContent = fastest.playerName;
            document.getElementById('fastest-response-time').textContent = `${(fastest.responseTime / 1000).toFixed(2)}s`;
        }

        // Show all responses
        this.displayAllResponses();
    }

    displayAllResponses() {
        const responsesList = document.getElementById('responses-list');
        responsesList.innerHTML = '';

        this.playerResponses.forEach((response, index) => {
            const question = this.questions[this.currentQuestionIndex];
            const isCorrect = response.optionIndex === question.correct;
            const isFastest = index === 0;

            const responseItem = document.createElement('div');
            responseItem.className = 'response-item';
            
            if (isCorrect) responseItem.classList.add('correct');
            else responseItem.classList.add('incorrect');
            
            if (isFastest) responseItem.classList.add('fastest');

            responseItem.innerHTML = `
                <div>
                    <strong>${response.playerName}</strong>
                    <span style="margin-left: 10px;">${response.option === 'No Answer' ? 'No Answer' : response.option + ': ' + question.options[response.optionIndex]}</span>
                    ${isFastest ? '<span style="color: #ffd700; margin-left: 10px;"><i class="fas fa-bolt"></i> Fastest</span>' : ''}
                </div>
                <div>
                    <span>${(response.responseTime / 1000).toFixed(2)}s</span>
                    ${isCorrect ? '<i class="fas fa-check" style="color: #28a745; margin-left: 10px;"></i>' : '<i class="fas fa-times" style="color: #dc3545; margin-left: 10px;"></i>'}
                </div>
            `;

            responsesList.appendChild(responseItem);
        });
    }

    nextQuestion() {
        this.currentQuestionIndex++;

        if (this.currentQuestionIndex >= this.questions.length) {
            this.showFinalResults();
        } else {
            this.gameState = 'game';
            this.showScreen('game-screen');
            this.loadQuestion();
        }
    }

    showFinalResults() {
        this.gameState = 'final';
        this.showScreen('final-screen');

        // Calculate final statistics
        this.calculateFinalStats();

        // Display winner
        const sortedPlayers = [...this.players].sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            if (b.fastestResponses !== a.fastestResponses) return b.fastestResponses - a.fastestResponses;
            return (a.totalResponseTime / a.responseTimes.length) - (b.totalResponseTime / b.responseTimes.length);
        });

        const winner = sortedPlayers[0];
        this.displayWinner(winner);
        this.displayFinalLeaderboard(sortedPlayers);
    }

    calculateFinalStats() {
        this.players.forEach(player => {
            if (player.responseTimes.length > 0) {
                player.averageResponseTime = player.totalResponseTime / player.responseTimes.length;
            } else {
                player.averageResponseTime = 0;
            }
        });
    }

    displayWinner(winner) {
        document.getElementById('winner-name').textContent = winner.name;
        document.getElementById('winner-score').textContent = `${winner.score}/${this.questions.length} Points`;
        document.getElementById('winner-fastest-count').textContent = winner.fastestResponses;
        document.getElementById('winner-avg-time').textContent = `${(winner.averageResponseTime / 1000).toFixed(2)}s`;
    }

    displayFinalLeaderboard(sortedPlayers) {
        const leaderboard = document.getElementById('final-leaderboard-list');
        leaderboard.innerHTML = '';

        sortedPlayers.forEach((player, index) => {
            const item = document.createElement('div');
            item.className = 'leaderboard-item';
            
            if (index === 0) item.classList.add('first');
            else if (index === 1) item.classList.add('second');
            else if (index === 2) item.classList.add('third');

            const position = index + 1;
            const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${position}.`;

            item.innerHTML = `
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="font-size: 1.2rem; font-weight: bold;">${medal}</span>
                    <span style="font-weight: 500;">${player.name}</span>
                </div>
                <div style="display: flex; align-items: center; gap: 15px;">
                    <span>${player.score}/${this.questions.length}</span>
                    <span style="color: #ffd700;">${player.fastestResponses} fastest</span>
                    <span style="color: #00d2d3;">${(player.averageResponseTime / 1000).toFixed(2)}s avg</span>
                </div>
            `;

            leaderboard.appendChild(item);
        });
    }

    restartGame() {
        this.currentQuestionIndex = 0;
        this.initializeGameStats();
        this.gameState = 'game';
        this.showScreen('game-screen');
        this.loadQuestion();
        this.showNotification('Game restarted!', 'info');
    }

    newGame() {
        this.players = [];
        this.currentPlayer = null;
        this.currentQuestionIndex = 0;
        this.gameState = 'welcome';
        this.initializeQuestions(); // Shuffle questions again
        this.showScreen('welcome-screen');
        this.updatePlayersDisplay();
        this.showNotification('New game started!', 'info');
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.add('show');

        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new KBCQuiz();
});

// Add some utility functions for better UX
document.addEventListener('DOMContentLoaded', () => {
    // Add focus to name input on page load
    document.getElementById('player-name').focus();

    // Add loading animation during screen transitions
    const originalShowScreen = KBCQuiz.prototype.showScreen;
    KBCQuiz.prototype.showScreen = function(screenId) {
        document.body.style.opacity = '0.7';
        setTimeout(() => {
            originalShowScreen.call(this, screenId);
            document.body.style.opacity = '1';
        }, 200);
    };
});

// Add sound effects (optional - requires sound files)
class SoundManager {
    constructor() {
        this.sounds = {
            // correct: new Audio('sounds/correct.mp3'),
            // incorrect: new Audio('sounds/incorrect.mp3'),
            // tick: new Audio('sounds/tick.mp3'),
            // timeup: new Audio('sounds/timeup.mp3')
        };
    }

    play(soundName) {
        if (this.sounds[soundName]) {
            this.sounds[soundName].currentTime = 0;
            this.sounds[soundName].play().catch(e => {
                // Handle autoplay restrictions
                console.log('Sound play prevented by browser policy');
            });
        }
    }
}

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = KBCQuiz;
}