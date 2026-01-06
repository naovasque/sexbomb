import React, { useState, useEffect, useCallback } from 'react';
import './BrutalistMinesweeper.css';

const BrutalistMinesweeper = () => {
    const [grid, setGrid] = useState([]);
    const [gameState, setGameState] = useState('idle');
    const [timer, setTimer] = useState(0);
    const [flagsPlaced, setFlagsPlaced] = useState(0);

    const WIDTH = 9;
    const HEIGHT = 9;
    const MINE_COUNT = 10;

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
    }, []);

    useEffect(() => { resetGame(); }, [resetGame]);

    useEffect(() => {
        let interval;
        if (gameState === 'playing') {
            interval = setInterval(() => { setTimer(t => t + 1); }, 1000);
        }
        return () => clearInterval(interval);
    }, [gameState]);

    const isValid = (x, y) => x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT;

    const countAdjacentMines = (gridState, x, y) => {
        let count = 0;
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                const ny = y + dy;
                const nx = x + dx;
                if (isValid(nx, ny) && gridState[ny][nx].isMine) count++;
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
                        if (isValid(nx, ny) && !(dx === 0 && dy === 0)) recursiveReveal(nx, ny);
                    }
                }
            }
        };

        if (newGrid[y][x].isMine) {
            newGrid[y][x].isOpen = true;
            setGameState('lost');
        } else {
            recursiveReveal(x, y);
            let covered = 0;
            newGrid.flat().forEach(c => { if (!c.isOpen) covered++; });
            if (covered === MINE_COUNT) {
                setGameState('won');
                setFlagsPlaced(MINE_COUNT);
            }
        }
        setGrid(newGrid);
    };

    const toggleFlag = (e, x, y) => {
        e.preventDefault();
        if (gameState === 'won' || gameState === 'lost') return;
        if (grid[y][x].isOpen) return;
        if (gameState === 'idle') setGameState('playing');
        const newGrid = [...grid];
        newGrid[y][x] = { ...newGrid[y][x], isFlagged: !newGrid[y][x].isFlagged };
        setGrid(newGrid);
        setFlagsPlaced(p => p + (newGrid[y][x].isFlagged ? 1 : -1));
    };

    const getStatusText = () => {
        if (gameState === 'won') return 'VICTORY';
        if (gameState === 'lost') return 'FAILURE';
        return 'ACTIVE';
    };

    return (
        <div className="brutalist-app">
            <div className="brutalist-header">
                <h2 className="brutalist-title">MINESWEEPER_V2</h2>
                <div className="brutalist-status">
                    <span>STATUS: {getStatusText()}</span>
                    <span>TIME: {timer}</span>
                    <span>FLAGS: {flagsPlaced}/{MINE_COUNT}</span>
                </div>
                <button className="brutalist-reset" onClick={resetGame}>RESET_SYSTEM</button>
            </div>

            <div className="brutalist-grid">
                {grid.map((row, y) => (
                    row.map((cell, x) => {
                        let content = '';
                        const classes = ['b-cell'];

                        if (cell.isOpen) {
                            classes.push('revealed');
                            if (cell.isMine) {
                                classes.push('mine');
                                content = 'X';
                            } else if (cell.adjacentMines > 0) {
                                content = cell.adjacentMines;
                            }
                        } else if (cell.isFlagged) {
                            classes.push('flagged');
                            content = 'F';
                        }

                        return (
                            <div
                                key={`${x}-${y}`}
                                className={classes.join(' ')}
                                onClick={() => reveal(x, y)}
                                onContextMenu={(e) => toggleFlag(e, x, y)}
                            >
                                {content}
                            </div>
                        );
                    })
                ))}
            </div>
        </div>
    );
};

export default BrutalistMinesweeper;
