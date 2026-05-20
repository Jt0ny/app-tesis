<template>
    <div class="container login">
        <div class="formulario">
            <h1>Gestión de Manufactura</h1>
            <p type="Nombre:"><input type="text" v-model="nombre" /></p>
            <p type="Contraseña:"><input type="password" v-model="contrasena" @keyup.enter="ingresar" /></p>
            <p v-if="mensajeError" class="error">{{ mensajeError }}</p>
            <button type="button" @click="ingresar">Ingresar</button>
        </div>

    </div>

</template>
<script>
export default {
  emits: ['ingresar'],
  data() {
    return {
      nombre: '',
      contrasena: '',
      mensajeError: ''
    }
  },
  methods: {
    ingresar() {
      const usuariosPermitidos = [
        { nombre: 'operador1', contrasena: 'operador123', rol: 'operador' },
        { nombre: 'operador2', contrasena: 'operador456', rol: 'operador' },
        { nombre: 'supervisor', contrasena: 'supervisor123', rol: 'supervisor' }
      ]

      const usuario = usuariosPermitidos.find(
        (item) => item.nombre === this.nombre.trim().toLowerCase() && item.contrasena === this.contrasena
      )

      if (!usuario) {
        this.mensajeError = 'Usuario o contraseña incorrectos.'
        return
      }

      this.mensajeError = ''
      this.$emit('ingresar', usuario.rol)
    }
  }
}
</script>
<style scoped>

.container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  min-height: 100dvh;
  background: linear-gradient(to bottom, var(--secondary), var(--primary));
  margin: 0;
  padding: 24px;
  position: relative;
  overflow: hidden;
}

.formulario {
  display: flex;
  flex-direction: column;
  width: min(100%, 420px);
  background-color: white;
  border: none;
  padding: clamp(24px, 5vw, 40px);
  border-radius: 20px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.08);
  gap: 15px;
  align-items: center;
}

p {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  margin: 0;
}

p::before {
  content: attr(type);
  font-family: 'Inter',sans-serif;
  color: #888;
  font-size: 0.9rem;
  margin-bottom: 8px;
  text-align: center;
  width: auto; /* Ajustado para que no se desplace */
}

.error {
  margin: 0;
  color: var(--error);
  font-size: 0.85rem;
  font-family: 'Inter',sans-serif;
}

input {
  width: 100%;
  padding: 12px 16px;
  border: none;
  background-color: #ced4da; /* Gris de los campos en la imagen */
  border-radius: 25px; /* Forma de cápsula */
  text-align: center;
  outline: none;
}

button {
  margin-top: 20px;
  padding: 12px;
  width: 100%;
  background-color: #0ebc42; /* Botón verde */
  color: white;
  border: none;
  border-radius: 25px; /* Botón tipo cápsula */
  font-weight: bold;
  cursor: pointer;
  font-size: 18px;
  font-family: 'Montserrat',sans-serif;
}

h1 {
  text-align: center;
  font-family: 'Montserrat',sans-serif;
  font-size: clamp(1.6rem, 4vw, 2rem);
  margin-bottom: 10px;
}

@media (max-width: 480px) {
  .container {
    padding: 16px;
  }

  .formulario {
    border-radius: 18px;
  }

  button {
    font-size: 16px;
  }
}
</style>