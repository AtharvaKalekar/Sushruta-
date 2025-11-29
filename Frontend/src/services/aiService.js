import api from '../utils/api';

export const aiService = {
  /**
   * Get AI treatment advice based on symptoms/query
   * @param {string} query - User's question or symptoms
   * @param {Object} patientData - Optional patient data for context
   * @returns {Promise} AI response object
   */
  getTreatmentAdvice: async (query, patientData = null) => {
    try {
      const response = await api.post('/ai/consult', {
        symptom: query,
        patient: patientData // Send full patient context
      });
      // Backend returns { success, advice, sources }
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.error || error.response?.data?.message || 'Failed to get AI treatment advice'
      );
    }
  },

  /**
   * Get surge prediction data
   * @returns {Promise} Surge prediction data
   */
  getSurgePrediction: async () => {
    try {
      const response = await api.get('/admin/predict'); // Backend endpoint is /predict not /predict-surge
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.error || error.response?.data?.message || 'Failed to get surge prediction'
      );
    }
  },

  /**
   * Get Sentinel alerts (critical patients)
   * @returns {Promise} Array of critical patient alerts
   */
  getSentinelAlerts: async () => {
    try {
      const response = await api.get('/admin/alerts');
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.error || error.response?.data?.message || 'Failed to get Sentinel alerts'
      );
    }
  },

  /**
   * Use orchestrator for master chat (routes to appropriate service)
   * @param {string} query - User's question
   * @returns {Promise} Orchestrator response
   */
  useOrchestrator: async (query) => {
    try {
      const response = await api.post('/orchestrator/chat', {
        query: query,
      });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.error || error.response?.data?.message || 'Failed to get orchestrator response'
      );
    }
  },
};

