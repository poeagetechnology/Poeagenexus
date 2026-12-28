import { HttpError } from '../utils/errors.js';

export const MAX_RESUME_BYTES = 4 * 1024 * 1024;
export const PDF = 'application/pdf';
export const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const reject = (message) => {
  throw new HttpError(422, 'Please check the highlighted fields.', { fields: { resume: message } });
};

// Decide the type from the bytes, never from the browser's Content-Type or the file name alone.
export function inspectResume(file) {
  if (!file?.buffer?.length) reject('Please attach your résumé.');
  const { buffer } = file;
  // Multer decodes multipart names as latin1; restore UTF-8 names.
  const name = Buffer.from(file.originalname, 'latin1').toString('utf8');
  const extension = name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1];

  let type;
  if (buffer.subarray(0, 5).toString('latin1') === '%PDF-' && buffer.includes('%%EOF')) type = { mimeType: PDF, extension: 'pdf' };
  else if (buffer.length > 4 && buffer.readUInt32BE(0) === 0x504b0304 && buffer.includes('[Content_Types].xml') && buffer.includes('word/')) {
    if (buffer.includes('vbaProject.bin')) reject('Documents with macros are not accepted. Please save as PDF.');
    type = { mimeType: DOCX, extension: 'docx' };
  }
  if (!type || type.extension !== extension) reject('Please attach a PDF or Word (.docx) file.');

  // eslint-disable-next-line no-control-regex
  const originalName = name.replace(/[\u0000-\u001f\u007f"\\/:*?<>|]+/g, '_').slice(-150);
  return { ...type, originalName, sizeBytes: buffer.length, buffer };
}
