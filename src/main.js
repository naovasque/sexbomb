import './style.css';
import { MinesweeperGame } from './game.js';
import { MinesweeperRenderer } from './renderer.js';

// Configuration
const CONFIG = {
  width: 9,
  height: 9,
  mines: 10
};

// Global State
let game;
let renderer;
let timerInterval;
let startTime;

// DOM Elements
const mineCountEl = document.getElementById('mine-count');
const timerEl = document.getElementById('timer');
const resetBtn = document.getElementById('reset-btn');

function init() {
  game = new MinesweeperGame(CONFIG.width, CONFIG.height, CONFIG.mines);
  renderer = new MinesweeperRenderer(game, 'grid');

  renderer.setCallbacks(
    (x, y) => { // onReveal
      if (game.gameState === 'idle') startTimer();
      game.reveal(x, y);
      updateUI();
    },
    (x, y) => { // onFlag
      if (game.gameState === 'idle') startTimer();
      game.toggleFlag(x, y);
      updateUI();
    }
  );

  resetBtn.onclick = resetGame;

  updateUI();
  resetTimer();
}

function updateUI() {
  renderer.render();

  // Update Mine Counter
  const minesLeft = CONFIG.mines - game.flagsPlaced;
  mineCountEl.textContent = minesLeft.toString().padStart(3, '0');

  // Update Smiley
  if (game.gameState === 'won') {
    resetBtn.textContent = '😎';
    stopTimer();
  } else if (game.gameState === 'lost') {
    resetBtn.textContent = '😈';
    stopTimer();
  } else {
    resetBtn.textContent = '👿';
  }
}

function startTimer() {
  if (timerInterval) return;
  startTime = Date.now();
  timerInterval = setInterval(() => {
    const delta = Math.floor((Date.now() - startTime) / 1000);
    timerEl.textContent = Math.min(delta, 999).toString().padStart(3, '0');
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer() {
  stopTimer();
  timerEl.textContent = '000';
}

function resetGame() {
  game.reset();
  renderer.initBoard(); // Re-create DOM elements
  updateUI();
  resetTimer();
  document.body.classList.remove('shake');
}

// Start
init();
