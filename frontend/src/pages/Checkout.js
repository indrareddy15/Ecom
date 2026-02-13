import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    full_name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India'
  });

  const handleAddressChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error('Failed to load payment gateway');
        setLoading(false);
        return;
      }

      const paymentData = {
        amount: cartTotal,
        order_items: cart.items,
        address: address
      };

      const orderResponse = await axios.post(
        `${API_URL}/payments/create-order`,
        paymentData,
        { headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` } }
      );

      const { order_id, amount, currency, key_id } = orderResponse.data;

      const options = {
        key: key_id,
        amount: amount,
        currency: currency,
        name: 'MAISON',
        description: 'Premium E-commerce',
        order_id: order_id,
        handler: async function (response) {
          try {
            await axios.post(
              `${API_URL}/payments/verify`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              },
              { headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` } }
            );
            toast.success('Payment successful!');
            navigate('/account/orders');
          } catch (error) {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: address.full_name,
          contact: address.phone
        },
        theme: {
          color: '#0a0a0a'
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
      setLoading(false);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to initiate payment');
      setLoading(false);
    }
  };

  if (cart.items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="min-h-screen bg-luxury-cream pt-32 pb-24" data-testid="checkout-page">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="font-playfair text-6xl text-luxury-black tracking-tight mb-12">Checkout</h1>

        <div className="bg-white p-8 border border-luxury-black/10 mb-8">
          <h2 className="font-playfair text-2xl text-luxury-black mb-6">Delivery Address</h2>
          <form onSubmit={handlePayment} className="space-y-6" data-testid="checkout-form">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                name="full_name"
                placeholder="Full Name"
                value={address.full_name}
                onChange={handleAddressChange}
                required
                className="rounded-none border-luxury-black/20 font-manrope"
                data-testid="address-full-name"
              />
              <Input
                name="phone"
                placeholder="Phone Number"
                value={address.phone}
                onChange={handleAddressChange}
                required
                className="rounded-none border-luxury-black/20 font-manrope"
                data-testid="address-phone"
              />
            </div>
            <Input
              name="address_line1"
              placeholder="Address Line 1"
              value={address.address_line1}
              onChange={handleAddressChange}
              required
              className="rounded-none border-luxury-black/20 font-manrope"
              data-testid="address-line1"
            />
            <Input
              name="address_line2"
              placeholder="Address Line 2 (Optional)"
              value={address.address_line2}
              onChange={handleAddressChange}
              className="rounded-none border-luxury-black/20 font-manrope"
              data-testid="address-line2"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input
                name="city"
                placeholder="City"
                value={address.city}
                onChange={handleAddressChange}
                required
                className="rounded-none border-luxury-black/20 font-manrope"
                data-testid="address-city"
              />
              <Input
                name="state"
                placeholder="State"
                value={address.state}
                onChange={handleAddressChange}
                required
                className="rounded-none border-luxury-black/20 font-manrope"
                data-testid="address-state"
              />
              <Input
                name="postal_code"
                placeholder="Postal Code"
                value={address.postal_code}
                onChange={handleAddressChange}
                required
                className="rounded-none border-luxury-black/20 font-manrope"
                data-testid="address-postal-code"
              />
            </div>

            <div className="border-t border-luxury-black/20 pt-6 mt-8">
              <div className="flex justify-between font-playfair text-2xl mb-6">
                <span>Total Amount</span>
                <span data-testid="checkout-total">₹{cartTotal.toLocaleString()}</span>
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-luxury-black text-white rounded-none px-8 py-6 hover:bg-luxury-black/90 font-manrope font-bold uppercase tracking-[0.2em] text-xs"
                data-testid="pay-now-button"
              >
                {loading ? 'Processing...' : 'Proceed to Payment'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
