const express = require('express');

module.exports = function createMediaRouter(pool) {
  const router = express.Router();

  // Качване на снимка (base64 data URL или чист base64)
  // POST /api/media/upload
  // body: { ownerType: "user"|"listing", ownerId: "123", filename: "a.jpg", dataUrl: "data:image/jpeg;base64,..." }
  router.post('/upload', express.json({ limit: '12mb' }), async (req, res) => {
    try {
      const { ownerType, ownerId, filename, dataUrl } = req.body || {};
      if (!dataUrl || typeof dataUrl !== 'string') {
        return res.status(400).json({ error: 'Липсва снимка (dataUrl).' });
      }

      const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      const mimeType = match ? match[1] : 'image/jpeg';
      const base64 = match ? match[2] : dataUrl;
      const buffer = Buffer.from(base64, 'base64');

      if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
        return res.status(400).json({ error: 'Снимката трябва да е до 8 MB.' });
      }

      const { rows } = await pool.query(
        `INSERT INTO media_files (owner_type, owner_id, mime_type, filename, data, size_bytes)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, mime_type, size_bytes, created_at`,
        [ownerType || 'listing', ownerId ? String(ownerId) : null, mimeType, filename || 'image.jpg', buffer, buffer.length]
      );

      const file = rows[0];
      const url = `/api/media/${file.id}`;

      // Автоматично закачане към user или listing, ако е подадено ownerId
      if (ownerType === 'user' && ownerId) {
        await pool.query(
          `UPDATE users SET avatar_media_id = $1 WHERE id::text = $2`,
          [file.id, String(ownerId)]
        ).catch(() => {});
      } else if (ownerType === 'listing' && ownerId) {
        await pool.query(
          `UPDATE listings SET media_ids = array_append(COALESCE(media_ids, ARRAY[]::INT[]), $1) WHERE id::text = $2`,
          [file.id, String(ownerId)]
        ).catch(() => {});
      }

      res.json({ ok: true, id: file.id, url, size_bytes: file.size_bytes });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Зареждане на снимка по ID (постоянно от Neon, с кеш в браузъра)
  // GET /api/media/:id
  router.get('/:id', async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id)) return res.status(400).send('Invalid ID');

      const { rows } = await pool.query(
        `SELECT mime_type, data, filename FROM media_files WHERE id = $1`,
        [id]
      );
      if (!rows.length) return res.status(404).send('Not found');

      res.setHeader('Content-Type', rows[0].mime_type);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(rows[0].data);
    } catch (err) {
      res.status(500).send(err.message);
    }
  });

  return router;
};
