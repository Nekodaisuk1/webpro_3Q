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

router.get('/', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { start, end } = req.query;
  const clauses = ['userid = $1'];
  const params = [userId];
  let idx = 2;
  if (start) { clauses.push(`created_at >= $${idx++}`); params.push(start); }
  if (end) { clauses.push(`created_at <= $${idx++}`); params.push(end); }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  try {
    const q = `SELECT SUM(CASE WHEN type='Income' THEN amount ELSE 0 END) AS total_income, SUM(CASE WHEN type='Expense' THEN amount ELSE 0 END) AS total_expense FROM items ${where}`;
    const result = await db.query(q, params);
    const r = result.rows[0];
    const income = parseInt(r.total_income || 0, 10);
    const expense = parseInt(r.total_expense || 0, 10);
    res.json({ total_income: income, total_expense: expense, balance: income - expense });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
