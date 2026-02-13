import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingBag, Heart, User, Menu, X } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="fixed top-0 w-full z-50 backdrop-blur-xl bg-white/80 border-b border-luxury-black/5">
      <div className="max-w-[1920px] mx-auto px-6 md:px-12 lg:px-20">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="font-playfair text-3xl text-luxury-black tracking-tight" data-testid="home-link">
            MAISON
          </Link>

          <div className="hidden md:flex items-center space-x-12">
            <Link to="/products" className="font-manrope text-sm font-medium text-luxury-black/70 hover:text-luxury-black" data-testid="products-link">
              Shop
            </Link>
            {isAuthenticated && user?.role === 'admin' && (
              <Link to="/admin" className="font-manrope text-sm font-medium text-luxury-black/70 hover:text-luxury-black" data-testid="admin-link">
                Admin
              </Link>
            )}
          </div>

          <div className="flex items-center space-x-6">
            {isAuthenticated ? (
              <>
                <Link to="/wishlist" className="relative" data-testid="wishlist-link">
                  <Heart size={24} weight="regular" className="text-luxury-black" />
                </Link>
                <Link to="/cart" className="relative" data-testid="cart-link">
                  <ShoppingBag size={24} weight="regular" className="text-luxury-black" />
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-luxury-gold text-white text-xs w-5 h-5 flex items-center justify-center rounded-full" data-testid="cart-count">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <Link to="/account" className="relative" data-testid="account-link">
                  <User size={24} weight="regular" className="text-luxury-black" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="font-manrope text-sm font-medium text-luxury-black/70 hover:text-luxury-black"
                  data-testid="logout-button"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button className="bg-transparent border border-luxury-black text-luxury-black rounded-none px-6 py-2 hover:bg-luxury-black hover:text-white font-manrope text-xs uppercase tracking-wider" data-testid="nav-login-button">
                    Sign In
                  </Button>
                </Link>
              </>
            )}
            <button
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-button"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-luxury-black/5 px-6 py-4" data-testid="mobile-menu">
          <div className="flex flex-col space-y-4">
            <Link to="/products" className="font-manrope text-sm font-medium text-luxury-black/70" onClick={() => setMobileMenuOpen(false)}>
              Shop
            </Link>
            {isAuthenticated && user?.role === 'admin' && (
              <Link to="/admin" className="font-manrope text-sm font-medium text-luxury-black/70" onClick={() => setMobileMenuOpen(false)}>
                Admin
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
