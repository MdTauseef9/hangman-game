from flask import Flask, render_template, request, jsonify, session
import random
import os

app = Flask(__name__)
app.secret_key = 'your_secret_key_here'

# Predefined words for the game
WORDS = ['python', 'javascript', 'hangman', 'computer', 'programming', 'developer', 'algorithm', 'software']

def init_game():
    session['secret_word'] = random.choice(WORDS)
    session['guessed_letters'] = []
    session['incorrect_guesses'] = 0
    session['max_attempts'] = 6
    session['game_over'] = False
    session['won'] = False

@app.route('/')
def index():
    if 'secret_word' not in session:
        init_game()
    return render_template('index.html')

@app.route('/start', methods=['POST'])
def start_game():
    init_game()
    return get_game_state()

@app.route('/guess', methods=['POST'])
def make_guess():
    if session.get('game_over', False):
        return get_game_state()

    data = request.get_json()
    letter = data.get('letter', '').lower()

    if len(letter) != 1 or not letter.isalpha():
        return jsonify({'error': 'Please enter a single letter'}), 400

    if letter in session['guessed_letters']:
        return jsonify({'error': 'You already guessed that letter'}), 400

    session['guessed_letters'].append(letter)

    if letter not in session['secret_word']:
        session['incorrect_guesses'] += 1

    # Check win/lose conditions
    if session['incorrect_guesses'] >= session['max_attempts']:
        session['game_over'] = True
        session['won'] = False
    elif all(char in session['guessed_letters'] for char in session['secret_word']):
        session['game_over'] = True
        session['won'] = True

    session.modified = True
    return get_game_state()

@app.route('/state', methods=['GET'])
def get_state():
    return get_game_state()

def get_game_state():
    secret_word = session.get('secret_word', '')
    guessed_letters = session.get('guessed_letters', [])
    incorrect_guesses = session.get('incorrect_guesses', 0)
    max_attempts = session.get('max_attempts', 6)
    game_over = session.get('game_over', False)
    won = session.get('won', False)

    # Create display word with underscores for unguessed letters
    display_word = ''
    for char in secret_word:
        if char in guessed_letters or game_over:
            display_word += char + ' '
        else:
            display_word += '_ '

    return jsonify({
        'display_word': display_word.strip(),
        'guessed_letters': guessed_letters,
        'incorrect_guesses': incorrect_guesses,
        'max_attempts': max_attempts,
        'game_over': game_over,
        'won': won,
        'secret_word': secret_word if game_over else None
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)