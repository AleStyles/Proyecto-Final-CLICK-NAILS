const router = require('express').Router();
const connection = require('../database/db');

/* =====================================================
1. OBTENER MANICURISTAS
===================================================== */
router.get('/rol/manicuristas', (req, res) => {

    const query = `
        SELECT 
            u.idUsuario, 
            u.nombre, 
            l.idLocal,
            l.local AS nombre_local, 
            l.direccion 
        FROM usuarios u
        INNER JOIN local l ON u.idUsuario = l.idUsuario
        WHERE u.rol = 'Manicurista'
    `;

    connection.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

/* =====================================================
OBTENER SERVICIOS POR MANICURISTA
===================================================== */
router.get('/servicios/:idManicurista', (req, res) => {

    const { idManicurista } = req.params;

    const query = `
        SELECT idServicio, servicio, precio, duracion
        FROM servicio
        WHERE idUsuario = ?
    `;

    connection.query(query, [idManicurista], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

/* =====================================================
2. VER CITAS DEL CLIENTE (CON SERVICIOS AGRUPADOS)
===================================================== */
router.get('/cliente/:idCliente', (req, res) => {

    const { idCliente } = req.params;

    const query = `
        SELECT 
            c.idCita,
            c.fecha,
            c.hora,
            c.estado,
            c.precio_final,
            GROUP_CONCAT(s.servicio SEPARATOR ', ') AS servicios
        FROM cita c
        LEFT JOIN cita_servicio cs ON c.idCita = cs.idCita
        LEFT JOIN servicio s ON cs.idServicio = s.idServicio
        WHERE c.idCliente = ?
        GROUP BY c.idCita
        ORDER BY c.fecha DESC
    `;

    connection.query(query, [idCliente], (err, results) => {

        if (err) {
            console.error("Error SQL:", err);
            return res.status(500).json({ error: err.message });
        }

        res.json(results);
    });
});


/* =====================================================
3. CLIENTE SOLICITA CITA
===================================================== */
router.post('/solicitar', (req, res) => {

    const { fecha, hora, comentarios, idCliente, idManicurista, idLocal, servicios } = req.body;

    if (!fecha || !hora || !idCliente || !idManicurista || !idLocal) {
        return res.status(400).json({ error: 'Faltan datos obligatorios' });
    }

    const checkQuery = `
        SELECT * FROM cita 
        WHERE fecha = ? AND hora = ? AND idManicurista = ? AND estado = 'Confirmada'
    `;

    connection.query(checkQuery, [fecha, hora, idManicurista], (err, results) => {

        if (err) return res.status(500).json({ error: err.message });

        if (results.length > 0) {
            return res.status(400).json({ message: 'Horario ocupado' });
        }

        //  CALCULAR PRECIO TOTAL
        let precioTotal = 0;

        if (servicios && servicios.length > 0) {

            const queryPrecio = `
                SELECT SUM(precio) AS total 
                FROM servicio 
                WHERE idServicio IN (?)
            `;

            connection.query(queryPrecio, [servicios], (errPrecio, resultPrecio) => {

                if (errPrecio) return res.status(500).json({ error: errPrecio.message });

                precioTotal = resultPrecio[0].total || 0;

                insertarCita(precioTotal);
            });

        } else {
            insertarCita(0);
        }

        //  FUNCIÓN PARA INSERTAR CITA
        function insertarCita(precioTotal) {

            const insertQuery = `
                INSERT INTO cita 
                (fecha, hora, comentarios, estado, precio_final, idCliente, idLocal, idManicurista) 
                VALUES (?, ?, ?, 'Pendiente', ?, ?, ?, ?)
            `;

            connection.query(insertQuery, 
                [fecha, hora, comentarios, precioTotal, idCliente, idLocal, idManicurista], 
                (insertErr, result) => {

                    if (insertErr) return res.status(500).json({ error: insertErr.message });

                    const idCita = result.insertId;

                    if (servicios && servicios.length > 0) {

                        const values = servicios.map(idServicio => [idCita, idServicio]);
                        const queryServicios = `
                            INSERT INTO cita_servicio (idCita, idServicio) 
                            VALUES ?
                        `;

                        connection.query(queryServicios, [values], (errServ) => {
                            if (errServ) return res.status(500).json({ error: errServ.message });

                            res.status(201).json({ message: 'Cita solicitada', idCita });
                        });

                    } else {
                        res.status(201).json({ message: 'Cita solicitada', idCita });
                    }
                }
            );
        }
    });
});


/* =====================================================
4. VER AGENDA MANICURISTA
===================================================== */
router.get('/agenda/:idManicurista', (req, res) => {

    const { idManicurista } = req.params;

    const query = `
        SELECT c.*, u.nombre AS nombreCliente
        FROM cita c
        JOIN usuarios u ON c.idCliente = u.idUsuario
        WHERE c.idManicurista = ?
        ORDER BY c.fecha ASC, c.hora ASC
    `;

    connection.query(query, [idManicurista], (err, results) => {

        if (err) return res.status(500).json({ error: err.message });

        res.json(results);
    });
});


/* =====================================================
5. CONFIRMAR CITA
===================================================== */
router.put('/confirmar/:idCita', (req, res) => {

    const { idCita } = req.params;
    const { precio_final } = req.body;

    const query = `
        UPDATE cita 
        SET estado = 'Confirmada', precio_final = ?
        WHERE idCita = ?
    `;

    connection.query(query, [precio_final, idCita], (err, result) => {

        if (err) return res.status(500).json({ error: err.message });

        if (result.affectedRows === 0)
            return res.status(404).json({ message: 'Cita no encontrada' });

        res.json({ message: 'Cita confirmada' });
    });
});


/* =====================================================
6. CANCELAR CITA
===================================================== */
router.put('/cancelar/:idCita', (req, res) => {

    const { idCita } = req.params;

    const query = `
        UPDATE cita 
        SET estado = 'Cancelada'
        WHERE idCita = ?
    `;

    connection.query(query, [idCita], (err, result) => {

        if (err) return res.status(500).json({ error: err.message });

        res.json({ message: 'Cita cancelada' });
    });
});


module.exports = router;