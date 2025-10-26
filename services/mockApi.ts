import type { Product, Supplier, Purchase, Sale } from '../types';
import { ProductCategory } from '../types';

// Mock Data
let mockProducts: Product[] = [
  { id: 'p1', name: 'ক্যালকুলেটর আইসি ৮-ডিজিট', category: ProductCategory.CalculatorParts, stock: 150, purchasePrice: 50, sellingPrice: 80 },
  { id: 'p2', name: 'ক্যালকুলেটর ডিসপ্লে ১২-ডিজিট', category: ProductCategory.CalculatorParts, stock: 120, purchasePrice: 120, sellingPrice: 180 },
  { id: 'p3', name: 'ক্যালকুলেটরের জন্য সোলার প্যানেল', category: ProductCategory.CalculatorParts, stock: 200, purchasePrice: 30, sellingPrice: 50 },
  { id: 'p4', name: 'এ৪ পেপার রিম', category: ProductCategory.Stationery, stock: 300, purchasePrice: 250, sellingPrice: 350 },
  { id: 'p5', name: 'জেল পেন (কালো)', category: ProductCategory.Stationery, stock: 500, purchasePrice: 5, sellingPrice: 10 },
  { id: 'p6', name: 'স্ট্যাপলার মেশিন', category: ProductCategory.Stationery, stock: 80, purchasePrice: 80, sellingPrice: 120 },
];

let mockSuppliers: Supplier[] = [
  { id: 's1', name: 'শেনজেন টেক পার্টস', contact: 'sales@sztech.cn' },
  { id: 's2', name: 'ঢাকা স্টেশনারি সাপ্লাই', contact: '01700000000' },
];

let mockPurchases: Purchase[] = [
  { id: 'pch1', productId: 'p1', supplierId: 's1', quantity: 100, totalCost: 5000, date: '2023-10-01' },
  { id: 'pch2', productId: 'p4', supplierId: 's2', quantity: 200, totalCost: 50000, date: '2023-10-05' },
];

let mockSales: Sale[] = [
  { id: 'sl1', productId: 'p1', customerName: 'করিম স্টোর', quantity: 10, totalPrice: 800, date: '2023-10-15' },
  { id: 'sl2', productId: 'p5', customerName: 'রহিম ট্রেডার্স', quantity: 50, totalPrice: 500, date: '2023-10-16' },
  { id: 'sl3', productId: 'p4', customerName: 'খুচরা ক্রেতা', quantity: 5, totalPrice: 1750, date: '2023-11-02' },
  { id: 'sl4', productId: 'p2', customerName: 'করিম স্টোর', quantity: 2, totalPrice: 360, date: '2023-11-05' },
];

// Helper to simulate network delay
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

// --- API Functions ---

// Products
export const getProducts = async (): Promise<Product[]> => {
  await delay(200);
  return [...mockProducts];
};

export const addProduct = async (productData: Omit<Product, 'id'>): Promise<Product> => {
  await delay(200);
  const newProduct: Product = { ...productData, id: `p${Date.now()}` };
  mockProducts.push(newProduct);
  return newProduct;
};

export const updateProduct = async (productData: Product): Promise<Product> => {
  await delay(200);
  mockProducts = mockProducts.map(p => p.id === productData.id ? productData : p);
  return productData;
};

export const deleteProduct = async (productId: string): Promise<{ id: string }> => {
  await delay(200);
  mockProducts = mockProducts.filter(p => p.id !== productId);
  return { id: productId };
};


// Suppliers
export const getSuppliers = async (): Promise<Supplier[]> => {
    await delay(200);
    return [...mockSuppliers];
};

// Sales
export const getSales = async (): Promise<Sale[]> => {
  await delay(200);
  return [...mockSales];
};

export const addSale = async (saleData: Omit<Sale, 'id' | 'totalPrice'>): Promise<Sale> => {
  await delay(200);
  const product = mockProducts.find(p => p.id === saleData.productId);
  if (!product) throw new Error('পণ্যটি খুঁজে পাওয়া যায়নি');
  if (product.stock < saleData.quantity) throw new Error('পর্যাপ্ত স্টক নেই');

  product.stock -= saleData.quantity; // Auto stock update
  const newSale: Sale = { 
    ...saleData, 
    id: `sl${Date.now()}`,
    totalPrice: product.sellingPrice * saleData.quantity,
  };
  mockSales.push(newSale);
  return newSale;
};


// Purchases
export const getPurchases = async (): Promise<Purchase[]> => {
  await delay(200);
  return [...mockPurchases];
};

export const addPurchase = async (purchaseData: Omit<Purchase, 'id' | 'totalCost'>): Promise<Purchase> => {
    await delay(200);
    const product = mockProducts.find(p => p.id === purchaseData.productId);
    if (!product) throw new Error('পণ্যটি খুঁজে পাওয়া যায়নি');
    
    product.stock += purchaseData.quantity;
    const newPurchase: Purchase = {
        ...purchaseData,
        id: `pch${Date.now()}`,
        totalCost: product.purchasePrice * purchaseData.quantity
    };
    mockPurchases.push(newPurchase);
    return newPurchase;
};

// Reports Data
export const getDashboardData = async () => {
  await delay(300);
  
  const totalSales = mockSales.reduce((sum, sale) => sum + sale.totalPrice, 0);
  
  const totalCostOfGoodsSold = mockSales.reduce((sum, sale) => {
      const product = mockProducts.find(p => p.id === sale.productId);
      return sum + (product ? product.purchasePrice * sale.quantity : 0);
  }, 0);

  const totalProfit = totalSales - totalCostOfGoodsSold;
  
  const stockValue = mockProducts.reduce((sum, p) => sum + (p.purchasePrice * p.stock), 0);

  const salesByCategory = mockSales.reduce((acc, sale) => {
    const product = mockProducts.find(p => p.id === sale.productId);
    if(product) {
        acc[product.category] = (acc[product.category] || 0) + sale.totalPrice;
    }
    return acc;
  }, {} as Record<ProductCategory, number>);

  const monthlySales = mockSales.reduce((acc, sale) => {
    const month = new Date(sale.date).toLocaleString('bn-BD', { month: 'short', year: 'numeric' });
    acc[month] = (acc[month] || 0) + sale.totalPrice;
    return acc;
  }, {} as Record<string, number>);

  return {
    totalSales,
    totalProfit,
    stockValue,
    lowStockItems: mockProducts.filter(p => p.stock < 100).length,
    salesByCategory: Object.entries(salesByCategory).map(([name, value]) => ({name, value})),
    monthlySales: Object.entries(monthlySales).map(([name, sales]) => ({name, sales})),
  }
};