import React, { useState } from 'react';
import Minesweeper from './Minesweeper';
import BrutalistMinesweeper from './BrutalistMinesweeper';

const App = () => {
    const [mode, setMode] = useState('social'); // social, brutalist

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
            <div style={{ display: 'flex', gap: '10px' }}>
                <button
                    onClick={() => setMode('social')}
                    style={{ padding: '10px 20px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                    Social App Theme
                </button>
                <button
                    onClick={() => setMode('brutalist')}
                    style={{ padding: '10px 20px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                    Brutalist Theme
                </button>
            </div>

            <h2>Preview: {mode === 'social' ? 'Social App' : 'Brutalist'}</h2>

            {mode === 'social' ? <Minesweeper /> : <BrutalistMinesweeper />}
        </div>
    );
};

export default App;
