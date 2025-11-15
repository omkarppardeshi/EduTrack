const express = require('express');
const db = require('../db');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { student_id, subject, marks } = req.body;
    const result = await db.query(
      'INSERT INTO marks (student_id, subject, marks) VALUES ($1,$2,$3) RETURNING *',
      [student_id, subject, marks]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { subject, marks } = req.body;
    const result = await db.query(
      'UPDATE marks SET subject=$1, marks=$2 WHERE id=$3 RETURNING *',
      [subject, marks, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Mark not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    await db.query('DELETE FROM marks WHERE id=$1', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
