export type Condition = 'New' | 'Used' | 'Refurbished';
export type StockStatus = 'In Stock' | 'Low' | 'Out of Stock';

export interface Product {
  _id: string;
  name: string;
  partNumber: string;
  brand: string;
  compatibleModels: string[];
  category: string;
  condition: Condition;
  quantity: number;
  /** Alert when quantity falls below this (0 = no minimum alert). */
  minLevel: number;
  costPrice: number;
  sellPrice: number;
  storageLocation: string;
  status: StockStatus;
  image?: string;
  dateAdded: string;
  lastUpdated: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface StockMovement {
  _id: string;
  productId: string;
  type: 'add' | 'remove';
  quantity: number;
  date: string;
  user: string;
  note?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuditLog {
  _id: string;
  productId: string;
  action: string;
  field?: string;
  oldValue?: string;
  newValue?: string;
  user: string;
  timestamp: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Notification {
  _id: string;
  type: 'low_stock' | 'out_of_stock' | 'new_product' | 'below_min_level';
  message: string;
  productId: string;
  read: boolean;
  timestamp: string;
  createdAt?: string;
  updatedAt?: string;
}

export const BRANDS = ['BYD', 'Toyota', 'Volkswagen'] as const;

export const MODELS: Record<string, string[]> = {
  BYD: ['Seagull', 'e2', 'Yuan Up', 'Yuan Plus', 'Song Plus'],
  Toyota: ['bZ4x', 'bZ3x'],
  Volkswagen: ['ID.4', 'ID.6'],
};

export const CATEGORIES = [
  'Battery Pack',
  'Battery Module',
  'Battery Cooling System',
  'Electric Motor',
  'Inverter',
  'DC-DC Converter',
  'Onboard Charger',
  'Charging Port',
  'Regenerative Braking System',
  'Thermal Management System',
  'Power Electronics',
  'Wiring Harness',
  'Sensors',
  'Control Units (ECU)',
  'Suspension',
  'Brake System',
  'HVAC',
  'Interior Electronics',
  'Exterior Parts',
  'Tires & Wheels',
  'Other',
];

export const CONDITIONS: Condition[] = ['New', 'Used', 'Refurbished'];
export const STOCK_STATUSES: StockStatus[] = ['In Stock', 'Low', 'Out of Stock'];
