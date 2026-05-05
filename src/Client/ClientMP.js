import axios from 'axios';

const API_URL = 'http://localhost:3000/materia_prima';


const obtenerMateriaPrima = async () => {
 try {
      const response = await axios.get(API_URL);
      return response.data;
    } catch (error) {
      console.error("Error al obtener inventario:", error);
      throw error;
    }
};


const cargarMateriaPrima = async (data) => {
  try {
      const response = await axios.post(API_URL, data);
      return response.data;
    } catch (error) {
      console.error("Error al guardar en el servidor:", error);
      throw error;
    }
};

const actualizarMateriaPrima = async (id, data) => {
  try {
    const response = await axios.put(`${API_URL}/${id}`, data);
    return response.data;
    } catch (error) {
        console.error("Error al actualizar en el servidor:", error);
        throw error;
    }
};


export const obtenerMateriaPrimaFachada = async () => {
    return await obtenerMateriaPrima();
};

export const cargarMateriaPrimaFachada = async (data) => {
    return await cargarMateriaPrima(data);
};  
export const actualizarMateriaPrimaFachada = async (id, data) => {
    return await actualizarMateriaPrima(id, data);
}
 