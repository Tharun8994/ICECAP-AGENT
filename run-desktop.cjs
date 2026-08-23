const { spawn, execSync } = require('child_process');
const http = require('http');
const path = require('path');

const pythonExe = path.join(__dirname, 'backend', '.venv', 'Scripts', 'python.exe');

function isPortOpen(port) {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${port}/health`, (res) => {
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(400, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function waitForBackend(port, maxTries = 30) {
  for (let i = 0; i < maxTries; i++) {
    if (await isPortOpen(port)) return true;
    await new Promise((r) => setTimeout(r, 50)); // Fast 50ms polling instead of fixed delay
  }
  return false;
}

async function startFullStack() {
  console.log('====================================================');
  console.log('  AESC WORKPLACE COPILOT - INSTANT STARTUP');
  console.log('====================================================');

  // Prevent zombie Tauri window collisions
  if (process.platform === 'win32') {
    try {
      execSync('taskkill /IM app.exe /F >nul 2>&1', { stdio: 'ignore' });
    } catch (e) {}
  }

  const backendOnline = await isPortOpen(8000);
  let pythonProcess = null;

  if (backendOnline) {
    console.log('[✓] Python AI Sidecar already active on http://127.0.0.1:8000');
  } else {
    console.log('[1/2] Starting Python AI Sidecar on 127.0.0.1:8000...');
    pythonProcess = spawn(pythonExe, ['-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', '8000'], {
      cwd: path.join(__dirname, 'backend'),
      stdio: 'inherit',
      shell: process.platform === 'win32'
    });
    await waitForBackend(8000);
  }

  console.log('[2/2] Launching Native Desktop Window...');
  const tauriProcess = spawn('npx', ['@tauri-apps/cli', 'dev'], {
    cwd: __dirname,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  });

  const cleanup = () => {
    console.log('\n[*] Shutting down AESC Copilot cleanly...');
    if (pythonProcess) {
      try {
        if (process.platform === 'win32') {
          execSync(`taskkill /pid ${pythonProcess.pid} /T /F`, { stdio: 'ignore' });
        } else {
          pythonProcess.kill();
        }
      } catch (e) {}
    }
    process.exit(0);
  };

  tauriProcess.on('close', cleanup);
  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
}

startFullStack();