import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './style.css'; // Global styles if needed, though components have their own

ReactDOM.createRoot(document.getElementById('app')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
