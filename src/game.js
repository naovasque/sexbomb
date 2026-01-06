export class MinesweeperGame {
  constructor(width = 9, height = 9, mineCount = 10) {
    this.width = width;
    this.height = height;
    this.mineCount = mineCount;
    this.reset();
  }

  reset() {
    this.grid = [];
    this.gameState = 'idle'; // idle, playing, won, lost
    this.minesGenerated = false;
    this.flagsPlaced = 0;
    this.timeElapsed = 0;
    this.timerInterval = null;
    this.lastExplodedMine = null;

    // Initialize empty grid
    for (let y = 0; y < this.height; y++) {
      const row = [];
      for (let x = 0; x < this.width; x++) {
        row.push({
          x, y,
          isMine: false,
          isOpen: false,
          isFlagged: false,
          adjacentMines: 0
        });
      }
      this.grid.push(row);
    }
  }

  generateMines(firstClickX, firstClickY) {
    let minesPlaced = 0;
    while (minesPlaced < this.mineCount) {
      const x = Math.floor(Math.random() * this.width);
      const y = Math.floor(Math.random() * this.height);

      // Avoid placing mine on first click or neighbors
      if (Math.abs(x - firstClickX) <= 1 && Math.abs(y - firstClickY) <= 1) continue;

      if (!this.grid[y][x].isMine) {
        this.grid[y][x].isMine = true;
        minesPlaced++;
      }
    }

    // Calculate adjacencies
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (!this.grid[y][x].isMine) {
          this.grid[y][x].adjacentMines = this.countAdjacentMines(x, y);
        }
      }
    }
    
    this.minesGenerated = true;
    this.gameState = 'playing';
  }

  countAdjacentMines(x, y) {
    let count = 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const ny = y + dy;
        const nx = x + dx;
        if (this.isValid(nx, ny) && this.grid[ny][nx].isMine) {
          count++;
        }
      }
    }
    return count;
  }

  isValid(x, y) {
    return x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  reveal(x, y) {
    if (this.gameState === 'won' || this.gameState === 'lost') return;
    if (this.grid[y][x].isFlagged || this.grid[y][x].isOpen) return;

    if (!this.minesGenerated) {
      this.generateMines(x, y);
    }

    const cell = this.grid[y][x];
    cell.isOpen = true;

    if (cell.isMine) {
      this.gameState = 'lost';
      this.lastExplodedMine = {x, y};
      return;
    }

    // Flood fill if empty
    if (cell.adjacentMines === 0) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const ny = y + dy;
          const nx = x + dx;
          if (this.isValid(nx, ny) && !(dx === 0 && dy === 0)) {
            this.reveal(nx, ny);
          }
        }
      }
    }

    this.checkWin();
  }

  toggleFlag(x, y) {
    if (this.gameState === 'won' || this.gameState === 'lost') return;
    const cell = this.grid[y][x];
    if (cell.isOpen) return;

    if (!cell.isFlagged && this.flagsPlaced >= this.mineCount) {
        // Optional: prevent flagging more than mine count? 
        // Classic minesweeper allows it usually, but let's allow it for freedom or restrict?
        // Let's restrict to keep UI clean
        return; 
    }
    
    // Actually, usually you can flag wrong ones.
    // I'll allow "overflagging" in logic but let UI handle display if needed. 
    // Wait, typical minesweeper decrements counter.
    cell.isFlagged = !cell.isFlagged;
    this.flagsPlaced += cell.isFlagged ? 1 : -1;
  }

  checkWin() {
    let coveredCount = 0;
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (!this.grid[y][x].isOpen) coveredCount++;
      }
    }

    if (coveredCount === this.mineCount) {
      this.gameState = 'won';
      this.flagAllMines();
    }
  }

  flagAllMines() {
    for (let y = 0; y < this.height; y++) {
        for (let x = 0; x < this.width; x++) {
          if (this.grid[y][x].isMine) {
              this.grid[y][x].isFlagged = true;
          }
        }
      }
      this.flagsPlaced = this.mineCount;
  }

  getFlatGrid() {
      return this.grid.flat();
  }
}
