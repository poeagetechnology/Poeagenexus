// End-to-end API tests against a throwaway PostgreSQL server.
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { startLocalDb } from '../scripts/local-db.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const temp = mkdtempSync(path.join(root, '.test-'));
const ORIGIN = 'http://localhost:5173';
let db, app, prisma, hashPassword;

const pdf = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF');
const employer = {
  companyName: 'Test Company', contactPerson: 'Test Person', email: 'hiring@example.com', phone: '+91 98765 43210',
  hiringRequirements: 'We need two backend engineers for a payments service.', technologies: ['Node.js', 'PostgreSQL'], vacancies: 2, consent: true,
};
const candidateFields = {
  fullName: 'Test Candidate', email: 'candidate@example.com', phone: '+91 91234 56789', skills: 'React, Node.js',
  experienceYears: '4', preferredRole: 'Full-stack developer', consent: 'true',
};
const post = (url, body) => request(app).post(url).set('Origin', ORIGIN).send(body);
const apply = (fields, file = pdf, name = 'cv.pdf') => {
  const r = request(app).post('/api/candidates').set('Origin', ORIGIN);
  for (const [k, v] of Object.entries(fields)) r.field(k, v);
  return file ? r.attach('resume', file, name) : r;
};
async function signIn(email, password = 'correct horse battery') {
  const res = await post('/api/admin/auth/login', { email, password });
  assert.equal(res.status, 200, res.text);
  const cookie = res.headers['set-cookie'][0].split(';')[0];
  const send = (method, url, body) => {
    const r = request(app)[method](`/api/admin${url}`).set('Cookie', cookie).set('Origin', ORIGIN).set('X-CSRF-Token', res.body.csrfToken);
    return body ? r.send(body) : r;
  };
  return { cookie, send, headers: res.headers };
}

before(async () => {
  db = await startLocalDb({ dir: path.join(temp, 'pg'), port: 54331, database: 'nexus_test', persistent: true });
  Object.assign(process.env, {
    NODE_ENV: 'test', DATABASE_URL: db.url, SITE_ORIGINS: ORIGIN, RESUME_DIR: path.join(temp, 'resumes'),
    RESUME_STORAGE: 'local', SMTP_HOST: '', RATE_LIMIT_DISABLED: 'true',
  });
  execFileSync(process.execPath, [path.join(root, 'node_modules/prisma/build/index.js'), 'migrate', 'deploy'], { cwd: root, env: process.env, stdio: 'pipe' });
  ({ prisma } = await import('../config/prisma.js'));
  ({ hashPassword } = await import('../utils/crypto.js'));
  app = (await import('../app.js')).createApp();
  // Cheap fixture hash: the cost is stored in the hash, so verification follows it.
  const passwordHash = await hashPassword('correct horse battery', 2 ** 12);
  await prisma.adminUser.createMany({
    data: ['SUPER_ADMIN', 'RECRUITER', 'HR_MANAGER', 'EDITOR'].map((role) => ({ email: `${role.toLowerCase()}@example.com`, name: role, role, passwordHash })),
  });
});

after(async () => {
  await prisma?.$disconnect();
  await db?.pg.stop();
  rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
});

describe('public forms', () => {
  it('saves an employer enquiry and returns a reference', async () => {
    const res = await post('/api/enquiries/employer', employer);
    assert.equal(res.status, 201, res.text);
    assert.match(res.body.reference, /^EMP-[2-9A-Z]{7}$/);
    const row = await prisma.employerEnquiry.findUnique({ where: { reference: res.body.reference }, include: { employer: true } });
    assert.deepEqual(row.technologies, ['Node.js', 'PostgreSQL']);
    assert.equal(row.employer.email, 'hiring@example.com');
  });
  it('links a second enquiry to the same employer without overwriting it', async () => {
    await post('/api/enquiries/employer', { ...employer, companyName: 'Someone Else' });
    const rows = await prisma.employer.findMany({ where: { email: employer.email }, include: { enquiries: true } });
    assert.equal(rows.length, 1);
    assert.equal(rows[0].companyName, 'Test Company');
    assert.equal(rows[0].enquiries.length, 2);
  });
  it('reports each invalid field', async () => {
    const res = await post('/api/enquiries/employer', { ...employer, email: 'nope', vacancies: 0, consent: false });
    assert.equal(res.status, 422);
    assert.deepEqual(Object.keys(res.body.fields).sort(), ['consent', 'email', 'vacancies']);
  });
  it('saves an HR outsourcing enquiry and rejects unknown services', async () => {
    const body = { ...employer, employeeCount: 40, services: ['payroll-administration'], requirements: 'We need help with monthly payroll inputs.' };
    assert.equal((await post('/api/enquiries/hr-outsourcing', body)).status, 201);
    assert.equal((await post('/api/enquiries/hr-outsourcing', { ...body, services: ['tax-advice'] })).status, 422);
  });
  it('saves contact messages, and quietly drops honeypot submissions', async () => {
    const body = { name: 'A', email: 'a@example.com', subject: 'Hello', message: 'A question about hiring.', consent: true };
    assert.equal((await post('/api/contact', body)).status, 201);
    assert.equal((await post('/api/contact', { ...body, website: 'spam.example' })).status, 201);
    assert.equal(await prisma.contactMessage.count(), 1);
  });
  it('subscribes once and unsubscribes by token', async () => {
    for (let i = 0; i < 2; i += 1) assert.equal((await post('/api/newsletter', { email: 'N@example.com', consent: true })).status, 201);
    const [row] = await prisma.newsletterSubscriber.findMany();
    assert.equal(row.email, 'n@example.com');
    assert.equal((await post('/api/newsletter/unsubscribe', { token: row.unsubscribeToken })).status, 200);
    assert.equal((await prisma.newsletterSubscriber.findUnique({ where: { id: row.id } })).status, 'UNSUBSCRIBED');
  });
  it('refuses writes from other origins', async () => {
    const res = await request(app).post('/api/contact').set('Origin', 'https://evil.example').send({});
    assert.equal(res.status, 403);
  });
});

describe('résumé upload', () => {
  it('stores a valid PDF privately under a random name', async () => {
    const res = await apply(candidateFields, pdf, '../../my cv.pdf');
    assert.equal(res.status, 201, res.text);
    const c = await prisma.candidate.findUnique({ where: { email: candidateFields.email }, include: { resumes: true } });
    assert.deepEqual(c.skills, ['React', 'Node.js']);
    assert.match(c.resumes[0].storageKey, /^resumes\/\d{4}\/[0-9a-f-]{36}\.pdf$/);
    assert.ok(!c.resumes[0].originalName.includes('/'));
    assert.ok(existsSync(path.join(temp, 'resumes', c.resumes[0].storageKey)));
    assert.equal((await request(app).get(`/uploads/${c.resumes[0].storageKey}`)).status, 404);
  });
  for (const [name, file, filename] of [
    ['a missing file', null],
    ['an executable renamed to .pdf', Buffer.from('MZ\x90\x00 not a pdf'), 'cv.pdf'],
    ['an HTML file', Buffer.from('<script>alert(1)</script>'), 'cv.html'],
    ['a PDF with a double extension', pdf, 'cv.pdf.exe'],
    ['a macro document', Buffer.from('PK\x03\x04[Content_Types].xml word/ vbaProject.bin', 'latin1'), 'cv.docx'],
    ['a file over 4 MB', Buffer.concat([pdf, Buffer.alloc(4 * 1024 * 1024)]), 'cv.pdf'],
  ]) {
    it(`rejects ${name}`, async () => {
      const before = readdirSync(path.join(temp, 'resumes'), { recursive: true }).length;
      const res = await apply({ ...candidateFields, email: 'x@example.com' }, file, filename);
      assert.equal(res.status, 422, res.text);
      assert.ok(res.body.fields.resume);
      assert.equal(readdirSync(path.join(temp, 'resumes'), { recursive: true }).length, before);
    });
  }
});

describe('admin access', () => {
  it('requires a session on every admin endpoint', async () => {
    for (const url of ['dashboard', 'employer-enquiries', 'hr-enquiries', 'candidates', 'contact-messages', 'posts', 'jobs', 'subscribers', 'users', 'auth/me']) {
      assert.equal((await request(app).get(`/api/admin/${url}`)).status, 401, url);
    }
  });
  it('sets an HttpOnly, SameSite=Strict cookie and stores only a hash', async () => {
    const { headers, cookie } = await signIn('super_admin@example.com');
    assert.match(headers['set-cookie'][0], /HttpOnly/);
    assert.match(headers['set-cookie'][0], /SameSite=Strict/);
    assert.equal(await prisma.adminSession.count({ where: { tokenHash: cookie.split('=')[1] } }), 0);
  });
  it('rejects writes without the CSRF token', async () => {
    const { cookie } = await signIn('super_admin@example.com');
    const res = await request(app).post('/api/admin/auth/logout').set('Cookie', cookie);
    assert.equal(res.status, 403);
  });
  it('locks an account after five wrong passwords', async () => {
    for (let i = 0; i < 5; i += 1) assert.equal((await post('/api/admin/auth/login', { email: 'editor@example.com', password: 'wrong' })).status, 401);
    assert.equal((await post('/api/admin/auth/login', { email: 'editor@example.com', password: 'correct horse battery' })).status, 401);
    await prisma.adminUser.update({ where: { email: 'editor@example.com' }, data: { lockedUntil: null } });
  });
  it('ends the session on sign-out', async () => {
    const { send } = await signIn('super_admin@example.com');
    assert.equal((await send('post', '/auth/logout')).status, 200);
    assert.equal((await send('get', '/auth/me')).status, 401);
  });
  it('enforces roles', async () => {
    const editor = await signIn('editor@example.com');
    const hr = await signIn('hr_manager@example.com');
    const recruiter = await signIn('recruiter@example.com');
    assert.equal((await editor.send('get', '/candidates')).status, 403);
    assert.equal((await editor.send('get', '/posts')).status, 200);
    assert.equal((await hr.send('get', '/employer-enquiries')).status, 403);
    assert.equal((await hr.send('get', '/hr-enquiries')).status, 200);
    assert.equal((await recruiter.send('get', '/users')).status, 403);
    const { body } = await recruiter.send('get', '/candidates');
    assert.equal((await recruiter.send('delete', `/candidates/${body.items[0].id}`)).status, 403);
    assert.deepEqual(Object.keys((await hr.send('get', '/dashboard')).body.areas).sort(), ['contact-messages', 'hr-enquiries']);
  });
});

describe('admin work', () => {
  it('searches, filters and updates leads', async () => {
    const { send } = await signIn('super_admin@example.com');
    assert.equal((await send('get', '/employer-enquiries?q=postgre')).body.total, 2);
    assert.equal((await send('get', '/employer-enquiries?q=nothing-like-this')).body.total, 0);
    assert.equal((await send('get', '/employer-enquiries?q=100%25')).body.total, 0);
    const [lead] = (await send('get', '/employer-enquiries')).body.items;
    const res = await send('patch', `/employer-enquiries/${lead.id}`, { status: 'CONTACTED', notes: 'Called back.' });
    assert.equal(res.body.item.status, 'CONTACTED');
    assert.equal((await send('get', '/employer-enquiries?status=CONTACTED')).body.total, 1);
    assert.equal((await send('patch', `/employer-enquiries/${lead.id}`, { status: 'NONSENSE' })).status, 422);
    assert.equal((await send('get', '/employer-enquiries/not-an-id')).status, 404);
    const dash = (await send('get', '/dashboard')).body;
    assert.equal(dash.areas['employer-enquiries'].byStatus.CONTACTED, 1);
    assert.equal(dash.areas['employer-enquiries'].daily.at(-1), 2);
  });
  it('counts dashboard days from midnight in India', async () => {
    const { send } = await signIn('super_admin@example.com');
    const daily = async () => (await send('get', '/dashboard')).body.areas['contact-messages'].daily;
    const before = await daily();
    const midnight = Date.parse(`${new Date(Date.now() + 19_800_000).toISOString().slice(0, 10)}T00:00:00+05:30`);
    const message = { name: 'T', email: 't@example.com', subject: 's', message: 'm', consentAt: new Date() };
    const { id: _id, reference: _ref, createdAt: _c, updatedAt: _u, ...template } = await prisma.contactMessage.findFirst();
    for (const [i, minutes] of [[1, -10], [2, 10]]) {
      await prisma.contactMessage.create({ data: { ...template, ...message, reference: `MSG-TZTEST${i}`, createdAt: new Date(midnight + minutes * 60_000) } });
    }
    const after = await daily();
    await prisma.contactMessage.deleteMany({ where: { reference: { startsWith: 'MSG-TZTEST' } } });
    assert.deepEqual([after.at(-2) - before.at(-2), after.at(-1) - before.at(-1)], [1, 1]);
  });
  it('downloads a résumé as an attachment and records who did it', async () => {
    const { send } = await signIn('recruiter@example.com');
    const [c] = (await send('get', '/candidates?q=react&minExperience=4')).body.items;
    const res = await send('get', `/candidates/${c.id}/resumes/${c.resumes[0].id}`);
    assert.equal(res.status, 200);
    assert.match(res.headers['content-disposition'], /^attachment/);
    assert.deepEqual(res.body, pdf);
    const log = await prisma.auditLog.findFirst({ where: { action: 'resume.downloaded', entityId: c.id }, include: { adminUser: true } });
    assert.equal(log.adminUser.role, 'RECRUITER');
  });
  it('shows articles publicly only once published', async () => {
    const { send } = await signIn('editor@example.com');
    const draft = { title: 'A test article', excerpt: 'A short summary of the test article.', body: 'Long enough body text for the article validation rule.', category: 'Talent Acquisition' };
    const { item } = (await send('post', '/posts', draft)).body;
    assert.equal(item.slug, 'a-test-article');
    assert.equal((await request(app).get('/api/blog/a-test-article')).status, 404);
    await send('put', `/posts/${item.id}`, { ...draft, status: 'PUBLISHED' });
    assert.equal((await request(app).get('/api/blog/a-test-article')).status, 200);
    assert.equal((await send('post', '/posts', draft)).body.item.slug, 'a-test-article-2');
  });
  it('runs a vacancy from draft to application to closed', async () => {
    const { send } = await signIn('recruiter@example.com');
    const job = { title: 'React Developer', summary: 'Build a customer portal in React.', description: 'You will build and maintain a customer portal with a small team.', skills: ['React'], country: 'in', city: 'Pune', openings: 2 };
    assert.equal((await send('post', '/jobs', { ...job, city: '' })).body.fields.city !== undefined, true);
    const { item } = (await send('post', '/jobs', job)).body;
    assert.equal((await request(app).get('/api/jobs')).body.items.length, 0);
    await send('put', `/jobs/${item.id}`, { ...job, status: 'OPEN' });
    assert.equal((await request(app).get('/api/jobs/react-developer')).body.item.country, 'IN');
    assert.equal((await apply({ ...candidateFields, jobSlug: 'react-developer' })).status, 201);
    assert.equal((await apply({ ...candidateFields, jobSlug: 'react-developer' })).status, 201);
    const { items } = (await send('get', `/jobs/${item.id}/applications`)).body;
    assert.equal(items.length, 1);
    assert.equal((await send('patch', `/applications/${items[0].id}`, { status: 'SHORTLISTED' })).body.item.status, 'SHORTLISTED');
    await send('put', `/jobs/${item.id}`, { ...job, status: 'CLOSED' });
    assert.equal((await apply({ ...candidateFields, jobSlug: 'react-developer' })).status, 409);
  });
  it('deletes a candidate together with every stored résumé', async () => {
    const { send } = await signIn('super_admin@example.com');
    const [c] = (await send('get', '/candidates')).body.items;
    const files = (await prisma.candidateResume.findMany({ where: { candidateId: c.id } })).map((r) => path.join(temp, 'resumes', r.storageKey));
    assert.equal(files.length, 3);
    assert.equal((await send('delete', `/candidates/${c.id}`)).status, 200);
    assert.ok(files.every((f) => !existsSync(f)));
  });
  it('disabling a user ends their sessions, and nobody can lock themselves out', async () => {
    const admin = await signIn('super_admin@example.com');
    const hr = await signIn('hr_manager@example.com');
    const users = (await admin.send('get', '/users')).body.items;
    assert.ok(users.every((u) => !('passwordHash' in u)));
    const idOf = (role) => users.find((u) => u.role === role).id;
    await admin.send('patch', `/users/${idOf('HR_MANAGER')}`, { isActive: false });
    assert.equal((await hr.send('get', '/auth/me')).status, 401);
    assert.equal((await admin.send('patch', `/users/${idOf('SUPER_ADMIN')}`, { isActive: false })).status, 409);
  });
});

describe('running on Vercel', () => {
  const run = (args, extra) => spawnSync(process.execPath, args, {
    cwd: root, encoding: 'utf8',
    env: { ...process.env, NODE_ENV: undefined, RESUME_STORAGE: undefined, TRUST_PROXY: undefined, RATE_LIMIT_DISABLED: 'false', DOTENV_CONFIG_PATH: 'none', VERCEL: '1', ...extra },
  });
  const show = ['--input-type=module', '-e', "const { env } = await import('./config/env.js'); console.log(JSON.stringify([env.isProduction, env.RESUME_STORAGE, env.TRUST_PROXY]))"];

  it('uses safe defaults and names every missing setting', () => {
    const ok = run(show, { BLOB_STORE_ID: 'store_test' });
    assert.equal(ok.stdout.trim().split('\n').at(-1), '[true,"blob",1]', ok.stderr);
    const bad = run(show, { SITE_ORIGINS: '' });
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /SITE_ORIGINS/);
    assert.match(bad.stderr, /BLOB_STORE_ID/);
    assert.match(run(show, { RESUME_STORAGE: 'local' }).stderr, /lost on Vercel/);
  });

  it('adds the launch articles once, through a connection pool address', async () => {
    await prisma.blogPost.deleteMany();
    const seed = () => run(['prisma/seed.js', '--if-empty'], { RESUME_STORAGE: 'blob', BLOB_STORE_ID: 'store_test', DATABASE_URL_POOLED: db.url });
    const first = seed();
    assert.match(first.stdout, /[1-9]\d* article\(s\) added/, first.stderr);
    await prisma.blogPost.delete({ where: { id: (await prisma.blogPost.findFirst()).id } });
    const left = await prisma.blogPost.count();
    assert.match(seed().stdout, /already there/);
    assert.equal(await prisma.blogPost.count(), left);
  });
});
