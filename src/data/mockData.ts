import { Product, StockMovement, AuditLog, Notification } from './types';

export const mockProducts: Product[] = [
  {
    id: '1', name: 'BYD Song Plus Battery Module', partNumber: 'BYD-BM-SP-001',
    brand: 'BYD', compatibleModels: ['Song Plus'], category: 'Battery Module',
    condition: 'New', quantity: 12, minLevel: 5, price: 185000, storageLocation: 'Shelf A1',
    status: 'In Stock', dateAdded: '2024-11-15', lastUpdated: '2025-03-28',
  },
  {
    id: '2', name: 'Toyota bZ4x Inverter Unit', partNumber: 'TYT-INV-BZ4-002',
    brand: 'Toyota', compatibleModels: ['bZ4x'], category: 'Inverter',
    condition: 'New', quantity: 5, minLevel: 0, price: 92000, storageLocation: 'Rack B2',
    status: 'In Stock', dateAdded: '2024-12-01', lastUpdated: '2025-03-20',
  },
  {
    id: '3', name: 'Volkswagen ID.4 Charging Port', partNumber: 'VW-CP-ID4-003',
    brand: 'Volkswagen', compatibleModels: ['ID.4'], category: 'Charging Port',
    condition: 'New', quantity: 3, minLevel: 5, price: 28500, storageLocation: 'Shelf C3',
    status: 'Low', dateAdded: '2025-01-10', lastUpdated: '2025-04-01',
  },
  {
    id: '4', name: 'BYD Yuan Plus / Song Plus Cooling Pump', partNumber: 'BYD-CP-YP-004',
    brand: 'BYD', compatibleModels: ['Yuan Plus', 'Song Plus'], category: 'Battery Cooling System',
    condition: 'New', quantity: 8, minLevel: 0, price: 15200, storageLocation: 'Box D1',
    status: 'In Stock', dateAdded: '2025-01-20', lastUpdated: '2025-03-15',
  },
  {
    id: '5', name: 'Volkswagen ID.6 Drive Motor Assembly', partNumber: 'VW-DM-ID6-005',
    brand: 'Volkswagen', compatibleModels: ['ID.6'], category: 'Electric Motor',
    condition: 'Refurbished', quantity: 2, minLevel: 3, price: 245000, storageLocation: 'Rack A4',
    status: 'Low', dateAdded: '2024-10-05', lastUpdated: '2025-02-18',
  },
  {
    id: '6', name: 'BYD e2 DC-DC Converter', partNumber: 'BYD-DC-E2-006',
    brand: 'BYD', compatibleModels: ['e2'], category: 'DC-DC Converter',
    condition: 'New', quantity: 0, minLevel: 2, price: 67000, storageLocation: 'Shelf B5',
    status: 'Out of Stock', dateAdded: '2024-09-12', lastUpdated: '2025-01-05',
  },
  {
    id: '7', name: 'Toyota bZ3x Onboard Charger', partNumber: 'TYT-OC-BZ3-007',
    brand: 'Toyota', compatibleModels: ['bZ3x'], category: 'Onboard Charger',
    condition: 'New', quantity: 6, minLevel: 0, price: 54000, storageLocation: 'Rack C1',
    status: 'In Stock', dateAdded: '2025-02-14', lastUpdated: '2025-03-30',
  },
  {
    id: '8', name: 'Volkswagen ID.4 / ID.6 Wiring Harness', partNumber: 'VW-WH-ID-008',
    brand: 'Volkswagen', compatibleModels: ['ID.4', 'ID.6'], category: 'Wiring Harness',
    condition: 'New', quantity: 15, minLevel: 0, price: 38000, storageLocation: 'Box E2',
    status: 'In Stock', dateAdded: '2025-03-01', lastUpdated: '2025-04-02',
  },
  {
    id: '9', name: 'BYD Yuan Up Battery Pack', partNumber: 'BYD-BP-YU-009',
    brand: 'BYD', compatibleModels: ['Yuan Up'], category: 'Battery Pack',
    condition: 'Used', quantity: 1, minLevel: 2, price: 520000, storageLocation: 'Rack A1',
    status: 'Low', dateAdded: '2024-08-20', lastUpdated: '2024-12-10',
  },
  {
    id: '10', name: 'Volkswagen ID.6 HVAC Compressor', partNumber: 'VW-HVAC-ID6-010',
    brand: 'Volkswagen', compatibleModels: ['ID.6'], category: 'HVAC',
    condition: 'New', quantity: 4, minLevel: 0, price: 42000, storageLocation: 'Shelf D4',
    status: 'In Stock', dateAdded: '2025-02-28', lastUpdated: '2025-03-25',
  },
  {
    id: '11', name: 'BYD Seagull Brake Caliper Set', partNumber: 'BYD-BC-SG-011',
    brand: 'BYD', compatibleModels: ['Seagull'], category: 'Brake System',
    condition: 'Refurbished', quantity: 0, minLevel: 1, price: 32000, storageLocation: 'Shelf E1',
    status: 'Out of Stock', dateAdded: '2024-07-15', lastUpdated: '2024-10-20',
  },
  {
    id: '12', name: 'BYD Yuan Plus Thermal Management Module', partNumber: 'BYD-TM-YP-012',
    brand: 'BYD', compatibleModels: ['Yuan Plus'], category: 'Thermal Management System',
    condition: 'New', quantity: 7, minLevel: 0, price: 73000, storageLocation: 'Rack B4',
    status: 'In Stock', dateAdded: '2025-03-10', lastUpdated: '2025-04-03',
  },
  {
    id: '13', name: 'Toyota bZ4x / bZ3x Power Electronics Unit', partNumber: 'TYT-PE-BZ-013',
    brand: 'Toyota', compatibleModels: ['bZ4x', 'bZ3x'], category: 'Power Electronics',
    condition: 'New', quantity: 2, minLevel: 5, price: 156000, storageLocation: 'Rack A2',
    status: 'Low', dateAdded: '2025-01-25', lastUpdated: '2025-03-18',
  },
  {
    id: '14', name: 'BYD Seagull / e2 Temperature Sensor Kit', partNumber: 'BYD-TS-SG-014',
    brand: 'BYD', compatibleModels: ['Seagull', 'e2'], category: 'Sensors',
    condition: 'New', quantity: 25, minLevel: 0, price: 4500, storageLocation: 'Box G1',
    status: 'In Stock', dateAdded: '2025-03-20', lastUpdated: '2025-04-04',
  },
  {
    id: '15', name: 'Toyota bZ3x ECU Module', partNumber: 'TYT-ECU-BZ3-015',
    brand: 'Toyota', compatibleModels: ['bZ3x', 'bZ4x'], category: 'Control Units (ECU)',
    condition: 'New', quantity: 3, minLevel: 5, price: 89000, storageLocation: 'Rack D2',
    status: 'Low', dateAdded: '2024-11-28', lastUpdated: '2025-02-14',
  },
  {
    id: '16', name: 'BYD Yuan Up Regenerative Brake Unit', partNumber: 'BYD-RB-YU-016',
    brand: 'BYD', compatibleModels: ['Yuan Up'], category: 'Regenerative Braking System',
    condition: 'Used', quantity: 4, minLevel: 0, price: 62000, storageLocation: 'Shelf A3',
    status: 'In Stock', dateAdded: '2024-12-15', lastUpdated: '2025-03-22',
  },
  {
    id: '17', name: 'Volkswagen ID.4 Interior Display Panel', partNumber: 'VW-IDP-ID4-017',
    brand: 'Volkswagen', compatibleModels: ['ID.4'], category: 'Interior Electronics',
    condition: 'New', quantity: 0, minLevel: 1, price: 115000, storageLocation: 'Box H1',
    status: 'Out of Stock', dateAdded: '2025-01-08', lastUpdated: '2025-03-01',
  },
];

export const mockStockMovements: StockMovement[] = [
  { id: 'sm1', productId: '1', type: 'add', quantity: 5, date: '2025-03-28', user: 'Admin', note: 'New shipment received' },
  { id: 'sm2', productId: '1', type: 'remove', quantity: 2, date: '2025-03-15', user: 'Admin', note: 'Sold to customer' },
  { id: 'sm3', productId: '3', type: 'remove', quantity: 3, date: '2025-04-01', user: 'Admin', note: 'Customer order' },
  { id: 'sm4', productId: '5', type: 'add', quantity: 2, date: '2025-02-18', user: 'Admin', note: 'Refurbished units added' },
  { id: 'sm5', productId: '6', type: 'remove', quantity: 4, date: '2025-01-05', user: 'Admin', note: 'Bulk order fulfilled' },
  { id: 'sm6', productId: '12', type: 'add', quantity: 7, date: '2025-04-03', user: 'Admin', note: 'Restocked' },
];

export const mockAuditLogs: AuditLog[] = [
  { id: 'al1', productId: '1', action: 'Product Added', user: 'Admin', timestamp: '2024-11-15T09:00:00Z' },
  { id: 'al2', productId: '1', action: 'Stock Updated', field: 'quantity', oldValue: '9', newValue: '14', user: 'Admin', timestamp: '2025-03-28T10:30:00Z' },
  { id: 'al3', productId: '1', action: 'Price Updated', field: 'price', oldValue: '175000', newValue: '185000', user: 'Admin', timestamp: '2025-03-20T14:00:00Z' },
  { id: 'al4', productId: '3', action: 'Stock Updated', field: 'quantity', oldValue: '6', newValue: '3', user: 'Admin', timestamp: '2025-04-01T11:00:00Z' },
  { id: 'al5', productId: '6', action: 'Stock Depleted', user: 'Admin', timestamp: '2025-01-05T16:00:00Z' },
];

export const mockNotifications: Notification[] = [
  { id: 'n1', type: 'out_of_stock', message: 'BYD e2 DC-DC Converter is out of stock', productId: '6', read: false, timestamp: '2025-04-04T08:00:00Z' },
  { id: 'n2', type: 'out_of_stock', message: 'BYD Seagull Brake Caliper Set is out of stock', productId: '11', read: false, timestamp: '2025-04-03T14:00:00Z' },
  { id: 'n3', type: 'out_of_stock', message: 'Volkswagen ID.4 Interior Display Panel is out of stock', productId: '17', read: false, timestamp: '2025-04-03T10:00:00Z' },
  { id: 'n4', type: 'low_stock', message: 'Volkswagen ID.4 Charging Port stock is low (3 units)', productId: '3', read: false, timestamp: '2025-04-02T09:00:00Z' },
  { id: 'n5', type: 'low_stock', message: 'Volkswagen ID.6 Drive Motor Assembly stock is low (2 units)', productId: '5', read: true, timestamp: '2025-04-01T11:00:00Z' },
  { id: 'n6', type: 'low_stock', message: 'Toyota bZ4x / bZ3x Power Electronics Unit is low (2 units)', productId: '13', read: true, timestamp: '2025-03-30T08:00:00Z' },
  { id: 'n7', type: 'new_product', message: 'BYD Yuan Plus Thermal Management Module added', productId: '12', read: true, timestamp: '2025-03-10T09:00:00Z' },
];
