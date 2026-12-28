import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { AwsClient } from 'aws4fetch';
import { env } from '../config/env.js';

const KEY = /^resumes\/\d{4}\/[0-9a-f-]{36}\.(pdf|docx)$/;
const checked = (key) => {
  if (!KEY.test(key)) throw new Error('Invalid storage key');
  return key;
};

const local = {
  file: (key) => path.join(env.resumeDir, checked(key)),
  async put(key, buffer) {
    const target = this.file(key);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, buffer, { flag: 'wx', mode: 0o600 });
  },
  get(key) {
    return readFile(this.file(key));
  },
  remove(key) {
    return rm(this.file(key), { force: true });
  },
};

const s3 = {
  client: null,
  async request(key, init) {
    this.client ??= new AwsClient({
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
      region: env.S3_REGION,
      service: 's3',
    });
    const res = await this.client.fetch(`${env.S3_ENDPOINT.replace(/\/$/, '')}/${env.S3_BUCKET}/${checked(key)}`, init);
    if (!res.ok) throw new Error(`Object storage ${init.method} failed with status ${res.status}`);
    return res;
  },
  async put(key, buffer, mimeType) {
    await this.request(key, { method: 'PUT', body: buffer, headers: { 'content-type': mimeType } });
  },
  async get(key) {
    return Buffer.from(await (await this.request(key, { method: 'GET' })).arrayBuffer());
  },
  async remove(key) {
    await this.request(key, { method: 'DELETE' });
  },
};

export const storage = env.RESUME_STORAGE === 's3' ? s3 : local;
export const newResumeKey = (extension) => `resumes/${new Date().getUTCFullYear()}/${randomUUID()}.${extension}`;
