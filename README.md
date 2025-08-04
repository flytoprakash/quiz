# KBC Quiz Game

A real-time multiplayer quiz game inspired by "Kaun Banega Crorepati" (Who Wants to Be a Millionaire). Players compete to answer multiple-choice questions as fast as possible, with the fastest correct responder earning points.

## Features

- **Multiplayer Support**: Multiple players can join and compete simultaneously
- **Fastest Finger First**: Only the first player to answer correctly gets points
- **Real-time Updates**: Live leaderboard and game state updates via WebSocket
- **Modern UI**: Beautiful, responsive design with KBC-inspired theme
- **Scoring System**: Progressive scoring with higher points for later questions
- **Timer System**: Limited time to answer each question
- **Result Analysis**: Detailed results showing response times and correct answers

## Installation

1. **Clone or download the project files**

2. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application**:
   ```bash
   python app.py
   ```

4. **Access the game**:
   - Open your web browser
   - Navigate to `http://localhost:5000`
   - Enter your name and join the quiz!

## How to Play

1. **Join the Game**: Enter your name on the home page and click "Join Game"
2. **Wait for Players**: The first player can start the game when ready
3. **Answer Questions**: Click on your chosen answer as quickly as possible
4. **Fastest Wins**: Only the first player to answer correctly earns points
5. **View Results**: See who answered fastest and view the leaderboard
6. **Complete Quiz**: Winner is determined by highest total score

## Game Rules

- **5 Questions**: Each quiz has 5 multiple-choice questions
- **15 Second Timer**: Players have 15 seconds to answer each question
- **Progressive Scoring**: Points increase with each question (1000, 2000, 3000, 5000, 10000)
- **Fastest Finger**: Only the first correct answer earns points
- **Real-time Competition**: See live updates of other players' actions

## Technical Features

- **Flask Backend**: Python web framework with WebSocket support
- **Real-time Communication**: Socket.IO for instant updates
- **Responsive Design**: Works on desktop and mobile devices
- **Progressive Enhancement**: Graceful fallbacks for connection issues
- **Modern CSS**: Glass-morphism design with smooth animations

## Customization

You can easily customize the quiz by modifying the `questions` array in `app.py`:

```python
questions = [
    {
        'id': 1,
        'question': 'Your question here?',
        'options': ['A) Option 1', 'B) Option 2', 'C) Option 3', 'D) Option 4'],
        'correct': 'A',  # Correct answer
        'points': 1000   # Points for this question
    },
    # Add more questions...
]
```

## File Structure

```
├── app.py              # Main Flask application
├── requirements.txt    # Python dependencies
├── templates/
│   ├── base.html      # Base template with styling
│   ├── index.html     # Home page for joining game
│   └── quiz.html      # Main quiz interface
└── README.md          # This file
```

## Dependencies

- Flask 2.3.2
- Flask-SocketIO 5.3.4
- python-socketio 5.8.0
- eventlet 0.33.3

## Browser Support

- Chrome/Chromium (recommended)
- Firefox
- Safari
- Edge

## Contributing

Feel free to fork this project and add your own features:
- Add more question categories
- Implement user accounts and persistent scores
- Add sound effects and animations
- Create difficulty levels
- Add admin panel for managing questions

## License

This project is open source and available under the MIT License.