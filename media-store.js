const express = require('express');

function parseDataUrl(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const trimmed = dataUrl.trim();
  if (!trimmed.startsWith('data:image/')) return null;
  const match = trimmed.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  const mimeType = match[1].toLowerCase();
  const buffer = Buffer.from(match[2], 'base64');
  if (!buffer.length || buffer.length > 8 * 1024 * 1024) return null;
  return { mimeType, buffer };
}

async function saveImageToDb(pool, { dataUrl, ownerType = 'listing', ownerId = null, filename = 'image.jpg' }) {
  if (!pool) return null;
  const parsed = parseDataUrl(dataUrl);
  if (!parsed) return null;

  const { rows } = await pool.query(
    `INSERT INTO media_files (owner_type, owner_id, mime_type, filename, data, size_bytes)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [ownerType, ownerId ? String(ownerId) : null, parsed.mimeType, filename, parsed.buffer, parsed.buffer.length]
  );
  const id = rows[0].id;
  return { id, url: `/api/media/${id}` };
}

function createMediaRouter(pool) {
  const router = express.Router();

  router.post('/upload', express.json({ limit: '12mb' }), async (req, res) => {
    try {
      if (!pool) return res.status(503).json({ error: 'PostgreSQL не е конфигуриран.' });
      const { ownerType, ownerId, filename, dataUrl } = req.body || {};
      const saved = await saveImageToDb(pool, { dataUrl, ownerType, ownerId, filename });
      if (!saved) {
        return res.status(400).json({ error: 'Невалидна снимка (очаква се base64 image до 8 MB).' });
      }

      if (ownerType === 'user' && ownerId) {
        await pool.query(`UPDATE users SET avatar_media_id = $1 WHERE id::text = $2`, [saved.id, String(ownerId)]).catch(() => {});
      } else if (ownerType === 'listing' && ownerId) {
        await pool.query(
          `UPDATE listings SET media_ids = array_append(COALESCE(media_ids, ARRAY[]::INT[]), $1) WHERE id::text = $2`,
          [saved.id, String(ownerId)]
        ).catch(() => {});
      }

      res.json({ ok: true, id: saved.id, url: saved.url });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get('/:id', async (req, res) => {
    try {
      if (!pool) return res.status(503).send('Database unavailable');
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) return res.status(400).send('Invalid ID');

      const { rows } = await pool.query(`SELECT mime_type, data FROM media_files WHERE id = $1`, [id]);
      if (!rows.length) return res.status(404).send('Not found');

      res.setHeader('Content-Type', rows[0].mime_type);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(rows[0].data);
    } catch (err) {
      res.status(500).send(err.message);
    }
  });

  return router;
}

module.exports = createMediaRouter;
module.exports.saveImageToDb = saveImageToDb;
