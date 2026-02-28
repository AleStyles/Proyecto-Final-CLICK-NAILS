// Recuperar datos del usuario logueado
const usuarioActual = JSON.parse(localStorage.getItem('usuario'));

if (!usuarioActual || usuarioActual.rol !== 'Manicurista') {
    alert('Acceso denegado');
    window.location.href = 'index.html'; // Regresar al login
}

document.getElementById('nombre-manicurista').textContent = usuarioActual.nombre;

// Función para cargar la agenda de la manicurista
async function cargarAgenda() {
    try {
        const response = await fetch(`http://localhost:3000/api/citas/agenda/${usuarioActual.idUsuario}`);
        const citas = await response.json();

        const tbody = document.getElementById('tabla-citas');
        tbody.innerHTML = '';

        // --- NUEVO: Filtrar y contar las pendientes ---
        const citasPendientes = citas.filter(cita => cita.estado === 'Pendiente').length;
        document.getElementById('contador-pendientes').textContent = citasPendientes;
        // ----------------------------------------------

        citas.forEach(cita => {
            const fechaF = new Date(cita.fecha).toLocaleDateString();
            
            let accionHtml = '';
            if (cita.estado === 'Pendiente') {
                accionHtml = `<button class="btn-confirmar" onclick="confirmarCita(${cita.idCita})">Confirmar y dar precio</button>`;
            } else {
                accionHtml = `Precio Final: $${cita.precio_final}`;
            }

            tbody.innerHTML += `
                <tr>
                    <td>${cita.cliente}</td>
                    <td>${cita.nombreServicio}</td>
                    <td>${fechaF}</td>
                    <td>${cita.hora}</td>
                    <td><b>${cita.estado}</b></td>
                    <td>${accionHtml}</td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error al cargar la agenda:', error);
    }
}

// Función para confirmar la cita y asignar precio
async function confirmarCita(idCita) {
    const precio = prompt('Ingresa el precio final para este servicio:');
    if (!precio) return;

    try {
        const response = await fetch(`http://localhost:3000/api/citas/confirmar/${idCita}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ precio_final: parseFloat(precio) })
        });

        if (response.ok) {
            alert('Cita confirmada correctamente');
            cargarAgenda(); // Recargar la tabla
        } else {
            alert('Error al confirmar la cita');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function cerrarSesion() {
    localStorage.removeItem('usuario');
    window.location.href = 'index.html';
}

// Cargar la agenda apenas inicie la pantalla
cargarAgenda();