import React, { useState, useEffect } from 'react';
import type { Sale, Product } from '../types';
import { getSales, getProducts, addSale } from '../services/mockApi';

const SalesList: React.FC = () => {
    const [sales, setSales] = useState<Sale[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // Form state
    const [selectedProduct, setSelectedProduct] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [customerName, setCustomerName] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            const [salesData, productsData] = await Promise.all([getSales(), getProducts()]);
            setSales(salesData);
            setProducts(productsData);
            if (productsData.length > 0) {
                setSelectedProduct(productsData[0].id);
            }
            setIsLoading(false);
        };
        fetchData();
    }, []);

    const handleAddSale = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!selectedProduct || quantity <= 0 || !customerName.trim()) {
            setError('অনুগ্রহ করে সমস্ত তথ্য পূরণ করুন।');
            return;
        }

        try {
            await addSale({
                productId: selectedProduct,
                quantity,
                customerName,
                date: new Date().toISOString().split('T')[0],
            });
            // Refetch data to show updated list and stock
            const [salesData, productsData] = await Promise.all([getSales(), getProducts()]);
            setSales(salesData);
            setProducts(productsData);
            setQuantity(1);
            setCustomerName('');
        } catch (err: any) {
            setError(err.message);
        }
    };
    
    const getProductName = (productId: string) => products.find(p => p.id === productId)?.name || 'অজানা পণ্য';

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-lg">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">নতুন বিক্রয় যোগ করুন</h2>
                <form onSubmit={handleAddSale} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="flex flex-col">
                        <label htmlFor="product" className="mb-1 font-semibold text-gray-600">পণ্য</label>
                        <select 
                            id="product" 
                            value={selectedProduct} 
                            onChange={(e) => setSelectedProduct(e.target.value)}
                            className="p-2 border border-gray-300 rounded-lg"
                        >
                            {products.map(p => <option key={p.id} value={p.id}>{p.name} (স্টক: {p.stock.toLocaleString('bn-BD')})</option>)}
                        </select>
                    </div>
                     <div className="flex flex-col">
                        <label htmlFor="customerName" className="mb-1 font-semibold text-gray-600">ক্রেতার নাম</label>
                        <input 
                            type="text" 
                            id="customerName" 
                            value={customerName} 
                            onChange={(e) => setCustomerName(e.target.value)}
                            required
                            className="p-2 border border-gray-300 rounded-lg"
                        />
                    </div>
                     <div className="flex flex-col">
                        <label htmlFor="quantity" className="mb-1 font-semibold text-gray-600">পরিমাণ</label>
                        <input 
                            type="number" 
                            id="quantity" 
                            value={quantity} 
                            onChange={(e) => setQuantity(parseInt(e.target.value, 10))}
                            min="1"
                            required
                            className="p-2 border border-gray-300 rounded-lg"
                        />
                    </div>
                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors h-10">
                        বিক্রয় রেকর্ড করুন
                    </button>
                </form>
                {error && <p className="text-red-500 mt-2">{error}</p>}
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-lg">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">বিক্রয় ইতিহাস</h1>
                {isLoading ? <p>লোড হচ্ছে...</p> : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left table-auto">
                        <thead>
                            <tr className="bg-gray-100 text-gray-600 uppercase text-sm">
                                <th className="py-3 px-4 font-semibold">তারিখ</th>
                                <th className="py-3 px-4 font-semibold">পণ্য</th>
                                <th className="py-3 px-4 font-semibold">ক্রেতার নাম</th>
                                <th className="py-3 px-4 font-semibold">পরিমাণ</th>
                                <th className="py-3 px-4 font-semibold">মোট মূল্য</th>
                            </tr>
                        </thead>
                        <tbody className="text-gray-700">
                            {sales.map(sale => (
                                <tr key={sale.id} className="border-b border-gray-200 hover:bg-gray-50">
                                    <td className="py-3 px-4">{new Date(sale.date).toLocaleDateString('bn-BD')}</td>
                                    <td className="py-3 px-4">{getProductName(sale.productId)}</td>
                                    <td className="py-3 px-4">{sale.customerName}</td>
                                    <td className="py-3 px-4">{sale.quantity.toLocaleString('bn-BD')}</td>
                                    <td className="py-3 px-4">৳{sale.totalPrice.toLocaleString('bn-BD', { minimumFractionDigits: 2 })}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                )}
            </div>
        </div>
    );
};

export default SalesList;