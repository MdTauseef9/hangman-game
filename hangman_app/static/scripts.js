class HangmanUI {
    constructor() {
        this.initializeElements();
        this.initializeEventListeners();
        this.loadGameStatus();
    }

    initializeElements() {
        this.wordDisplay = document.getElementById('wordDisplay');
        this.guessesInfo = document.getElementById('guessesInfo');
        this.guessedLetters = document.getElementById('guessedLetters');
        this.message = document.getElementById('message');
        this.newGameBtn = document.getElementById('newGameBtn');
        this.letterButtons = document.querySelectorAll('.letter-btn');
    }

    initializeEventListeners() {
        this.letterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.guessLetter(e.target.dataset.letter);
            });
        });

        this.newGameBtn.addEventListener('click', () => {
            this.startNewGame();
        });
    }

    async loadGameStatus() {
        try {
            const response = await fetch('/status');
            const data = await response.json();
            this.updateUI(data);
        } catch (error) {
            console.error('Error loading game status:', error);
        }
    }

    async guessLetter(letter) {
        try {
            const response = await fetch('/guess', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ letter: letter })
            });

            const data = await response.json();
            this.updateUI(data);
        } catch (error) {
            console.error('Error guessing letter:', error);
        }
    }

    async startNewGame() {
        try {
            const response = await fetch('/new_game', {
                method: 'POST'
            });

            const data = await response.json();
            this.updateUI(data);
            this.clearMessage();
        } catch (error) {
            console.error('Error starting new game:', error);
        }
    }

    updateUI(data) {
        this.wordDisplay.textContent = data.word_progress;
        this.guessesInfo.textContent = `Incorrect guesses: ${data.incorrect_guesses}/${data.max_incorrect}`;
        
        // Update guessed letters
        if (data.guessed_letters.length > 0) {
            this.guessedLetters.textContent = `Guessed letters: ${data.guessed_letters.join(', ')}`;
        } else {
            this.guessedLetters.textContent = '';
        }

        // Update letter buttons
        this.letterButtons.forEach(btn => {
            const letter = btn.dataset.letter;
            if (data.guessed_letters.includes(letter)) {
                btn.disabled = true;
                if (data.secret_word && data.secret_word.includes(letter)) {
                    btn.classList.add('correct');
                } else {
                    btn.classList.add('incorrect');
                }
            } else {
                btn.disabled = data.game_over;
                btn.classList.remove('correct', 'incorrect');
            }
        });

        // Handle game over
        if (data.game_over) {
            this.newGameBtn.disabled = false;
            if (data.won) {
                this.showMessage('🎉 Congratulations! You won!', 'win');
            } else {
                this.showMessage(`💀 Game Over! The word was: ${data.secret_word}`, 'lose');
            }
        } else {
            this.newGameBtn.disabled = false;
        }
    }

    showMessage(text, type) {
        this.message.textContent = text;
        this.message.className = `message ${type}`;
    }

    clearMessage() {
        this.message.textContent = '';
        this.message.className = 'message';
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new HangmanUI();
});