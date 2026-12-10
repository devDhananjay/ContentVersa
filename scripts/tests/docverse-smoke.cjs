const assert = require('node:assert/strict');
const target = new URL(process.argv[2] || 'http://127.0.0.1:4319');
assert.ok(
  ['http:', 'https:'].includes(target.protocol) && ['localhost', '127.0.0.1', '[::1]'].includes(target.hostname),
  'DocVerse smoke tests require a loopback preview URL.'
);
const fs = require('node:fs/promises');
const { chromium, webkit } = require(process.env.DOCVERSE_PLAYWRIGHT_MODULE || 'playwright');
const { PDFDocument, PDFName } = require('pdf-lib');
const base = target.origin;
const canonicalOrigin = process.env.DOCVERSE_CANONICAL_ORIGIN || 'http://localhost:3001';
const root = '/tools/docverse';
const fileInput = (page) => page.locator('input[type=file]');
const download = async (page, label) => {
  const waiting = page.waitForEvent('download');
  await page.getByRole('link', {name:label, exact:true}).first().click();
  const item = await waiting;
  return {name:item.suggestedFilename(), bytes:await fs.readFile(await item.path())};
};
async function examineImage(page, bytes, type) {
  return page.evaluate(async ({bytes,type}) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], {type}));
    const size = [bitmap.width, bitmap.height];
    bitmap.close();
    return size;
  }, {bytes:Array.from(bytes),type});
}
async function run(name, engine) {
  const browser = await engine.launch();
  const context = await browser.newContext({viewport:{width: 390,height:844},acceptDownloads:true,serviceWorkers:'block'});
  try {
    const page = await context.newPage();
    const errors = [];
    const writes = [];
    page.on('pageerror', error => errors.push(String(error)));
    page.on('request', request => { if (request.method() === 'POST') writes.push({path:new URL(request.url()).pathname, body:request.postData() || ''}); });
    await page.route(url => ['http:', 'https:'].includes(url.protocol) && url.origin !== base, route => route.abort());
    const go = async (path) => {
      const response = await page.goto(base+path, {waitUntil:'load',timeout:120000});
      assert.equal(response.status(), 200, path);
      // File input changes need the React event handlers to be ready.
      await page.waitForFunction(() => {
        const node = document.querySelector('main h1');
        return node && Object.keys(node).some(key => key.startsWith('__react'));
      });
      await page.waitForLoadState('networkidle');
    };
    await go(root);
    assert.equal(await page.locator('main ins.adsbygoogle').count(), 0);
    const png = Buffer.from(await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 420; canvas.height = 540;
      const ctx = canvas.getContext('2d');
      const data = ctx.createImageData(canvas.width, canvas.height);
      let seed = 1729;
      for (let k=0;k<data.data.length;k+=4) {
        seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
        data.data.set([seed>>>24,seed>>>16,seed>>>8,255],k);
      }
      ctx.putImageData(data,0,0);
      return canvas.toDataURL().split(',')[1];
    }), 'base64');
    const photo = {name:'portrait.png',mimeType:'image/png',buffer:png};
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), canonicalOrigin+root);
    for (const slug of ['merge-pdf','split-pdf','compress-pdf','images-to-pdf']) {
      assert.equal(await page.locator('section').filter({has:page.getByRole("heading",{name:"More PDF tools"})}).locator('a[href="/tools/'+slug+'"]').count(), 1);
    }
    await go(root+'/compress-image');
    await fileInput(page).setInputFiles([photo,{...photo,name:'second.png'}]);
    await page.getByRole('button',{name:'10 KB',exact:true}).click();
    await page.getByRole('button',{name:'Compress images'}).click();
    await page.getByRole('link',{name:'Download image',exact:true}).nth(1).waitFor();
    await page.getByLabel('Download filename prefix (optional)',{exact:true}).fill('batch');
    const jpg = await download(page,'Download image');
    assert.equal(jpg.name,'batch-1.jpg');
    assert.ok(jpg.bytes.length <= 10240);
    assert.equal(jpg.bytes[0],255);
    await fileInput(page).setInputFiles({name:'fake.png',mimeType:'image/png',buffer:Buffer.from('bogus image')});
    await page.getByRole('button',{name:'Compress images'}).click();
    await page.getByRole('alert').filter({hasText:'Choose a valid JPG'}).waitFor();
    await go(root+'/resize-image');
    await fileInput(page).setInputFiles(photo);
    await page.getByLabel('Width',{exact:true}).fill('200');
    await page.getByLabel('Height',{exact:true}).fill('100');
    await page.getByLabel('Output format',{exact:true}).selectOption('image/png');
    await page.getByRole('button',{name:'Create preview'}).click();
    const resized = await download(page,'Download image');
    assert.equal(resized.name,'portrait-edited.png');
    assert.deepEqual(await examineImage(page,resized.bytes,'image/png'),[200,100]);
    await page.getByLabel('Dimensions unit',{exact:true}).selectOption('in');
    await page.getByLabel('Width',{exact:true}).fill('2');
    await page.getByLabel('Height',{exact:true}).fill('1');
    await page.getByLabel('DPI for conversion',{exact:true}).fill('100');
    await page.getByRole('button',{name:'Create preview'}).click();
    assert.deepEqual(await examineImage(page,(await download(page,'Download image')).bytes,'image/png'),[200,100]);
    await go(root+'/edit-image');
    await fileInput(page).setInputFiles(photo);
    await page.getByLabel('Rotation',{exact:true}).selectOption('90');
    await page.getByRole('checkbox',{name:'Flip input horizontally',exact:true}).check();
    await page.getByRole('button',{name:'Create preview',exact:true}).click();
    const edited = await download(page,'Download image');
    assert.deepEqual(await examineImage(page,edited.bytes,'image/png'),[540,420]);
    await go(root+'/resize-signature');
    await fileInput(page).setInputFiles(photo);
    await page.getByLabel('Width',{exact:true}).fill('280');
    await page.getByLabel('Height',{exact:true}).fill('80');
    await page.getByLabel('Minimum size (KB, optional)',{exact:true}).fill('20');
    await page.getByLabel('Maximum size (KB, optional)',{exact:true}).fill('10');
    await page.getByRole('button',{name:'Create preview'}).click();
    await page.getByRole('alert').filter({hasText:'Minimum size must be at or below maximum size.'}).waitFor();
    await page.getByLabel('Minimum size (KB, optional)',{exact:true}).fill('');
    await page.getByRole('button',{name:'Create preview'}).click();
    const signature = await download(page,'Download image');
    assert.deepEqual(await examineImage(page,signature.bytes,'image/jpeg'),[280,80]);
    assert.ok(signature.bytes.length <= 10240);
    await go(root+'/passport-photo');
    await fileInput(page).setInputFiles(photo);
    await page.getByRole('button',{name:'Create preview'}).click();
    const portrait = await download(page,'Download image');
    assert.deepEqual(await examineImage(page,portrait.bytes,'image/jpeg'),[413,531]);
    await page.getByRole('button',{name:'Create A4 photo sheet'}).click();
    const sheet = await PDFDocument.load((await download(page,'Download A4 PDF')).bytes);
    assert.equal(sheet.getPageCount(),1);
    const a4 = sheet.getPage(0).getSize();
    assert.ok(Math.abs(a4.width-595.276) < 0.01);
    assert.ok(Math.abs(a4.height-841.89) < 0.01);
    await go(root+'/photo-signature-merge');
    await page.getByRole('region',{name:'Photo upload',exact:true}).locator('input[type=file]').setInputFiles(photo);
    await page.getByRole('region',{name:'Signature upload',exact:true}).locator('input[type=file]').setInputFiles(photo);
    await page.getByRole('button',{name:'Combine files',exact:true}).click();
    const combined = await download(page,'Download combined image');
    assert.deepEqual(await examineImage(page,combined.bytes,'image/jpeg'),[420,702]);
    await go(root+'/image-base64');
    await fileInput(page).setInputFiles(photo);
    await page.getByRole('button',{name:'Convert',exact:true}).click();
    const encodedField = page.getByRole('textbox',{name:'Result',exact:true});
    await encodedField.waitFor();
    const encoded = await encodedField.inputValue();
    assert.match(encoded,/^data:image\/png;base64,/);
    await page.getByLabel('Conversion',{exact:true}).selectOption('decode');
    await page.getByLabel('Base64 data',{exact:true}).fill(encoded);
    await page.getByRole('button',{name:'Convert',exact:true}).click();
    assert.deepEqual((await download(page,'Download decoded image')).bytes,png);
    await go(root+'/exam-documents');
    assert.ok(await page.getByRole('link',{name:'SSC',exact:true}).getAttribute('href'));
    await go(root+'/organize-pdf');
    const source = await PDFDocument.create();
    for (const width of [200,300,400]) source.addPage([width,500]);
    const form = source.getForm().createTextField('private note');
    form.setText('form content');
    form.addToPage(source.getPage(2));
    await fileInput(page).setInputFiles({name:'pages.pdf',mimeType:'application/pdf',buffer:Buffer.from(await source.save())});
    await page.getByRole('button',{name:'Move page 3 up',exact:true}).click();
    await page.getByRole('button',{name:'Move page 3 up',exact:true}).click();
    await page.getByRole('checkbox',{name:'Keep page 2',exact:true}).uncheck();
    await page.getByRole('button',{name:'Rotate page 3 clockwise',exact:true}).click();
    await page.getByLabel('Download filename',{exact:true}).fill('selected');
    await page.getByRole('button',{name:'Create PDF'}).click();
    const arranged = await download(page,'Download PDF');
    assert.equal(arranged.name,'selected.pdf');
    const pdf = await PDFDocument.load(arranged.bytes);
    assert.deepEqual(pdf.getPages().map(p=>p.getWidth()),[400,200]);
    assert.equal(pdf.getPage(0).getRotation().angle,90);
    assert.equal(pdf.getPage(1).getRotation().angle,0);
    assert.equal(pdf.getPage(0).node.has(PDFName.of('Annots')),false);
    await go(root+'/edit-pdf');
    source.setTitle('Private example title');
    await fileInput(page).first().setInputFiles({name:'source.pdf',mimeType:'application/pdf',buffer:Buffer.from(await source.save())});
    await page.getByLabel('Watermark text (optional)',{exact:true}).fill('DRAFT');
    await page.getByRole('checkbox',{name:'Add page numbers',exact:true}).check();
    await page.getByLabel('First page number',{exact:true}).fill('4');
    await fileInput(page).nth(1).setInputFiles(photo);
    await page.getByLabel('Signature page',{exact:true}).fill('2');
    await page.getByRole('checkbox',{name:'Remove document properties',exact:true}).check();
    await page.getByRole('button',{name:'Create PDF',exact:true}).click();
    await page.getByRole('link',{name:'Open PDF preview',exact:true}).waitFor();
    const stamped = await PDFDocument.load((await download(page,'Download PDF')).bytes, {updateMetadata:false});
    assert.equal(stamped.getPageCount(),3);
    assert.equal(stamped.getTitle(),undefined);
    assert.equal(stamped.getPage(1).node.Resources().has(PDFName.of('XObject')),true);
    assert.equal(stamped.getPage(0).node.Resources().has(PDFName.of('Font')),true);
    await go(root+'/word-counter');
    await page.getByLabel('Enter or paste text', {exact:true}).fill('Hello दुनिया 👨‍👩‍👧‍👦\nHello');
    assert.equal(await page.locator('dd').nth(0).textContent(),'3');
    assert.equal(await page.locator('dd').nth(2).textContent(),'2');
    await page.getByRole('button',{name:'Uppercase'}).click();
    assert.match(await page.locator('textarea').inputValue(),/^HELLO/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    const visitEndpoints = ['/api/site/visit', '/api/user/page-visit'];
    assert.ok(writes.every(({path,body}) => visitEndpoints.includes(path) && !/portrait|fake\.png|selected|private note|Hello/.test(body)), JSON.stringify(writes));
    assert.deepEqual(errors,[]);
    await go('/tools');
    const hubLink = page.getByRole('navigation',{name:'Tool module hubs'}).getByRole('link',{name:'DocVerse',exact:true});
    assert.equal(await hubLink.getAttribute('href'),root);
    await hubLink.click();
    await page.getByRole('heading',{name:'DocVerse',exact:true}).waitFor();
    const sitemap = await page.request.get(base+'/sitemap.xml',{timeout:120000,maxRedirects:0});
    assert.equal(sitemap.status(),200);
    const xml = await sitemap.text();
    assert.equal((xml.match(/<loc>[^<]*\/tools\/docverse(?:\/[^<]+)?<\/loc>/g)||[]).length,18);
    console.log(name,'passed 17 tools, hub links, input validation, downloads, mobile width, canonical, sitemap and upload privacy');
  } finally {
    await browser.close();
  }
}
(async()=>{
  await run('Chromium',chromium);
  await run('WebKit',webkit);
})().catch(error => { console.error(error); process.exitCode=1; });
