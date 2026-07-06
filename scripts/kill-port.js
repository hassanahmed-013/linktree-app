const { execSync } = require('child_process');

const port = process.argv[2] || '3000';

try {
  if (process.platform === 'win32') {
    const result = execSync(
      `netstat -ano | findstr :${port}`,
      { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] }
    );
    const pids = new Set();
    result.split('\n').forEach((line) => {
      const match = line.trim().match(/\s(\d+)\s*$/);
      if (match && match[1] !== '0') pids.add(match[1]);
    });
    pids.forEach((pid) => {
      try {
        execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
        console.log(`Stopped process ${pid} on port ${port}`);
      } catch {
        // ignore
      }
    });
  }
} catch {
  // Port not in use
}
