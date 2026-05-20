<template>
  <div class="container carga-produccion">
    <div class="content-wrap">
      <h1 class="title">Gestión de Producción (Rosas) 2</h1>

      <!-- Mensajes de estado -->
      <div v-if="mensaje.tipo === 'exito'" class="status status-success">
        {{ mensaje.texto }}
      </div>
      <div v-if="mensaje.tipo === 'error'" class="status status-error">
        {{ mensaje.texto }}
      </div>

      <div class="main-layout" :class="{ 'with-preview': datosProcesados.length > 0 }">
        <!-- Lado Izquierdo: Carga y Inventario -->
        <div class="left-panel">
          <div class="upload-card">
            <label class="input-label">Importar Reporte de Producción (.xls / .xlsx)</label>
            <input type="file" @change="handleFileUpload" accept=".xls, .xlsx" :disabled="cargando"
              class="file-input" />
            <p class="helper-text">Formatos soportados: .xls, .xlsx</p>
          </div>

          <!-- Tabla de Inventario Actual -->
          <div class="inventory-card">
            <div class="inventory-header">
              <h2>📦 Inventario Actual</h2>
              <button @click="cargarInventario" :disabled="cargandoInventario" class="btn btn-refresh">
                {{ cargandoInventario ? '⟳ Cargando...' : '↻ Actualizar' }}
              </button>
            </div>

            <div v-if="cargandoInventario" class="loading-state">
              <p>Cargando inventario...</p>
            </div>

            <div v-else-if="inventarioActual.length > 0" class="content-table">
              <div class="inventory-info">
                <p><strong>{{ inventarioActual.length }}</strong> variedades en inventario</p>
              </div>
              <table class="inventory-table">
                <thead>
                  <tr>
                    <th>Variedad</th>
                    <th>Cantidad (Tallos)</th>
                    <th>Fecha Ingreso</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in inventarioActual" :key="index">
                    <td class="variety">{{ item.variedad }}</td>
                    <td class="quantity">{{ item.cantidad_total }}</td>
                    <td class="date">{{ formatDate(item.fecha_ingreso) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div v-else class="empty-state">
              <p>📭 No hay datos en el inventario</p>
            </div>
          </div>
        </div>

        <!-- Lado Derecho: Vista previa de datos -->
        <div v-if="datosProcesados.length > 0" class="right-panel">
          <div class="preview-card">
            <div class="preview-header">
              <p><strong>{{ datosProcesados.length }}</strong> variedades encontradas</p>
            </div>

            <table class="preview-table">
              <thead>
                <tr>
                  <th>Variedad</th>
                  <th>Tallos Consolidados</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in datosProcesados" :key="index">
                  <td class="variety">{{ item.variedad }}</td>
                  <td>{{ item.cantidad_total }} tallos</td>
                  <td>{{ item.fecha_ingreso }}</td>
                </tr>
              </tbody>
            </table>

            <div class="actions">
              <button @click="limpiarDatos" class="btn btn-secondary">Cancelar</button>
              <button @click="confirmarYSubir" :disabled="cargando" class="btn btn-primary">
                {{ cargando ? 'Guardando...' : 'Confirmar y Guardar en Inventario' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import materiaPrimaClient from '../Client/MateriaPrimaClient';
import * as XLSX from 'xlsx';

export default {
  data() {
    return {
      datosProcesados: [],
      inventarioActual: [],
      cargando: false,
      cargandoInventario: false,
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
    // ================= MENSAJES =================
    mostrarMensaje(tipo, texto, duracion = 5000) {
      this.mensaje = { tipo, texto };

      if (duracion > 0) {
        setTimeout(() => {
          this.mensaje = { tipo: null, texto: '' };
        }, duracion);
      }
    },

    // ================= INVENTARIO =================
    async cargarInventario() {
      this.cargandoInventario = true;

      try {
        const datos = await materiaPrimaClient.obtenerMateriaPrima();
        this.inventarioActual = datos ?? [];

        this.mostrarMensaje(
          'exito',
          `✓ Inventario cargado (${this.inventarioActual.length} variedades)`,
          3000
        );
      } catch (error) {
        console.error(error);

        this.mostrarMensaje(
          'error',
          '❌ No se pudo cargar el inventario',
          0
        );
      } finally {
        this.cargandoInventario = false;
      }
    },

    // ================= EXCEL =================
    handleFileUpload(event) {
      const file = event.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);

          const workbook = XLSX.read(data, { type: 'array' });
          const sheet = workbook.Sheets[workbook.SheetNames[0]];

          const jsonData = XLSX.utils.sheet_to_json(sheet, { defval: '' });

          if (!jsonData.length) {
            this.mostrarMensaje('error', '❌ Archivo vacío');
            return;
          }

          this.datosProcesados = this.procesarDatos(jsonData);

          if (!this.datosProcesados.length) {
            this.mostrarMensaje('error', '❌ Datos inválidos');
            return;
          }

          this.mostrarMensaje(
            'exito',
            `✓ ${this.datosProcesados.length} variedades cargadas`
          );

        } catch (error) {
          console.error(error);
          this.mostrarMensaje('error', '❌ Error al leer Excel');
        }
      };

      reader.readAsArrayBuffer(file);
    },

    // ================= PROCESAMIENTO =================
    procesarDatos(data) {
      const resumen = {};
      const erroresDetalle = [];

      data.forEach((fila, idx) => {
        // Normalizar nombres de columnas: lowercase y quitar espacios
        const filaNormalizada = {};
        const mapeoOriginal = {}; // Para mantener valores originales
        
        Object.keys(fila).forEach(key => {
          const keyNorm = key.toLowerCase().replace(/\s+/g, '');
          filaNormalizada[keyNorm] = fila[key];
          mapeoOriginal[keyNorm] = key;
        });

        // Buscar variedad - soporta: variety, variedad, nombre, var, etc.
        let variedad = null;
        const opcionesVariedad = ['variety', 'variedad', 'nombre', 'var', 'nombrevariedad'];
        for (let opt of opcionesVariedad) {
          if (filaNormalizada[opt]) {
            variedad = filaNormalizada[opt];
            break;
          }
        }

        // Buscar tallos/cantidad - soporta: total stems, tallos, cantidad, total, quantity, etc.
        let tallos = 0;
        const opcionesTallos = ['totalstems', 'tallos', 'quantity', 'total', 'cantidad', 'cantidadtallos', 'stems'];
        for (let opt of opcionesTallos) {
          if (filaNormalizada[opt]) {
            tallos = parseInt(filaNormalizada[opt]) || 0;
            if (tallos > 0) break;
          }
        }

        // Validación
        if (!variedad || !tallos || tallos <= 0) {
          erroresDetalle.push(`Fila ${idx + 1}: variedad="${variedad || 'N/A'}" tallos="${tallos || 0}"`);
          return;
        }

        if (!resumen[variedad]) {
          resumen[variedad] = {
            variedad: String(variedad).trim(),
            cantidad_total: 0,
            fecha_ingreso: new Date().toISOString().split('T')[0]
          };
        }

        resumen[variedad].cantidad_total += tallos;
      });

      const resultado = Object.values(resumen);
      
      if (resultado.length === 0 && data.length > 0) {
        console.error('Columnas detectadas:', Object.keys(data[0]));
        console.error('Detalles de validación:', erroresDetalle);
        this.mostrarMensaje(
          'error',
          `❌ No se encontraron datos válidos. Verifica que las columnas sean: VARIETY (o Variedad) y TOTAL STEMS (o Tallos, Cantidad, Total)`,
          0
        );
      }

      return resultado;
    },

    // ================= ACCIONES =================
    limpiarDatos() {
      this.datosProcesados = [];
      this.mensaje = { tipo: null, texto: '' };
    },

    async confirmarYSubir() {
      this.cargando = true;

      try {
        let exitos = 0;

        for (const item of this.datosProcesados) {
          try {
            await materiaPrimaClient.cargarMateriaPrima(item);
            exitos++;
          } catch (e) {
            console.error('Error guardando:', item);
          }
        }

        if (exitos === this.datosProcesados.length) {
          this.mostrarMensaje('exito', `✓ ${exitos} guardados`, 3000);
          this.datosProcesados = [];
          await this.cargarInventario();
        } else {
          this.mostrarMensaje('error', '⚠️ Algunos fallaron', 0);
        }

      } catch (error) {
        console.error(error);
        this.mostrarMensaje('error', '❌ Error general', 0);
      } finally {
        this.cargando = false;
      }
    },

    // ================= UTIL =================
    formatDate(dateStr) {
      if (!dateStr) return '-';

      try {
        return new Date(dateStr).toLocaleDateString('es-EC');
      } catch {
        return dateStr;
      }
    }
  }
};
</script>

<style scoped>
.container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  width: 100%;
  min-height: 100%;
  background: var(--bg-secondary);
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.content-wrap {
  width: 100%;
  max-width: 1400px;
  padding: 24px;
}

.main-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  margin-top: 24px;
}

.main-layout.with-preview {
  grid-template-columns: 360px 1fr;
}

.left-panel {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.right-panel {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.title {
  color: var(--text-h);
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 24px;
  letter-spacing: -0.5px;
}

.status {
  border-radius: 10px;
  padding: 14px 16px;
  margin-bottom: 16px;
  font-weight: 600;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.status-success {
  background: var(--primary-bg);
  color: #166534;
  border: 1px solid var(--primary-border);
}

.status-error {
  background: #fee2e2;
  color: var(--error);
  border: 1px solid #fca5a5;
}

.upload-card,
.preview-card,
.guide-card {
  background: var(--bg);
  border-radius: 12px;
  box-shadow: var(--shadow);
  border: 1px solid var(--border-light);
}

.upload-card {
  padding: 24px;
  border: 2px dashed var(--primary-border);
  margin-bottom: 24px;
  transition: all 0.3s ease;
}

.upload-card:hover {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.1);
}

.input-label {
  display: block;
  margin-bottom: 12px;
  color: var(--text-h);
  font-weight: 600;
  font-size: 15px;
  letter-spacing: 0.3px;
}

.file-input {
  width: 100%;
  color: var(--text);
  padding: 8px 0;
  font-family: var(--sans);
  cursor: pointer;
}

.file-input::file-selector-button {
  margin-right: 12px;
  padding: 10px 18px;
  border-radius: 8px;
  border: none;
  background: var(--primary-bg);
  color: var(--primary-dark);
  font-weight: 600;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.3s ease;
  letter-spacing: 0.3px;
}

.file-input::file-selector-button:hover {
  background: var(--primary-border);
}

.file-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.helper-text {
  color: var(--text-light);
  font-size: 13px;
  margin-top: 8px;
}

.preview-card {
  overflow: hidden;
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
}

.preview-header {
  background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
  border-bottom: 1px solid var(--primary-dark);
  color: white;
  padding: 16px 20px;
  font-weight: 600;
  font-size: 14px;
  letter-spacing: 0.3px;
}

.preview-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  display: block;
  max-height: 400px;
  overflow-y: auto;
}

.preview-table thead {
  background: var(--primary);
  color: white;
  display: table;
  width: calc(100% - 17px);
}

.preview-table tbody {
  display: block;
  overflow-y: auto;
  max-height: 350px;
  width: 100%;
}

.preview-table th {
  text-align: left;
  text-transform: uppercase;
  font-size: 12px;
  letter-spacing: 0.8px;
  padding: 14px 16px;
  font-weight: 700;
}

.preview-table td {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border);
  color: var(--text);
}

.preview-table tbody tr:hover {
  background: var(--bg-secondary);
}

.preview-table .variety {
  color: var(--text-h);
  font-weight: 600;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  background: var(--bg-secondary);
  padding: 16px;
  border-top: 1px solid var(--border);
}

.btn {
  border: none;
  border-radius: 8px;
  padding: 10px 18px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  letter-spacing: 0.3px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn-secondary {
  background: var(--text-light);
  color: white;
}

.btn-secondary:hover {
  background: #4b5563;
  box-shadow: var(--shadow-sm);
  transform: translateY(-2px);
}

.btn-primary {
  background: var(--primary);
  color: white;
}

.btn-primary:hover {
  background: var(--primary-dark);
  box-shadow: var(--shadow-sm);
  transform: translateY(-2px);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.guide-card {
  margin-top: 24px;
  padding: 24px;
  border: 1px solid #bfdbfe;
  background: #eff6ff;
}

.guide-block {
  margin-bottom: 16px;
}

.guide-title {
  color: #1e3a8a;
  font-weight: 700;
  margin: 0 0 12px;
  font-size: 15px;
  letter-spacing: 0.3px;
}

.guide-columns {
  background: var(--bg);
  border: 1px solid #93c5fd;
  border-radius: 8px;
  padding: 12px;
  color: var(--text);
  font-family: var(--mono);
  font-size: 13px;
  display: grid;
  gap: 10px;
  line-height: 1.6;
}

.alert {
  border-radius: 10px;
  padding: 14px 16px;
  margin-bottom: 14px;
  border-left: 4px solid;
}

.alert p {
  margin: 0 0 8px;
  font-weight: 600;
  font-size: 14px;
}

.alert ul {
  margin: 0;
  padding-left: 20px;
  font-size: 13px;
  line-height: 1.6;
}

.alert li {
  margin-bottom: 4px;
}

.alert-warning {
  background: #fffbeb;
  border-left-color: var(--warning);
  color: #854d0e;
}

.alert-warning p {
  color: #854d0e;
}

.alert-success {
  background: var(--primary-bg);
  border-left-color: var(--primary);
  color: #14532d;
}

.alert-success p {
  color: #14532d;
}

.example-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  background: var(--bg);
  margin-top: 8px;
}

.example-table th,
.example-table td {
  border: 1px solid var(--primary-border);
  padding: 10px;
  text-align: left;
}

.example-table thead {
  background: #bbf7d0;
  color: var(--primary-dark);
  font-weight: 600;
}

.example-table tbody td {
  color: var(--text);
}

.tip-box {
  margin-top: 14px;
  background: var(--bg);
  border-radius: 10px;
  padding: 12px 14px;
  color: var(--text);
  font-size: 13px;
  border-left: 4px solid #3b82f6;
  line-height: 1.6;
}

.tip-box p {
  margin: 0;
}

.carga-produccion {
  padding: 24px;
}

.inventory-card {
  background: var(--bg);
  border-radius: 12px;
  box-shadow: var(--shadow);
  border: 1px solid var(--border-light);
  overflow: hidden;
  margin: 24px;
  margin-top: 32px;
}

.inventory-header {
  background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
  border-bottom: 1px solid var(--primary-dark);
  color: white;
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.inventory-header h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.3px;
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

.btn-refresh:hover {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.5);
}

.btn-refresh:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-state {
  padding: 40px 20px;
  text-align: center;
  color: var(--text-light);
  font-size: 14px;
}

.loading-state p {
  margin: 0;
}

.content-table {
  padding: 20px;
  overflow-y: auto;
  max-height: 400px;
}

.inventory-info {
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.inventory-info p {
  margin: 0;
  font-weight: 600;
  color: var(--text-h);
  font-size: 14px;
}

.inventory-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  display: table;
}

.inventory-table thead {
  background: var(--primary);
  color: white;
  display: table-header-group;
}

.inventory-table tbody {
  display: table-row-group;
}

.inventory-table th {
  text-align: left;
  text-transform: uppercase;
  font-size: 12px;
  letter-spacing: 0.8px;
  padding: 14px 16px;
  font-weight: 700;
}

.inventory-table td {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border);
  color: var(--text);
}

.inventory-table tbody tr:hover {
  background: var(--bg-secondary);
}

.inventory-table .variety {
  color: var(--text-h);
  font-weight: 600;
}

.inventory-table .quantity {
  color: var(--primary);
  font-weight: 600;
}

.inventory-table .date {
  color: var(--text-light);
  font-size: 13px;
}

.empty-state {
  padding: 40px 20px;
  text-align: center;
  color: var(--text-light);
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

@media (max-width: 768px) {
  .container {
    padding: 12px;
    align-items: flex-start;
    min-height: auto;
  }

  .content-wrap {
    max-width: 100%;
  }

  .main-layout {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .title {
    font-size: 20px;
    margin-bottom: 16px;
  }

  .upload-card {
    padding: 16px;
    margin-bottom: 16px;
  }

  .actions,
  .download-actions {
    flex-direction: column;
    gap: 8px;
  }

  .btn {
    width: 100%;
    justify-content: center;
    padding: 10px 14px;
  }

  .preview-table {
    font-size: 12px;
  }

  .preview-table th,
  .preview-table td {
    padding: 10px 8px;
  }

  .guide-card {
    padding: 16px;
    margin-top: 16px;
  }

  .inventory-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .inventory-header h2 {
    margin-bottom: 0;
  }

  .btn-refresh {
    width: 100%;
    text-align: center;
  }

  .inventory-table {
    font-size: 12px;
  }

  .inventory-table th,
  .inventory-table td {
    padding: 10px 8px;
  }
}
</style>