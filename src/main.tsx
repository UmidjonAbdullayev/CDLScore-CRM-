import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { applyTheme, getStoredTheme } from './lib/theme';
import { applyFontSizePx, getStoredFontSizePx } from './lib/fontScale';
import App from './App';
import './index.css';

applyTheme(getStoredTheme());
applyFontSizePx(getStoredFontSizePx());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
