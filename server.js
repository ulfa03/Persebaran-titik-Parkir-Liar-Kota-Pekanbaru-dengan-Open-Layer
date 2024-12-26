const express = require('express');
const mysql = require('mysql2');
const cors = require('cors'); 
const app = express();
const port = 3000;

app.use(cors({
    origin: 'http://localhost:5173',
}));

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'parkir_liar'
});

app.get('/api/parkir', (req, res) => {
    const query = `
        SELECT fid, no, nama_pemet, x, y, foto_dokum, f6, f7, f8, 
               ST_X(geom) AS longitude, ST_Y(geom) AS latitude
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

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});
