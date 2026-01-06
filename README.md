# Phantom Whirlpool - Minesweeper

This project contains a React implementation of the classic Minesweeper game, designed for easy integration into other projects (like Next.js apps).

## Theme: Social App (`Minesweeper.jsx`)

A dark, modern aesthetic inspired by grid-based social apps (e.g., Grindr).
- **Style**: Dark mode with high-contrast yellow accents (`#FFDBD0`).
- **Visuals**:
  - **Mines**: Lightning bolts (⚡).
  - **Flags**: Aubergine emojis (🍆).
  - **Cells**: Unrevealed cells feature a generic "empty profile" silhouette.
  - **Face**: Devil emojis (👿 Idle / 😈 Lost / 😎 Won).
- **Responsive**: Mobile-first design.

## Quick Start

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Run Preview**
    ```bash
    npm run dev
    ```

3.  **Build**
    ```bash
    npm run build
    ```

## Integration Guide

To use this component in another React/Next.js project (e.g., `ahistoria`):

1.  **Copy the Files**:
    - `src/Minesweeper.jsx`
    - `src/Minesweeper.css`

2.  **Import in Your Project**:
    ```jsx
    import Minesweeper from './path/to/Minesweeper';

    export default function Page() {
      return (
        <div>
          <h1>My Game Page</h1>
          <Minesweeper />
        </div>
      );
    }
    ```

3.  **Dependencies**: The components only require standard React (`useState`, `useEffect`, `useCallback`). No external libraries are needed.
