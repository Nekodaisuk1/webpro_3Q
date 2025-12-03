const express = require('express');
const db = require('../db');
const jwt = require('jsonwebtoken');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Unauthorized' });
  const token = auth.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// GET /items
router.get('/', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { type, start, end } = req.query;
  const clauses = ['userid = $1'];
  const params = [userId];
  let idx = 2;
  if (type && type !== 'All') {
    clauses.push(`type = $${idx++}`);
    params.push(type);
  }
  if (start) { clauses.push(`created_at >= $${idx++}`); params.push(start); }
  if (end) { clauses.push(`created_at <= $${idx++}`); params.push(end); }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  try {
    const q = `SELECT id, amount, type, event, memo, created_at FROM items ${where} ORDER BY created_at DESC`;
    const result = await db.query(q, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { amount, type, event, memo, created_at } = req.body;
  if (amount == null || !type) return res.status(400).json({ error: 'amount and type required' });
  try {
    const q = 'INSERT INTO items (userid, amount, type, event, memo, created_at) VALUES ($1,$2,$3,$4,$5,COALESCE($6, now())) RETURNING *';
    const params = [userId, amount, type, event || '', memo || '', created_at || null];
    const result = await db.query(q, params);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;
  try {
    const result = await db.query('SELECT * FROM items WHERE id=$1 AND userid=$2', [id, userId]);
    const item = result.rows[0];
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;
  const { amount, type, event, memo } = req.body;
  if (amount == null || !type) return res.status(400).json({ error: 'amount and type required' });
  try {
    const q = 'UPDATE items SET amount=$1, type=$2, event=$3, memo=$4 WHERE id=$5 AND userid=$6 RETURNING *';
    const params = [amount, type, event || '', memo || '', id, userId];
    const result = await db.query(q, params);
    const item = result.rows[0];
    if (!item) return res.status(404).json({ error: 'Not found or not permitted' });
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;
  try {
    const result = await db.query('DELETE FROM items WHERE id=$1 AND userid=$2 RETURNING *', [id, userId]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Not found or not permitted' });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// summary
router.get('/summary', authMiddleware, async (req, res) => {
  // this route is not used (kept for completeness)
  res.status(404).json({ error: 'Not found' });
});

module.exports = router;
