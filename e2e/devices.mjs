// Real iOS Safari and Android Chrome: `pnpm e2e:safari`, after a build. Look at the screenshots.
/* oxlint-disable no-await-in-loop -- a device does one thing at a time */
import { execFile, execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { promisify } from 'node:util';

const PAGES = { home: '/', about: '/about', work: '/work/agent-readable-portfolio' };
const OUT = 'test-results/devices';
const IOS = process.env.IOS_VERSION ?? '27.3';
const [PORT, DRIVER_PORT, CDP_PORT, EMULATOR_PORT] = ['3100', '4567', '9333', '5580'];
const base = `http://localhost:${PORT}`;
const cleanups = [];

const run = (command, ...args) =>
  execFileSync(command, args, { maxBuffer: 5e7, stdio: 'pipe', timeout: 120_000 });

const start = (command, ...args) => {
  const child = spawn(command, args, { stdio: 'ignore' });
  child.on('error', (error) => console.error(`${command}: ${error.message}`));
  cleanups.push(() => child.kill());
};

const waitFor = async (what, probe) => {
  let reason = 'no answer';

  for (const end = Date.now() + 90_000; Date.now() < end; await sleep(500)) {
    try {
      const value = await probe();

      if (value) return value;
    } catch (error) {
      reason = error.message;
    }
  }

  throw new Error(`${what} was not ready in 90 s: ${reason}`);
};

const cleanUp = async () => {
  // Last in, first out: the browser session ends before its simulator.
  for (const cleanup of cleanups.splice(0).toReversed())
    await Promise.resolve()
      .then(cleanup)
      .catch((error) => console.error(`Cleanup: ${error.message}`));
};

const openSafari = async () => {
  const { devices } = JSON.parse(run('xcrun', 'simctl', 'list', 'devices', 'available', '-j'));
  const runtime = `com.apple.CoreSimulator.SimRuntime.iOS-${IOS.replace('.', '-')}`;
  const phone = devices[runtime]?.find(({ name }) => name.startsWith('iPhone'));

  if (!phone) throw new Error(`no iPhone simulator with iOS ${IOS}`);

  if (phone.state !== 'Booted') {
    run('xcrun', 'simctl', 'boot', phone.udid);
    cleanups.push(() => run('xcrun', 'simctl', 'shutdown', phone.udid));
  }

  // Not `run`: it would hold up Android until the iPhone has started.
  await promisify(execFile)('xcrun', ['simctl', 'bootstatus', phone.udid], { timeout: 120_000 });
  start('safaridriver', '-p', DRIVER_PORT);
  const send = async (method, path, body) => {
    const response = await fetch(`http://localhost:${DRIVER_PORT}/session${path}`, {
      method,
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
    const { value } = await response.json();

    if (value?.error) throw new Error(value.message);

    return value;
  };
  const simulator = { 'safari:useSimulator': true, 'safari:deviceUDID': phone.udid };
  const alwaysMatch = { browserName: 'Safari', platformName: 'iOS', ...simulator };
  const session = await waitFor('Safari', () =>
    send('POST', '', { capabilities: { alwaysMatch } }),
  );
  const sessionId = String(session.sessionId);
  cleanups.push(() => send('DELETE', `/${sessionId}`));

  return {
    goto: (url) => send('POST', `/${sessionId}/url`, { url }),
    evaluate: (code) =>
      send('POST', `/${sessionId}/execute/sync`, { script: `return ${code}`, args: [] }),
    screenshot: async () => Buffer.from(await send('GET', `/${sessionId}/screenshot`), 'base64'),
  };
};

const openChrome = async () => {
  const avds = run('emulator', '-list-avds').toString().trim().split('\n');
  const avd = avds.find((name) => name.startsWith('Pixel')) ?? avds[0];
  const serial = `emulator-${EMULATOR_PORT}`;
  const adb = (...args) => run('adb', '-s', serial, ...args);

  // Cleaning up would close an emulator that someone else started.
  if (run('adb', 'devices').includes(serial)) throw new Error(`${serial} is already running`);

  // Read-only: the permission and flags below don't stay on the emulator.
  // Without a window the emulator draws in software unless told to use the GPU.
  const quiet = ['-read-only', '-no-window', '-no-audio', '-no-snapshot-save', '-gpu', 'host'];
  start('emulator', '-avd', avd, '-port', EMULATOR_PORT, ...quiet);
  cleanups.push(() => adb('emu', 'kill'));
  await waitFor('Android', () => adb('shell', 'getprop', 'sys.boot_completed').includes('1'));

  adb('reverse', `tcp:${PORT}`, `tcp:${PORT}`);
  adb('shell', 'echo "chrome --disable-fre" > /data/local/tmp/chrome-command-line');
  adb('shell', 'am set-debug-app --persistent com.android.chrome');
  adb('shell', 'pm grant com.android.chrome android.permission.POST_NOTIFICATIONS');
  adb('shell', 'am force-stop com.android.chrome');
  adb('shell', `am start -a android.intent.action.VIEW -d ${base} com.android.chrome`);
  adb('forward', `tcp:${CDP_PORT}`, 'localabstract:chrome_devtools_remote');
  const tab = await waitFor('Chrome', async () => {
    const tabs = await (await fetch(`http://localhost:${CDP_PORT}/json`)).json();

    return tabs.find(({ type, url }) => type === 'page' && url.startsWith(base));
  });
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  cleanups.push(() => socket.close());
  // One command at a time, so the next event is always this command's answer.
  const getNext = (event) => once(socket, event, { signal: AbortSignal.timeout(60_000) });
  await getNext('open');
  const send = async (method, params) => {
    const answer = getNext('message');
    socket.send(JSON.stringify({ id: 1, method, params }));
    const [{ data }] = await answer;

    return JSON.parse(data).result;
  };

  return {
    goto: (url) => send('Page.navigate', { url }),
    evaluate: async (expression) =>
      (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value,
    screenshot: () => adb('exec-out', 'screencap', '-p'),
  };
};

const checkPage = async ({ device, browser, name, path }) => {
  const url = `${base}${path}`;
  const { status } = await fetch(url);

  if (status !== 200) return `${device} ${path} answered ${status}`;

  await browser.goto(url);
  const loaded = `location.href === '${url}' && document.readyState === 'complete'`;
  await waitFor(`${device} ${path}`, () => browser.evaluate(loaded));
  // Fonts and entry animations.
  await sleep(1000);
  const size = '[innerHeight, document.documentElement.scrollHeight]';
  const [step, height] = await browser.evaluate(size);
  const count = Math.ceil(height / (step * 0.8));

  for (let index = 0; index < count; index += 1) {
    const top = Math.round(index * step * 0.8);
    await browser.evaluate(`scrollTo({ top: ${top}, behavior: 'instant' })`);
    await sleep(300);
    writeFileSync(`${OUT}/${device}-${name}-${index + 1}.png`, await browser.screenshot());
  }

  const wide = 'document.documentElement.scrollWidth - document.documentElement.clientWidth';
  const overflow = await browser.evaluate(wide);
  console.log(`${overflow ? '❌' : '✅'} ${device} ${path}: ${count} screenshots`);

  return overflow ? `${device} ${path} scrolls ${overflow}px sideways` : undefined;
};

const checkDevice = async ([device, open]) => {
  const browser = await open();
  const problems = [];

  for (const [name, path] of Object.entries(PAGES))
    problems.push(await checkPage({ device, browser, name, path }));

  return problems;
};

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// Another session's build on this port would be checked instead, and pass.
if (await fetch(base).catch(() => undefined)) throw new Error(`port ${PORT} is already in use`);

for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => void cleanUp().finally(() => process.exit(1)));

try {
  start('node_modules/.bin/next', 'start', '-p', PORT);
  await waitFor(base, async () => (await fetch(base)).ok);
  const devices = Object.entries({ ios: openSafari, android: openChrome });
  const results = await Promise.allSettled(devices.map(checkDevice));
  const failures = results.flatMap(({ value, reason }) => value ?? reason.message).filter(Boolean);
  console.log(failures.length > 0 ? `❌ ${failures.join('\n❌ ')}` : `Screenshots: ${OUT}`);
  process.exitCode = failures.length > 0 ? 1 : 0;
} finally {
  await cleanUp();
}
