<template>
  <div class="container-nav">
    <nav class="navbar">
      
      <!-- Logo -->
      <div class="logo">
        <img src="../assets/img/logo-t.png" alt="logo" />
      </div>

      <!-- Menú -->
      <ul class="menu">
        <li class="active">INICIO</li>
        <li>PRECIOS</li>
        <li>DEMO</li>
        <li>CONTACTOS</li>
      </ul>

      <!-- Botón -->
      <div class="acciones">
        <button class="btn" type="button" @click="$emit('ingresar')">Ingresar</button>
      </div>

    </nav>
  </div>
</template>

<script>
export default {
  name: "Navbar",
  emits: ['ingresar']
}
</script>

<style scoped>
.container-nav {
  width: 100%;
  background: var(--secondary);
  padding: 12px 30px;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  box-sizing: border-box;
  box-shadow: var(--shadow-sm);
  gap: 20px;
}

.logo {
  display: flex;
  align-items: center;
}

.logo img {
  height: 50px;
  object-fit: contain;
}

.navbar {
  display: contents;
}

.menu {
  list-style: none;
  display: flex;
  gap: 30px;
  justify-self: center;
  margin: 0;
  padding: 0;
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
    padding: 10px 16px;
    grid-template-columns: auto 1fr;
  }

  .menu {
    gap: 16px;
    font-size: 12px;
  }

  .acciones {
    grid-column: 1 / -1;
    justify-self: flex-end;
    margin-top: 8px;
  }

  .btn {
    padding: 8px 14px;
    font-size: 12px;
  }
}
</style>