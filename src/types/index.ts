export interface Medicine {
  id?: number;
  barcode: string;
  name: string;
  description?: string;
}

export interface InventoryRequest {
  barcode: string;
  quantity: number;
  expirationDate: string; // Format: "YYYY-MM-DD"
}

export interface InventoryItem {
  id: number;
  medicine: Medicine;
  quantity: number;
  expirationDate: string;
  addedAt: string;
}