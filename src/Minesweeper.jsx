import React, { useState, useEffect, useCallback } from 'react';
import './Minesweeper.css';

const Minesweeper = () => {
    const [grid, setGrid] = useState([]);
    const [gameState, setGameState] = useState('idle'); // idle, playing, won, lost
    const [timer, setTimer] = useState(0);
    const [flagsPlaced, setFlagsPlaced] = useState(0);
    const [lastExploded, setLastExploded] = useState(null);

    const WIDTH = 9;
    const HEIGHT = 9;
    const MINE_COUNT = 10;

    // Initialize Game
    const resetGame = useCallback(() => {
        const newGrid = [];
        for (let y = 0; y < HEIGHT; y++) {
            const row = [];
            for (let x = 0; x < WIDTH; x++) {
                row.push({
                    x, y,
                    isMine: false,
                    isOpen: false,
                    isFlagged: false,
                    adjacentMines: 0
                });
            }
            newGrid.push(row);
        }
        setGrid(newGrid);
        setGameState('idle');
        setTimer(0);
        setFlagsPlaced(0);
        setLastExploded(null);
    }, []);

    useEffect(() => {
        resetGame();
    }, [resetGame]);

    // Timer
    useEffect(() => {
        let interval;
        if (gameState === 'playing') {
            interval = setInterval(() => {
                setTimer(t => t < 999 ? t + 1 : t);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [gameState]);

    // Helpers
    const isValid = (x, y) => x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT;

    const countAdjacentMines = (gridState, x, y) => {
        let count = 0;
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                const ny = y + dy;
                const nx = x + dx;
                if (isValid(nx, ny) && gridState[ny][nx].isMine) {
                    count++;
                }
            }
        }
        return count;
    };

    const generateMines = (currentGrid, firstX, firstY) => {
        let placed = 0;
        const newGrid = currentGrid.map(row => row.map(cell => ({ ...cell })));

        while (placed < MINE_COUNT) {
            const x = Math.floor(Math.random() * WIDTH);
            const y = Math.floor(Math.random() * HEIGHT);

            if (Math.abs(x - firstX) <= 1 && Math.abs(y - firstY) <= 1) continue;
            if (!newGrid[y][x].isMine) {
                newGrid[y][x].isMine = true;
                placed++;
            }
        }

        // Calculate Adjacency
        for (let y = 0; y < HEIGHT; y++) {
            for (let x = 0; x < WIDTH; x++) {
                if (!newGrid[y][x].isMine) {
                    newGrid[y][x].adjacentMines = countAdjacentMines(newGrid, x, y);
                }
            }
        }
        return newGrid;
    };

    const reveal = (x, y) => {
        if (gameState === 'won' || gameState === 'lost') return;

        let currentGrid = [...grid];
        if (gameState === 'idle') {
            currentGrid = generateMines(grid, x, y);
            setGameState('playing');
        }

        const cell = currentGrid[y][x];
        if (cell.isFlagged || cell.isOpen) return;

        const newGrid = currentGrid.map(row => row.map(c => ({ ...c })));

        const recursiveReveal = (gx, gy) => {
            const c = newGrid[gy][gx];
            if (c.isOpen || c.isFlagged) return;
            c.isOpen = true;

            if (c.adjacentMines === 0 && !c.isMine) {
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        const ny = gy + dy;
                        const nx = gx + dx;
                        if (isValid(nx, ny) && !(dx === 0 && dy === 0)) {
                            recursiveReveal(nx, ny);
                        }
                    }
                }
            }
        };

        if (newGrid[y][x].isMine) {
            // Reveal all mines
            newGrid.forEach(row => row.forEach(c => {
                if (c.isMine) c.isOpen = true;
            }));
            setGameState('lost');
            setLastExploded({ x, y });
        } else {
            recursiveReveal(x, y);

            // Check Win
            let covered = 0;
            newGrid.flat().forEach(c => { if (!c.isOpen) covered++; });
            if (covered === MINE_COUNT) {
                setGameState('won');
                // Auto flag remaining
                newGrid.forEach(row => row.forEach(c => {
                    if (c.isMine) c.isFlagged = true;
                }));
                setFlagsPlaced(MINE_COUNT);
            }
        }
        setGrid(newGrid);
    };

    const toggleFlag = (e, x, y) => {
        e.preventDefault();
        if (gameState === 'won' || gameState === 'lost') return;

        const cell = grid[y][x];
        if (cell.isOpen) return;

        // Start timer if first action is flag (optional, but matching legacy)
        if (gameState === 'idle') setGameState('playing');

        const newGrid = [...grid];
        newGrid[y][x] = { ...cell, isFlagged: !cell.isFlagged };

        setGrid(newGrid);
        setFlagsPlaced(prev => prev + (newGrid[y][x].isFlagged ? 1 : -1));
    };

    const getSmiley = () => {
        if (gameState === 'won') return '😎';
        if (gameState === 'lost') return '😈';
        return '👿';
    };

    return (
        <div className="minesweeper-app">
            <header className="ms-header">
                <div className="ms-controls">
                    <div className="ms-stat-box">
                        <span className="ms-value">
                            {Math.max(0, MINE_COUNT - flagsPlaced).toString().padStart(3, '0')}
                        </span>
                    </div>
                    <button className="ms-emoji-btn" onClick={resetGame}>
                        {getSmiley()}
                    </button>
                    <div className="ms-stat-box">
                        <span className="ms-value">
                            {timer.toString().padStart(3, '0')}
                        </span>
                    </div>
                </div>
            </header>

            <main className="ms-game-container">
                <div className="ms-grid-board">
                    {grid.map((row, y) => (
                        row.map((cell, x) => {
                            const classes = ['ms-cell'];
                            if (cell.isOpen) classes.push('revealed');
                            if (cell.isFlagged) classes.push('flagged');
                            if (cell.isOpen && cell.isMine) classes.push('mine');
                            if (lastExploded && lastExploded.x === x && lastExploded.y === y) classes.push('death');

                            let content = '';
                            if (cell.isOpen) {
                                if (cell.isMine) content = '⚡'; // Lightning
                                else if (cell.adjacentMines > 0) content = cell.adjacentMines;
                            } else if (cell.isFlagged) {
                                content = '🍆';
                            }

                            return (
                                <div
                                    key={`${x}-${y}`}
                                    className={classes.join(' ')}
                                    data-num={cell.adjacentMines}
                                    onClick={() => reveal(x, y)}
                                    onContextMenu={(e) => toggleFlag(e, x, y)}
                                >
                                    {content}
                                </div>
                            );
                        })
                    ))}
                </div>
            </main>

            <footer className="ms-footer">
                <p>Left Click: Reveal • Right Click: Flag</p>
            </footer>
        </div>
    );
};

export default Minesweeper;
