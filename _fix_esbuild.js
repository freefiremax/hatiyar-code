const { execSync } = require('child_process');
// Install the esbuild platform binary for Windows
try {
  execSync('node node_modules/.pnpm/esbuild@0.27.3/node_modules/esbuild/install.js', { stdio: 'inherit' });
} catch (e) {
  console.log('install.js approach failed, trying npm...');
  // Alternatively, directly download the binary
  const path = require('path');
  const fs = require('fs');
  const esbuildDir = path.join(__dirname, 'node_modules', '.pnpm', 'esbuild@0.27.3', 'node_modules', '@esbuild', 'win32-x64');
  if (!fs.existsSync(esbuildDir)) {
    fs.mkdirSync(esbuildDir, { recursive: true });
  }
  execSync('node -e "require(\'esbuild\')"', { stdio: 'inherit', cwd: __dirname });
}
