// Start the local server with node serve.ts, then run node tools/shots.cjs.
const { chromium } = require(process.env.PLAYWRIGHT_CORE || '/home/hatch/workspace/tools/playwright-core/node_modules/playwright-core');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

(async () => {
  const root = process.cwd();
  const context = await chromium.launchPersistentContext(process.env.SHOT_PROFILE || '/tmp/senja-chromium', {
    executablePath: process.env.SHOT_CHROME || chromium.executablePath(),
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
    viewport: { width: 1280, height: 800 },
  });
  try {
    const page = context.pages()[0];
    const errors = [];
    page.on('pageerror', error => errors.push(error));
    const base = process.env.SHOT_URL || (process.argv.includes('--file')
      ? pathToFileURL(root + '/game/index.html').href : 'http://localhost:8080/');
    for (const shot of JSON.parse(fs.readFileSync('shots.json', 'utf8'))) {
      await page.goto(base + shot.query);
      await page.waitForFunction(() => window.__shotReady === true);
      for (let quality = 94; quality >= 50; quality -= 4) {
        const jpg = await page.screenshot({ type: 'jpeg', quality });
        if (jpg.length <= 262144) {
          fs.writeFileSync('screenshots/' + shot.name, jpg);
          console.log(shot.name, quality, jpg.length);
          break;
        }
        if (quality === 50) throw Error('JPEG exceeds byte cap');
      }
    }
    if (errors.length) throw errors[0];
  } finally {
    await context.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
