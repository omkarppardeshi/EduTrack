const express = require('express');
const cors = require('cors');
require('dotenv').config();
const studentsRouter = require('./routes/students');
const marksRouter = require('./routes/marks');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/students', studentsRouter);
app.use('/api/marks', marksRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`EduTrack Backend running on port ${PORT}`));
