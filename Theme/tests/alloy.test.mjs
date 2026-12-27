import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const read = name => readFileSync(new URL(`../theme/${name}`, import.meta.url));
const css = read('afterglow.css').toString();

test('Alloy checks and embeds both assets, and reports the installed CSS digest', () => {
  const bundled = css.replace('brushed.png', `data:image/png;base64,${read('brushed.png').toString('base64')}`)
    .replace('orbit.svg', `data:image/svg+xml;base64,${read('orbit.svg').toString('base64')}`);
  assert.doesNotMatch(bundled, /url\((?!"data:image\/)/);
  const cli = fileURLToPath(new URL('../scripts/theme.mjs', import.meta.url));
  const result = JSON.parse(execFileSync(process.execPath, [cli, 'check', '--style=afterglow']));
  assert.equal(result.sha, createHash('sha256').update(bundled).digest('hex'));
});

const chrome = [process.env.CHROME_BIN, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'].find(path => path && existsSync(path));

test('Alloy keeps code, attachments, menu and composer states legible without moving controls', {
  skip: !chrome && 'Set CHROME_BIN to run the Chromium rendering test'
}, t => {
  const dir = mkdtempSync(join(tmpdir(), 'alloy-render-'));
  t.after(() => rmSync(dir, {recursive:true, force:true, maxRetries:3}));
  const file = join(dir, 'test.html');
  const preview = readFileSync(new URL('alloy.html',import.meta.url),'utf8');
  const checks = `
    <div data-response-annotation-target>
      <div data-code-block data-theme="dark" style="background:#222;color:white"><div><code data-language="js">1</code></div></div>
      <pre><code>plain</code></pre><p><code id="inline">name</code></p>
    </div>
    <div data-composer-utility-rail><button data-state="open">选择项目</button><button disabled>此计算机</button></div>
    <div data-composer-layout="multiline">
      <button data-composer-attachment-pill>sample.txt</button>
      <button class="size-token-button-composer bg-neutral-solid"><svg></svg></button>
    </div>
    <div role="menu"><button role="menuitem" data-highlighted>Open</button></div>
    <output id="result"></output>
    <script>
      const sheet = document.querySelector('link').sheet;
      const style = q => getComputedStyle(document.querySelector(q));
      const rects = () => [...document.querySelectorAll('button')].map(e => {
        const {x,y,width,height} = e.getBoundingClientRect(); return [x,y,width,height];
      });
      const tests = {};
      sheet.disabled = true;
      const native = JSON.stringify(rects());
      sheet.disabled = false;
      tests.position = native === JSON.stringify(rects());
      tests.code = style('[data-language]').color === 'rgb(255, 255, 255)' &&
        style('pre code').backgroundColor === 'rgba(0, 0, 0, 0)' && style('#inline').color !== style('pre code').color;
      tests.stop = style('.bg-neutral-solid').backgroundColor === 'rgb(255, 90, 10)' &&
        style('.bg-neutral-solid svg').color === 'rgb(20, 22, 24)';
      tests.send = style('.bg-composer-primary').color === 'rgb(255, 255, 255)' &&
        style('.bg-composer-primary').backgroundColor === 'rgb(40, 45, 50)';
      tests.attachment = style('[data-composer-attachment-pill]').color === 'rgb(28, 32, 36)';
      tests.location = style('[data-composer-utility-rail]').backgroundImage.includes('brushed.png') &&
        style('[data-state=open]').backgroundColor !== style('button:disabled').backgroundColor;
      tests.menu = style('[role=menu]').backgroundColor !== style('[data-highlighted]').backgroundColor;
      tests.orbit = style('main').backgroundPositionX.startsWith('50%') && style('main').backgroundImage.includes('orbit.svg');
      document.querySelector('#result').textContent = JSON.stringify(tests);
    </script>`;
  const base = new URL('.',import.meta.url).href;
  writeFileSync(file, preview.replace('<meta charset="utf-8">', `<meta charset="utf-8"><base href="${base}">`)
    .replace('</html>',checks+'</html>'));
  const html = execFileSync(chrome, ['--headless','--no-first-run','--disable-background-networking',
    `--user-data-dir=${join(dir,'profile')}`, '--window-size=1440,820','--dump-dom',pathToFileURL(file).href],
    {encoding:'utf8',timeout:20000,stdio:['ignore','pipe','pipe']});
  const results = JSON.parse(html.match(/<output id="result">(.*?)<\/output>/)?.[1] || 'null');
  assert.ok(results, 'Chromium did not run the fixture');
  for (const [name, ok] of Object.entries(results)) assert.ok(ok, name);
});
