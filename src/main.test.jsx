// Super simple test - no imports, just basic React
console.log('Test script loaded!');

const rootElement = document.getElementById('root');
if (rootElement) {
  rootElement.innerHTML = `
    <div style="padding: 2rem; font-family: Arial, sans-serif;">
      <h1 style="color: green;">✅ Script is Loading!</h1>
      <p>If you see this, the JavaScript file is being executed.</p>
      <p>Now let's test React...</p>
    </div>
  `;
  
  // Try to load React
  import('react').then((React) => {
    import('react-dom/client').then((ReactDOM) => {
      const root = ReactDOM.createRoot(rootElement);
      root.render(
        React.createElement('div', { 
          style: { padding: '2rem', fontFamily: 'Arial, sans-serif' } 
        }, [
          React.createElement('h1', { key: 'h1', style: { color: '#27ae60' } }, '✅ React is Working!'),
          React.createElement('p', { key: 'p1' }, 'React has loaded successfully.'),
          React.createElement('p', { key: 'p2', style: { color: '#666' } }, 'Now try loading the full app.')
        ])
      );
    }).catch((err) => {
      rootElement.innerHTML += `<p style="color: red;">Error loading React DOM: ${err.message}</p>`;
    });
  }).catch((err) => {
    rootElement.innerHTML += `<p style="color: red;">Error loading React: ${err.message}</p>`;
  });
} else {
  document.body.innerHTML = '<h1 style="color: red;">Root element not found!</h1>';
}

