import api from './api';

// Get all vehicles
export const getVehicles = async (filters = {}) => {
  const params = new URLSearchParams(filters).toString();
  const response = await api.get(`/vehicles${params ? `?${params}` : ''}`);
  return response.data;
};

// Get single vehicle
export const getVehicle = async (id) => {
  const response = await api.get(`/vehicles/${id}`);
  return response.data;
};

// Get available vehicles for date range
export const getAvailableVehicles = async (startDateTime, endDateTime) => {
  const response = await api.get('/vehicles/available', {
    params: { startDateTime, endDateTime }
  });
  return response.data;
};

// Create vehicle (Admin)
export const createVehicle = async (vehicleData) => {
  const response = await api.post('/vehicles', vehicleData);
  return response.data;
};

// Update vehicle (Admin)
export const updateVehicle = async (id, vehicleData) => {
  const response = await api.put(`/vehicles/${id}`, vehicleData);
  return response.data;
};

// Delete vehicle (Admin)
export const deleteVehicle = async (id) => {
  const response = await api.delete(`/vehicles/${id}`);
  return response.data;
};
