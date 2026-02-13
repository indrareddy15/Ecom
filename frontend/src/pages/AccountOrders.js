import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function AccountOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
      });
      setOrders(response.data);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'text-yellow-600',
      paid: 'text-green-600',
      shipped: 'text-blue-600',
      delivered: 'text-green-700',
      cancelled: 'text-red-600'
    };
    return colors[status] || 'text-gray-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-luxury-cream flex items-center justify-center pt-20">
        <p className="font-manrope text-luxury-black/60">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-luxury-cream pt-32 pb-24" data-testid="orders-page">
      <div className="max-w-6xl mx-auto px-6">
        <h1 className="font-playfair text-6xl text-luxury-black tracking-tight mb-12">My Orders</h1>

        {orders.length === 0 ? (
          <div className="text-center py-20 bg-white border border-luxury-black/10">
            <p className="font-manrope text-luxury-black/60 mb-6">No orders yet</p>
            <Link to="/products" className="font-manrope text-luxury-black underline underline-offset-4">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white p-8 border border-luxury-black/10" data-testid={`order-${order.id}`}>
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <p className="font-manrope text-sm text-luxury-black/60">Order ID: {order.id.slice(0, 8)}</p>
                    <p className="font-manrope text-sm text-luxury-black/60 mt-1">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`font-manrope text-sm uppercase tracking-wider ${getStatusColor(order.status)}`} data-testid={`order-status-${order.id}`}>
                    {order.status}
                  </span>
                </div>

                <div className="space-y-4 mb-6">
                  {order.items.map((item, index) => (
                    <div key={index} className="flex justify-between">
                      <span className="font-manrope text-sm">{item.product_name} x {item.quantity}</span>
                      <span className="font-manrope text-sm">₹{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-luxury-black/10 pt-4 flex justify-between">
                  <span className="font-playfair text-xl">Total</span>
                  <span className="font-playfair text-xl" data-testid={`order-total-${order.id}`}>₹{order.total_amount.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
