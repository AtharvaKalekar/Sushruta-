import api from '../utils/api';

export const patientService = {
  /**
   * Get all patients
   * @returns {Promise} Array of patient objects
   */
  getAllPatients: async () => {
    try {
      const response = await api.get('/patients');
      // Backend returns { success: true, data: [...] }
      return response.data.data || response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || 'Failed to fetch patients'
      );
    }
  },

  /**
   * Get patient by ID
   * @param {string|number} id - Patient ID
   * @returns {Promise} Patient object
   */
  getPatientById: async (id) => {
    try {
      const response = await api.get(`/patients/${id}`);
      // Backend returns { success: true, data: {...} }
      return response.data.data || response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || `Failed to fetch patient with ID ${id}`
      );
    }
  },
};

