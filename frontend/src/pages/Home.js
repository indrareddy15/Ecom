import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from '@phosphor-icons/react';
import axios from 'axios';
import { Button } from '@/components/ui/button';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      const response = await axios.get(`${API_URL}/products?limit=6`);
      setFeaturedProducts(response.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  };

  return (
    <div className="min-h-screen bg-luxury-cream pt-20">
      <section className="relative h-[90vh] overflow-hidden" data-testid="hero-section">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1741514374725-4678825c1fc2?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"
            alt="Luxury fashion hero"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/30"></div>
        </div>

        <div className="relative z-10 h-full flex items-center justify-center text-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: 'easeOut' }}
          >
            <p className="font-manrope text-white/90 uppercase tracking-[0.3em] text-xs mb-6">Since 2024</p>
            <h1 className="font-playfair text-white text-6xl md:text-8xl lg:text-9xl mb-8 tracking-tight leading-none">
              Timeless Elegance
            </h1>
            <p className="font-manrope text-white/80 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
              Discover curated luxury pieces that define sophistication
            </p>
            <Link to="/products">
              <Button className="bg-white text-luxury-black rounded-none px-12 py-6 hover:bg-luxury-gold hover:text-white font-manrope font-bold uppercase tracking-[0.2em] text-xs" data-testid="shop-now-button">
                Explore Collection
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-20 max-w-[1920px] mx-auto" data-testid="featured-section">
        <div className="text-center mb-16">
          <p className="font-manrope text-luxury-black/60 uppercase tracking-[0.3em] text-xs mb-4">Curated Selection</p>
          <h2 className="font-playfair text-5xl md:text-6xl text-luxury-black tracking-tight">Featured Collection</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          {featuredProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <Link to={`/products/${product.id}`} className="group block" data-testid={`product-card-${product.id}`}>
                <div className="relative aspect-[3/4] overflow-hidden mb-6">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-105"
                  />
                </div>
                <div className="space-y-2">
                  <h3 className="font-manrope text-sm uppercase tracking-[0.2em] text-luxury-black/60">{product.name}</h3>
                  <p className="font-playfair text-2xl text-luxury-black">₹{product.price.toLocaleString()}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-16">
          <Link to="/products">
            <Button className="bg-transparent border border-luxury-black text-luxury-black rounded-none px-12 py-4 hover:bg-luxury-black hover:text-white font-manrope font-bold uppercase tracking-[0.2em] text-xs inline-flex items-center gap-3" data-testid="view-all-button">
              View All Products
              <ArrowRight size={16} />
            </Button>
          </Link>
        </div>
      </section>

      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-20 max-w-[1920px] mx-auto bg-luxury-black text-white">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-20">
          <div className="text-center">
            <div className="font-playfair text-5xl mb-4 text-luxury-gold">100%</div>
            <p className="font-manrope text-sm uppercase tracking-[0.2em] text-white/80">Authentic Products</p>
          </div>
          <div className="text-center">
            <div className="font-playfair text-5xl mb-4 text-luxury-gold">24/7</div>
            <p className="font-manrope text-sm uppercase tracking-[0.2em] text-white/80">Premium Support</p>
          </div>
          <div className="text-center">
            <div className="font-playfair text-5xl mb-4 text-luxury-gold">Free</div>
            <p className="font-manrope text-sm uppercase tracking-[0.2em] text-white/80">Express Delivery</p>
          </div>
        </div>
      </section>
    </div>
  );
}
