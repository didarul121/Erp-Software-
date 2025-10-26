import React, { useState, useEffect, useCallback } from 'react';
import type { Product } from '../types';
import { ProductCategory } from '../types';
import { getProducts, addProduct, updateProduct, deleteProduct } from '../services/mockApi';
import Modal from './Modal';

const ProductList: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    const fetchProducts = useCallback(async () => {
        const data = await getProducts();
        setProducts(data);
    }, []);

    useEffect(() => {
        const loadInitialData = async () => {
            setIsInitialLoading(true);
            await fetchProducts();
            setIsInitialLoading(false);
        };
        loadInitialData();
    }, [fetchProducts]);

    const handleOpenModal = (product: Product | null) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setEditingProduct(null);
        setIsModalOpen(false);
    };

    const handleSaveProduct = async (productData: Omit<Product, 'id'> | Product) => {
        if ('id' in productData) {
            // Update existing product
            await updateProduct(productData);
        } else {
            // Add new product
            await addProduct(productData);
        }
        await fetchProducts(); // Refetch all products to get the latest list
        handleCloseModal();
    };

    const handleDeleteProduct = async (productId: string) => {
        if (window.confirm('আপনি কি নিশ্চিত যে এই পণ্যটি মুছতে চান?')) {
            await deleteProduct(productId);
            // Optimistically update UI by removing the product from the state
            setProducts(prevProducts => prevProducts.filter(p => p.id !== productId));
        }
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">পণ্য তালিকা</h1>
                <button onClick={() => handleOpenModal(null)} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                    নতুন পণ্য যোগ করুন
                </button>
            </div>
            
            {isInitialLoading ? <p>লোড হচ্ছে...</p> : (
            <div className="overflow-x-auto">
                <table className="w-full text-left table-auto">
                    <thead>
                        <tr className="bg-gray-100 text-gray-600 uppercase text-sm">
                            <th className="py-3 px-4 font-semibold">নাম</th>
                            <th className="py-3 px-4 font-semibold">ক্যাটাগরি</th>
                            <th className="py-3 px-4 font-semibold">স্টক</th>
                            <th className="py-3 px-4 font-semibold">ক্রয় মূল্য</th>
                            <th className="py-3 px-4 font-semibold">বিক্রয় মূল্য</th>
                            <th className="py-3 px-4 font-semibold text-center">ক্রিয়াকলাপ</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-700">
                        {products.map(product => (
                            <tr key={product.id} className="border-b border-gray-200 hover:bg-gray-50">
                                <td className="py-3 px-4">{product.name}</td>
                                <td className="py-3 px-4">{product.category}</td>
                                <td className="py-3 px-4">{product.stock.toLocaleString('bn-BD')}</td>
                                <td className="py-3 px-4">৳{product.purchasePrice.toLocaleString('bn-BD', { minimumFractionDigits: 2 })}</td>
                                <td className="py-3 px-4">৳{product.sellingPrice.toLocaleString('bn-BD', { minimumFractionDigits: 2 })}</td>
                                <td className="py-3 px-4 flex justify-center space-x-2">
                                    <button onClick={() => handleOpenModal(product)} className="text-blue-500 hover:text-blue-700 font-medium">সম্পাদনা</button>
                                    <button onClick={() => handleDeleteProduct(product.id)} className="text-red-500 hover:text-red-700 font-medium">মুছুন</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            )}
            
            {isModalOpen && (
                <ProductFormModal 
                    product={editingProduct} 
                    onClose={handleCloseModal} 
                    onSave={handleSaveProduct} 
                />
            )}
        </div>
    );
};

// Form Modal Component
interface ProductFormModalProps {
    product: Product | null;
    onClose: () => void;
    onSave: (productData: Omit<Product, 'id'> | Product) => void;
}

const ProductFormModal: React.FC<ProductFormModalProps> = ({ product, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        name: product?.name || '',
        category: product?.category || ProductCategory.CalculatorParts,
        stock: product?.stock || 0,
        purchasePrice: product?.purchasePrice || 0,
        sellingPrice: product?.sellingPrice || 0,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'stock' || name === 'purchasePrice' || name === 'sellingPrice' ? parseFloat(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(product ? { ...formData, id: product.id } : formData);
    };
    
    return (
        <Modal isOpen={true} onClose={onClose} title={product ? "পণ্য সম্পাদনা করুন" : "নতুন পণ্য যোগ করুন"}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">পণ্যের নাম</label>
                    <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                </div>
                 <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700">ক্যাটাগরি</label>
                    <select name="category" id="category" value={formData.category} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                        {Object.values(ProductCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="stock" className="block text-sm font-medium text-gray-700">স্টক</label>
                        <input type="number" name="stock" id="stock" value={formData.stock} onChange={handleChange} required min="0" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                    </div>
                    <div>
                        <label htmlFor="purchasePrice" className="block text-sm font-medium text-gray-700">ক্রয় মূল্য</label>
                        <input type="number" name="purchasePrice" id="purchasePrice" value={formData.purchasePrice} onChange={handleChange} required min="0" step="0.01" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                    </div>
                    <div>
                        <label htmlFor="sellingPrice" className="block text-sm font-medium text-gray-700">বিক্রয় মূল্য</label>
                        <input type="number" name="sellingPrice" id="sellingPrice" value={formData.sellingPrice} onChange={handleChange} required min="0" step="0.01" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                    </div>
                </div>
                <div className="flex justify-end pt-4 space-x-2">
                    <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors">বাতিল</button>
                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors">সংরক্ষণ করুন</button>
                </div>
            </form>
        </Modal>
    )
}

export default ProductList;