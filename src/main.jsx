import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';

const root = document.getElementById('root');
const opening = document.getElementById('opening-screen');

// Load the app behind the cover and time it from the first painted frame.
requestAnimationFrame(() => requestAnimationFrame(() => {
  setTimeout(() => {
    opening?.remove();
    root.removeAttribute('inert');
  }, 1500);
}));

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
