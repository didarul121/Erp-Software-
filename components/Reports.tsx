import React, { useState, useEffect } from 'react';
import type { Sale, Product, Purchase } from '../types';
import { getSales, getProducts, getPurchases } from '../services/mockApi';

// FIX: Define a type for aggregated sales data to resolve type errors.
type AggregatedSalesData = {
    totalSales: number;
    totalProfit: number;
    itemsSold: number;
};

const Reports: React.FC = () => {
    const [sales, setSales] = useState<Sale[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [reportType, setReportType] = useState<'daily' | 'monthly'>('monthly');

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            const [salesData, productsData, purchasesData] = await Promise.all([getSales(), getProducts(), getPurchases()]);
            setSales(salesData);
            setProducts(productsData);
            setPurchases(purchasesData);
            setIsLoading(false);
        };
        fetchData();
    }, []);

    const calculateProfitAndLoss = () => {
        const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalPrice, 0);
        const costOfGoodsSold = sales.reduce((sum, sale) => {
            const product = products.find(p => p.id === sale.productId);
            return sum + (product ? product.purchasePrice * sale.quantity : 0);
        }, 0);
        const totalPurchasesCost = purchases.reduce((sum, p) => sum + p.totalCost, 0);

        const grossProfit = totalRevenue - costOfGoodsSold;
        
        return { totalRevenue, costOfGoodsSold, grossProfit, totalPurchasesCost };
    };

    const aggregateSales = () => {
        return sales.reduce((acc, sale) => {
            const date = new Date(sale.date);
            const key = reportType === 'monthly'
                ? date.toLocaleString('bn-BD', { month: 'long', year: 'numeric' })
                : date.toLocaleDateString('bn-BD');
            
            if (!acc[key]) {
                acc[key] = { totalSales: 0, totalProfit: 0, itemsSold: 0 };
            }

            const product = products.find(p => p.id === sale.productId);
            const cost = product ? product.purchasePrice * sale.quantity : 0;
            
            acc[key].totalSales += sale.totalPrice;
            acc[key].totalProfit += sale.totalPrice - cost;
            acc[key].itemsSold += sale.quantity;

            return acc;
        }, {} as Record<string, AggregatedSalesData>);
    };

    if (isLoading) {
        return <div className="text-center p-10">রিপোর্ট লোড হচ্ছে...</div>;
    }
    
    const profitLoss = calculateProfitAndLoss();
    const aggregatedData = aggregateSales();

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800">রিপোর্ট</h1>

            <div className="bg-white p-6 rounded-2xl shadow-lg">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">লাভ ও ক্ষতি সারাংশ</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <div className="bg-green-100 p-4 rounded-lg">
                        <p className="text-sm font-semibold text-green-800">মোট আয়</p>
                        <p className="text-2xl font-bold text-green-900">৳{profitLoss.totalRevenue.toLocaleString('bn-BD')}</p>
                    </div>
                     <div className="bg-red-100 p-4 rounded-lg">
                        <p className="text-sm font-semibold text-red-800">বিক্রিত পণ্যের খরচ</p>
                        <p className="text-2xl font-bold text-red-900">৳{profitLoss.costOfGoodsSold.toLocaleString('bn-BD')}</p>
                    </div>
                     <div className="bg-blue-100 p-4 rounded-lg">
                        <p className="text-sm font-semibold text-blue-800">মোট লাভ</p>
                        <p className="text-2xl font-bold text-blue-900">৳{profitLoss.grossProfit.toLocaleString('bn-BD')}</p>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-lg">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">বিক্রয় রিপোর্ট</h2>
                    <div className="flex space-x-2 bg-gray-200 rounded-lg p-1">
                        <button onClick={() => setReportType('daily')} className={`px-3 py-1 text-sm font-semibold rounded-md ${reportType === 'daily' ? 'bg-white shadow' : 'text-gray-600'}`}>দৈনিক</button>
                        <button onClick={() => setReportType('monthly')} className={`px-3 py-1 text-sm font-semibold rounded-md ${reportType === 'monthly' ? 'bg-white shadow' : 'text-gray-600'}`}>মাসিক</button>
                    </div>
                </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left table-auto">
                        <thead>
                            <tr className="bg-gray-100 text-gray-600 uppercase text-sm">
                                <th className="py-3 px-4 font-semibold">{reportType === 'monthly' ? 'মাস' : 'তারিখ'}</th>
                                <th className="py-3 px-4 font-semibold">বিক্রিত আইটেম</th>
                                <th className="py-3 px-4 font-semibold">মোট বিক্রয়</th>
                                <th className="py-3 px-4 font-semibold">মোট লাভ</th>
                            </tr>
                        </thead>
                        <tbody className="text-gray-700">
                           {Object.entries(aggregatedData).map(([period, data]) => {
                                // FIX: Cast data to the correct type to access its properties.
                                const reportData = data as AggregatedSalesData;
                                return (
                                   <tr key={period} className="border-b border-gray-200 hover:bg-gray-50">
                                       <td className="py-3 px-4">{period}</td>
                                       <td className="py-3 px-4">{reportData.itemsSold.toLocaleString('bn-BD')}</td>
                                       <td className="py-3 px-4">৳{reportData.totalSales.toLocaleString('bn-BD')}</td>
                                       <td className="py-3 px-4">৳{reportData.totalProfit.toLocaleString('bn-BD')}</td>
                                   </tr>
                               );
                           })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Reports;