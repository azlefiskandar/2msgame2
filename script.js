// Game Data
const wordList = {
    countable: [
        'Apple', 'Banana', 'Cookie', 'Sandwich', 'Pizza',
        'Orange', 'Carrot', 'Egg', 'Tomato', 'Cupcake'
    ],
    uncountable: [
        'Milk', 'Rice', 'Water', 'Bread', 'Cheese',
        'Sugar', 'Salt', 'Butter', 'Juice', 'Soup'
    ]
};

// Game State
let currentRound = 0;
let totalRounds = 20; // Mix of countable and uncountable
let gameWords = [];
let startTime = 0;
let gameInterval = null;
let isPaused = false;
let twistActivated = false;
let baseSpeed = 2000; // 2 seconds per word
let currentSpeed = baseSpeed;

// DOM Elements
const introScreen = document.getElementById('intro-screen');
const gameScreen = document.getElementById('game-screen');
const endScreen = document.getElementById('end-screen');
const wordListScreen = document.getElementById('word-list-screen');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const restartBtn = document.getElementById('restart-btn');
const wordListBtn = document.getElementById('word-list-btn');
const backBtn = document.getElementById('back-btn');
const wordText = document.getElementById('word-text');
const gestureHint = document.getElementById('gesture-hint');
const roundCounter = document.getElementById('round-counter');
const timer = document.getElementById('timer');
const progressFill = document.getElementById('progress-fill');
const twistAlert = document.getElementById('twist-alert');
const totalItemsSpan = document.getElementById('total-items');
const finalTimeSpan = document.getElementById('final-time');
const countableList = document.getElementById('countable-list');
const uncountableList = document.getElementById('uncountable-list');

// Initialize word lists display
function initializeWordLists() {
    countableList.innerHTML = wordList.countable.map(word => `<li>${word}</li>`).join('');
    uncountableList.innerHTML = wordList.uncountable.map(word => `<li>${word}</li>`).join('');
}

// Generate game word sequence
function generateGameWords() {
    const words = [];
    const allCountable = [...wordList.countable];
    const allUncountable = [...wordList.uncountable];
    
    // Mix countable and uncountable words
    for (let i = 0; i < totalRounds; i++) {
        if (i < totalRounds / 2) {
            // First half: mix evenly
            if (i % 2 === 0 && allCountable.length > 0) {
                const randomIndex = Math.floor(Math.random() * allCountable.length);
                words.push({
                    word: allCountable[randomIndex],
                    type: 'countable',
                    gesture: '🤲 BOX IT!'
                });
                allCountable.splice(randomIndex, 1);
            } else if (allUncountable.length > 0) {
                const randomIndex = Math.floor(Math.random() * allUncountable.length);
                words.push({
                    word: allUncountable[randomIndex],
                    type: 'uncountable',
                    gesture: '🫗 POUR IT!'
                });
                allUncountable.splice(randomIndex, 1);
            }
        } else {
            // Second half: random mix
            const useCountable = Math.random() < 0.5;
            if (useCountable && allCountable.length > 0) {
                const randomIndex = Math.floor(Math.random() * allCountable.length);
                words.push({
                    word: allCountable[randomIndex],
                    type: 'countable',
                    gesture: '🤲 BOX IT!'
                });
                allCountable.splice(randomIndex, 1);
            } else if (allUncountable.length > 0) {
                const randomIndex = Math.floor(Math.random() * allUncountable.length);
                words.push({
                    word: allUncountable[randomIndex],
                    type: 'uncountable',
                    gesture: '🫗 POUR IT!'
                });
                allUncountable.splice(randomIndex, 1);
            }
        }
    }
    
    // Fill remaining slots if needed
    while (words.length < totalRounds) {
        const useCountable = Math.random() < 0.5;
        const source = useCountable ? wordList.countable : wordList.uncountable;
        const randomWord = source[Math.floor(Math.random() * source.length)];
        words.push({
            word: randomWord,
            type: useCountable ? 'countable' : 'uncountable',
            gesture: useCountable ? '🤲 BOX IT!' : '🫗 POUR IT!'
        });
    }
    
    return words;
}

// Show screen
function showScreen(screen) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screen.classList.add('active');
}

// Start game
function startGame() {
    gameWords = generateGameWords();
    currentRound = 0;
    twistActivated = false;
    currentSpeed = baseSpeed;
    startTime = Date.now();
    isPaused = false;
    
    showScreen(gameScreen);
    updateTimer();
    timerInterval = setInterval(updateTimer, 100);
    nextWord();
}

// Update timer
let timerInterval = null;
function updateTimer() {
    if (!isPaused && startTime > 0) {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        timer.textContent = `⏱️ ${elapsed}s`;
    }
}

// Show next word
function nextWord() {
    if (currentRound >= totalRounds) {
        endGame();
        return;
    }
    
    // Activate twist at halfway point
    if (currentRound === Math.floor(totalRounds / 2) && !twistActivated) {
        activateTwist();
    }
    
    const currentWord = gameWords[currentRound];
    wordText.textContent = currentWord.word;
    gestureHint.textContent = currentWord.gesture;
    
    // Add animation
    const wordContainer = document.getElementById('word-container');
    wordContainer.classList.remove('show');
    setTimeout(() => {
        wordContainer.classList.add('show');
    }, 10);
    
    // Update progress
    const progress = ((currentRound + 1) / totalRounds) * 100;
    progressFill.style.width = progress + '%';
    
    // Update round counter
    roundCounter.textContent = `Round: ${currentRound + 1}/${totalRounds}`;
    
    currentRound++;
    
    // Schedule next word
    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setTimeout(() => {
        if (!isPaused) {
            nextWord();
        }
    }, currentSpeed);
}

// Activate twist (speed boost)
function activateTwist() {
    twistActivated = true;
    currentSpeed = baseSpeed * 0.6; // 40% faster
    
    // Show twist alert
    twistAlert.classList.remove('hidden');
    setTimeout(() => {
        twistAlert.classList.add('hidden');
    }, 3000);
}

// Pause/Resume game
function togglePause() {
    isPaused = !isPaused;
    if (isPaused) {
        pauseBtn.textContent = '▶️ Resume';
        if (gameInterval) clearInterval(gameInterval);
    } else {
        pauseBtn.textContent = '⏸️ Pause';
        nextWord();
    }
}

// End game
function endGame() {
    if (gameInterval) clearInterval(gameInterval);
    if (timerInterval) clearInterval(timerInterval);
    
    const finalTime = Math.floor((Date.now() - startTime) / 1000);
    totalItemsSpan.textContent = totalRounds;
    finalTimeSpan.textContent = finalTime;
    
    showScreen(endScreen);
}

// Event Listeners
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
restartBtn.addEventListener('click', () => {
    showScreen(introScreen);
    if (gameInterval) clearInterval(gameInterval);
    if (timerInterval) clearInterval(timerInterval);
});
wordListBtn.addEventListener('click', () => {
    showScreen(wordListScreen);
});
backBtn.addEventListener('click', () => {
    showScreen(endScreen);
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === ' ' && gameScreen.classList.contains('active')) {
        e.preventDefault();
        togglePause();
    }
});

// Initialize
initializeWordLists();

