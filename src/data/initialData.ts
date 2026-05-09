import { MenuItem, InventoryItem, Staff, Settings } from '../store';

export const initialMenuItems: MenuItem[] = [
  // Breakfast Plates
  { id: '1', name: 'Steamed Sausages with Grits', category: 'Breakfast Plates', price: 10.99, availability: 'Available', inventoryItemId: 'f1' },
  { id: '2', name: 'Steamed Sausages with Rice', category: 'Breakfast Plates', price: 10.99, availability: 'Available', inventoryItemId: 'f1' },
  { id: '3', name: 'Steamed Mackerel with Grits', category: 'Breakfast Plates', price: 12.99, availability: 'Available', inventoryItemId: 'f5' },
  { id: '4', name: 'Steamed Mackerel with Rice', category: 'Breakfast Plates', price: 12.99, availability: 'Available', inventoryItemId: 'f5' },
  { id: '5', name: 'Tuna Salad with Grits', category: 'Breakfast Plates', price: 11.49, availability: 'Available', inventoryItemId: 'f6' },
  { id: '6', name: 'Tuna Salad with Rice', category: 'Breakfast Plates', price: 11.49, availability: 'Available', inventoryItemId: 'f6' },
  { id: '7', name: 'Sardine Salad with Grits', category: 'Breakfast Plates', price: 11.49, availability: 'Available', inventoryItemId: 'f7' },
  { id: '8', name: 'Sardine Salad with White Rice', category: 'Breakfast Plates', price: 11.49, availability: 'Available', inventoryItemId: 'f7' },
  { id: '9', name: 'Curry Chicken with Rice', category: 'Breakfast Plates', price: 14.99, availability: 'Available', inventoryItemId: 'f9' },
  { id: '10', name: 'Steamed Turkey with Rice', category: 'Breakfast Plates', price: 15.99, availability: 'Available', inventoryItemId: 'f10' },
  { id: '11', name: 'Steamed Salmon with Rice', category: 'Breakfast Plates', price: 18.99, availability: 'Available', inventoryItemId: 'f11' },
  { id: '12', name: 'Spaghetti Plate', category: 'Breakfast Plates', price: 9.99, availability: 'Available', inventoryItemId: 'f8' },
  
  // Sandwiches
  { id: '13', name: 'Ham Sandwich', category: 'Sandwiches', price: 6.99, availability: 'Available', inventoryItemId: 'f12' },
  { id: '14', name: 'Turkey Sandwich', category: 'Sandwiches', price: 7.99, availability: 'Available', inventoryItemId: 'f10' },
  { id: '15', name: 'Egg Sandwich', category: 'Sandwiches', price: 5.99, availability: 'Available', inventoryItemId: 'f13' },
  { id: '16', name: 'Ham & Egg Sandwich', category: 'Sandwiches', price: 8.49, availability: 'Available', inventoryItemId: 'f12' },
  { id: '17', name: 'Turkey & Egg Sandwich', category: 'Sandwiches', price: 9.49, availability: 'Available', inventoryItemId: 'f10' },
  
  // Sides / Add-ons
  { id: '18', name: 'Extra Grits', category: 'Sides / Add-ons', price: 3.00, availability: 'Available', inventoryItemId: 'f2' },
  { id: '19', name: 'Extra Rice', category: 'Sides / Add-ons', price: 3.00, availability: 'Available', inventoryItemId: 'f3' },
  { id: '20', name: 'Extra White Rice', category: 'Sides / Add-ons', price: 3.00, availability: 'Available', inventoryItemId: 'f4' },
  { id: '21', name: 'Extra Egg', category: 'Sides / Add-ons', price: 1.50, availability: 'Available', inventoryItemId: 'f13' },
  { id: '22', name: 'Extra Sausage', category: 'Sides / Add-ons', price: 2.50, availability: 'Available', inventoryItemId: 'f1' },
  { id: '23', name: 'Extra Turkey', category: 'Sides / Add-ons', price: 4.00, availability: 'Available', inventoryItemId: 'f10' },
  { id: '24', name: 'Extra Salmon', category: 'Sides / Add-ons', price: 6.00, availability: 'Available', inventoryItemId: 'f11' },
  { id: '25', name: 'Extra Mackerel', category: 'Sides / Add-ons', price: 5.00, availability: 'Available', inventoryItemId: 'f5' },
  
  // Drinks / Extras
  { id: '26', name: 'Cup Drink', category: 'Drinks / Extras', price: 2.50, availability: 'Available', inventoryItemId: 'i6' },
  { id: '27', name: 'Water', category: 'Drinks / Extras', price: 1.50, availability: 'Available' },
  { id: '28', name: 'Tea', category: 'Drinks / Extras', price: 2.00, availability: 'Available' },
  { id: '29', name: 'Coffee', category: 'Drinks / Extras', price: 2.50, availability: 'Available' },
  
  // Catering / Bulk Orders
  { id: '30', name: 'Small Catering Tray', category: 'Catering / Bulk Orders', price: 45.00, availability: 'Available' },
  { id: '31', name: 'Medium Catering Tray', category: 'Catering / Bulk Orders', price: 85.00, availability: 'Available' },
  { id: '32', name: 'Large Catering Tray', category: 'Catering / Bulk Orders', price: 150.00, availability: 'Available' },
  { id: '33', name: 'Custom Catering Order', category: 'Catering / Bulk Orders', price: 0.00, availability: 'Available' },
];

export const initialInventory: InventoryItem[] = [
  { id: 'i1', name: 'Large Plates', category: 'Packaging', stock: 500, lowStockLevel: 100, unit: 'pieces' },
  { id: 'i2', name: 'Small Plates', category: 'Packaging', stock: 500, lowStockLevel: 100, unit: 'pieces' },
  { id: 'i3', name: 'Forks', category: 'Utensils', stock: 1000, lowStockLevel: 200, unit: 'pieces' },
  { id: 'i4', name: 'Spoons', category: 'Utensils', stock: 1000, lowStockLevel: 200, unit: 'pieces' },
  { id: 'i5', name: 'Sugar', category: 'Ingredient', stock: 50, lowStockLevel: 10, unit: 'packs' },
  { id: 'i6', name: 'Cups', category: 'Packaging', stock: 400, lowStockLevel: 50, unit: 'pieces' },
  
  // Food stock
  { id: 'f1', name: 'Sausages', category: 'Ingredient', stock: 200, lowStockLevel: 50, unit: 'pieces' },
  { id: 'f2', name: 'Grits', category: 'Ingredient', stock: 100, lowStockLevel: 20, unit: 'lbs' },
  { id: 'f3', name: 'Rice', category: 'Ingredient', stock: 150, lowStockLevel: 30, unit: 'lbs' },
  { id: 'f4', name: 'White Rice', category: 'Ingredient', stock: 100, lowStockLevel: 20, unit: 'lbs' },
  { id: 'f5', name: 'Mackerel', category: 'Ingredient', stock: 80, lowStockLevel: 15, unit: 'pieces' },
  { id: 'f6', name: 'Tuna', category: 'Ingredient', stock: 60, lowStockLevel: 10, unit: 'cans' },
  { id: 'f7', name: 'Sardine', category: 'Ingredient', stock: 60, lowStockLevel: 10, unit: 'cans' },
  { id: 'f8', name: 'Spaghetti', category: 'Ingredient', stock: 40, lowStockLevel: 10, unit: 'lbs' },
  { id: 'f9', name: 'Curry Chicken', category: 'Ingredient', stock: 50, lowStockLevel: 10, unit: 'portions' },
  { id: 'f10', name: 'Turkey', category: 'Ingredient', stock: 40, lowStockLevel: 10, unit: 'portions' },
  { id: 'f11', name: 'Salmon', category: 'Ingredient', stock: 30, lowStockLevel: 5, unit: 'portions' },
  { id: 'f12', name: 'Ham', category: 'Ingredient', stock: 50, lowStockLevel: 10, unit: 'lbs' },
  { id: 'f13', name: 'Eggs', category: 'Ingredient', stock: 300, lowStockLevel: 60, unit: 'pieces' },
];

export const initialStaff: Staff[] = [
  { id: 's1', name: 'Admin User', role: 'Admin', pin: '1234' },
  { id: 's2', name: 'Cashier 1', role: 'Cashier', pin: '0000' },
];

export const initialSettings: Settings = {
  businessName: 'Peterise & Estherrose Kitchen and Catering Services',
  phone: '+1 (555) 123-4567',
  address: '123 Breakfast Lane, Food City, FC 12345',
  receiptFooterMessage1: 'Thank you for choosing Peterise & Estherrose Kitchen and Catering Services!',
  receiptFooterMessage2: 'Fresh breakfast, served with love.',
  currency: '$',
};
