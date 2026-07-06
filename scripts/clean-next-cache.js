const fs = require('fs');
const path = require('path');
const os = require('os');

const targets = [
  path.join(process.cwd(), '.next'),
  path.join(os.homedir(), 'AppData', 'Local', 'linktree-next'),
  path.join(os.homedir(), 'AppData', 'Local', 'linktree-next-cache'),
];

function pause(ms) {
  const until = Date.now() + ms;
  while (Date.now() < until) {}
}

function removeDir(target) {
  if (!fs.existsSync(target)) return;

  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      fs.rmSync(target, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
      console.log('Removed:', target);
      return;
    } catch (err) {
      if (attempt === 6) {
        console.warn('Could not fully remove:', target, `(${err.code || err.message})`);
        return;
      }
      pause(400 * attempt);
    }
  }
}

for (const target of targets) {
  removeDir(target);
}
