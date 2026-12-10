const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

const base = new URL(process.argv[2] || 'http://127.0.0.1:4322');
assert.ok(base.protocol === 'http:' && base.hostname === '127.0.0.1', 'Use the local-only browser preview.');
const database = new URL(process.env.DATABASE_URL);
assert.ok(database.protocol === 'postgresql:' && database.hostname === '127.0.0.1' && /^\/docverse_qa_[a-z0-9_]+$/.test(database.pathname), 'Use a dedicated local docverse_qa_ database.');
const secret = process.env.JWT_SECRET;
assert.ok(secret?.length >= 32, 'Use the isolated preview JWT secret.');

const { chromium } = require(process.env.DOCVERSE_PLAYWRIGHT_MODULE || 'playwright');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const adminPath = '/admin/settings/exam-presets';
const publicPath = '/tools/docverse/exam-documents';
const exam = 'Local DocVerse QA ' + randomUUID().slice(0, 8);
const cycle = 'QA cycle';
const officialNotice = 'https://www.upsc.gov.in/exam-notification/';
const today = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Kolkata'}).format();

async function session(browser, role) {
  const user = await prisma.user.create({data:{
    email: `${role.toLowerCase()}-${randomUUID()}@example.invalid`,
    username: `${role.toLowerCase()}-${randomUUID().slice(0, 8)}`,
    role,
  }});
  const { SignJWT } = await import('jose');
  const token = await new SignJWT({sub:user.id,email:user.email,username:user.username,role})
    .setProtectedHeader({alg:'HS256'}).setExpirationTime('10m').sign(new TextEncoder().encode(secret));
  const context = await browser.newContext({acceptDownloads:true,serviceWorkers:'block'});
  await context.addCookies([{name:'cv_session',value:token,url:base.origin}]);
  return context;
}

async function openPage(context, path) {
  const page = await context.newPage();
  await page.route(url => ['http:', 'https:'].includes(url.protocol) && url.origin !== base.origin, route => route.abort());
  const response = await page.goto(new URL(path, base).href, {waitUntil:'load'});
  assert.equal(response.status(), 200);
  await page.waitForLoadState('networkidle');
  return page;
}

async function main() {
  const browser = await chromium.launch();
  try {
    const viewer = await session(browser, 'USER');
    const forbidden = await viewer.request.get(new URL(adminPath, base).href, {maxRedirects:0});
    assert.ok([302, 303, 307, 308].includes(forbidden.status()));

    const admin = await session(browser, 'ADMIN');
    const settings = await openPage(admin, adminPath);
    await settings.getByRole('heading',{name:'Exam document presets',exact:true}).waitFor();
    const create = settings.locator('section').filter({has:settings.getByRole('heading',{name:'New preset',exact:true})});
    await create.getByLabel('Exam name',{exact:true}).fill(exam);
    await create.getByLabel('Exam cycle',{exact:true}).fill(cycle);
    await create.getByLabel('Verification date',{exact:true}).fill(today);
    await create.getByLabel('Valid through (India date)',{exact:true}).fill(today);
    await create.getByLabel('Official notice URL',{exact:true}).fill('https://example.invalid/notice');
    await create.getByLabel('Photo maximum (KB)',{exact:true}).fill('40');
    await create.getByLabel('Signature width (px, optional)',{exact:true}).fill('200');
    await create.getByLabel('Signature height (px, optional)',{exact:true}).fill('80');
    await create.getByLabel('Signature maximum (KB)',{exact:true}).fill('20');
    await create.getByRole('checkbox',{name:'Publish on DocVerse',exact:true}).check();
    await create.getByRole('button',{name:'Create preset',exact:true}).click();
    await create.getByRole('alert').filter({hasText:'official notice'}).waitFor();
    await create.getByLabel('Official notice URL',{exact:true}).fill(officialNotice);
    await create.getByRole('button',{name:'Create preset',exact:true}).click();
    await create.getByRole('status').filter({hasText:'Exam preset saved.'}).waitFor();

    const entry = settings.locator('details').filter({hasText:exam});
    await entry.locator('summary').filter({hasText:'Published'}).click();
    const anonymous = await browser.newContext({acceptDownloads:true,serviceWorkers:'block'});
    const examPage = await openPage(anonymous, publicPath);
    const picker = examPage.getByLabel('Exam cycle preset',{exact:true});
    await picker.selectOption({label: `${exam} · ${cycle}`});
    assert.equal(await examPage.getByRole('link',{name:'Official notice or upload instructions',exact:true}).getAttribute('href'), officialNotice);

    const png = Buffer.from(await examPage.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 160;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0,0,320,160);
      ctx.fillStyle = 'black';
      ctx.fillRect(20,50,280,10);
      return canvas.toDataURL().split(',')[1];
    }), 'base64');
    for (const [category, fileName] of [['photo','photo.jpg'],['signature','signature.jpg']]) {
      const editor = examPage.getByRole('region',{name:`Exam ${category} editor`});
      await editor.locator('input[type=file]').setInputFiles({name:'qa.png',mimeType:'image/png',buffer:png});
      if (category === 'signature') assert.equal(await editor.getByLabel('Width',{exact:true}).inputValue(),'200');
      await editor.getByRole('button',{name:'Create preview',exact:true}).click();
      const download = examPage.waitForEvent('download');
      await editor.getByRole('link',{name:'Download image',exact:true}).click();
      assert.equal((await download).suggestedFilename(),fileName);
      if (category === 'signature') await editor.getByText(/200 × 80 px/).waitFor();
    }

    await entry.getByRole('checkbox',{name:'Publish on DocVerse',exact:true}).uncheck();
    await entry.getByRole('button',{name:'Save changes',exact:true}).click();
    await entry.locator('summary').filter({hasText:'Unpublished'}).waitFor();
    await examPage.reload({waitUntil:'load'});
    assert.equal(await examPage.getByRole('option',{name:`${exam} · ${cycle}`,exact:true}).count(), 0);
    console.log('Local exam preset checks passed for access control, source validation, publish/edit, photo and signature downloads, and unpublish.');
  } finally {
    await browser.close();
    await prisma.$disconnect();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
