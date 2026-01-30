import React, { createContext, useContext } from 'react';
import * as dataService from '../services/dataService';
import * as recommendService from '../services/recommendService';

// Create a context that provides the service functions
const ServicesContext = createContext(null);

export function ServicesProvider({ children }) {
  const services = {
    loadAptitude: dataService.loadAptitude,
    loadCareers: dataService.loadCareers,
    loadInterests: dataService.loadInterests,
    recommendCareers: recommendService.recommendCareers,
    getQuestions: dataService.getQuestions,
    evaluateAssessment: dataService.evaluateAssessment,
  };

  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}

export function useServices() {
  const ctx = useContext(ServicesContext);
  if (!ctx) throw new Error('useServices must be used within ServicesProvider');
  return ctx;
}