// Backend (app.js)
const express = require('express');
const mysql = require('mysql2');
const multer = require('multer');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/image', express.static('image'));

// Database connection
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'parkir_liar'
});

// Multer configuration
const storage = multer.diskStorage({
    destination: 'image/',
    filename: function(req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// POST endpoint
app.post('/api/data', upload.single('foto'), (req, res) => {
    const { titikX, titikY, nama_pemet } = req.body;
    const foto = req.file ? `/image/${req.file.filename}` : null;

    // Validasi input
    if (!titikX || !titikY || !nama_pemet) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    const query = 'INSERT INTO parkir_liar (x, y, nama_pemet, foto_dokum) VALUES (?, ?, ?, ?)';
    connection.query(query, [titikX, titikY, nama_pemet, foto], (err, result) => {
        if (err) {
            console.error('Failed to insert data:', err.message);
            return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json({ message: 'Data added successfully', id: result.insertId });
    });
});

// GET endpoint table
app.get('/api/data', (req, res) => {
    const query = 'SELECT * FROM parkir_liar';
    connection.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
});

// GET endpoint parikir
app.get('/api/parkir', (req, res) => {
    const query = `
        SELECT fid, no, nama_pemet, x, y, foto_dokum, f6, f7, f8 
        FROM parkir_liar
    `;

    connection.query(query, (err, results) => {
        if (err) {
            console.error('Failed to fetch data:', err.message);
            res.status(500).json({ error: 'Failed to fetch data from the database.' });
        } else {
            res.json(results);
        }
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
