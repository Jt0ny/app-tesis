<template>
  <div class="container carga-produccion">
    <div class="content-wrap">
      <h1 class="title">Gestión de Producción (Rosas)</h1>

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

<script setup>
import { ref, onMounted } from 'vue';
import * as XLSX from 'xlsx';
import materiaPrimaClient from '../client/materiaPrimaClient';

const datosProcesados = ref([]);
const inventarioActual = ref([]);
const cargando = ref(false);
const cargandoInventario = ref(false);
const mensaje = ref({ tipo: '', texto: '' });

const mostrarMensaje = (tipo, texto, duracion = 5000) => {
  mensaje.value = { tipo, texto };
  if (duracion > 0) {
    setTimeout(() => {
      mensaje.value = { tipo: '', texto: '' };
    }, duracion);
  }
};

const cargarInventario = async () => {
  cargandoInventario.value = true;
  try {
    const datos = await materiaPrimaClient.obtenerMateriaPrima();
    inventarioActual.value = datos || [];
    mostrarMensaje('exito', `✓ Inventario cargado (${inventarioActual.value.length} variedades)`, 3000);
  } catch (error) {
    console.error('Error al cargar inventario:', error);
    mostrarMensaje('error', '❌ No se pudo cargar el inventario. Verifica que JSON Server esté activo.', 0);
  } finally {
    cargandoInventario.value = false;
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-CO', { year: 'numeric', month: '2-digit', day: '2-digit' });
  } catch (e) {
    return dateStr;
  }
};

onMounted(() => {
  cargarInventario();
});

const handleFileUpload = (event) => {
  const file = event.target.files[0];
  if (!file) return;

  // Advertencia si es .xls (antiguo)
  if (file.name.endsWith('.xls')) {
    console.warn('⚠️ Formato antiguo .xls detectado. Intentando lectura con opciones especiales...');
  }

  const reader = new FileReader();

  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result);

      // Opciones especiales para archivos .xls antiguos
      const workbook = XLSX.read(data, {
        type: 'array',
        cellFormula: false,
        cellStyles: false,
        defval: '',
        raw: false
      });

      console.log('=== INFORMACIÓN DEL ARCHIVO ===');
      console.log('Hojas disponibles:', workbook.SheetNames);

      // Intentamos con la primera hoja, pero también mostramos todas
      let firstSheetName = workbook.SheetNames[0];

      // Si hay una hoja llamada "Produccion" o similar, usarla
      const hojasAlternativas = workbook.SheetNames.filter(h =>
        h.toLowerCase().includes('prod') ||
        h.toLowerCase().includes('datos') ||
        h.toLowerCase().includes('rosa')
      );

      if (hojasAlternativas.length > 0) {
        firstSheetName = hojasAlternativas[0];
        console.log('Usando hoja alternativa:', firstSheetName);
      }

      const worksheet = workbook.Sheets[firstSheetName];
      console.log('Hoja seleccionada:', firstSheetName);
      console.log('Rango:', worksheet['!ref']);

      // Convertimos el Excel a JSON con múltiples intentos
      let jsonData = XLSX.utils.sheet_to_json(worksheet, {
        defval: '',
        blankrows: false,
        raw: false,
        dateNF: 'yyyy-mm-dd'
      });

      console.log('Total de filas leídas:', jsonData.length);

      if (jsonData.length > 0) {
        console.log('Primeras 3 filas:', jsonData.slice(0, 3));
        console.log('Columnas encontradas:', Object.keys(jsonData[0]));

        // Mostrar estructura para debugging
        console.log('Estructura de la primera fila:');
        Object.keys(jsonData[0]).forEach(col => {
          console.log(`  "${col}": ${typeof jsonData[0][col]} = "${jsonData[0][col]}"`);
        });
      }

      // Si no hay datos, intentar con header: 1 (valores sin procesar)
      if (jsonData.length === 0) {
        console.warn('No se encontraron datos. Intentando lectura sin headers...');
        const valoresRaw = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        console.log('Datos sin headers (formato array):', valoresRaw.slice(0, 5));

        if (valoresRaw.length > 1) {
          // Si hay datos, reconstruir manualmente
          const headers = valoresRaw[0];
          jsonData = valoresRaw.slice(1).map(row => {
            const obj = {};
            headers.forEach((header, idx) => {
              if (header) {
                obj[header] = row[idx] || '';
              }
            });
            return obj;
          });
          console.log('Datos reconstruidos:', jsonData.slice(0, 3));
        }
      }

      if (jsonData.length === 0) {
        mostrarMensaje('error', '❌ El archivo Excel está vacío o no tiene el formato correcto. Abre la consola (F12) para más detalles.');
        return;
      }

      // Procesamos para agrupar por variedad
      datosProcesados.value = procesarDatos(jsonData);

      if (datosProcesados.value.length === 0) {
        mostrarMensaje('error', '❌ No se encontraron datos válidos. Las columnas no coinciden. Verifica la consola (F12) para ver las columnas detectadas.');
        return;
      }

      mostrarMensaje('exito', `✓ Se cargaron ${datosProcesados.value.length} variedades correctamente`);
    } catch (error) {
      console.error('❌ Error al procesar Excel:', error);
      console.error('Stack:', error.stack);
      mostrarMensaje('error', `❌ Error al leer el archivo: ${error.message}`);
    }
  };

  reader.onerror = () => {
    console.error('❌ Error al leer el archivo');
    mostrarMensaje('error', '❌ Error al leer el archivo. Verifica que sea un Excel válido.');
  };

  reader.readAsArrayBuffer(file);
};

// Función auxiliar para encontrar una columna ignorando mayúsculas/minúsculas y espacios
const obtenerColumna = (fila, posiblesNombres) => {
  // Crear un mapa de claves normalizadas
  const mapaClaves = {};
  Object.keys(fila).forEach(key => {
    const keyNormalizado = key.toLowerCase().trim().replace(/\s+/g, '');
    mapaClaves[keyNormalizado] = fila[key];
  });

  // Buscar en los posibles nombres normalizados
  for (let nombre of posiblesNombres) {
    const nombreNormalizado = nombre.toLowerCase().trim().replace(/\s+/g, '');
    if (mapaClaves[nombreNormalizado] !== undefined && mapaClaves[nombreNormalizado] !== '') {
      return mapaClaves[nombreNormalizado];
    }
  }

  return null;
};

const procesarDatos = (data) => {
  console.log('🔄 Iniciando procesamiento de datos...');

  const resumen = data.reduce((acc, fila, indice) => {
    // Mostrar contenido de cada fila en la consola (primeras 3 filas)
    if (indice < 3) {
      console.log(`Fila ${indice + 1}:`, fila);
    }

    // Buscamos la columna de variedad (puede ser "Variety", "Variedad", etc.)
    const variedad = obtenerColumna(fila, ['variety', 'variedad', 'rose variety', 'tipo', 'nombre', 'name'])?.toString().trim();

    // Buscamos la columna de tallos (puede ser "Total Stems", "Tallos", etc.)
    const tallo = obtenerColumna(fila, ['total stems', 'tallos', 'stems', 'cantidad', 'total', 'count']);
    const tallos = parseInt(tallo) || 0;

    if (indice < 3) {
      console.log(`  → Variedad encontrada: "${variedad}"`);
      console.log(`  → Tallos encontrados: ${tallos}`);
    }

    // Solo agregamos si tenemos variedad y tallos válidos
    if (variedad && variedad.trim() && tallos > 0) {
      if (!acc[variedad]) {
        acc[variedad] = {
          variedad: variedad,
          cantidad_total: 0,
          fecha_ingreso: new Date().toISOString().split('T')[0]
        };
      }
      acc[variedad].cantidad_total += tallos;
    }
    return acc;
  }, {});

  const resultado = Object.values(resumen);
  console.log(`✓ Procesamiento completado: ${resultado.length} variedades únicas`);
  console.log('Resultado final:', resultado);
  return resultado;
};

const limpiarDatos = () => {
  datosProcesados.value = [];
  mensaje.value = { tipo: '', texto: '' };
};

const confirmarYSubir = async () => {
  cargando.value = true;
  try {
    let conteoExitoso = 0;

    for (const item of datosProcesados.value) {
      try {
        await materiaPrimaClient.cargarMateriaPrima(item);
        conteoExitoso++;
      } catch (error) {
        console.error('Error al guardar:', item, error);
      }
    }

    if (conteoExitoso === datosProcesados.value.length) {
      mostrarMensaje('exito', `✓ Se guardaron ${conteoExitoso} registros correctamente en el inventario`, 3000);
      datosProcesados.value = []; // Limpiamos la vista
    } else if (conteoExitoso > 0) {
      mostrarMensaje('error', `Se guardaron ${conteoExitoso} de ${datosProcesados.value.length} registros. Verifica la consola.`, 0);
    } else {
      mostrarMensaje('error', 'No se pudo guardar ningún registro. ¿Está JSON Server activo en puerto 3000?', 0);
    }
  } catch (error) {
    console.error('Error general:', error);
    mostrarMensaje('error', `Error: ${error.message || 'No se pudo conectar con el servidor'}`, 0);
  } finally {
    cargando.value = false;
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
}

.main-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  margin-top: 24px;
}

.main-layout.with-preview {
  grid-template-columns: 1fr 1fr;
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
}

.preview-table thead {
  background: var(--primary);
  color: white;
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
}

.inventory-table thead {
  background: var(--primary);
  color: white;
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