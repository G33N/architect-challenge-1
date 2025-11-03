#!/usr/bin/env node

const { execSync } = require('child_process');
const os = require('os');

const PORTS = [3000, 3001, 3002];
const PLATFORM = os.platform();
const FREED_PORTS = [];

console.log('🔍 Checking ports 3000, 3001, and 3002...\n');

function killProcessOnPort(port) {
  try {
    let pid;
    
    if (PLATFORM === 'darwin' || PLATFORM === 'linux') {
      const result = execSync(`lsof -ti:${port}`, { encoding: 'utf-8' }).trim();
      pid = result.split('\n')[0];
    } else if (PLATFORM === 'win32') {
      const result = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf-8' });
      const lines = result.split('\n').filter(line => line.includes('LISTENING'));
      if (lines.length > 0) {
        pid = lines[0].trim().split(/\s+/).pop();
      }
    }

    if (pid) {
      const processName = execSync(`ps -p ${pid} -o comm= 2>/dev/null || echo "unknown"`, {
        encoding: 'utf-8',
      }).trim();

      console.log(`⚠️  Port ${port} is in use by process ${pid} (${processName})`);
      console.log(`   Killing process ${pid}...`);

      if (PLATFORM === 'win32') {
        execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore' });
      } else {
        execSync(`kill -9 ${pid}`, { stdio: 'ignore' });
      }

      console.log(`   ✅ Port ${port} is now free\n`);
      return true;
    }
    return false;
  } catch (error) {
    return false;
  }
}

PORTS.forEach((port) => {
  if (killProcessOnPort(port)) {
    FREED_PORTS.push(port);
  } else {
    console.log(`✅ Port ${port} is available\n`);
  }
});

if (FREED_PORTS.length > 0) {
  console.log(`🎉 Freed ${FREED_PORTS.length} port(s): ${FREED_PORTS.join(', ')}`);
  console.log('   You can now start the services with: npm run dev');
} else {
  console.log('✨ All ports are available!');
}

