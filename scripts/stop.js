'use strict';

const { execFileSync } = require('child_process');

const DEFAULT_PORTS = [
  Number(process.env.PORT) || 5000,
  3000,
  3001,
];

function parsePort(value) {
  if (!/^\d+$/.test(value)) {
    return null;
  }
  const port = Number(value);
  return port >= 1 && port <= 65535 ? port : null;
}

function parseArgs(argv) {
  if (argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage: npm stop [-- <port>...]');
    console.log('Stops processes listening on the specified ports (defaults: 5000, 3000, 3001).');
    process.exit(0);
  }

  if (argv.length === 0) {
    return [...new Set(DEFAULT_PORTS.filter((p) => Number.isInteger(p) && p >= 1 && p <= 65535))];
  }

  const ports = [];
  for (const arg of argv) {
    const port = parsePort(arg);
    if (port === null) {
      console.error(`Invalid port: "${arg}". Expected an integer between 1 and 65535.`);
      process.exit(1);
    }
    if (!ports.includes(port)) {
      ports.push(port);
    }
  }
  return ports;
}

function runCommand(cmd, args) {
  try {
    return {
      ok: true,
      stdout: execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }),
    };
  } catch (err) {
    if (err.code === 'ENOENT') {
      return { ok: false, missing: true, stdout: '' };
    }
    return { ok: false, missing: false, stdout: err.stdout ? String(err.stdout) : '' };
  }
}

function findPidsPosix(port) {
  const lsof = runCommand('lsof', [`-tiTCP:${port}`, '-sTCP:LISTEN']);
  if (!lsof.missing) {
    return parsePidLines(lsof.stdout);
  }

  const fuser = runCommand('fuser', ['-n', 'tcp', String(port)]);
  if (!fuser.missing) {
    return parsePidLines(fuser.stdout.replace(/\s+/g, '\n'));
  }

  const ss = runCommand('ss', ['-H', '-lptn', `sport = :${port}`]);
  if (!ss.missing) {
    const pids = new Set();
    for (const match of ss.stdout.matchAll(/pid=(\d+)/g)) {
      pids.add(Number(match[1]));
    }
    return [...pids];
  }

  throw new Error('Could not find lsof, fuser, or ss to inspect listening ports.');
}

function findPidsWindows(port) {
  const netstat = runCommand('netstat', ['-ano', '-p', 'tcp']);
  if (netstat.missing) {
    throw new Error('Could not find netstat to inspect listening ports.');
  }

  const pids = new Set();
  const suffix = `:${port}`;
  for (const line of netstat.stdout.split(/\r?\n/)) {
    const parts = line.trim().split(/\s+/);
    if (parts.length >= 5 && parts[0].toUpperCase() === 'TCP' && parts[3].toUpperCase() === 'LISTENING') {
      const localAddr = parts[1];
      if (localAddr.endsWith(suffix)) {
        const pid = Number(parts[4]);
        if (Number.isInteger(pid) && pid > 0) {
          pids.add(pid);
        }
      }
    }
  }
  return [...pids];
}

function parsePidLines(output) {
  const pids = new Set();
  for (const token of output.split(/\s+/)) {
    if (/^\d+$/.test(token)) {
      const pid = Number(token);
      if (pid > 0) {
        pids.add(pid);
      }
    }
  }
  return [...pids];
}

function findListeningPids(port) {
  const pids = process.platform === 'win32' ? findPidsWindows(port) : findPidsPosix(port);
  return pids.filter((pid) => pid !== process.pid && pid !== process.ppid);
}

function isProcessAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === 'EPERM';
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function stopPid(pid) {
  if (process.platform === 'win32') {
    const res = runCommand('taskkill', ['/PID', String(pid), '/T', '/F']);
    if (!res.ok && isProcessAlive(pid)) {
      throw new Error(`Failed to terminate PID ${pid}`);
    }
    return;
  }

  try {
    process.kill(pid, 'SIGTERM');
  } catch (err) {
    if (err.code === 'ESRCH') {
      return;
    }
    throw err;
  }

  const deadline = Date.now() + 2000;
  while (Date.now() < deadline) {
    if (!isProcessAlive(pid)) {
      return;
    }
    await sleep(100);
  }

  try {
    process.kill(pid, 'SIGKILL');
  } catch (err) {
    if (err.code !== 'ESRCH') {
      throw err;
    }
  }
}

async function main() {
  const ports = parseArgs(process.argv.slice(2));
  let hadError = false;

  for (const port of ports) {
    let pids;
    try {
      pids = findListeningPids(port);
    } catch (err) {
      console.error(`Port ${port}: ${err.message}`);
      hadError = true;
      continue;
    }

    if (pids.length === 0) {
      console.log(`Port ${port}: no listening process found.`);
      continue;
    }

    const stopped = [];
    for (const pid of pids) {
      try {
        await stopPid(pid);
        stopped.push(pid);
      } catch (err) {
        console.error(`Port ${port}: failed to stop PID ${pid} (${err.message}).`);
        hadError = true;
      }
    }

    if (stopped.length > 0) {
      console.log(`Port ${port}: stopped process(es) (PID: ${stopped.join(', ')}).`);
    }
  }

  if (hadError) {
    process.exit(1);
  }
}

main();
