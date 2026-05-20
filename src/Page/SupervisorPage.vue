<template>
  <div>
    <NavBar @logout="$emit('logout')" />
    <Sidebar />
  </div>

</template>

<script>
import NavBar from '../components/NavBar.vue'
import Sidebar from '../components/SideBar.vue'

export default {
  name: 'SupervisorPage',
  emits: ['logout'],
  components: {
    NavBar,
    Sidebar
  }
}
</script>
