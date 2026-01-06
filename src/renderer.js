export class MinesweeperRenderer {
    constructor(game, containerId) {
        this.game = game;
        this.container = document.getElementById(containerId);
        this.initBoard();
    }

    initBoard() {
        this.container.innerHTML = '';
        this.container.style.setProperty('--cols', this.game.width);

        // Create cells
        this.cells = [];
        for (let y = 0; y < this.game.height; y++) {
            const row = [];
            for (let x = 0; x < this.game.width; x++) {
                const cellEl = document.createElement('div');
                cellEl.classList.add('cell');
                cellEl.dataset.x = x;
                cellEl.dataset.y = y;

                // Add interactions
                cellEl.addEventListener('click', () => {
                    this.handleLeftClick(x, y);
                });
                cellEl.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    this.handleRightClick(x, y);
                });

                this.container.appendChild(cellEl);
                row.push(cellEl);
            }
            this.cells.push(row);
        }
    }

    setCallbacks(onReveal, onFlag) {
        this.onReveal = onReveal;
        this.onFlag = onFlag;
    }

    handleLeftClick(x, y) {
        if (this.onReveal) this.onReveal(x, y);
    }

    handleRightClick(x, y) {
        if (this.onFlag) this.onFlag(x, y);
    }

    render() {
        // Efficiently update only changed cells would be better, but full re-render state is safer for now.
        // Actually, let's just iterate and update classes.

        for (let y = 0; y < this.game.height; y++) {
            for (let x = 0; x < this.game.width; x++) {
                const cellData = this.game.grid[y][x];
                const cellEl = this.cells[y][x];

                // Reset classes
                cellEl.className = 'cell';
                cellEl.textContent = '';
                delete cellEl.dataset.num;

                if (cellData.isOpen) {
                    cellEl.classList.add('revealed');
                    if (cellData.isMine) {
                        cellEl.classList.add('mine');
                        cellEl.textContent = '⚡';
                    } else if (cellData.adjacentMines > 0) {
                        cellEl.textContent = cellData.adjacentMines;
                        cellEl.dataset.num = cellData.adjacentMines;
                    }
                } else if (cellData.isFlagged) {
                    cellEl.classList.add('flagged');
                }
            }
        }

        // Handle Game Over specifics
        if (this.game.gameState === 'lost') {
            // Reveal all mines
            this.game.grid.flat().forEach(cell => {
                if (cell.isMine) {
                    const el = this.cells[cell.y][cell.x];
                    el.classList.add('revealed', 'mine');
                    el.textContent = '⚡';
                }
            });

            // Highlight exploded mine
            if (this.game.lastExplodedMine) {
                const { x, y } = this.game.lastExplodedMine;
                this.cells[y][x].classList.add('death');
            }
        }
    }
}
