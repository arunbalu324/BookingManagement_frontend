# Troubleshooting Blank Screen

If you're seeing a blank white screen, follow these steps:

## Step 1: Check if Dev Server is Running

Open a terminal and run:
```bash
npm run dev
```

You should see output like:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

## Step 2: Check Browser Console

1. Open the browser (Chrome/Firefox)
2. Press **F12** to open Developer Tools
3. Click on the **Console** tab
4. Look for:
   - ✅ Green checkmarks or success messages
   - ❌ Red error messages
   - ⚠️ Yellow warnings

## Step 3: Test with Minimal App

If you still see a blank screen, temporarily test with the minimal version:

1. In `src/main.jsx`, change:
   ```jsx
   import App from './App.jsx'
   ```
   to:
   ```jsx
   import App from './App.minimal.jsx'
   ```

2. Save and refresh the browser
3. If you see "React is Working! ✅", then React is fine and the issue is in the main App
4. Change it back to `./App.jsx` after testing

## Step 4: Check Dependencies

Make sure all dependencies are installed:
```bash
npm install
```

## Step 5: Clear Browser Cache

1. Press **Ctrl+Shift+Delete** (or **Cmd+Shift+Delete** on Mac)
2. Clear cached images and files
3. Refresh the page with **Ctrl+F5** (or **Cmd+Shift+R**)

## Step 6: Check Network Tab

1. Open Developer Tools (F12)
2. Go to **Network** tab
3. Refresh the page
4. Look for:
   - Failed requests (red)
   - Missing files (404 errors)
   - CORS errors

## Common Issues

### Issue: "Failed to fetch" or CORS errors
- The backend API might not be running
- Check if `http://localhost:3001` is accessible
- The app will use mock data if API is unavailable

### Issue: "Cannot find module" errors
- Run `npm install` to install dependencies
- Check if all files exist in the `src` folder

### Issue: "Root element not found"
- Check if `index.html` has `<div id="root"></div>`
- Make sure the HTML file is being served correctly

## Still Not Working?

1. Check the browser console for specific error messages
2. Share the error messages you see
3. Verify Node.js and npm are installed: `node --version` and `npm --version`

