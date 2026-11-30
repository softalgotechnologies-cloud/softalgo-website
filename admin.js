/* Softalgo admin API — login + save content.json to GitHub.
   Environment variables required in Netlify:
     ADMIN_PASSWORD  - the password you type on /admin.html
     GITHUB_TOKEN    - fine-grained PAT with "Contents: read & write" on the repo
     GITHUB_REPO     - owner/repo, e.g. softalgotechnologies-cloud/softalgotechnologies
     GITHUB_BRANCH   - optional, defaults to main
*/
const crypto = require('crypto');

const SECRET = () => process.env.ADMIN_PASSWORD || '';
const TTL_MS = 1000 * 60 * 60 * 8;            // a session lasts 8 hours

function sign(exp) {
  return crypto.createHmac('sha256', SECRET()).update('admin:' + exp).digest('hex');
}
function makeToken() {
  const exp = Date.now() + TTL_MS;
  return exp + '.' + sign(exp);
}
function verifyToken(t) {
  if (!t || typeof t !== 'string' || !t.includes('.')) return false;
  const [exp, sig] = t.split('.');
  if (!exp || !sig) return false;
  if (Date.now() > Number(exp)) return false;
  const good = sign(exp);
  try {
    return crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(good, 'hex'));
  } catch (e) { return false; }
}

const json = (code, body) => ({
  statusCode: code,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body),
});

async function github(path, opts = {}) {
  const repo = process.env.GITHUB_REPO;
  const res = await fetch(`https://api.github.com/repos/${repo}/contents/${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'softalgo-admin',
      ...(opts.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

exports.handler = async (event) => {
  if (!SECRET()) return json(500, { error: 'ADMIN_PASSWORD is not set in Netlify environment variables.' });

  let body = {};
  try { body = event.httpMethod === 'POST' ? JSON.parse(event.body || '{}') : {}; }
  catch (e) { return json(400, { error: 'Bad request body.' }); }

  /* ---------- login ---------- */
  if (body.action === 'login') {
    const given = String(body.password || '');
    const a = Buffer.from(given), b = Buffer.from(SECRET());
    const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
    if (!ok) return json(401, { error: 'Wrong password.' });
    return json(200, { token: makeToken() });
  }

  /* ---------- save ---------- */
  if (body.action === 'save') {
    if (!verifyToken(body.token)) return json(401, { error: 'Session expired. Please log in again.' });
    if (!process.env.GITHUB_TOKEN || !process.env.GITHUB_REPO)
      return json(500, { error: 'GITHUB_TOKEN / GITHUB_REPO are not set in Netlify environment variables.' });

    let content;
    try { content = JSON.parse(JSON.stringify(body.content)); }
    catch (e) { return json(400, { error: 'Content is not valid JSON.' }); }
    if (!content || typeof content !== 'object') return json(400, { error: 'Content is empty.' });

    const branch = process.env.GITHUB_BRANCH || 'main';
    const path = 'content.json';

    const current = await github(`${path}?ref=${branch}`, { method: 'GET' });
    const sha = current.ok ? current.data.sha : undefined;

    const put = await github(path, {
      method: 'PUT',
      body: JSON.stringify({
        message: `Content update from the admin panel — ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
        content: Buffer.from(JSON.stringify(content, null, 2), 'utf8').toString('base64'),
        branch,
        ...(sha ? { sha } : {}),
      }),
    });

    if (!put.ok) return json(502, { error: 'GitHub refused the commit: ' + (put.data.message || put.status) });
    return json(200, { ok: true, commit: put.data.commit && put.data.commit.sha });
  }

  return json(400, { error: 'Unknown action.' });
};
