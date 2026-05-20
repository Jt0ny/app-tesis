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
/* Import fuentes  */
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@700&family=Inter:wght@400&display=swap');

.container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100vw;       /* Ancho de la ventana */
  min-height: 100vh;  /* Alto de la ventana */
  /*background-color: #1cc84d; */
  background: linear-gradient(to top, #67b57a, #20d82f);
  margin: 0;
  padding: 0;
  position: absolute; /* Asegura que se superponga a cualquier margen del body */
  top: 0;
  left: 0;
}

.formulario {
  display: flex;
  flex-direction: column;
  background-color: white;
  border: none; /* Quitamos el borde negro para usar sombra */
  padding: 40px;
  border-radius: 20px; 
  box-shadow: 0 10px 25px rgba(0,0,0,0.05);
  margin-top: 0; /* Centrado automático por el flex del container */
  gap: 15px;
  width: 380px;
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
  color: #b42318;
  font-size: 0.85rem;
  font-family: 'Inter',sans-serif;
}

input {
  width: 100%;
  padding: 12px;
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
  font-size: 2rem;
  margin-bottom: 10px;
}
</style>