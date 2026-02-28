const router = require('express').Router();
const connection = require('../database/db');

// Registro de usuario
router.post('/', (req, res) => {
    const { nombre, contraseña, correo, telefono, rol } = req.body;
    const query = 'INSERT INTO usuarios (nombre, contraseña, correo, telefono, rol) VALUES (?, ?, ?, ?, ?)';
    connection.query(query, [nombre, contraseña, correo, telefono, rol], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Usuario registrado con éxito' });
    });
});

// Inicio de sesión (Login)
router.post('/login', (req, res) => {
    const { correo, contraseña } = req.body;
    const query = 'SELECT * FROM usuarios WHERE correo = ? AND contraseña = ?';
    
    connection.query(query, [correo, contraseña], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(401).json({ message: 'Correo o contraseña incorrectos' });
        
        const usuario = results[0];
        res.json({ 
            message: 'Inicio de sesión exitoso', 
            usuario: { idUsuario: usuario.idUsuario, nombre: usuario.nombre, rol: usuario.rol } 
        });
    });
});

// Obtener las manicuristas
router.get('/rol/manicuristas', (req, res) => {
    const query = "SELECT idUsuario, nombre, correo, telefono FROM usuarios WHERE rol = 'Manicurista'";
    connection.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Obtener todos los usuarios
router.get('/', (req, res) => {
    const query = 'SELECT * FROM usuarios';
    connection.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Agregar un nuevo usuario (con validación de rol)
router.post('/', (req, res) => {
    const { nombre, contraseña, correo, telefono, rol } = req.body;
    
    if (!['manicurista', 'cliente'].includes(rol)) {
        return res.status(400).json({ error: 'Rol inválido. Debe ser "Manicurista" o "Cliente".' });
    }

    const query = 'INSERT INTO usuarios (nombre, contraseña, correo, telefono, rol) VALUES (?, ?, ?, ?, ?)';
    connection.query(query, [nombre, contraseña, correo, telefono, rol], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Usuario agregado correctamente', results });
    });
});

// Encontrar usuario por id
router.get('/:idUsuario', (req, res) => {
    const { idUsuario } = req.params;
    const query = 'SELECT * FROM usuarios WHERE idUsuario = ?';
    connection.query(query, [idUsuario], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: 'Usuario no encontrado' });
        res.json(results[0]);
    });
});

// Editar usuario
router.put('/:idUsuario', (req, res) => {
    const { idUsuario } = req.params;
    const { nombre, contraseña, correo, telefono, rol } = req.body;
    const query = 'UPDATE usuarios SET nombre = ?, contraseña = ?, correo = ?, telefono = ?, rol = ? WHERE idUsuario = ?';
    connection.query(query, [nombre, contraseña, correo, telefono, rol, idUsuario], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Usuario actualizado correctamente', results });
    });
});

// Eliminar usuario
router.delete('/:idUsuario', (req, res) => {
    const { idUsuario } = req.params;
    const query = 'DELETE FROM usuarios WHERE idUsuario = ?';
    connection.query(query, [idUsuario], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Usuario eliminado correctamente', results });
    });
});

module.exports = router;