const assert = require('node:assert/strict');

const base = new URL(process.argv[2] || 'http://127.0.0.1:4319');
assert.ok(base.protocol === 'http:' && base.hostname === '127.0.0.1', 'Use the local TextVerse preview.');
const { chromium, webkit } = require(process.env.DOCVERSE_PLAYWRIGHT_MODULE || 'playwright');
const root = '/tools/text';

async function run(engine, name) {
  const browser = await engine.launch();
  try {
    const context = await browser.newContext({viewport:{width:390,height:844}, serviceWorkers:'block'});
    const page = await context.newPage();
    const outbound = [];
    await page.route(url => ['http:', 'https:'].includes(url.protocol) && url.origin !== base.origin, route => {
      outbound.push(new URL(route.request().url()).hostname);
      return route.abort();
    });

    async function go(path) {
      const response = await page.goto(new URL(path, base).href, { waitUntil:'domcontentloaded' });
      assert.equal(response.status(), 200, path);
      await page.waitForFunction(() => {
        const main = document.querySelector("main");
        return main && Object.keys(main).some((key) => key.startsWith("__react"));
      });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path);
    }
    const label = (name) => page.getByRole('textbox',{name,exact:true}).or(page.getByLabel(name,{exact:true}));
    const button = (name) => page.getByRole('button',{name,exact:true});
    async function select(name, option) {
      await page.getByRole('combobox', { name }).click();
      await page.getByRole('option', { name: option, exact: true }).click();
    }
    await go(root);
    assert.equal(await page.getByRole('link',{name:/Word and Character Counter/}).getAttribute('href'), '/tools/docverse/word-counter');

    await go(root+'/text-cleanup');
    await label('Input text').fill('apple\npear\napple');
    await select('Operation', 'Remove duplicate lines');
    await button('Transform text').click();
    assert.equal(await label('Result').inputValue(),'apple\npear');
    await label('Input text').fill('Hello $& world');
    await select('Operation', 'Find and replace');
    await label('Find').fill('$&');
    await label('Replace with').fill('$1');
    await button('Transform text').click();
    assert.equal(await label('Result').inputValue(),'Hello $1 world');
    await label('Input text').fill('A👨‍👩‍👧‍👦B');
    await select('Operation', 'Reverse text');
    await button('Transform text').click();
    assert.equal(await label('Result').inputValue(),'B👨‍👩‍👧‍👦A');

    await go(root+'/text-compare');
    await label('Original text').fill('One\nOld\nThree');
    await label('Revised text').fill('One\nNew\nThree');
    await button('Compare versions').click();
    await page.getByRole('status').filter({hasText:'1 added · 1 removed'}).waitFor();
    const differences = page.getByRole('list',{name:'Line differences',exact:true});
    assert.match(await differences.textContent(),/Removed Old.*Added New/);

    await go(root+'/html-converter');
    await label('Input text').fill('<script>text</script>');
    await button('Convert to HTML').click();
    assert.equal(await label('HTML output').inputValue(),'<p>&lt;script&gt;text&lt;/script&gt;</p>');
    await select('Input format', 'Markdown');
    await label('Input text').fill('## Hello\n\n**Bold**\n\n![Local test](https://example.invalid/image.png)\n\n<script>alert("x")</script>');
    await button('Convert to HTML').click();
    const html = await label('HTML output').inputValue();
    assert.match(html,/<h2>Hello<\/h2>/);
    assert.match(html,/<strong>Bold<\/strong>/);
    assert.match(html,/\[Image: Local test\]/);
    assert.doesNotMatch(html,/<script|<img/);

    await go(root+'/placeholder-text');
    await label('Paragraphs').fill('2');
    await button('Generate text').click();
    assert.equal((await label('Result').inputValue()).split('\n\n').length,2);

    await go(root+'/password-generator');
    await label('Length').fill('24');
    await button('Generate password').click();
    const password = await label('Result').inputValue();
    assert.equal(password.length,24);
    for (const group of [/[a-z]/,/[A-Z]/,/\d/,/[^a-zA-Z0-9]/]) assert.ok(group.test(password));
    await button('Generate password').click();
    assert.notEqual(await label('Result').inputValue(),password);

    await go(root+'/character-limits');
    await select('Content type', 'YouTube title');
    await label('YouTube title').fill('a'.repeat(101));
    await page.getByRole('status').filter({hasText:'1 over target'}).waitFor();
    await select('Content type', 'Meta description');
    await label('Target length (optional)').fill('120');
    await page.getByRole('status').filter({hasText:'19 left'}).waitFor();

    await go('/tools/docverse/word-counter');
    await label('Enter or paste text').fill('A first sentence. A second sentence!\n\nOne new paragraph.');
    await page.locator('dt').filter({hasText:/^Sentences$/}).locator('..').getByText('3',{exact:true}).waitFor();
    await page.locator('dt').filter({hasText:/^Paragraphs$/}).locator('..').getByText('2',{exact:true}).waitFor();
    const xml = await page.request.get(new URL('/tools-sitemap.xml',base).href,{maxRedirects:0});
    assert.equal(xml.status(),200);
    const sitemap = await xml.text();
    for (const path of [root, ...['text-cleanup', 'text-compare', 'html-converter', 'placeholder-text', 'password-generator', 'character-limits'].map((slug) => root + '/' + slug)]) {
      assert.ok(sitemap.includes(`https://contentverse.co.in${path}</loc>`), path);
    }
    await go('/tools');
    await page.getByRole('heading',{name:'Recently opened on this device',exact:true}).waitFor();
    await page.getByRole('searchbox', { name: 'Find a tool' }).fill('password generator');
    await button('Favorite Random Password Generator').click();
    await page.getByRole('searchbox', { name: 'Find a tool' }).fill('');
    await page.getByRole('heading',{name:'Saved on this device',exact:true}).waitFor();
    await select('Tool category', 'Writing');
    assert.equal(await page.getByRole('button',{name:'Favorite Merge PDF',exact:true}).count(),0);
    assert.deepEqual(outbound,[]);
    console.log(name,'passed TextVerse transforms, comparison, HTML, generators, counters, sitemap and offline privacy.');
  } finally {
    await browser.close();
  }
}

(async () => {
  await run(chromium,'Chromium');
  await run(webkit,'WebKit');
})().catch((error) => { console.error(error); process.exitCode = 1; });
