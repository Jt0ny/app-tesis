<template>
 <NavBar />
 <Sidebar /> 
 

</template>

<script>
import NavBar from '../components/NavBar.vue'
import Sidebar from '../components/Sidebar.vue'

export default {
  name: 'SupervisorPage',
  components: {
    NavBar,
    Sidebar,
  
  }
}
</script>
