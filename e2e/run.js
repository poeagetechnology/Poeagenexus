// Tests the production build in a real browser, with its own throwaway database, API and files.
//   npm run build && npm run test:e2e
// Needs Google Chrome or Edge. Your development data is never touched.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startLocalDb } from '../backend/scripts/local-db.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backend = path.join(root, 'backend');
const frontend = path.join(root, 'frontend');
const dist = path.join(frontend, 'dist');
const require = createRequire(path.join(frontend, 'package.json'));
const { chromium } = require('playwright-core');
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
if (!existsSync(path.join(dist, 'sitemap.xml'))) throw new Error('Run "npm run build" first.');

const temp = mkdtempSync(path.join(backend, '.test-e2e-'));
const WEB = 'http://localhost:4174';
const processes = [];
let db;
let browser;
const failures = [];
// E2E_ONLY=<part of a group name> runs just the matching groups.
const check = async (name, fn) => {
  if (process.env.E2E_ONLY && !name.includes(process.env.E2E_ONLY)) return;
  const started = Date.now();
  try {
    await fn();
    console.log(`  ok   ${name} (${((Date.now() - started) / 1000).toFixed(1)}s)`);
  } catch (err) {
    failures.push(name);
    console.log(`  FAIL ${name}\n       ${err.message.split('\n').slice(0, 14).join('\n       ')}`);
  }
};
const serve = (cwd, file, env, ready) => new Promise((resolve, reject) => {
  const child = spawn(process.execPath, [file], { cwd, env: { ...process.env, ...env } });
  processes.push(child);
  child.stdout.on('data', (d) => String(d).includes(ready) && resolve());
  child.stderr.on('data', (d) => process.stderr.write(d));
  child.once('exit', (code) => reject(new Error(`${file} exited with ${code}`)));
});

async function setup() {
  db = await startLocalDb({ dir: path.join(temp, 'pg'), port: 54332, database: 'nexus_e2e' });
  const env = {
    NODE_ENV: 'test', DATABASE_URL: db.url, PORT: '4001', SITE_ORIGINS: WEB, RESUME_STORAGE: 'local', RESUME_DIR: path.join(temp, 'resumes'),
    RATE_LIMIT_DISABLED: 'true', SMTP_HOST: '', ADMIN_EMAIL: 'admin@example.com', ADMIN_NAME: 'Test Admin', ADMIN_PASSWORD: 'e2e-password-123',
  };
  const node = (...args) => execFileSync(process.execPath, args, { cwd: backend, env: { ...process.env, ...env }, stdio: 'pipe' });
  node('node_modules/prisma/build/index.js', 'migrate', 'deploy');
  node('prisma/seed.js');
  node('scripts/create-admin.js');
  await Promise.all([
    serve(backend, 'server.js', env, 'listening'),
    serve(frontend, 'scripts/preview.js', { PORT: '4174', API_ORIGIN: 'http://localhost:4001' }, 'Preview'),
  ]);
  for (const channel of ['chrome', 'msedge']) {
    browser = await chromium.launch({ channel }).catch(() => null);
    if (browser) break;
  }
  if (!browser) throw new Error('Google Chrome or Microsoft Edge is required.');
}

const sitemap = readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

// Every page, at three widths: errors, layout, metadata, links and accessibility.
async function pages(list, width) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const problems = [];
  let current = '';
  page.on('console', (m) => m.type() === 'error' && problems.push(`${current}: console: ${m.text().slice(0, 200)}`));
  page.on('pageerror', (e) => problems.push(`${current}: ${e.message.slice(0, 200)}`));
  for (current of list) {
    const res = await page.goto(WEB + current, { waitUntil: 'load' });
    if (res.status() !== 200) problems.push(`${current}: HTTP ${res.status()}`);
    await page.waitForTimeout(250);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 0) problems.push(`${current}: ${overflow}px wider than the screen at ${width}px`);
    if (width === 1440 || width === 360) {
      await page.evaluate(axeSource);
      const { violations } = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }));
      for (const v of violations) problems.push(`${current}: a11y ${v.id} (${v.nodes.length}): ${v.nodes[0].target} ${v.nodes[0].failureSummary?.split('\n')[1]?.trim() ?? ''}`);
    }
  }
  await context.close();
  assert.equal(problems.length, 0, [...new Set(problems)].join('\n'));
}

async function metadata() {
  const problems = [];
  const seen = { title: new Map(), description: new Map() };
  const links = new Set();
  const ids = {};
  const read = (p) => readFileSync(path.join(dist, p === '/' ? 'index.html' : `${p}.html`), 'utf8');
  for (const p of urls) {
    const html = read(p);
    const one = (re, what) => {
      const all = [...html.matchAll(re)];
      if (all.length !== 1) problems.push(`${p}: ${all.length} ${what}`);
      return all[0]?.[1] ?? '';
    };
    const title = one(/<title>(.*?)<\/title>/g, 'titles').replace(/&amp;/g, '&');
    const description = one(/<meta data-seo name="description" content="(.*?)"/g, 'descriptions');
    const canonical = one(/<link data-seo rel="canonical" href="(.*?)"/g, 'canonical links');
    one(/<h1[\s>]/g, 'h1 elements');
    if (new URL(canonical).pathname !== p) problems.push(`${p}: canonical is ${canonical}`);
    if (description.length < 80 || description.length > 170) problems.push(`${p}: description has ${description.length} characters`);
    if (title.length > 85) problems.push(`${p}: title has ${title.length} characters`);
    for (const [k, v] of [['title', title], ['description', description]]) {
      if (seen[k].has(v)) problems.push(`${p}: same ${k} as ${seen[k].get(v)}`);
      seen[k].set(v, p);
    }
    const graph = JSON.parse(one(/<script data-seo type="application\/ld\+json">(.*?)<\/script>/gs, 'JSON-LD blocks'))['@graph'].map((n) => n['@type']);
    for (const type of ['Organization', 'WebSite', ...(p === '/' ? [] : ['BreadcrumbList']), ...(p.startsWith('/services/') ? ['Service'] : []), ...(p.startsWith('/insights/') ? ['Article'] : [])]) if (!graph.includes(type)) problems.push(`${p}: JSON-LD has no ${type}`);
    if ([...html.matchAll(/<img\b[^>]*>/g)].some(([tag]) => !/\balt=/.test(tag))) problems.push(`${p}: image without alt`);
    ids[p] = new Set([...html.matchAll(/\bid="(.*?)"/g)].map((m) => m[1]));
    for (const [, href] of html.matchAll(/<a\b[^>]*?href="(.*?)"/g)) links.add(href.startsWith('#') ? p + href : href);
  }
  for (const href of links) {
    if (/^(https?:|mailto:|tel:)/.test(href)) continue;
    const [target, hash] = href.split('#');
    if (!ids[target]) problems.push(`broken link: ${href}`);
    else if (hash && !ids[target].has(hash)) problems.push(`broken anchor: ${href}`);
  }
  if (!/Sitemap: .*\/sitemap\.xml/.test(readFileSync(path.join(dist, 'robots.txt'), 'utf8'))) problems.push('robots.txt has no sitemap');
  assert.equal(problems.length, 0, problems.join('\n'));
  assert.equal((await fetch(`${WEB}/no-such-page`)).status, 404);
}

// E2E_SHOTS=<folder> also saves pictures of the admin area.
const shot = async (page, name) => {
  if (!process.env.E2E_SHOTS) return;
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(process.env.E2E_SHOTS, `${name}.png`) });
};

const newPage = async (options = {}) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...options });
  return context.newPage();
};

async function employerForm() {
  const page = await newPage();
  await page.goto(`${WEB}/hire-talent`);
  const form = page.getByRole('form', { name: 'Hiring enquiry' });
  await form.getByRole('button', { name: 'Send hiring enquiry' }).click();
  await form.getByText('Enter your company name.').waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.name), 'companyName');
  await form.getByLabel('Company name').fill('E2E Company');
  await form.getByLabel('Contact person').fill('E2E Person');
  await form.getByLabel('Business email').fill('not-an-email');
  await form.getByLabel('Phone number').fill('+91 98765 43210');
  await form.getByLabel('Hiring requirements').fill('Two React developers for a customer portal in Pune, hybrid.');
  await form.getByRole('combobox', { name: 'Technology requirements' }).fill('React');
  await page.keyboard.press('Enter');
  await form.getByRole('combobox', { name: 'Technology requirements' }).fill('Node.js');
  await form.getByLabel('Number of vacancies').fill('2');
  await form.getByRole('checkbox').check();
  await form.getByRole('button', { name: 'Send hiring enquiry' }).click();
  await form.getByText('Enter a valid email address.').waitFor();
  await form.getByLabel('Business email').fill('e2e@example.com');
  await form.getByRole('button', { name: 'Send hiring enquiry' }).click();
  await page.getByText(/EMP-[2-9A-Z]{7}/).waitFor();
  await page.context().close();
}

async function hrForm() {
  const page = await newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${WEB}/services/hr-outsourcing`);
  const form = page.getByRole('form', { name: 'HR consultation request' });
  await form.getByLabel('Company name').fill('E2E HR Company');
  await form.getByLabel('Number of employees').fill('45');
  await form.getByLabel('Contact person').fill('E2E Person');
  await form.getByLabel('Business email').fill('hr-e2e@example.com');
  await form.getByLabel('Phone number').fill('+91 98765 43210');
  await form.getByLabel('Payroll administration').check();
  await form.getByLabel('Employee onboarding').check();
  await form.getByLabel('Business requirements').fill('Monthly payroll inputs arrive late and need checking.');
  await form.getByLabel(/may contact me/).check();
  await form.getByRole('button', { name: 'Request a consultation' }).click();
  await page.getByText(/HRO-[2-9A-Z]{7}/).waitFor();
  await page.context().close();
}

async function contactAndNewsletter() {
  const page = await newPage();
  await page.goto(`${WEB}/contact`);
  const form = page.getByRole('form', { name: 'Contact' });
  await form.getByLabel('Name', { exact: true }).fill('E2E Person');
  await form.getByLabel('Email').fill('msg@example.com');
  await form.getByLabel('Subject').fill('A question');
  await form.getByLabel('Message').fill('Do you recruit for QA roles as well?');
  await form.getByRole('checkbox').check();
  await form.getByRole('button', { name: 'Send message' }).click();
  await page.getByText(/MSG-[2-9A-Z]{7}/).waitFor();
  await page.getByLabel('Get new articles by email').fill('reader@example.com');
  await page.getByRole('button', { name: 'Subscribe' }).click();
  await page.getByText('New articles will come to your inbox').waitFor();
  await page.context().close();
}

async function navigation() {
  const page = await newPage();
  await page.goto(WEB);
  await page.getByRole('button', { name: 'Services' }).focus();
  await page.keyboard.press('Enter');
  const menu = page.locator('#services-menu');
  await menu.waitFor();
  await page.keyboard.press('Escape');
  await menu.waitFor({ state: 'detached' });
  assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Services');
  await page.keyboard.press('Enter');
  await menu.getByRole('link', { name: 'IT Staffing' }).click();
  await page.waitForURL('**/services/it-staffing');
  await menu.waitFor({ state: 'detached' });
  assert.match(await page.title(), /IT Staffing/);
  assert.match(await page.locator('link[rel=canonical]').getAttribute('href'), /\/services\/it-staffing$/);
  assert.equal(await page.evaluate(() => scrollY), 0);
  await page.goto(`${WEB}/insights`);
  await page.getByRole('button', { name: 'Technology Careers' }).click();
  await page.getByRole('main').getByRole('link', { name: /CV that recruiters/ }).click();
  await page.waitForURL('**/insights/technology-cv-recruiters-read');
  await page.goto(`${WEB}/careers/no-such-job`);
  await page.getByRole('heading', { name: 'This vacancy is no longer open' }).waitFor();
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex');
  await page.context().close();

  const phone = await newPage({ viewport: { width: 390, height: 844 } });
  await phone.goto(WEB);
  await phone.getByRole('button', { name: 'Open menu' }).click();
  await phone.locator('#mobile-menu summary').click();
  await phone.locator('#mobile-menu').getByRole('link', { name: 'HR Operations' }).click();
  await phone.waitForURL('**/services/hr-operations');
  await phone.context().close();
}

// The parts of the interface that only phones see.
async function phoneInterface() {
  const page = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  page.setDefaultTimeout(8000);
  const dock = page.getByRole('navigation', { name: 'Quick actions' });
  const sheet = page.getByRole('dialog');
  const dockGone = () => page.waitForFunction(() => document.querySelector('.dock').getBoundingClientRect().top >= innerHeight);
  const dockBack = () => page.waitForFunction(() => document.querySelector('.dock').getBoundingClientRect().bottom <= innerHeight);
  await page.goto(WEB);
  await dock.getByRole('button', { name: 'Services' }).tap();
  await sheet.waitFor();
  await page.evaluate(axeSource);
  const { violations } = await page.evaluate(() => window.axe.run(document.querySelector('dialog[open]'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag22aa'] }));
  assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes[0].target}`), []);
  await page.keyboard.press('Escape');
  await sheet.waitFor({ state: 'hidden' });
  await dock.getByRole('button', { name: 'Services' }).tap();
  await sheet.getByRole('link', { name: 'IT Staffing' }).tap();
  await page.waitForURL('**/services/it-staffing');
  await sheet.waitFor({ state: 'hidden' });

  // Steps aside while reading down, returns on the way up.
  await page.getByRole('heading', { level: 1, name: 'IT Staffing' }).waitFor();
  await page.waitForFunction(() => scrollY === 0);
  await page.waitForTimeout(500); // the page transition
  await page.evaluate(() => scrollTo(0, 1200));
  await dockGone();
  await page.evaluate(() => scrollTo(0, 1000));
  await dockBack();

  await dock.getByRole('link', { name: 'Hire' }).tap();
  await page.waitForURL('**/hire-talent');
  await page.waitForFunction(() => scrollY === 0);
  const form = page.getByRole('form', { name: 'Hiring enquiry' });
  await form.getByRole('button', { name: 'React', exact: true }).tap();
  await form.getByRole('button', { name: 'Python', exact: true }).tap();
  assert.equal(await form.locator('input[type=hidden][value="React,Python"]').count(), 1);
  await form.getByLabel('Company name').tap();
  await dockGone();

  await page.setViewportSize({ width: 844, height: 390 });
  assert.equal(await dock.isVisible(), false);
  await page.context().close();
}

// 3D runs where it should, and stays away where it should not.
async function threeD() {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(WEB);
  await page.locator('canvas').first().waitFor({ timeout: 20000 });
  await page.waitForFunction(() => getComputedStyle(document.querySelector('main img[src*=globe]')).opacity === '0', null, { timeout: 20000 });
  await page.evaluate(() => document.querySelector('#process-heading').scrollIntoView());
  await page.waitForFunction(() => document.querySelector('#process-heading').closest('section').querySelector('canvas'), null, { timeout: 20000 });
  assert.deepEqual(errors, []);
  await context.close();
  // Phones draw a light 2D globe without the 3D library. Reduced motion gets a still image at any width.
  const phone = { width: 390, height: 844 };
  await Promise.all([
    [{ viewport: phone }, 1, /Globe-|TalentField|three/],
    [{ viewport: phone, reducedMotion: 'reduce' }, 0, /Globe-|TalentField|three|TouchSphere|\/land\.bin/],
    [{ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }, 0, /Globe-|TalentField|three|TouchSphere|\/land\.bin/],
  ].map(async ([options, canvases, forbidden]) => {
    const c = await browser.newContext(options);
    const p = await c.newPage();
    const scripts = [];
    p.on('request', (r) => forbidden.test(new URL(r.url()).pathname) && scripts.push(r.url()));
    await p.goto(WEB);
    await p.waitForTimeout(2500);
    await p.waitForTimeout(300);
    assert.equal(await p.locator('canvas').count(), canvases);
    // Off screen the first globe is removed, so there is still only one.
    await p.evaluate(() => document.querySelector('fieldset').scrollIntoView());
    await p.waitForTimeout(1500);
    assert.equal(await p.locator('canvas').count(), canvases);
    assert.deepEqual(scripts, [], '3D code was downloaded although it is not used');
    await c.close();
  }));
}

// Vacancy published in the admin area, applied for on the site, résumé downloaded by the recruiter.
async function adminJourney() {
  const page = await newPage({ acceptDownloads: true });
  await page.goto(`${WEB}/admin`);
  await page.getByLabel('Email').fill('admin@example.com');
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByText('incorrect').waitFor();
  await page.getByLabel('Password').fill('e2e-password-123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('heading', { name: 'Dashboard' }).waitFor();
  await page.getByRole('heading', { name: 'Employer enquiries' }).waitFor();
  await page.evaluate(axeSource);
  const { violations } = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] }));
  assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes[0].target}`), []);
  await shot(page, 'dashboard');

  await page.getByRole('link', { name: 'Vacancies', exact: true }).click();
  await page.getByRole('button', { name: 'New vacancy' }).click();
  let drawer = page.getByRole('dialog');
  await drawer.getByLabel('Job title').fill('E2E React Developer');
  await drawer.getByLabel('Hiring organisation').fill('E2E Company');
  await drawer.getByLabel('Summary').fill('Build a customer portal with a small product team.');
  await drawer.getByLabel('Description').fill('## The work\n\nYou will build and maintain a customer portal in React.\n\n- Ship features\n- Review code');
  await drawer.getByLabel('Skills').fill('React, JavaScript');
  await drawer.getByLabel('Status').selectOption('OPEN');
  await drawer.getByRole('button', { name: 'Save' }).click();
  await drawer.getByText('City is required unless the role is remote.').waitFor();
  await drawer.getByLabel('City').fill('Pune');
  await drawer.getByRole('button', { name: 'Save' }).click();
  await drawer.getByText('Saved.').waitFor();
  await drawer.getByRole('button', { name: 'Close' }).click();

  const visitor = await newPage();
  await visitor.goto(`${WEB}/careers`);
  await visitor.getByRole('link', { name: 'E2E React Developer' }).click();
  await visitor.getByRole('heading', { name: 'The work' }).waitFor();
  const ld = JSON.parse(await visitor.locator('script[type="application/ld+json"]').textContent());
  const posting = ld['@graph'].find((n) => n['@type'] === 'JobPosting');
  assert.equal(posting.jobLocation.address.addressCountry, 'IN');
  const form = visitor.getByRole('form', { name: 'Job application' });
  await form.getByLabel('Full name').fill('E2E Candidate');
  await form.getByLabel('Email').fill('candidate@example.com');
  await form.getByLabel('Phone').fill('+91 91234 56789');
  await form.getByLabel('Experience in years').fill('4');
  await form.getByRole('combobox', { name: 'Technical skills' }).fill('React, TypeScript');
  const cv = path.join(temp, 'E2E résumé.pdf');
  const fake = path.join(temp, 'fake.pdf');
  writeFileSync(cv, '%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF');
  writeFileSync(fake, 'not a pdf');
  await form.getByLabel('Résumé').setInputFiles(fake);
  await form.getByRole('checkbox').check();
  await form.getByRole('button', { name: 'Send application' }).click();
  await form.getByText('Please attach a PDF or Word (.docx) file.').waitFor();
  await form.getByLabel('Résumé').setInputFiles(cv);
  await form.getByRole('button', { name: 'Send application' }).click();
  await visitor.getByRole('heading', { name: 'Your application has been sent' }).waitFor();
  await visitor.context().close();

  await page.getByRole('link', { name: 'Candidates', exact: true }).click();
  await page.getByLabel('Search', { exact: true }).fill('typescript');
  await page.getByRole('button', { name: 'Search' }).click();
  await page.getByRole('button', { name: 'E2E Candidate' }).click();
  drawer = page.getByRole('dialog');
  const [download] = await Promise.all([page.waitForEvent('download'), drawer.getByRole('link', { name: 'Download' }).click()]);
  assert.equal(download.suggestedFilename(), 'E2E résumé.pdf');
  await drawer.getByLabel('Status').selectOption('SHORTLISTED');
  await drawer.getByLabel('Internal notes').fill('Strong portfolio.');
  await drawer.getByRole('button', { name: 'Save changes' }).click();
  await drawer.getByText('Saved.').waitFor();
  await shot(page, 'candidate');
  await drawer.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('cell', { name: 'Shortlisted' }).waitFor();

  await page.getByRole('link', { name: 'Articles' }).click();
  await page.getByRole('button', { name: 'New article' }).click();
  drawer = page.getByRole('dialog');
  await drawer.getByLabel('Title', { exact: true }).fill('An E2E article');
  await drawer.getByLabel('Summary').fill('A short article written by the automated test.');
  await drawer.getByLabel('Article', { exact: true }).fill('## A heading\n\nText with <script>alert(1)</script> that must stay text, and a [link](javascript:alert(1)).');
  await drawer.getByLabel('Status').selectOption('PUBLISHED');
  await drawer.getByRole('button', { name: 'Save' }).click();
  await drawer.getByText('Saved.').waitFor();
  await shot(page, 'article');
  const reader = await newPage();
  await reader.goto(`${WEB}/insights/an-e2e-article`);
  await reader.getByText('<script>alert(1)</script>').waitFor();
  assert.equal(await reader.locator('a[href^="javascript"]').count(), 0);
  await reader.context().close();

  await drawer.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByRole('heading', { name: 'Admin sign-in' }).waitFor();
  await page.context().close();
}

try {
  await setup();
  console.log(`Testing ${urls.length} pages and all forms`);
  const half = Math.ceil(urls.length / 2);
  // Independent groups run side by side; the 3D test runs alone so it has the graphics card to itself.
  await Promise.all([
    check('metadata, structured data, links and 404', metadata),
    check('pages at 1440px, first half', () => pages(urls.slice(0, half), 1440)),
    check('pages at 1440px, second half', () => pages(urls.slice(half), 1440)),
    check('pages at 360px, first half', () => pages(urls.slice(0, half), 360)),
    check('pages at 360px, second half', () => pages(urls.slice(half), 360)),
    check('pages at 820px', () => pages(urls, 820)),
  ]);
  await Promise.all([check('employer form', employerForm), check('HR form on a phone', hrForm), check('contact and newsletter forms', contactAndNewsletter), check('navigation and routing', navigation), check('phone interface', phoneInterface)]);
  await check('admin journey', adminJourney);
  await check('3D scenes and fallbacks', threeD);
} finally {
  await browser?.close();
  processes.forEach((p) => p.removeAllListeners('exit').kill());
  await db?.pg.stop();
  await new Promise((r) => setTimeout(r, 500));
  rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 400 });
}
console.log(failures.length ? `\n${failures.length} group(s) failed.` : '\nAll groups passed.');
process.exitCode = failures.length ? 1 : 0;
