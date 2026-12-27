import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const read = name => readFileSync(new URL(`../theme/${name}`, import.meta.url));
const css = read('afterglow.css').toString();

const digest = data => createHash('sha256').update(data).digest('hex');
test('Alloy verifies the default bundle, optional wallpaper and partial installs', t => {
  const dir = mkdtempSync(join(tmpdir(), 'alloy-assets-'));
  t.after(() => rmSync(dir, {recursive:true,force:true}));
  for (const folder of ['scripts','runtime']) {
    cpSync(new URL(`../${folder}`,import.meta.url),join(dir,folder),{recursive:true});
  }
  const theme = join(dir,'theme');
  mkdirSync(theme);
  for (const name of ['afterglow.css','brushed.png','orbit.svg','dock.css']) {
    for (const suffix of ['', '.sha256']) writeFileSync(join(theme,name+suffix),read(name+suffix));
  }
  const check = () => JSON.parse(execFileSync(process.execPath,
    [join(dir,'scripts/theme.mjs'),'check','--style=afterglow'],{stdio:['ignore','pipe','pipe']}));
  const bundled = css.replace('brushed.png', `data:image/png;base64,${read('brushed.png').toString('base64')}`)
    .replace('orbit.svg', `data:image/svg+xml;base64,${read('orbit.svg').toString('base64')}`);
  assert.doesNotMatch(bundled, /url\((?!"data:image\/)/);
  assert.equal(check().sha, digest(bundled));
  const sample = Buffer.from('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA','base64');
  const wallpaper = join(theme,'dock.webp');
  writeFileSync(wallpaper,sample);
  assert.throws(check,/dock.webp.sha256/);
  writeFileSync(wallpaper+'.sha256',digest(sample));
  const overlay = read('dock.css').toString().replace('dock.webp',`data:image/webp;base64,${sample.toString('base64')}`);
  assert.equal(check().sha,digest(`${bundled}\n${overlay}`));
  writeFileSync(wallpaper,'changed');
  assert.throws(check,/checksum mismatch: dock.webp/);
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
      const overlay = document.createElement('style');
      overlay.textContent = ${JSON.stringify(read('dock.css').toString().replace('url("dock.webp")','url("../theme/brushed.png")'))};
      document.head.append(overlay);
      const workspace = document.querySelector('[data-app-shell-workspace]');
      const backing = document.createElement('div');
      backing.dataset.appShellSurfaceBacking = '';
      backing.style.position = 'absolute';
      workspace.append(backing);
      const host = document.createElement('style');
      host.textContent = '[data-app-shell-surface-backing]::before{content:"";background:white}';
      document.head.append(host);
      const transparent = 'rgba(0, 0, 0, 0)';
      const wallpaper = () => getComputedStyle(workspace).backgroundImage.includes('brushed.png');
      tests.thread = wallpaper() && style('main').backgroundImage.includes('linear-gradient') &&
        style('article').backgroundColor === transparent && getComputedStyle(backing,'::before').backgroundColor === transparent &&
        style('aside').backgroundColor === transparent && native === JSON.stringify(rects());
      const code = document.createElement('div');
      code.dataset.codeBlock = '';
      code.dataset.theme = 'light';
      code.style.position = 'absolute';
      code.innerHTML = '<div class="ActionBar-test">Python</div><div data-code-block-source><code data-language="python"><span class="hljs-keyword">return</span> 1</code></div>';
      document.querySelector('article').append(code);
      tests.syntax = getComputedStyle(code).backgroundImage.includes('linear-gradient') &&
        style('.hljs-keyword').color === 'rgb(214, 172, 255)' && style('.ActionBar-test').color === 'rgb(226, 220, 255)';
      tests.voice = style('.bg-composer-primary').backgroundColor === 'rgb(209, 193, 255)' &&
        style('.bg-composer-primary').color === 'rgb(32, 24, 60)';
      code.remove();
      document.querySelector('article').removeAttribute('data-thread-find-target');
      tests.settings = !wallpaper() && style('main').backgroundImage === 'none' && getComputedStyle(backing,'::before').backgroundColor === 'rgb(255, 255, 255)';
      document.querySelector('footer').dataset.composerPlacement = 'home';
      tests.home = wallpaper() && getComputedStyle(workspace).backgroundSize === 'cover' &&
        style('main').backgroundColor === transparent && style('main').backgroundImage === 'none' && native === JSON.stringify(rects());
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
