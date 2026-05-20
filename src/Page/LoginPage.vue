<template>
    <div>
        <NavBar @ingresar="mostrarLogin = true" />

        <Login v-if="mostrarLogin" @ingresar="manejarIngreso" />
   
    </div>

</template>
<script>
import NavBar from '../components/NavBar.vue'
import Login from '../components/Login.vue'

export default {
    name: 'LoginPage',
    components: {
        NavBar,
        Login
    },
    data() {
        return {
            mostrarLogin: false
        }
    },
    methods: {
        manejarIngreso(rol) {
            this.mostrarLogin = false
            console.log(`Ingreso correcto como ${rol}`)
        }
    }
}
</script>
<style scoped></style>