 const { contextBridge } = require('electron');

const BASE_URL = 'http://localhost:3000';

/* ================================
   FUNCIÓN GENÉRICA FETCH
================================ */
async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    if (response.status === 204) return null;

    return await response.json();

  } catch (error) {
    console.error('API ERROR:', error);
    throw error;
  }
}

/* ================================
   EXPONER API AL RENDERER
================================ */
contextBridge.exposeInMainWorld('tallerApp', {

  /* ---------- CLIENTES ---------- */

  getClientes: () =>
    apiRequest('/api/clientes'),

  createCliente: (data) =>
    apiRequest('/api/clientes', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  updateCliente: (id, data) =>
    apiRequest(`/api/clientes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  deleteCliente: (id) =>
    apiRequest(`/api/clientes/${id}`, {
      method: 'DELETE'
    }),

  /* ---------- VEHICULOS ---------- */

  getVehiculos: () =>
    apiRequest('/api/vehiculos'),

  createVehiculo: (data) =>
    apiRequest('/api/vehiculos', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  updateVehiculo: (id, data) =>
    apiRequest(`/api/vehiculos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  deleteVehiculo: (id) =>
    apiRequest(`/api/vehiculos/${id}`, {
      method: 'DELETE'
    }),

  /* ---------- ORDENES ---------- */

  getOrdenes: () =>
    apiRequest('/api/ordenes'),

  createOrden: (data) =>
    apiRequest('/api/ordenes', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  updateOrden: (id, data) =>
    apiRequest(`/api/ordenes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  deleteOrden: (id) =>
    apiRequest(`/api/ordenes/${id}`, {
      method: 'DELETE'
    }),

  /* ---------- REFACCIONES ---------- */

  getRefacciones: () =>
    apiRequest('/api/refacciones'),

  createRefaccion: (data) =>
    apiRequest('/api/refacciones', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  updateRefaccion: (id, data) =>
    apiRequest(`/api/refacciones/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  deleteRefaccion: (id) =>
    apiRequest(`/api/refacciones/${id}`, {
      method: 'DELETE'
    }),

  /* ---------- NOTIFICACIONES ---------- */

  showNotification: (message) => {
    if (Notification.isSupported()) {
      new Notification('🚗 Sistema Taller Mecánico', {
        body: message
      });
    } else {
      console.warn('Notificaciones no soportadas');
    }
  }

});



