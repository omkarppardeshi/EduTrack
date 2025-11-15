const express = require('express');
const db = require('../db');
const router = express.Router();
const transporter = require('./mailer');

router.post('/', async (req, res) => {
    try {
        const { name, email, phone } = req.body;
        const result = await db.query(
            `INSERT INTO students (name,email,phone) VALUES ($1,$2,$3) RETURNING *`,
            [name, email, phone]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        if (err.code === '23505') return res.status(400).json({ error: 'Email already exists' });
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// GET list with pagination: /api/students?page=1&limit=10&search=abc
router.get('/', async (req, res) => {
    try {
        let { page = 1, limit = 10, search } = req.query;
        page = parseInt(page, 10);
        limit = parseInt(limit, 10);
        const offset = (page - 1) * limit;

        let countQuery = 'SELECT COUNT(*) FROM students';
        let dataQuery = 'SELECT * FROM students ORDER BY id DESC LIMIT $1 OFFSET $2';
        let params = [limit, offset];

        if (search) {
            search = `%${search}%`;
            countQuery = 'SELECT COUNT(*) FROM students WHERE name ILIKE $1 OR email ILIKE $1';
            dataQuery = 'SELECT * FROM students WHERE name ILIKE $3 OR email ILIKE $3 ORDER BY id DESC LIMIT $1 OFFSET $2';
            params = [limit, offset, search];
        }

        const countRes = await db.query(countQuery, search ? [search] : []);
        const total = parseInt(countRes.rows[0].count, 10);

        const dataRes = await db.query(dataQuery, params);
        res.json({
            page,
            limit,
            total,
            data: dataRes.rows
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const studentRes = await db.query('SELECT * FROM students WHERE id=$1', [id]);
        if (studentRes.rows.length === 0) return res.status(404).json({ error: 'Student not found' });

        const marksRes = await db.query('SELECT * FROM marks WHERE student_id=$1 ORDER BY id', [id]);
        res.json({ ...studentRes.rows[0], marks: marksRes.rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const { name, email, phone } = req.body;
        const result = await db.query(
            `UPDATE students 
            SET name=$1, email=$2, phone=$3, updated_at = NOW()
            WHERE id=$4 
            RETURNING *`,
            [name, email, phone, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Student not found' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const id = req.params.id;
        await db.query('DELETE FROM students WHERE id=$1', [id]);
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.post('/:id/send-marks-email', async (req, res) => {
  try {
    const studentId = req.params.id;

    // Get student info
    const studentRes = await db.query(
      `SELECT * FROM students WHERE id=$1`,
      [studentId]
    );

    if (studentRes.rows.length === 0)
      return res.status(404).json({ error: "Student not found" });

    const student = studentRes.rows[0];

    // Get student marks
    const marksRes = await db.query(
      `SELECT subject, marks FROM marks WHERE student_id=$1`,
      [studentId]
    );

    const marksList = marksRes.rows;

    // Build HTML email
    const htmlMarks = marksList
      .map(m => `<li>${m.subject}: <strong>${m.marks}</strong></li>`)
      .join("");

    const htmlContent = `
      <h2>Hello ${student.name},</h2>
      <p>Here are your updated marks:</p>
      <ul>${htmlMarks}</ul> 
      <br/>
      <p>Regards,<br/>EduTrack System</p>
    `;

    // Send email
    await transporter.sendMail({
      from: `"EduTrack" <${process.env.SMTP_USER}>`,
      to: student.email,
      subject: "Your Marks Summary",
      html: htmlContent,
    });

    res.json({ success: true, message: "Email sent to student!" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
