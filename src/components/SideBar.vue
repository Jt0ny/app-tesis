<template>
  <div class="container-side">

    <!-- Sidebar -->
    <aside :class="['sidebar', { collapsed: isCollapsed }]">
      
      <div class="top">
        <h2 v-if="!isCollapsed">MMS</h2>
        <button class="toggle" @click="toggleSidebar">☰</button>
      </div>

      <ul class="menu">
        <li :class="{ active: vista === 'dashboard' }" @click="vista = 'dashboard'">
          <span>🏠</span>
          <span v-if="!isCollapsed">Dashboard</span>
        </li>

        <li :class="{ active: vista === 'inventarioMP' }" @click="vista = 'inventarioMP'">
          <span>👤</span>
          <span v-if="!isCollapsed">Inventario MP</span>
        </li>

        <li :class="{ active: vista === 'inventarioM' }" @click="vista = 'inventarioM'">
          <span>📊</span>
          <span v-if="!isCollapsed">Inventario M</span>
        </li>

      <li :class="{ active: vista === 'pedidos' }" @click="vista = 'pedidos'">
          <span>📦</span>
          <span v-if="!isCollapsed">Pedidos</span>
        </li>

        <li :class="{ active: vista === 'crearR' }" @click="vista = 'crearR'">
          <span>⚙️</span>
          <span v-if="!isCollapsed">Crear Receta</span>
        </li>


      </ul>

    </aside>

    <!-- Contenido dinámico -->
    <main class="contenido">
      <h1 v-if="vista === 'dashboard'">Dashboard</h1>
      <CargaMPrima v-if="vista === 'inventarioMP'" />
      <CargaMaterial v-if="vista === 'inventarioM'" />
      <CrearReceta v-if="vista === 'crearR'" />
      <CargaPedido v-if="vista === 'pedidos'" />
    </main>

  </div>
</template>

<script>

import CargaMPrima from './cargaMPrima.vue'
import CargaMaterial from './CargaMaterial.vue';
import CrearReceta from './CrearReceta.vue';
import CargaPedido from './CargaPedido.vue';
export default {
  name: "SidebarLayout",
  components: {
    CargaMPrima,
    CargaMaterial,
    CrearReceta,
    CargaPedido
  },

  data() {
    return {
      isCollapsed: false,
      vista: 'dashboard'
    }
  },
  methods: {
    toggleSidebar() {
      this.isCollapsed = !this.isCollapsed
    }
  }
}
</script>

<style scoped>
.container-side {
  display: flex;
  flex: 1;
  width: 100%;
  background: var(--bg-secondary);
  min-height: calc(100dvh - 72px);
}

.sidebar {
  width: 250px;
  background: var(--secondary);
  color: white;
  transition: width 0.3s ease;
  padding: 20px;
  overflow-y: auto;
  flex-shrink: 0;
  box-shadow: var(--shadow-sm);
}

.sidebar.collapsed {
  width: 70px;
}

.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.top h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 1px;
  color: var(--primary-light);
}

.toggle {
  background: none;
  border: none;
  color: white;
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: background 0.3s ease;
}

.toggle:hover {
  background: rgba(255, 255, 255, 0.1);
}

.menu {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.menu li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.3s ease;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
  font-size: 14px;
  letter-spacing: 0.3px;
}

.menu li:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}

.menu li.active {
  background: var(--primary);
  color: white;
  box-shadow: 0 4px 12px rgba(22, 163, 74, 0.3);
}

.menu span:first-child {
  font-size: 18px;
  min-width: 24px;
}

.sidebar.collapsed .menu span:not(:first-child) {
  display: none;
}

.contenido {
  flex: 1;
  padding: clamp(16px, 3vw, 30px);
  background: var(--bg-secondary);
  overflow-y: auto;
}

.contenido h1 {
  margin: 0 0 20px 0;
  color: var(--text-h);
  font-size: 28px;
  font-weight: 700;
}

@media (max-width: 768px) {
  .container-side {
    flex-direction: column;
    min-height: calc(100dvh - 64px);
  }

  .sidebar {
    width: 100%;
    height: auto;
    padding: 12px;
  }

  .sidebar.collapsed {
    width: 100%;
  }

  .top {
    margin-bottom: 12px;
  }

  .top h2 {
    display: none;
  }

  .menu {
    display: flex;
    flex-direction: row;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 4px;
  }

  .menu li {
    white-space: nowrap;
    padding: 8px 10px;
  }

  .contenido {
    padding: 16px;
    min-height: auto;
  }

  .contenido h1 {
    font-size: 20px;
    margin-bottom: 16px;
  }
}
</style>