import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

// On crée le point de départ dans le HTML
const root = ReactDOM.createRoot(document.getElementById('root'));

// On injecte ton application App.jsx à l'intérieur
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);