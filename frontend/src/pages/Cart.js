import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Button } from '@/components/ui/button';
import { Trash } from '@phosphor-icons/react';
import { toast } from 'sonner';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function Cart() {
  const { cart, updateCartItem, removeFromCart, cartTotal } = useCart();
  const [products, setProducts] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    if (cart.items.length > 0) {
      fetchProductDetails();
    }
  }, [cart.items]);

  const fetchProductDetails = async () => {
    const productMap = {};
    for (const item of cart.items) {
      try {
        const response = await axios.get(`${API_URL}/products/${item.product_id}`);
        productMap[item.product_id] = response.data;
      } catch (error) {
        console.error('Failed to fetch product:', error);
      }
    }
    setProducts(productMap);
  };

  const handleUpdateQuantity = async (product_id, quantity) => {
    if (quantity < 1) return;
    try {
      await updateCartItem(product_id, quantity);
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };

  const handleRemove = async (product_id) => {
    try {
      await removeFromCart(product_id);
      toast.success('Item removed from cart');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  return (
    <div className="min-h-screen bg-luxury-cream pt-32 pb-24" data-testid="cart-page">
      <div className="max-w-6xl mx-auto px-6">
        <h1 className="font-playfair text-6xl text-luxury-black tracking-tight mb-12">Shopping Cart</h1>

        {cart.items.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-manrope text-luxury-black/60 mb-8">Your cart is empty</p>
            <Link to="/products">
              <Button className="bg-luxury-black text-white rounded-none px-12 py-4 hover:bg-luxury-black/90 font-manrope font-bold uppercase tracking-[0.2em] text-xs" data-testid="continue-shopping-button">
                Continue Shopping
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-6">
              {cart.items.map((item) => {
                const product = products[item.product_id];
                if (!product) return null;

                return (
                  <div key={item.product_id} className="flex gap-6 bg-white p-6 border border-luxury-black/10" data-testid={`cart-item-${item.product_id}`}>
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-24 h-32 object-cover"
                    />
                    <div className="flex-1">
                      <h3 className="font-manrope font-semibold text-lg mb-2">{product.name}</h3>
                      <p className="font-playfair text-xl text-luxury-black mb-4">₹{item.price.toLocaleString()}</p>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center border border-luxury-black/20">
                          <button
                            onClick={() => handleUpdateQuantity(item.product_id, item.quantity - 1)}
                            className="px-4 py-2 font-manrope hover:bg-luxury-black/5"
                            data-testid={`decrease-${item.product_id}`}
                          >
                            -
                          </button>
                          <span className="px-4 py-2 font-manrope" data-testid={`quantity-${item.product_id}`}>{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateQuantity(item.product_id, item.quantity + 1)}
                            className="px-4 py-2 font-manrope hover:bg-luxury-black/5"
                            data-testid={`increase-${item.product_id}`}
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => handleRemove(item.product_id)}
                          className="text-red-600 hover:text-red-700"
                          data-testid={`remove-${item.product_id}`}
                        >
                          <Trash size={20} />
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-playfair text-xl text-luxury-black">₹{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white p-8 border border-luxury-black/10 sticky top-32">
                <h2 className="font-playfair text-2xl text-luxury-black mb-6">Order Summary</h2>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between font-manrope">
                    <span>Subtotal</span>
                    <span data-testid="cart-subtotal">₹{cartTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-manrope">
                    <span>Shipping</span>
                    <span>Free</span>
                  </div>
                  <div className="border-t border-luxury-black/20 pt-4 flex justify-between font-playfair text-xl">
                    <span>Total</span>
                    <span data-testid="cart-total">₹{cartTotal.toLocaleString()}</span>
                  </div>
                </div>
                <Button
                  onClick={() => navigate('/checkout')}
                  className="w-full bg-luxury-black text-white rounded-none px-8 py-6 hover:bg-luxury-black/90 font-manrope font-bold uppercase tracking-[0.2em] text-xs"
                  data-testid="proceed-to-checkout-button"
                >
                  Proceed to Checkout
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
