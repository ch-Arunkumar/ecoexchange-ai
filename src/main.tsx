import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/globals.css'
import App from './App.tsx'

if (import.meta.hot) {
  import.meta.hot.on('vite:beforeFullReload', (payload) => {
    console.warn('⚠️ [Vite] Intercepted beforeFullReload triggered by:', payload);
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
