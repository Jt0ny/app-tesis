<template>
    <div>
        <NavBar v-if="!mostrarLogin && !mostrarSupervisor" @ingresar="mostrarLogin = true" />
        <Login v-if="mostrarLogin && !mostrarSupervisor" @ingresar="manejarIngreso" />
        <SupervisorPage v-if="mostrarSupervisor" @logout="manejarLogout" />
    </div>

</template>
<script>
import NavBar from '../components/NavBar.vue'
import Login from '../components/Login.vue'
import SupervisorPage from './SupervisorPage.vue'

export default {
    name: 'LoginPage',
    components: {
        NavBar,
        Login,
        SupervisorPage
    },
    data() {
        return {
            mostrarLogin: false,
            mostrarSupervisor: false
        }
    },
    methods: {
        manejarIngreso(rol) {
            this.mostrarLogin = false
            localStorage.setItem('rol', rol)
            if (rol === 'supervisor') {
                this.mostrarSupervisor = true
            }
            console.log(`Ingreso correcto como ${rol}`)
        },
        manejarLogout() {
            localStorage.removeItem('rol')
            this.mostrarSupervisor = false
            this.mostrarLogin = false
            console.log('Sesión cerrada')
        }
    }
}
</script>
<style scoped></style>