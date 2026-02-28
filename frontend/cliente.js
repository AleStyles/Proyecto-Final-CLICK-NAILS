const usuarioActual = JSON.parse(localStorage.getItem("usuario"));

/* ================= VALIDAR ACCESO ================= */
if (!usuarioActual || usuarioActual.rol.toLowerCase() !== "cliente") {
    alert("Acceso denegado");
    window.location.href = "index.html";
}

document.getElementById("nombre-cliente").textContent = usuarioActual.nombre;


/* ================= CARGAR MANICURISTAS ================= */
async function cargarManicuristas() {
    try {
        const response = await fetch(
            "http://localhost:3000/api/citas/rol/manicuristas"
        );

        if (!response.ok) return;

        const manicuristas = await response.json();
        const select = document.getElementById("select-manicurista");

        select.innerHTML =
            '<option value="">-- Selecciona una Manicurista --</option>';

        manicuristas.forEach((m) => {
            const option = document.createElement("option");
            option.value = m.idUsuario;
            option.dataset.local = m.idLocal;
            option.textContent = `${m.nombre} - ${m.nombre_local}`;
            select.appendChild(option);
        });

    } catch (error) {
        console.error("Error al cargar manicuristas:", error);
    }
}


/* ================= CARGAR SERVICIOS POR MANICURISTA ================= */
async function cargarServiciosPorManicurista(idManicurista) {

    const contenedor = document.getElementById("contenedor-servicios");
    contenedor.innerHTML = "";

    if (!idManicurista) return;

    try {
        const response = await fetch(
            `http://localhost:3000/api/citas/servicios/${idManicurista}`
        );

        if (!response.ok) return;

        const servicios = await response.json();

        if (servicios.length === 0) {
            contenedor.innerHTML = "<p>No tiene servicios registrados.</p>";
            return;
        }

        servicios.forEach((srv) => {
            contenedor.innerHTML += `
                <div>
                    <input type="checkbox" 
                           value="${srv.idServicio}" 
                           data-precio="${srv.precio}"
                           name="servicios_check">
                    ${srv.servicio} - $${srv.precio}
                </div>
            `;
        });

    } catch (error) {
        console.error("Error al cargar servicios:", error);
    }
}

document
    .getElementById("select-manicurista")
    .addEventListener("change", function () {
        cargarServiciosPorManicurista(this.value);
    });


/* ================= SOLICITAR CITA ================= */
document.getElementById("form-cita").addEventListener("submit", async (e) => {
    e.preventDefault();

    const select = document.getElementById("select-manicurista");

    if (!select.value) {
        alert("Selecciona una manicurista");
        return;
    }

    //  Obtener servicios seleccionados
    const checkboxes = document.querySelectorAll(
        "#contenedor-servicios input:checked"
    );

    const serviciosSeleccionados = Array.from(checkboxes).map(cb =>
        parseInt(cb.value)
    );

    const datosCita = {
        fecha: document.getElementById("fecha").value,
        hora: document.getElementById("hora").value,
        comentarios: document.getElementById("comentarios").value,
        idCliente: usuarioActual.idUsuario,
        idManicurista: select.value,
        idLocal: select.options[select.selectedIndex].dataset.local,
        servicios: serviciosSeleccionados
    };

    //console.log("Datos enviados:", datosCita);

    try {
        const response = await fetch(
            "http://localhost:3000/api/citas/solicitar",
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(datosCita),
            }
        );

        const data = await response.json();

        if (response.ok) {
            alert("Cita solicitada con éxito");
            document.getElementById("form-cita").reset();
            document.getElementById("contenedor-servicios").innerHTML = "";
            cargarMisCitas();
        } else {
            alert(data.error || data.message || "Error al solicitar cita");
        }

    } catch (error) {
        console.error("Error:", error);
    }
});


/* ================= VER MIS CITAS ================= */
async function cargarMisCitas() {

    const tbody = document.getElementById("tabla-mis-citas");

    if (!tbody) return;

    try {
        const response = await fetch(
            `http://localhost:3000/api/citas/cliente/${usuarioActual.idUsuario}`
        );

        if (!response.ok) {
            console.error("Error:", response.status);
            return;
        }

        const citas = await response.json();

        tbody.innerHTML = "";

        citas.forEach((cita) => {

            const fechaF = new Date(cita.fecha).toLocaleDateString();

            tbody.innerHTML += `
                <tr>
                    <td>${fechaF}</td>
                    <td>${cita.hora}</td>
                    <td>${cita.estado}</td>
                    <td>$${cita.precio_final}</td>
                    <td>${cita.servicios || ""}</td>
                </tr>
            `;
        });

    } catch (error) {
        console.error("Error al cargar citas:", error);
    }
}


/* ================= CERRAR SESIÓN ================= */
function cerrarSesion() {
    localStorage.removeItem("usuario");
    window.location.href = "index.html";
}


/* ================= INICIALIZAR ================= */
cargarManicuristas();
cargarMisCitas();