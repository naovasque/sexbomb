import React from 'react';
import Minesweeper from './Minesweeper';

const App = () => {
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '20px',
            padding: '20px',
            fontFamily: 'sans-serif',
            color: 'white',
            minHeight: '100vh',
            background: '#111'
        }}>
            <h2>Sexbomb</h2>
            <Minesweeper />
        </div>
    );
};

export default App;
