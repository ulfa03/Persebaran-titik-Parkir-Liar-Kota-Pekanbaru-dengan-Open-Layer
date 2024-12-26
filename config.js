const fs = require('fs');
const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost', 
    user: 'root',      
    password: '',      
    database: 'parkir_liar' 
});

const jsonData = JSON.parse(fs.readFileSync('./data/data.json', 'utf8'));
jsonData.features.forEach((feature) => {
    const { FID, No, Nama_Pemet, X, Y, Foto_Dokum, F6, F7, F8 } = feature.properties;
    const [longitude, latitude] = feature.geometry.coordinates;

    const query = `
        INSERT INTO lokasi (fid, no, nama_pemet, x, y, foto_dokum, f6, f7, f8, geom)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, POINT(?, ?))
    `;

    connection.query(query, [FID, No, Nama_Pemet, X, Y, Foto_Dokum, F6, F7, F8, longitude, latitude], (err, results) => {
        if (err) {
            console.error('Gagal menyimpan data:', err.message);
        } else {
            console.log(`Data untuk ${Nama_Pemet} berhasil disimpan.`);
        }
    });
});

connection.end();
