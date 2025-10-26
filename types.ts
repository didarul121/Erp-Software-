export type Page = 'Dashboard' | 'Products' | 'Sales' | 'Purchases' | 'Reports';

export enum ProductCategory {
  CalculatorParts = 'ক্যালকুলেটরের যন্ত্রাংশ',
  Stationery = 'স্টেশনারি সামগ্রী',
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  stock: number;
  purchasePrice: number;
  sellingPrice: number;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
}

export interface Purchase {
  id: string;
  productId: string;
  supplierId: string;
  quantity: number;
  totalCost: number;
  date: string;
}

export interface Sale {
  id: string;
  productId: string;
  customerName: string;
  quantity: number;
  totalPrice: number;
  date: string;
}