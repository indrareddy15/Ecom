import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Package, Users, ShoppingCart, DollarSign } from '@phosphor-icons/react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/analytics`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
      });
      setAnalytics(response.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-luxury-cream flex items-center justify-center pt-20">
        <p className="font-manrope text-luxury-black/60">Loading...</p>
      </div>
    );
  }

  const chartData = {
    labels: analytics?.monthly_revenue?.map(m => m.month) || [],
    datasets: [
      {
        label: 'Revenue (₹)',
        data: analytics?.monthly_revenue?.map(m => m.revenue) || [],
        borderColor: '#d4af37',
        backgroundColor: 'rgba(212, 175, 55, 0.1)',
        tension: 0.4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  return (
    <div className="min-h-screen bg-luxury-cream pt-32 pb-24" data-testid="admin-dashboard">
      <div className="max-w-[1920px] mx-auto px-6 md:px-12 lg:px-20">
        <div className="flex justify-between items-center mb-12">
          <h1 className="font-playfair text-6xl text-luxury-black tracking-tight">Admin Dashboard</h1>
          <div className="flex gap-4">
            <Link to="/admin/products" className="font-manrope text-sm font-medium text-luxury-black/70 hover:text-luxury-black" data-testid="manage-products-link">
              Manage Products
            </Link>
            <Link to="/admin/orders" className="font-manrope text-sm font-medium text-luxury-black/70 hover:text-luxury-black" data-testid="manage-orders-link">
              Manage Orders
            </Link>
            <Link to="/admin/categories" className="font-manrope text-sm font-medium text-luxury-black/70 hover:text-luxury-black" data-testid="manage-categories-link">
              Categories
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white p-8 border border-luxury-black/10" data-testid="stat-revenue">
            <div className="flex items-center justify-between mb-4">
              <DollarSign size={32} className="text-luxury-gold" />
              <span className="font-manrope text-xs uppercase tracking-wider text-luxury-black/60">Revenue</span>
            </div>
            <p className="font-playfair text-3xl text-luxury-black">₹{analytics?.total_revenue?.toLocaleString() || 0}</p>
          </div>

          <div className="bg-white p-8 border border-luxury-black/10" data-testid="stat-orders">
            <div className="flex items-center justify-between mb-4">
              <ShoppingCart size={32} className="text-luxury-gold" />
              <span className="font-manrope text-xs uppercase tracking-wider text-luxury-black/60">Orders</span>
            </div>
            <p className="font-playfair text-3xl text-luxury-black">{analytics?.total_orders || 0}</p>
          </div>

          <div className="bg-white p-8 border border-luxury-black/10" data-testid="stat-users">
            <div className="flex items-center justify-between mb-4">
              <Users size={32} className="text-luxury-gold" />
              <span className="font-manrope text-xs uppercase tracking-wider text-luxury-black/60">Users</span>
            </div>
            <p className="font-playfair text-3xl text-luxury-black">{analytics?.total_users || 0}</p>
          </div>

          <div className="bg-white p-8 border border-luxury-black/10" data-testid="stat-products">
            <div className="flex items-center justify-between mb-4">
              <Package size={32} className="text-luxury-gold" />
              <span className="font-manrope text-xs uppercase tracking-wider text-luxury-black/60">Products</span>
            </div>
            <p className="font-playfair text-3xl text-luxury-black">{analytics?.total_products || 0}</p>
          </div>
        </div>

        <div className="bg-white p-8 border border-luxury-black/10 mb-12">
          <h2 className="font-playfair text-2xl text-luxury-black mb-6">Revenue Trend</h2>
          <Line data={chartData} options={chartOptions} />
        </div>

        <div className="bg-white p-8 border border-luxury-black/10">
          <h2 className="font-playfair text-2xl text-luxury-black mb-6">Top Selling Products</h2>
          <div className="space-y-4">
            {analytics?.top_products?.map((product) => (
              <div key={product.product_id} className="flex justify-between items-center py-3 border-b border-luxury-black/10 last:border-0" data-testid={`top-product-${product.product_id}`}>
                <span className="font-manrope text-sm">{product.name}</span>
                <div className="text-right">
                  <p className="font-manrope text-sm text-luxury-black/60">{product.total_sold} sold</p>
                  <p className="font-playfair text-lg text-luxury-black">₹{product.revenue.toLocaleString()}</p>
                </div>
              </div>
            )) || []}
          </div>
        </div>
      </div>
    </div>
  );
}
