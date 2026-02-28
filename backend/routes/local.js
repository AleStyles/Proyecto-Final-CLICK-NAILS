const router = require('express').Router();
const connection = require('../database/db');

// Obtener todos los loocales
router.get('/', (req, res) => {
    const query = 'SELECT * FROM local';
    connection.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }    res.json(results);         
    });
}); 

// Agregar un nuevo local
router.post('/', (req, res) => {
    const { local, direccion, idUsuario } = req.body;   
    const query = 'INSERT INTO local (local, direccion, idUsuario) VALUES (?, ?, ?)';
    connection.query(query, [local, direccion, idUsuario], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ message: 'Local agregado correctamente', results });
    });
});

//obtener local por id
router.get('/:idLocal', (req, res) => {
    const { idLocal } = req.params;  
    const query = 'SELECT * FROM local WHERE idLocal = ?';      
    connection.query(query, [idLocal], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (results.length === 0) {
            return res.status(404).json({ message: 'Local no encontrado' });
        }
        res.json(results[0]);
    });
});

//Actualizar local por id
router.put('/:idLocal', (req, res) => {
    const { idLocal } = req.params; 
    const { local, direccion, idUsuario } = req.body;
    const query = 'UPDATE local SET local = ?, direccion = ?, idUsuario = ? WHERE idLocal = ?';
    connection.query(query, [local, direccion, idUsuario, idLocal], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ message: 'Local no encontrado' });
        }
        res.json({ message: 'Local actualizado correctamente' });
    });
});

//eliminar local por id
router.delete('/:idLocal', (req, res) => {
    const { idLocal } = req.params;
    const query = 'DELETE FROM local WHERE idLocal = ?';
    connection.query(query, [idLocal], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ message: 'Local no encontrado' });
        }
        res.json({ message: 'Local eliminado correctamente' });
    });
});

module.exports = router;
