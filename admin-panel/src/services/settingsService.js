// use default axios instance from api.js
import api from './api'

export const fetchSettings = async () => {
  try {
    const res = await apiInstance.get('/api/settings');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch settings:', error);
    throw error;
  }
};

export const updateSettings = async (data) => {
  try {
    const res = await apiInstance.put('/api/settings', data);
    return res.data;
  } catch (error) {
    console.error('Failed to update settings:', error);
    throw error;
  }
};
