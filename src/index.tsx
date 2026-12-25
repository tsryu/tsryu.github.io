import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { applyTheme, resolveTheme } from './themes';
import { hideUntilFontsReady } from './themes/fontGate';
import reportWebVitals from './reportWebVitals';

const theme = resolveTheme();
applyTheme(theme);
hideUntilFontsReady();

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <App theme={theme} />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
