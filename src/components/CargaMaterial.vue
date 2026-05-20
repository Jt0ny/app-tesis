<template>
  <div class="container carga-material">
    <div class="content-wrap">
      <h1 class="title">Gestión de Materiales</h1>

      <!-- MENSAJES -->
      <div v-if="mensaje.tipo === 'exito'" class="status status-success">
        {{ mensaje.texto }}
      </div>
      <div v-if="mensaje.tipo === 'error'" class="status status-error">
        {{ mensaje.texto }}
      </div>

      <!-- FORMULARIO -->
      <div class="upload-card">
        <form @submit.prevent="modoEdicion ? actualizarMaterial() : guardarMaterial()">
          <label>Nombre del Material</label>
          <input v-model="nuevoMaterial.nombre" type="text" required />

          <label>Cantidad</label>
          <input v-model.number="nuevoMaterial.cantidad" type="number" min="1" required />

          <label>Descripción</label>
          <input v-model="nuevoMaterial.descripcion" type="text" />

          <button type="submit" class="btn-submit" :disabled="cargando">
            {{ cargando ? (modoEdicion ? 'Actualizando...' : 'Guardando...') : (modoEdicion ? 'Actualizar Material' :
            'Agregar Material') }}
          </button>
        </form>
      </div>

      <!-- INVENTARIO -->
      <div class="inventory-card">
        <div class="inventory-header">
          <h2>📦 Inventario Actual</h2>
          <button @click="cargarInventario" class="btn-refresh">
            ↻ Actualizar
          </button>
        </div>

        <!-- LOADING -->
        <div v-if="cargandoInventario" class="loading-state">
          <p>Cargando inventario...</p>
        </div>

        <!-- TABLA -->
        <div v-else class="content-table">
          <div class="inventory-info">
            <p>Total materiales: {{ inventarioActual.length }}</p>
          </div>

          <table v-if="inventarioActual.length" class="inventory-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Cantidad</th>
                <th>Descripción</th>
                <th>Acciones</th>

              </tr>
            </thead>
            <tbody>
              <tr v-for="item in inventarioActual" :key="item.id || item.nombre">
                <td class="variety">{{ item.nombre }}</td>
                <td class="quantity">{{ item.cantidad }}</td>
                <td>{{ item.descripcion || '-' }}</td>
                <td>
                  <button @click="editarMaterial(item)">✏️</button>
                  <button @click="eliminarMaterial(item.id)">🗑️</button>
                </td>
              </tr>
            </tbody>
          </table>

          <div v-else class="empty-state">
            <p>No hay materiales registrados</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import materialClient from '../Client/MaterialClient';

export default {
  data() {
    return {
      inventarioActual: [],
      cargando: false,
      cargandoInventario: false,

      modoEdicion: false,
      idEditando: null,

      nuevoMaterial: {
        nombre: '',
        cantidad: null,
        descripcion: ''
      },

      mensaje: {
        tipo: null,
        texto: ''
      }
    };
  },

  mounted() {
    this.cargarInventario();
  },

  methods: {

    mostrarMensaje(tipo, texto, duracion = 3000) {
      this.mensaje = { tipo, texto };

      if (duracion) {
        setTimeout(() => {
          this.mensaje = { tipo: null, texto: '' };
        }, duracion);
      }
    },

    async cargarInventario() {
      this.cargandoInventario = true;
      try {
        const data = await materialClient.obtenerMateriales();
        this.inventarioActual = data ?? [];
      } catch (error) {
        console.error(error);
        this.mostrarMensaje('error', 'Error al cargar inventario');
      } finally {
        this.cargandoInventario = false;
      }
    },

    async guardarMaterial() {
      if (!this.nuevoMaterial.nombre || !this.nuevoMaterial.cantidad) {
        this.mostrarMensaje('error', 'Completa los campos');
        return;
      }

      this.cargando = true;

      try {
        const body = {
          nombre: this.nuevoMaterial.nombre.trim(),
          cantidad: this.nuevoMaterial.cantidad,
          descripcion: this.nuevoMaterial.descripcion
        };

        await materialClient.agregarMaterial(body);

        this.mostrarMensaje('exito', 'Material guardado correctamente');

        // limpiar form
        this.nuevoMaterial = {
          nombre: '',
          cantidad: null,
          descripcion: ''
        };

        // recargar inventario
        await this.cargarInventario();

      } catch (error) {
        console.error(error);
        this.mostrarMensaje('error', 'Error al guardar material');
      } finally {
        this.cargando = false;
      }
    },

    editarMaterial(item) {
      this.modoEdicion = true;
      this.idEditando = item.id;
      this.nuevoMaterial = { ...item };
    },

    async actualizarMaterial() {
      try {
        await materialClient.actualizarMaterial(this.idEditando, this.nuevoMaterial);

        this.mostrarMensaje('exito', 'Material actualizado');

        this.resetForm();
        this.cargarInventario();

      } catch (error) {
        console.error(error);
        this.mostrarMensaje('error', 'Error al actualizar');
      }
    },

    async eliminarMaterial(id) {
      await materialClient.eliminarMaterial(id);
      this.mostrarMensaje('exito', 'Material eliminado');
      this.cargarInventario();
    },

    resetForm() {
      this.modoEdicion = false;
      this.idEditando = null;
      this.nuevoMaterial = {
        nombre: '',
        cantidad: null,
        descripcion: ''
      };
    }
  }
};
</script>

<style scoped>
.container {
  display: flex;
  justify-content: center;
  padding: 24px;
  background: #f5f5f5;
}

.content-wrap {
  width: 100%;
  max-width: 900px;
}

.title {
  font-size: 26px;
  margin-bottom: 20px;
}

.upload-card {
  background: white;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 20px;
}

.upload-card form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.upload-card input {
  padding: 8px;
  border-radius: 6px;
  border: 1px solid #ccc;
}

.btn-submit {
  margin-top: 10px;
  padding: 10px;
  background: green;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.btn-refresh {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  padding: 8px 14px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  letter-spacing: 0.3px;
}

.inventory-card {
  background: white;
  border-radius: 10px;
  overflow: hidden;
}

.inventory-header {
  background: green;
  color: white;
  padding: 10px;
  display: flex;
  justify-content: space-between;
}

.inventory-table {
  width: 100%;
  border-collapse: collapse;
}

.inventory-table th,
.inventory-table td {
  padding: 10px;
  border-bottom: 1px solid #ddd;
}

.loading-state,
.empty-state {
  padding: 20px;
  text-align: center;
}

.status-success {
  background: #d1fae5;
  padding: 10px;
  margin-bottom: 10px;
}

.status-error {
  background: #fee2e2;
  padding: 10px;
  margin-bottom: 10px;
}
</style>