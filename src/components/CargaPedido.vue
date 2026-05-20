<template>
    <div class="container carga-pedido">
        <div class="content-wrap">
            <h1 class="title">Carga de Pedidos (Ventas)</h1>

            <div v-if="mensaje.tipo === 'exito'" class="status status-success">
                {{ mensaje.texto }}
            </div>
            <div v-if="mensaje.tipo === 'error'" class="status status-error">
                {{ mensaje.texto }}
            </div>

            <div class="main-layout" :class="{ 'with-preview': datosProcesados.length > 0 }">
                <div class="left-panel">
                    <div class="upload-card">
                        <label class="input-label">Importar Reporte de Ventas (.xls / .xlsx)</label>
                        <input type="file" ref="fileInput" aria-label="Importar reporte de ventas"
                            @change="handleFileUploadVentas" accept=".xls, .xlsx" :disabled="cargando"
                            class="file-input" />
                        <p class="helper-text">Formatos soportados: .xls, .xlsx</p>
                    </div>

                    <div class="inventory-card">
                        <div class="inventory-header">
                            <h2>📦 Pedidos Actuales</h2>
                            <button @click="cargarPedidos" :disabled="cargandoPedidos" class="btn btn-refresh">
                                {{ cargandoPedidos ? '⟳ Cargando...' : '↻ Actualizar' }}
                            </button>
                        </div>

                        <div v-if="cargandoPedidos" class="loading-state">
                            <p>Cargando pedidos...</p>
                        </div>

                        <div v-else-if="pedidosActuales.length > 0" class="content-table">
                            <div class="inventory-info">
                                <p><strong>{{ pedidosActuales.length }}</strong> pedidos en curso</p>
                            </div>
                            <table class="inventory-table">
                                <thead>
                                    <tr>
                                        <th>Cliente</th>
                                        <th>Categoría</th>
                                        <th>Tallos</th>
                                        <th>Fecha</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="(item, index) in pedidosActuales" :key="index">
                                        <td class="variety">{{ item.cliente_facturacion }}</td>
                                        <td>{{ item.categoria }}</td>
                                        <td class="quantity">{{ item.stems }}</td>
                                        <td class="date">{{ formatDate(item.fecha_ingreso) }}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div v-else class="empty-state">
                            <p>📭 No hay datos en los pedidos </p>
                        </div>
                    </div>
                </div>

                <div v-if="datosProcesados.length > 0" class="right-panel">
                    <div class="preview-card">
                        <div class="preview-header">
                            <p><strong>{{ datosProcesados.length }}</strong> líneas de pedido encontradas</p>
                        </div>

                        <table class="preview-table">
                            <thead>
                                <tr>
                                    <th>Cliente (Bill)</th>
                                    <th>Destino (Ship)</th>
                                    <th>Categoría</th>
                                    <th>Tallos</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(item, index) in datosProcesados" :key="index">
                                    <td class="variety">{{ item.cliente_facturacion }}</td>
                                    <td>{{ item.cliente_envio }}</td>
                                    <td><strong>{{ item.categoria }}</strong></td>
                                    <td>{{ item.stems }}</td>
                                </tr>
                            </tbody>
                        </table>

                        <div class="actions">
                            <button @click="limpiarDatos" class="btn btn-secondary">Cancelar</button>
                            <button @click="confirmarYSubir" :disabled="cargando" class="btn btn-primary">
                                {{ cargando ? 'Guardando...' : 'Confirmar y Guardar Pedidos' }}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import PedidoClient from '../Client/PedidoClient';
import * as XLSX from 'xlsx';

export default {
    data() {
        return {
            datosProcesados: [],
            cargando: false,
            mensaje: { tipo: '', texto: '' },
            pedidosActuales: [],
            cargandoPedidos: false
        };
    },
    methods: {
        // ================= EXCEL (VENTAS) =================
        handleFileUploadVentas(event) {
            const file = event.target.files?.[0];
            if (!file) return;

            this.cargando = true;
            const reader = new FileReader();

            reader.onerror = (err) => {
                console.error('FileReader error', err);
                this.mostrarMensaje('error', '❌ Error leyendo archivo');
                this.cargando = false;
            };

            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const sheet = workbook.Sheets[workbook.SheetNames[0]];

                    const matrizDatos = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

                    if (!matrizDatos.length) {
                        this.mostrarMensaje('error', '❌ Archivo vacío');
                        return;
                    }

                    this.datosProcesados = this.procesarDatosVentas(matrizDatos);

                    if (!this.datosProcesados.length) {
                        this.mostrarMensaje('error', '❌ Datos inválidos o sin registros de tallos');
                        return;
                    }

                    this.mostrarMensaje(
                        'exito',
                        `✓ ${this.datosProcesados.length} líneas de pedido cargadas exitosamente`
                    );

                } catch (error) {
                    console.error(error);
                    this.mostrarMensaje('error', '❌ Error al leer Excel de ventas');
                } finally {
                    this.cargando = false;
                }
            };

            reader.readAsArrayBuffer(file);
        },

        // ================= PROCESAMIENTO DE VENTAS =================
        procesarDatosVentas(matriz) {
            const resultados = [];
            let filaCategorias = -1;
            let filaColumnas = -1;

            for (let i = 0; i < matriz.length; i++) {
                const fila = matriz[i];
                if (!Array.isArray(fila)) continue;
                const cellsUpper = fila.map(c => String(c || '').toUpperCase());
                if (cellsUpper.some(c => c.includes('BILL CUSTOMER')) && cellsUpper.some(c => c.includes('SHIP CUSTOMER'))) {
                    filaCategorias = i - 1;
                    filaColumnas = i;
                    break;
                }
            }

            if (filaCategorias === -1 || filaColumnas === -1) {
                console.error("❌ No se encontraron los encabezados de ventas.");
                return [];
            }

            const rowCategorias = matriz[filaCategorias];
            const rowSubColumnas = matriz[filaColumnas];

            const columnasStems = [];
            let categoriaActual = "";

            const startIndex = 3;
            for (let j = startIndex; j < rowCategorias.length; j++) {
                if (rowCategorias[j] && String(rowCategorias[j]).trim() !== "") {
                    categoriaActual = String(rowCategorias[j]).trim();
                }

                if (String(rowSubColumnas[j] || '').toUpperCase() === 'STEMS' && String(categoriaActual || '').toUpperCase() !== 'TOTALS') {
                    columnasStems.push({
                        categoria: categoriaActual,
                        indice: j
                    });
                }
            }

            for (let i = filaColumnas + 1; i < matriz.length; i++) {
                const fila = matriz[i];

                const billCustomer = String(fila[0] || '').trim();
                const shipCustomer = String(fila[2] || '').trim();

                if (!billCustomer || billCustomer === 'TOTALS' || billCustomer === 'BILL CUSTOMER') {
                    continue;
                }

                columnasStems.forEach(map => {
                    let stems = parseInt(String(fila[map.indice] || '0').replace(/\s+/g, ''), 10);
                    if (isNaN(stems)) stems = 0;

                    if (stems > 0) {
                        resultados.push({
                            cliente_facturacion: billCustomer,
                            cliente_envio: shipCustomer,
                            categoria: map.categoria,
                            stems: stems
                        });
                    }
                });
            }

            return resultados;
        },

        // ================= MÉTODOS DE APOYO (UI Y LÓGICA) =================
        mostrarMensaje(tipo, texto) {
            this.mensaje = { tipo, texto };
            setTimeout(() => {
                this.mensaje = { tipo: '', texto: '' };
            }, 5000);
        },

        limpiarDatos() {
            this.datosProcesados = [];
            this.mostrarMensaje('exito', 'Se limpió la tabla de vista previa.');
            try {
                if (this.$refs.fileInput) this.$refs.fileInput.value = '';
            } catch (e) {
                // no-op
            }
        },

        async confirmarYSubir() {
            if (!this.datosProcesados.length) return;
            this.cargando = true;
            try {
                // Guardar pedidos uno a uno (json-server espera POST por recurso)
                await Promise.all(
                    this.datosProcesados.map(item => PedidoClient.agregarPedido(item))
                );

                this.mostrarMensaje('exito', 'Pedidos guardados exitosamente en la base de datos.');
                this.limpiarDatos();
                await this.cargarPedidos(); // Refrescar la tabla izquierda
            } catch (error) {
                console.error(error);
                this.mostrarMensaje('error', 'Error al guardar los pedidos.');
            } finally {
                this.cargando = false;
            }
        },

        async cargarPedidos() {
            this.cargandoPedidos = true;
            try {
                // Traer pedidos desde backend
                this.pedidosActuales = await PedidoClient.obtenerPedidos();
            } catch (error) {
                console.error(error);
                this.mostrarMensaje('error', 'Error al obtener el inventario de pedidos.');
            } finally {
                this.cargandoPedidos = false;
            }
        },

        formatDate(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return '';
            return date.toLocaleDateString();
        }
    },
    mounted() {
        this.cargarPedidos();
    }
}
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

.title {
    color: var(--text-h);
    font-size: 28px;
    font-weight: 700;
    margin: 0 0 16px;
}

.status {
    border-radius: 10px;
    padding: 12px 14px;
    margin-bottom: 16px;
    font-weight: 600;
    font-size: 14px;
    display: flex;
    align-items: center;
    gap: 8px;
}

.status-success {
    background: var(--primary-bg);
    color: var(--primary-dark);
    border: 1px solid var(--primary-border);
}

.status-error {
    background: #fee2e2;
    color: var(--error);
    border: 1px solid #fca5a5;
}

.main-layout {
    display: grid;
    grid-template-columns: 1fr;
    gap: 20px;
    align-items: start;
}

.main-layout.with-preview {
    grid-template-columns: 360px 1fr;
}

.left-panel {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.right-panel {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.upload-card,
.inventory-card,
.preview-card {
    background: var(--bg);
    border-radius: 12px;
    box-shadow: var(--shadow);
    border: 1px solid var(--border-light);
    padding: 16px;
}

.upload-card {
    border: 2px dashed var(--primary-border);
}

.upload-card:hover {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.06);
}

.input-label {
    display: block;
    margin-bottom: 10px;
    color: var(--text-h);
    font-weight: 600;
}

.file-input {
    width: 100%;
    padding: 8px 0;
    color: var(--text);
    font-family: var(--sans);
}

.file-input::file-selector-button {
    margin-right: 12px;
    padding: 8px 14px;
    border-radius: 8px;
    border: none;
    background: var(--primary-bg);
    color: var(--primary-dark);
    font-weight: 600;
    cursor: pointer;
}

.helper-text {
    color: var(--text-light);
    font-size: 13px;
    margin-top: 8px;
}

.inventory-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
}

.btn {
    border: none;
    border-radius: 8px;
    padding: 10px 14px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
}

.btn-refresh {
    background: var(--text-light);
    color: white;
}

.btn-primary {
    background: var(--primary);
    color: white;
}

.btn-secondary {
    background: var(--text-light);
    color: white;
}

.btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.loading-state,
.empty-state {
    padding: 12px;
    color: var(--text);
}

.content-table {
    overflow: auto;
}

.inventory-table,
.preview-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
}

.inventory-table th,
.inventory-table td,
.preview-table th,
.preview-table td {
    padding: 12px 14px;
    border-bottom: 1px solid var(--border);
    text-align: left;
}

    .inventory-table thead th {
    background: var(--primary);
    color: white;
    font-weight: 600;
}

.variety {
    color: var(--text-h);
    font-weight: 600;
}

.quantity {
    text-align: right;
}

.date {
    color: var(--text-light);
    font-size: 13px;
}

.preview-header {
    background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
    border-bottom: 1px solid var(--primary-dark);
    color: white;
    padding: 12px 16px;
    font-weight: 600;
}

.preview-table thead {
    background: var(--primary);
    color: white;
}

.preview-table td {
    color: var(--text);
}

.preview-table tbody tr:hover {
    background: var(--bg-secondary);
}

.actions {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 12px;
}

.inventory-card {
    background: var(--bg);
    border-radius: 12px;
    box-shadow: var(--shadow);
    border: 1px solid var(--border-light);
    overflow: hidden;
}

.inventory-header {
    background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
    border-bottom: 1px solid var(--primary-dark);
    color: white;
    padding: 12px 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    border-top-left-radius: 12px;
    border-top-right-radius: 12px;
}

.inventory-header h2 {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
}

.btn-refresh {
    background: rgba(255, 255, 255, 0.2);
    color: white;
    padding: 8px 12px;
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.3);
    font-weight: 600;
}

.content-table {
    padding: 16px;
    overflow-y: auto;
    max-height: 400px;
}

.inventory-info {
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--border);
}

.inventory-info p {
    margin: 0;
    font-weight: 600;
    color: var(--text-h);
}

.inventory-table {
    display: table;
}

.inventory-table thead {
    background: var(--primary);
    color: white;
    display: table-header-group;
}

.inventory-table thead th:first-child {
    border-top-left-radius: 12px;
}

.inventory-table thead th:last-child {
    border-top-right-radius: 12px;
}

.inventory-table th {
    padding: 12px 14px;
    font-size: 12px;
    text-transform: uppercase;
    font-weight: 700;
}

.inventory-table td {
    padding: 12px 14px;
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
    padding: 24px;
    text-align: center;
    color: var(--text-light);
}


@media (max-width: 900px) {
    .main-layout {
        grid-template-columns: 1fr;
    }

    .right-panel {
        margin-top: 12px;
    }
}
</style>