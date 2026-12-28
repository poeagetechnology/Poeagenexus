import { audit } from '../services/auditService.js';
import { openResume } from '../services/candidateService.js';
import { dashboard } from '../services/dashboardService.js';
import * as records from '../services/recordService.js';
import { idParam, leadUpdate, listQuery } from '../validators/admin.js';
import { parse } from '../middleware/validate.js';
import { notFound } from '../utils/errors.js';

const id = (value) => {
  const result = idParam.safeParse(value);
  if (!result.success) throw notFound();
  return result.data;
};

export const overview = async (req, res) => res.json(await dashboard(req.admin.role));

// Handlers for one inbox, for example "employer-enquiries".
export function handlersFor(name) {
  const resource = records.resources[name];
  const updateSchema = leadUpdate(resource.statuses);
  return {
    list: async (req, res) => res.json(await records.listRecords(resource, parse(listQuery, req.query))),
    get: async (req, res) => res.json({ item: await records.getRecord(resource, id(req.params.id)) }),
    async update(req, res) {
      const item = await records.updateRecord(resource, id(req.params.id), parse(updateSchema, req.body));
      await audit(req.admin.id, 'record.updated', name, item.id);
      res.json({ item });
    },
    async remove(req, res) {
      const key = id(req.params.id);
      await records.deleteRecord(resource, key);
      await audit(req.admin.id, 'record.deleted', name, key);
      res.json({ ok: true });
    },
  };
}

export async function downloadResume(req, res) {
  const { resume, buffer } = await openResume(req.admin.id, id(req.params.id), id(req.params.resumeId));
  res.attachment(resume.originalName);
  res.set({ 'Content-Type': resume.mimeType, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.send(buffer);
}
