<template>
    <div class="container receta-page">
        <div class="content-wrap">
            <h1 class="title">Crear Receta</h1>

            <div v-if="mensaje.tipo === 'exito'" class="status status-success">
                {{ mensaje.texto }}
            </div>
            <div v-if="mensaje.tipo === 'error'" class="status status-error">
                {{ mensaje.texto }}
            </div>

            <form class="recipe-grid" @submit.prevent="guardarReceta">
                <section class="panel form-panel">
                    <h2>Datos de la receta</h2>

                    <label>Nombre de la receta</label>
                    <input v-model.trim="nuevaReceta.nombre" type="text" placeholder="Ej. Ramo Primavera" required />

                    <label>Instrucciones</label>
                    <textarea
                        v-model.trim="nuevaReceta.instrucciones"
                        rows="8"
                        placeholder="Describe el armado, orden y observaciones de la receta"
                        required
                    ></textarea>

                    <div class="resume-box">
                        <p><strong>{{ totalSeleccionados }}</strong> insumos seleccionados</p>
                        <p><strong>{{ materialesSeleccionados.length }}</strong> materiales y <strong>{{ materiaPrimaSeleccionada.length }}</strong> materias primas</p>
                    </div>

                    <button type="submit" class="btn-submit" :disabled="guardandoReceta">
                        {{ guardandoReceta ? 'Guardando...' : 'Guardar receta' }}
                    </button>
                </section>

                <div class="inventory-columns">
                    <section class="panel inventory-panel">
                        <div class="panel-header">
                            <div>
                                <h2>Materiales disponibles</h2>
                                <p>Selecciona los materiales que usarás en la receta.</p>
                            </div>
                            <button type="button" class="btn-refresh" @click="cargarMateriales" :disabled="cargandoMateriales">
                                {{ cargandoMateriales ? 'Cargando...' : 'Actualizar' }}
                            </button>
                        </div>

                        <div v-if="cargandoMateriales" class="empty-state">Cargando materiales...</div>
                        <div v-else-if="materiales.length" class="table-wrap">
                            <table class="selection-table">
                                <thead>
                                    <tr>
                                        <th>Sel.</th>
                                        <th>Nombre</th>
                                        <th>Disponible</th>
                                        <th>Cantidad a usar</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="item in materiales" :key="item.id">
                                        <td>
                                            <input
                                                type="checkbox"
                                                :checked="esSeleccionadoMaterial(item.id)"
                                                @change="alternarMaterial(item, $event.target.checked)"
                                            />
                                        </td>
                                        <td>
                                            <strong>{{ obtenerNombreMaterial(item) }}</strong>
                                            <div class="row-subtitle">{{ item.descripcion || 'Sin descripción' }}</div>
                                        </td>
                                        <td>{{ item.cantidad ?? 0 }}</td>
                                        <td>
                                            <input
                                                :value="getCantidadMaterial(item.id)"
                                                :disabled="!esSeleccionadoMaterial(item.id)"
                                                min="1"
                                                type="number"
                                                class="qty-input"
                                                @input="actualizarCantidadMaterial(item.id, $event.target.value)"
                                            />
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div v-else class="empty-state">No hay materiales registrados</div>
                    </section>

                    <section class="panel inventory-panel">
                        <div class="panel-header">
                            <div>
                                <h2>Materia prima disponible</h2>
                                <p>Selecciona la materia prima que formará parte de la receta.</p>
                            </div>
                            <button type="button" class="btn-refresh" @click="cargarMateriaPrima" :disabled="cargandoMateriaPrima">
                                {{ cargandoMateriaPrima ? 'Cargando...' : 'Actualizar' }}
                            </button>
                        </div>

                        <div v-if="cargandoMateriaPrima" class="empty-state">Cargando materia prima...</div>
                        <div v-else-if="materiaPrima.length" class="table-wrap">
                            <table class="selection-table">
                                <thead>
                                    <tr>
                                        <th>Sel.</th>
                                        <th>Variedad</th>
                                        <th>Disponible</th>
                                        <th>Cantidad a usar</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="item in materiaPrima" :key="item.id">
                                        <td>
                                            <input
                                                type="checkbox"
                                                :checked="esSeleccionadaMateriaPrima(item.id)"
                                                @change="alternarMateriaPrima(item, $event.target.checked)"
                                            />
                                        </td>
                                        <td>
                                            <strong>{{ obtenerNombreMateriaPrima(item) }}</strong>
                                            <div class="row-subtitle">Ingreso: {{ item.fecha_ingreso || '-' }}</div>
                                        </td>
                                        <td>{{ item.cantidad_total ?? 0 }}</td>
                                        <td>
                                            <input
                                                :value="getCantidadMateriaPrima(item.id)"
                                                :disabled="!esSeleccionadaMateriaPrima(item.id)"
                                                min="1"
                                                type="number"
                                                class="qty-input"
                                                @input="actualizarCantidadMateriaPrima(item.id, $event.target.value)"
                                            />
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div v-else class="empty-state">No hay materia prima registrada</div>
                    </section>
                </div>

                <section class="panel summary-panel">
                    <h2>Resumen de selección</h2>

                    <div v-if="!totalSeleccionados" class="empty-state">
                        Aún no has seleccionado materiales ni materia prima.
                    </div>

                    <div v-else class="summary-lists">
                        <div>
                            <h3>Materiales</h3>
                            <ul>
                                <li v-for="item in materialesSeleccionados" :key="item.id">
                                    {{ item.nombre }} - {{ item.cantidad }} unidad(es)
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h3>Materia prima</h3>
                            <ul>
                                <li v-for="item in materiaPrimaSeleccionada" :key="item.id">
                                    {{ item.nombre }} - {{ item.cantidad }} unidad(es)
                                </li>
                            </ul>
                        </div>
                    </div>
                </section>
            </form>
        </div>
    </div>
</template>

<script>
import MateriaPrimaClient from '../Client/MateriaPrimaClient';
import MaterialClient from '../Client/MaterialClient';
import RecetaClient from '../Client/RecetaClient';

export default {
    name: 'CrearReceta',

    data() {
        return {
            materiales: [],
            materiaPrima: [],
            materialesSeleccionados: [],
            materiaPrimaSeleccionada: [],
            cargandoMateriales: false,
            cargandoMateriaPrima: false,
            guardandoReceta: false,
            mensaje: {
                tipo: null,
                texto: ''
            },
            nuevaReceta: {
                nombre: '',
                instrucciones: ''
            }
        };
    },

    computed: {
        totalSeleccionados() {
            return this.materialesSeleccionados.length + this.materiaPrimaSeleccionada.length;
        }
    },

    mounted() {
        this.cargarMateriales();
        this.cargarMateriaPrima();
    },

    methods: {
        mostrarMensaje(tipo, texto, duracion = 4000) {
            this.mensaje = { tipo, texto };

            if (duracion > 0) {
                setTimeout(() => {
                    this.mensaje = { tipo: null, texto: '' };
                }, duracion);
            }
        },

        obtenerNombreMaterial(item) {
            return item.nombre || item.descripcion || 'Material sin nombre';
        },

        obtenerNombreMateriaPrima(item) {
            return item.variedad || item.nombre || 'Materia prima sin nombre';
        },

        async cargarMateriales() {
            this.cargandoMateriales = true;

            try {
                const data = await MaterialClient.obtenerMateriales();
                this.materiales = data ?? [];
            } catch (error) {
                console.error(error);
                this.mostrarMensaje('error', 'No se pudieron cargar los materiales');
            } finally {
                this.cargandoMateriales = false;
            }
        },

        async cargarMateriaPrima() {
            this.cargandoMateriaPrima = true;

            try {
                const data = await MateriaPrimaClient.obtenerMateriaPrima();
                this.materiaPrima = data ?? [];
            } catch (error) {
                console.error(error);
                this.mostrarMensaje('error', 'No se pudo cargar la materia prima');
            } finally {
                this.cargandoMateriaPrima = false;
            }
        },

        esSeleccionadoMaterial(id) {
            return this.materialesSeleccionados.some((item) => item.id === id);
        },

        esSeleccionadaMateriaPrima(id) {
            return this.materiaPrimaSeleccionada.some((item) => item.id === id);
        },

        getCantidadMaterial(id) {
            const item = this.materialesSeleccionados.find((registro) => registro.id === id);
            return item ? item.cantidad : 1;
        },

        getCantidadMateriaPrima(id) {
            const item = this.materiaPrimaSeleccionada.find((registro) => registro.id === id);
            return item ? item.cantidad : 1;
        },

        alternarMaterial(item, seleccionado) {
            const nombre = this.obtenerNombreMaterial(item);

            if (seleccionado) {
                if (!this.esSeleccionadoMaterial(item.id)) {
                    this.materialesSeleccionados.push({
                        id: item.id,
                        nombre,
                        disponible: Number(item.cantidad) || 0,
                        cantidad: 1
                    });
                }
                return;
            }

            this.materialesSeleccionados = this.materialesSeleccionados.filter((registro) => registro.id !== item.id);
        },

        alternarMateriaPrima(item, seleccionado) {
            const nombre = this.obtenerNombreMateriaPrima(item);

            if (seleccionado) {
                if (!this.esSeleccionadaMateriaPrima(item.id)) {
                    this.materiaPrimaSeleccionada.push({
                        id: item.id,
                        nombre,
                        disponible: Number(item.cantidad_total) || 0,
                        cantidad: 1
                    });
                }
                return;
            }

            this.materiaPrimaSeleccionada = this.materiaPrimaSeleccionada.filter((registro) => registro.id !== item.id);
        },

        actualizarCantidadMaterial(id, valor) {
            const cantidad = Number(valor) || 1;
            const item = this.materialesSeleccionados.find((registro) => registro.id === id);

            if (item) {
                item.cantidad = cantidad > 0 ? cantidad : 1;
            }
        },

        actualizarCantidadMateriaPrima(id, valor) {
            const cantidad = Number(valor) || 1;
            const item = this.materiaPrimaSeleccionada.find((registro) => registro.id === id);

            if (item) {
                item.cantidad = cantidad > 0 ? cantidad : 1;
            }
        },

        resetearFormulario() {
            this.nuevaReceta = {
                nombre: '',
                instrucciones: ''
            };
            this.materialesSeleccionados = [];
            this.materiaPrimaSeleccionada = [];
        },

        validarSeleccion() {
            if (!this.nuevaReceta.nombre || !this.nuevaReceta.instrucciones) {
                this.mostrarMensaje('error', 'Completa el nombre y las instrucciones');
                return false;
            }

            if (!this.totalSeleccionados) {
                this.mostrarMensaje('error', 'Selecciona al menos un material o materia prima');
                return false;
            }

            return true;
        },

        async guardarReceta() {
            if (!this.validarSeleccion()) {
                return;
            }

            this.guardandoReceta = true;

            try {
                const payload = {
                    nombre: this.nuevaReceta.nombre.trim(),
                    instrucciones: this.nuevaReceta.instrucciones.trim(),
                    materiales: this.materialesSeleccionados.map((item) => ({
                        id: item.id,
                        nombre: item.nombre,
                        cantidad: item.cantidad,
                        disponible: item.disponible,
                        tipo: 'material'
                    })),
                    materia_prima: this.materiaPrimaSeleccionada.map((item) => ({
                        id: item.id,
                        nombre: item.nombre,
                        cantidad: item.cantidad,
                        disponible: item.disponible,
                        tipo: 'materia_prima'
                    })),
                    total_items: this.totalSeleccionados,
                    fecha_creacion: new Date().toISOString()
                };

                await RecetaClient.agregarReceta(payload);

                this.resetearFormulario();
                this.mostrarMensaje('exito', 'Receta guardada correctamente');
            } catch (error) {
                console.error(error);
                this.mostrarMensaje('error', 'No se pudo guardar la receta');
            } finally {
                this.guardandoReceta = false;
            }
        }
    }
};
</script>

<style scoped>
.container {
    display: flex;
    justify-content: center;
    padding: 24px;
    background: linear-gradient(180deg, #f5f6fa 0%, #eef6f0 100%);
}

.content-wrap {
    width: 100%;
    max-width: 1240px;
}

.title {
    margin-bottom: 18px;
}

.recipe-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 18px;
}

.panel {
    background: white;
    border-radius: 14px;
    padding: 20px;
    box-shadow: var(--shadow-sm);
}

.form-panel {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.form-panel input,
.form-panel textarea,
.qty-input {
    width: 100%;
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 10px 12px;
    font: inherit;
    color: var(--text-h);
    background: #fff;
}

.form-panel textarea {
    resize: vertical;
    min-height: 140px;
}

.resume-box {
    display: grid;
    gap: 6px;
    padding: 12px 14px;
    border-radius: 10px;
    background: #f8faf8;
    border: 1px solid var(--border-light);
}

.btn-submit,
.btn-refresh {
    border: none;
    border-radius: 10px;
    padding: 11px 16px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}

.btn-submit {
    color: white;
    background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
}

.btn-refresh {
    color: var(--primary-dark);
    background: var(--primary-bg);
}

.btn-submit:hover,
.btn-refresh:hover {
    transform: translateY(-1px);
    box-shadow: var(--shadow-sm);
}

.btn-submit:disabled,
.btn-refresh:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    transform: none;
}

.panel-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
}

.panel-header p {
    color: var(--text-light);
    margin-top: 4px;
}

.table-wrap {
    overflow-x: auto;
    overflow-y: auto;
    max-height: 400px;
    border-radius: 8px;
}

.selection-table {
    width: 100%;
    border-collapse: collapse;
}

.selection-table th,
.selection-table td {
    padding: 12px 10px;
    text-align: left;
    border-bottom: 1px solid var(--border-light);
    vertical-align: top;
}

.selection-table th {
    color: var(--text-light);
    font-weight: 600;
    font-size: 14px;
}

.row-subtitle {
    margin-top: 4px;
    font-size: 13px;
    color: var(--text-light);
}

.qty-input {
    max-width: 120px;
}

.empty-state {
    padding: 18px 14px;
    border-radius: 10px;
    color: var(--text-light);
    background: #f8faf8;
    border: 1px dashed var(--border);
}

.summary-panel h2 {
    margin-bottom: 10px;
}

.summary-lists {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
}

.summary-lists h3 {
    margin: 0 0 10px;
    color: var(--text-h);
    font-size: 18px;
}

.summary-lists ul {
    margin: 0;
    padding-left: 18px;
    color: var(--text);
}

.status {
    margin-bottom: 16px;
}

.inventory-columns {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
}


@media (max-width: 900px) {
    .summary-lists {
        grid-template-columns: 1fr;
    }

    .panel-header {
        flex-direction: column;
    }
}
</style>