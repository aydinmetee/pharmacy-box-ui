import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { InventoryItem, InventoryRequest, Medicine } from '../types';

const BASE_URL = 'http://192.168.1.123:8080/api';

// 1. Axios Instance oluşturuyoruz
const api = axios.create({
  baseURL: BASE_URL,
});

// 2. Her istekten önce çalışacak kod (Interceptor)
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('user_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- API Fonksiyonları ---

// Auth (Login/Register)
export const loginUser = async (data: any) => {
  const response = await api.post('/auth/login', data);
  return response.data;
};

export const registerUser = async (data: any) => {
  const response = await api.post('/auth/register', data);
  return response.data;
};

// İlaç & Envanter
export const fetchMedicineByBarcode = async (barcode: string): Promise<Medicine> => {
  const response = await api.get(`/medicines/${barcode}`);
  return response.data;
};

export const addInventoryItem = async (data: InventoryRequest): Promise<void> => {
  await api.post(`/inventory/add`, data);
};

export const fetchUserInventory = async (): Promise<InventoryItem[]> => {
  const response = await api.get(`/inventory/list`);
  return response.data;
};

export const deleteInventoryItem = async (id: number): Promise<void> => {
  await api.delete(`/inventory/${id}`);
};

export const decreaseInventoryQuantity = async (id: number): Promise<void> => {
  await api.put(`/inventory/${id}/decrease`);
};

export const requestNewMedicine = async (barcode: string, name: string): Promise<void> => {
  await api.post('/medicines/request-new', { barcode, name });
};