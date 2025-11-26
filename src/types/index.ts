export interface Medicine {
  id?: number;
  barcode: string;
  name: string;
  description?: string;
  usageType?: string;
  price?: number;
}

export type UnitType = 'BOX' | 'PIECE';

export interface InventoryRequest {
  barcode: string;
  quantity: number;
  expirationDate: string;
  unitType: UnitType;
}

export interface InventoryItem {
  id: number;
  medicine: Medicine;
  quantity: number;
  expirationDate: string;
  createDate: string;
  unitType: 'BOX' | 'PIECE';
}