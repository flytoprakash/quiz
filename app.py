from flask import Flask, render_template, request
from flask_socketio import SocketIO, emit, join_room, leave_room
import json
import time
from datetime import datetime
import uuid

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'
socketio = SocketIO(app, cors_allowed_origins="*")

# Game state
game_state = {
    'current_question': None,
    'question_start_time': None,
    'players': {},
    'room_id': 'quiz_room',
    'question_index': 0,
    'game_active': False,
    'answers_received': {},
    'fastest_player': None
}

# Sample questions for the quiz
questions = [
    {
        'id': 1,
        'question': 'Which planet is known as the Red Planet?',
        'options': ['A) Venus', 'B) Mars', 'C) Jupiter', 'D) Saturn'],
        'correct': 'B',
        'points': 1000
    },
    {
        'id': 2,
        'question': 'Who wrote the novel "1984"?',
        'options': ['A) George Orwell', 'B) Aldous Huxley', 'C) Ray Bradbury', 'D) H.G. Wells'],
        'correct': 'A',
        'points': 2000
    },
    {
        'id': 3,
        'question': 'What is the chemical symbol for Gold?',
        'options': ['A) Go', 'B) Gd', 'C) Au', 'D) Ag'],
        'correct': 'C',
        'points': 3000
    },
    {
        'id': 4,
        'question': 'Which country has the most time zones?',
        'options': ['A) Russia', 'B) USA', 'C) China', 'D) France'],
        'correct': 'D',
        'points': 5000
    },
    {
        'id': 5,
        'question': 'What is the largest organ in the human body?',
        'options': ['A) Brain', 'B) Liver', 'C) Lungs', 'D) Skin'],
        'correct': 'D',
        'points': 10000
    }
]

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/quiz')
def quiz():
    return render_template('quiz.html')

@socketio.on('connect')
def on_connect():
    print(f'Client connected: {request.sid}')

@socketio.on('disconnect')
def on_disconnect():
    print(f'Client disconnected: {request.sid}')
    # Remove player from game
    if request.sid in game_state['players']:
        player_name = game_state['players'][request.sid]['name']
        del game_state['players'][request.sid]
        emit('player_left', {'name': player_name}, room=game_state['room_id'])
        emit('update_players', {'players': list(game_state['players'].values())}, room=game_state['room_id'])

@socketio.on('join_game')
def on_join_game(data):
    player_name = data['name']
    player_id = request.sid
    
    # Add player to game
    game_state['players'][player_id] = {
        'id': player_id,
        'name': player_name,
        'score': 0,
        'correct_answers': 0
    }
    
    join_room(game_state['room_id'])
    
    # Notify all players
    emit('player_joined', {'name': player_name}, room=game_state['room_id'])
    emit('update_players', {'players': list(game_state['players'].values())}, room=game_state['room_id'])
    
    # If this is the first player, they can start the game
    if len(game_state['players']) == 1:
        emit('can_start_game', room=player_id)

@socketio.on('start_game')
def on_start_game():
    if len(game_state['players']) < 1:
        emit('error', {'message': 'Need at least 1 player to start'})
        return
    
    game_state['game_active'] = True
    game_state['question_index'] = 0
    
    # Reset all player scores
    for player in game_state['players'].values():
        player['score'] = 0
        player['correct_answers'] = 0
    
    emit('game_started', room=game_state['room_id'])
    
    # Start first question after a brief delay
    socketio.sleep(2)
    send_next_question()

@socketio.on('submit_answer')
def on_submit_answer(data):
    if not game_state['game_active'] or not game_state['current_question']:
        return
    
    player_id = request.sid
    answer = data['answer']
    response_time = time.time() - game_state['question_start_time']
    
    # Check if this player already answered
    if player_id in game_state['answers_received']:
        return
    
    # Record the answer
    game_state['answers_received'][player_id] = {
        'answer': answer,
        'time': response_time,
        'player': game_state['players'][player_id]
    }
    
    # Check if answer is correct
    is_correct = answer == game_state['current_question']['correct']
    
    # If this is the first correct answer, mark as fastest
    if is_correct and not game_state['fastest_player']:
        game_state['fastest_player'] = player_id
        game_state['players'][player_id]['score'] += game_state['current_question']['points']
        game_state['players'][player_id]['correct_answers'] += 1
        
        # Notify all players about the fastest correct answer
        emit('fastest_answer', {
            'player': game_state['players'][player_id]['name'],
            'time': round(response_time, 2),
            'points': game_state['current_question']['points']
        }, room=game_state['room_id'])
    
    # Check if all players have answered or 10 seconds have passed
    if len(game_state['answers_received']) >= len(game_state['players']) or response_time > 10:
        show_results()

def send_next_question():
    if game_state['question_index'] >= len(questions):
        end_game()
        return
    
    # Reset for new question
    game_state['answers_received'] = {}
    game_state['fastest_player'] = None
    game_state['current_question'] = questions[game_state['question_index']]
    game_state['question_start_time'] = time.time()
    
    # Send question to all players
    emit('new_question', {
        'question': game_state['current_question'],
        'question_number': game_state['question_index'] + 1,
        'total_questions': len(questions)
    }, room=game_state['room_id'])
    
    # Auto-advance after 15 seconds if no one answers
    socketio.start_background_task(target=question_timeout)

def question_timeout():
    socketio.sleep(15)
    if game_state['current_question'] and len(game_state['answers_received']) == 0:
        show_results()

def show_results():
    if not game_state['current_question']:
        return
    
    # Prepare results
    results = {
        'correct_answer': game_state['current_question']['correct'],
        'explanation': f"The correct answer was {game_state['current_question']['correct']}",
        'fastest_player': game_state['players'][game_state['fastest_player']]['name'] if game_state['fastest_player'] else None,
        'all_answers': []
    }
    
    # Sort players by response time
    for player_id, answer_data in game_state['answers_received'].items():
        results['all_answers'].append({
            'player': answer_data['player']['name'],
            'answer': answer_data['answer'],
            'time': round(answer_data['time'], 2),
            'correct': answer_data['answer'] == game_state['current_question']['correct']
        })
    
    results['all_answers'].sort(key=lambda x: x['time'])
    
    # Send results
    emit('question_results', results, room=game_state['room_id'])
    
    # Update leaderboard
    leaderboard = sorted(game_state['players'].values(), key=lambda x: (-x['score'], -x['correct_answers']))
    emit('update_leaderboard', {'leaderboard': leaderboard}, room=game_state['room_id'])
    
    # Move to next question after showing results
    game_state['question_index'] += 1
    socketio.start_background_task(target=next_question_delay)

def next_question_delay():
    socketio.sleep(5)  # Show results for 5 seconds
    send_next_question()

def end_game():
    game_state['game_active'] = False
    game_state['current_question'] = None
    
    # Final leaderboard
    leaderboard = sorted(game_state['players'].values(), key=lambda x: (-x['score'], -x['correct_answers']))
    
    emit('game_ended', {
        'final_leaderboard': leaderboard,
        'winner': leaderboard[0] if leaderboard else None
    }, room=game_state['room_id'])

if __name__ == '__main__':
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)