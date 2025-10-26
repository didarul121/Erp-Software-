import React, { useState, useEffect, useCallback } from 'react';
import type { Purchase, Product, Supplier } from '../types';
import { getPurchases, getProducts, getSuppliers, addPurchase } from '../services/mockApi';
import Modal from './Modal';

const PurchaseList: React.FC = () => {
    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchData = useCallback(async () => {
        const [purchasesData, productsData, suppliersData] = await Promise.all([
            getPurchases(), 
            getProducts(), 
            getSuppliers()
        ]);
        setPurchases(purchasesData);
        setProducts(productsData);
        setSuppliers(suppliersData);
    }, []);

    useEffect(() => {
        const loadInitialData = async () => {
            setIsInitialLoading(true);
            await fetchData();
            setIsInitialLoading(false);
        };
        loadInitialData();
    }, [fetchData]);

    const handleAddPurchase = async (purchaseData: Omit<Purchase, 'id' | 'totalCost' | 'date'>) => {
        await addPurchase({
            ...purchaseData,
            date: new Date().toISOString().split('T')[0]
        });
        await fetchData(); // Refetch all data to show updates
        setIsModalOpen(false);
    };
    
    const getProductName = (productId: string) => products.find(p => p.id === productId)?.name || 'অজানা পণ্য';
    const getSupplierName = (supplierId: string) => suppliers.find(s => s.id === supplierId)?.name || 'অজানা সরবরাহকারী';

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">ক্রয় ইতিহাস</h1>
                 <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                    নতুন ক্রয় যোগ করুন
                </button>
            </div>
            
            {isInitialLoading ? <p>লোড হচ্ছে...</p> : (
            <div className="overflow-x-auto">
                <table className="w-full text-left table-auto">
                    <thead>
                        <tr className="bg-gray-100 text-gray-600 uppercase text-sm">
                            <th className="py-3 px-4 font-semibold">তারিখ</th>
                            <th className="py-3 px-4 font-semibold">পণ্য</th>
                            <th className="py-3 px-4 font-semibold">সরবরাহকারী</th>
                            <th className="py-3 px-4 font-semibold">পরিমাণ</th>
                            <th className="py-3 px-4 font-semibold">মোট খরচ</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-700">
                        {purchases.map(purchase => (
                            <tr key={purchase.id} className="border-b border-gray-200 hover:bg-gray-50">
                                <td className="py-3 px-4">{new Date(purchase.date).toLocaleDateString('bn-BD')}</td>
                                <td className="py-3 px-4">{getProductName(purchase.productId)}</td>
                                <td className="py-3 px-4">{getSupplierName(purchase.supplierId)}</td>
                                <td className="py-3 px-4">{purchase.quantity.toLocaleString('bn-BD')}</td>
                                <td className="py-3 px-4">৳{purchase.totalCost.toLocaleString('bn-BD', { minimumFractionDigits: 2 })}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            )}

            {isModalOpen && (
                <PurchaseFormModal
                    products={products}
                    suppliers={suppliers}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleAddPurchase}
                />
            )}
        </div>
    );
};

// Form Modal for Purchases
interface PurchaseFormModalProps {
    products: Product[];
    suppliers: Supplier[];
    onClose: () => void;
    onSave: (data: { productId: string; supplierId: string; quantity: number }) => void;
}

const PurchaseFormModal: React.FC<PurchaseFormModalProps> = ({ products, suppliers, onClose, onSave }) => {
    const [productId, setProductId] = useState(products[0]?.id || '');
    const [supplierId, setSupplierId] = useState(suppliers[0]?.id || '');
    const [quantity, setQuantity] = useState(1);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!productId || !supplierId || quantity <= 0) {
            alert("অনুগ্রহ করে সমস্ত তথ্য পূরণ করুন।");
            return;
        }
        onSave({ productId, supplierId, quantity });
    };

    return (
        <Modal isOpen={true} onClose={onClose} title="নতুন ক্রয় যোগ করুন">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="product" className="block text-sm font-medium text-gray-700">পণ্য</label>
                    <select id="product" value={productId} onChange={e => setProductId(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                        {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                </div>
                 <div>
                    <label htmlFor="supplier" className="block text-sm font-medium text-gray-700">সরবরাহকারী</label>
                    <select id="supplier" value={supplierId} onChange={e => setSupplierId(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                        {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
                 <div>
                    <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">পরিমাণ</label>
                    <input type="number" id="quantity" value={quantity} onChange={e => setQuantity(parseInt(e.target.value, 10))} min="1" required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                </div>

                 <div className="flex justify-end pt-4 space-x-2">
                    <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors">বাতিল</button>
                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors">ক্রয় যোগ করুন</button>
                </div>
            </form>
        </Modal>
    );
};

export default PurchaseList;