// Minimal test version - replace App.jsx temporarily to test
import React from 'react';

function MinimalApp() {
  return (
    <div style={{ 
      padding: '2rem', 
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f5f5f5',
      minHeight: '100vh'
    }}>
      <h1 style={{ color: '#2c3e50' }}>React is Working! ✅</h1>
      <p>If you see this message, React is rendering correctly.</p>
      <p style={{ color: '#666' }}>The issue is likely in the OrganizationContext or other components.</p>
      <div style={{ 
        marginTop: '2rem', 
        padding: '1rem', 
        backgroundColor: 'white', 
        border: '1px solid #ddd',
        borderRadius: '4px'
      }}>
        <h3>Next Steps:</h3>
        <ol>
          <li>Check browser console (F12) for errors</li>
          <li>Verify all dependencies are installed: <code>npm install</code></li>
          <li>Check if dev server is running: <code>npm run dev</code></li>
        </ol>
      </div>
    </div>
  );
}

export default MinimalApp;

