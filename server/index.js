import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import express from 'express';
import multer from 'multer';
import { createClient } from '@supabase/supabase-js';

const app = express();
const webRoot = resolve(process.cwd(), 'dist');
const webEntry = resolve(webRoot, 'index.html');
const port = Number(process.env.API_PORT || process.env.PORT || 3001);
const fashnApiKey = process.env.FASHN_API_KEY;
const fashnApiUrl = 'https://api.fashn.ai';
const maxImageBytes = 10 * 1024 * 1024;
const jobRetentionMs = 15 * 60 * 1000;
const providerTimeoutMs = 2 * 60 * 1000;
const pollIntervalMs = 1500;
const supportedCategories = new Set([
  'Saree', 'Kurti', 'Salwar Suit', 'Lehenga', 'Dupatta', 'Jeans', 'Tops', 'Dresses',
  'Shirts', 'Skirts', 'Jackets', 'Western Wear', 'Indo-Western',
]);
const supportedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const jobs = new Map();
const uploadsInProgress = new Set();
const userRequestTimes = new Map();
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const authClient = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false } })
  : null;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxImageBytes, files: 2, fields: 3 },
  fileFilter(_request, file, callback) {
    if (!supportedMimeTypes.has(file.mimetype)) return callback(new Error('Upload JPG, PNG or WEBP images only.'));
    callback(null, true);
  },
});

app.get('/api/health', (_request, response) => {
  response.json({ api: 'fitcheck', supabaseConfigured: Boolean(authClient), tryOnConfigured: Boolean(fashnApiKey) });
});

app.get('/api/virtual-tryon/config', (_request, response) => {
  response.json({ configured: Boolean(authClient && fashnApiKey), provider: 'FASHN', model: 'tryon-max' });
});

async function authenticate(request, response, next) {
  if (!authClient) return response.status(503).json({ error: 'Supabase authentication is not configured on the API server.' });
  const authorization = request.get('authorization') || '';
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return response.status(401).json({ error: 'Sign in is required to use virtual try-on.' });
  try {
    const { data, error } = await authClient.auth.getUser(token);
    if (error || !data.user) return response.status(401).json({ error: 'Your session is invalid or expired. Sign in again.' });
    request.userId = data.user.id;
    next();
  } catch {
    response.status(401).json({ error: 'Could not verify your FitCheck session.' });
  }
}

function reserveUserUpload(request, response, next) {
  cleanupJobs();
  if (uploadsInProgress.has(request.userId)) return response.status(429).json({ error: 'Your previous photo upload is still being received.' });
  const activeJob = [...jobs.values()].find((job) => job.userId === request.userId && ['starting', 'in_queue', 'processing'].includes(job.status));
  if (activeJob) return response.status(429).json({ error: 'You already have a try-on processing. Wait for it to finish before starting another.' });
  uploadsInProgress.add(request.userId);
  const release = () => uploadsInProgress.delete(request.userId);
  response.once('finish', release);
  response.once('close', release);
  next();
}

function reserveCreditRequest(userId) {
  const cutoff = Date.now() - 60 * 60 * 1000;
  const recent = (userRequestTimes.get(userId) || []).filter((timestamp) => timestamp > cutoff);
  if (recent.length >= 10) return false;
  recent.push(Date.now());
  userRequestTimes.set(userId, recent);
  return true;
}

function imageMimeFromBuffer(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return '';
}

function cleanupJobs() {
  const now = Date.now();
  for (const [id, job] of jobs) {
    if (now - job.updatedAt > jobRetentionMs) jobs.delete(id);
  }
}

const jobCleanupTimer = setInterval(cleanupJobs, 60_000);
jobCleanupTimer.unref();

function dataUri(file) {
  return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
}

function updateJob(job, values) {
  if (jobs.get(job.id) !== job) return false;
  Object.assign(job, values, { updatedAt: Date.now() });
  return true;
}

async function pollFashn(job) {
  const deadline = Date.now() + providerTimeoutMs;
  while (Date.now() < deadline && jobs.get(job.id) === job) {
    try {
      const response = await fetch(`${fashnApiUrl}/v1/status/${encodeURIComponent(job.providerId)}`, {
        headers: { Authorization: `Bearer ${fashnApiKey}` },
        signal: AbortSignal.timeout(15000),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        updateJob(job, { status: 'failed', error: payload.message || payload.error || `FASHN status request failed (${response.status}).` });
        return;
      }
      if (payload.status === 'failed') {
        updateJob(job, { status: 'failed', error: payload.error?.message || 'FASHN could not generate a try-on result from these images.' });
        return;
      }
      if (payload.status === 'completed') {
        const result = payload.output?.[0];
        if (typeof result !== 'string' || !result.startsWith('data:image/')) {
          updateJob(job, { status: 'failed', error: 'The provider did not return a base64 image. No result was saved.' });
          return;
        }
        updateJob(job, { status: 'completed', result });
        return;
      }
      if (['starting', 'in_queue', 'processing'].includes(payload.status)) updateJob(job, { status: payload.status });
      else updateJob(job, { status: 'failed', error: 'The provider returned an unsupported processing status.' });
      if (job.status === 'failed') return;
    } catch (issue) {
      if (Date.now() + pollIntervalMs >= deadline) {
        updateJob(job, { status: 'failed', error: issue.name === 'TimeoutError' ? 'Try-on status check timed out.' : 'Could not reach the FASHN status service.' });
        return;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
  }
  updateJob(job, { status: 'failed', error: 'Try-on generation took too long. Please try again.' });
}

app.post('/api/virtual-tryon', authenticate, reserveUserUpload, upload.fields([
  { name: 'personImage', maxCount: 1 },
  { name: 'garmentImage', maxCount: 1 },
]), async (request, response) => {
  cleanupJobs();
  if (!fashnApiKey) return response.status(503).json({ error: 'Virtual try-on is not activated. Add FASHN_API_KEY to the backend environment.' });
  if (request.body?.consent !== 'true') return response.status(400).json({ error: 'Consent is required before sending photos to FASHN for processing.' });

  const personImage = request.files?.personImage?.[0];
  const garmentImage = request.files?.garmentImage?.[0];
  if (!personImage || !garmentImage) return response.status(400).json({ error: 'Upload both a person photo and a separate garment photo.' });
  if (!supportedCategories.has(request.body.garmentCategory)) return response.status(400).json({ error: 'Choose a supported garment category.' });

  for (const file of [personImage, garmentImage]) {
    if (file.size === 0 || file.size > maxImageBytes) return response.status(400).json({ error: 'Each image must be smaller than 10 MB.' });
    if (imageMimeFromBuffer(file.buffer) !== file.mimetype) return response.status(415).json({ error: 'The uploaded file content does not match its image format.' });
  }

  if (!reserveCreditRequest(request.userId)) return response.status(429).json({ error: 'Try-on usage is limited to 10 requests per hour per account.' });

  let providerResponse;
  try {
    providerResponse = await fetch(`${fashnApiUrl}/v1/run`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${fashnApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model_name: 'tryon-max',
        inputs: {
          model_image: dataUri(personImage),
          product_image: dataUri(garmentImage),
          prompt: `Try on the supplied ${request.body.garmentCategory}. Preserve the person's facial identity, skin tone, natural appearance, body proportions, pose and original background as closely as possible. Match the garment's actual color, print, pattern and design details.`,
          resolution: '1k',
          generation_mode: 'fast',
          output_format: 'jpeg',
          num_images: 1,
          return_base64: true,
        },
      }),
      signal: AbortSignal.timeout(30000),
    });
  } catch (issue) {
    const message = issue.name === 'TimeoutError' ? 'FASHN did not accept the request before the timeout.' : 'Could not reach the FASHN API.';
    return response.status(502).json({ error: message });
  }

  const providerPayload = await providerResponse.json().catch(() => ({}));
  if (!providerResponse.ok || !providerPayload.id) {
    return response.status(providerResponse.status === 401 ? 503 : 502).json({ error: providerPayload.message || providerPayload.error || 'FASHN did not accept the try-on request.' });
  }

  const job = {
    id: randomUUID(),
    providerId: providerPayload.id,
    userId: request.userId,
    status: 'starting',
    result: null,
    error: null,
    updatedAt: Date.now(),
  };
  jobs.set(job.id, job);
  void pollFashn(job);
  response.status(202).json({ jobId: job.id, status: job.status });
});

app.get('/api/virtual-tryon/:jobId', authenticate, (request, response) => {
  cleanupJobs();
  const job = jobs.get(request.params.jobId);
  if (!job || job.userId !== request.userId) return response.status(404).json({ error: 'Try-on job not found.' });
  response.json({ jobId: job.id, status: job.status, result: job.status === 'completed' ? job.result : undefined, error: job.error || undefined });
});

app.delete('/api/virtual-tryon/:jobId', authenticate, (request, response) => {
  const job = jobs.get(request.params.jobId);
  if (!job || job.userId !== request.userId) return response.status(404).json({ error: 'Try-on job not found.' });
  jobs.delete(job.id);
  response.status(204).end();
});

app.use(express.static(webRoot));
app.use((request, response, next) => {
  if (request.method !== 'GET' || request.path.startsWith('/api/') || !existsSync(webEntry)) return next();
  response.sendFile(webEntry, (error) => { if (error) next(error); });
});

app.use((error, _request, response, _next) => {
  if (error instanceof multer.MulterError) {
    const message = error.code === 'LIMIT_FILE_SIZE' ? 'Each image must be 10 MB or smaller.' : 'Upload one person image and one garment image only.';
    return response.status(400).json({ error: message });
  }
  response.status(400).json({ error: error.message || 'The upload could not be processed.' });
});

app.listen(port, () => {
  console.log(`FitCheck API listening on http://127.0.0.1:${port}`);
});