const btnLogin = document.getElementById('btn-login');
const correoInput = document.getElementById('correo');
const contraseñaInput = document.getElementById('contraseña');
const mensajeP = document.getElementById('mensaje');

btnLogin.addEventListener('click', async () => {
  const correo = correoInput.value;
  const contraseña = contraseñaInput.value;

  if (!correo || !contraseña) {
    mensajeP.textContent = 'Por favor, complete todos los campos.';
    return;
  }

  try {
    // URL de tu backend (asegúrate de que tu servidor esté corriendo)
    const response = await fetch('http://localhost:3000/api/usuarios/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ correo, contraseña }),
    });

    const data = await response.json();

    if (response.ok) {
      // guardar la sesión 
            localStorage.setItem('usuario', JSON.stringify(data.usuario));

            mensajeP.style.color = 'green';
            mensajeP.textContent = '¡Éxito! Entrando al sistema...';
            // Redirección ROL
            setTimeout(() => {
                if (data.usuario.rol === "Manicurista") {
                    console.log(data.usuario.rol.manicurista)
                    window.location.href = 'manicurista.html';
                } else if (data.usuario.rol === "Cliente") {
                    window.location.href = 'cliente.html';
                } else {
                    mensajeP.style.color = 'orange';
                    mensajeP.textContent = 'Rol no reconocido.';
                }
            }, 1000);

        } else {
            // Manejo de errores
            mensajeP.style.color = 'red';
            mensajeP.textContent = data.message || 'Error al iniciar sesión.';
        }

    } catch (error) {
        console.error('Error de conexión:', error);
        mensajeP.style.color = 'red';
        mensajeP.textContent = 'No se pudo conectar con el servidor. Verifica Laragon.';
    }
});