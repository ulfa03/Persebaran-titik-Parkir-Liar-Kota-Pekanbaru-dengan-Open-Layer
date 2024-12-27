const fs = require('fs');
const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost', 
    user: 'root',      
    password: '',      
    database: 'parkir_liar' 
});

const jsonData = JSON.parse(fs.readFileSync('./data/data_parkirConvert.json', 'utf8'));
jsonData.features.forEach((feature) => {
    const { FID, No, Nama_Pemet, X, Y, Foto_Dokum, F6, F7, F8 } = feature.properties;

    const query = `
        INSERT INTO parkir_liar (fid, no, nama_pemet, x, y, foto_dokum, f6, f7, f8)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    connection.query(query, [FID, No, Nama_Pemet, X, Y, Foto_Dokum, F6, F7, F8], (err, results) => {
        if (err) {
            console.error('Gagal menyimpan data:', err.message);
        } else {
            console.log(`Data untuk ${Nama_Pemet} berhasil disimpan.`);
        }
    });
});

connection.end();
