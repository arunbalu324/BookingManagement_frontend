import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// Ensure root element exists
const rootElement = document.getElementById('root');
if (!rootElement) {
  document.body.innerHTML = '<h1 style="color: red; padding: 2rem;">Error: Root element not found!</h1>';
  throw new Error('Root element not found');
}

console.log('🚀 Starting React app...');

try {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  console.log('✅ React app rendered successfully');
} catch (error) {
  console.error('❌ Failed to render app:', error);
  rootElement.innerHTML = `
    <div style="padding: 2rem; text-align: center; font-family: Arial, sans-serif; background: #fff;">
      <h2 style="color: #c33;">Failed to render application</h2>
      <p style="color: #666;">${error.message}</p>
      <p style="color: #666;">Please check the browser console (F12) for more details.</p>
      <pre style="background: #f5f5f5; padding: 1rem; margin-top: 1rem; text-align: left; overflow: auto; max-width: 800px; margin: 1rem auto;">${error.stack || 'No stack trace available'}</pre>
    </div>
  `;
}

