<template>
  <div class="container-nav">
    <nav class="navbar">
      
      <!-- Logo -->
      <div class="logo">
        <img src="../assets/img/logo-t.png" alt="logo" />
      </div>

      <!-- Menú-->
      <ul class="menu">
        <li class="active">Gestion de manufactura</li>
      </ul> 
     

      <!-- Botón -->
      <div class="acciones">
        <button class="btn" type="button" @click="onAction">{{ buttonLabel }}</button>
      </div>

    </nav>
  </div>
</template>

<script>
export default {
  name: "Navbar",
  emits: ['ingresar', 'logout'],
  data() {
    return {
      rol: null
    }
  },
  computed: {
    isLogged() {
      return !!this.rol
    },
    buttonLabel() {
      return this.isLogged ? 'Salir del sistema' : 'Ingresar'
    }
  },
  mounted() {
    this.rol = localStorage.getItem('rol')
  },
  methods: {

    onAction() {
      if (this.isLogged) {
        localStorage.removeItem('rol')
        this.$emit('logout')
      } else {
        this.$emit('ingresar')
      }
    }
  }
}
</script>

<style scoped>
.container-nav {
  width: 100%;
  background: var(--secondary);
  padding: 12px clamp(16px, 3vw, 30px);
  display: block;
  align-items: center;
  box-sizing: border-box;
  box-shadow: var(--shadow-sm);
}

.navbar {
  display: grid;
  grid-template-columns: auto 1fr auto;
  grid-template-areas: 'logo menu acciones';
  align-items: center;
  gap: 20px;
  min-width: 0;
}

.logo {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  grid-area: logo;
}

.logo img {
  height: clamp(36px, 5vw, 50px);
  object-fit: contain;
}

.menu {
  list-style: none;
  display: flex;
  gap: 30px;
  margin: 0;
  padding: 0;
  justify-content: center;
  min-width: 0;
  grid-area: menu;
}

.menu li {
  color: var(--primary-light);
  cursor: pointer;
  font-weight: 500;
  font-size: 14px;
  letter-spacing: 0.5px;
  transition: color 0.3s ease;
  padding: 8px 0;
  border-bottom: 2px solid transparent;
}

.menu li.active {
  color: white;
  border-bottom-color: var(--primary-light);
}

.menu li:hover {
  color: white;
}

.acciones {
  display: flex;
  gap: 10px;
  margin-left: auto;
  grid-area: acciones;
}

.btn {
  background: var(--primary);
  color: white;
  border: none;
  padding: 10px 18px;
  font-weight: 600;
  font-size: 13px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  letter-spacing: 0.3px;
}

.btn:hover {
  background: var(--primary-dark);
  box-shadow: var(--shadow-sm);
  transform: translateY(-2px);
}

.btn:active {
  transform: translateY(0);
}

@media (max-width: 768px) {
  .container-nav {
    padding: 10px 14px;
    min-height: auto;
  }

  .navbar {
    grid-template-columns: auto 1fr;
    grid-template-areas:
      'logo acciones'
      'menu menu';
    gap: 10px 12px;
  }

  .menu {
    flex-basis: 100%;
    justify-content: flex-start;
    gap: 12px;
    overflow-x: auto;
    padding-bottom: 4px;
    white-space: nowrap;
  }

  .acciones {
    margin-left: 0;
    justify-self: end;
  }

  .btn {
    padding: 8px 14px;
    font-size: 12px;
  }

  .menu li {
    font-size: 12px;
  }
}

@media (max-width: 480px) {
  .navbar {
    grid-template-columns: 1fr;
    grid-template-areas:
      'logo'
      'acciones'
      'menu';
    justify-items: start;
  }

  .acciones {
    justify-self: start;
  }

  .btn {
    width: 100%;
    min-width: 0;
  }
}
</style>