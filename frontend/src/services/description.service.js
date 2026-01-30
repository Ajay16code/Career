// AI Description Service - Fetch AI-generated descriptions for features
const API_BASE = 'http://localhost:5000/api/descriptions';

export const descriptionService = {
  // Get description for a specific feature
  getFeatureDescription: async (feature) => {
    try {
      const response = await fetch(`${API_BASE}/feature?feature=${feature}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch description: ${response.statusText}`);
      }
      const data = await response.json();
      return data.description;
    } catch (error) {
      console.error('Error fetching feature description:', error);
      return null;
    }
  },

  // Get all descriptions at once
  getAllDescriptions: async () => {
    try {
      const response = await fetch(`${API_BASE}/all`);
      if (!response.ok) {
        throw new Error(`Failed to fetch descriptions: ${response.statusText}`);
      }
      const data = await response.json();
      return data.descriptions;
    } catch (error) {
      console.error('Error fetching all descriptions:', error);
      return null;
    }
  }
};

export default descriptionService;
