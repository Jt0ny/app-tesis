import axios from 'axios';

// La URL base apunta a tu JSON Server local
// El día que tengas la API real, solo cambias esta línea.
const API_URL = 'http://localhost:3000/materia_prima';

export default {
  /**
   * Obtiene todo el inventario actual.
   * Útil para que el Supervisor vea qué hay antes de cargar más.
   */
  async getAll() {
    try {
      const response = await axios.get(API_URL);
      return response.data;
    } catch (error) {
      console.error("Error al obtener inventario:", error);
      throw error;
    }
  },

  /**
   * Crea un nuevo registro de materia prima.
   * @param {Object} data - Objeto con nombre, cantidad y fecha.
   */
  async create(data) {
    try {
      // JSON Server asigna automáticamente un ID único si no lo envías
      const response = await axios.post(API_URL, data);
      return response.data;
    } catch (error) {
      console.error("Error al guardar en el servidor:", error);
      throw error;
    }
  }
};