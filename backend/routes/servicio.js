const router = require('express').Router();
const connection = require('../database/db');

// Obtener todos los servicios
router.get('/', (req, res) => {
    const query = 'SELECT * FROM servicio';
    connection.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }       res.json(results); 
    });
});

// Agregar un nuevo servicio
router.post('/', (req, res) => {
    const { servicio, descripcion, precio, duracion, idUsuario } = req.body;
    const query = 'INSERT INTO servicio (servicio, descripcion, precio, duracion, idUsuario) VALUES (?, ?, ?, ?, ?)';
    connection.query(query, [servicio, descripcion, precio, duracion, idUsuario], (err, results) => {
        if (err) {  
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ message: 'Servicio agregado correctamente', results });
    });
});

// Obtener servicios ofrecidos por una manicurista específica
router.get('/manicurista/:idUsuario', (req, res) => {
    const { idUsuario } = req.params;
    const query = 'SELECT * FROM servicio WHERE idUsuario = ?';
    connection.query(query, [idUsuario], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
    });
});

//obtener servicio por id
router.get('/:idServicio', (req, res) => {
    const { idServicio } = req.params;  
    const query = 'SELECT * FROM servicio WHERE idServicio = ?';
    connection.query(query, [idServicio], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (results.length === 0) {
            return res.status(404).json({ message: 'Servicio no encontrado' });
        }
        res.json(results[0]);
    });
});


//Actualizar servicio por id
router.put('/:idServicio', (req, res) => {
    const { idServicio } = req.params;
    const { servicio, descripcion, precio, duracion, idUsuario } = req.body;
    const query = 'UPDATE servicio SET servicio = ?, descripcion = ?, precio = ?, duracion = ?, idUsuario = ? WHERE idServicio = ?';
    connection.query(query, [servicio, descripcion, precio, duracion, idUsuario, idServicio], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ message: 'Servicio no encontrado' });
        }
        res.json({ message: 'Servicio actualizado correctamente' });
    });
});

//eliminar servicio por id
router.delete('/:idServicio', (req, res) => {
    const { idServicio } = req.params; 
    const query = 'DELETE FROM servicio WHERE idServicio = ?';
    connection.query(query, [idServicio], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ message: 'Servicio no encontrado' });     
        }   
            res.json({ message: 'Servicio eliminado correctamente' });
    });
});

module.exports = router;