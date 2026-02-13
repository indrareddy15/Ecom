import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MagnifyingGlass } from '@phosphor-icons/react';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [search, selectedCategory, sortBy]);

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/categories`);
      setCategories(response.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedCategory) params.append('category_id', selectedCategory);
      params.append('sort_by', sortBy);
      params.append('limit', '50');

      const response = await axios.get(`${API_URL}/products?${params.toString()}`);
      setProducts(response.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxury-cream pt-32 pb-24" data-testid="products-page">
      <div className="max-w-[1920px] mx-auto px-6 md:px-12 lg:px-20">
        <div className="text-center mb-16">
          <h1 className="font-playfair text-6xl md:text-7xl text-luxury-black tracking-tight mb-4">Our Collection</h1>
          <p className="font-manrope text-luxury-black/60 uppercase tracking-[0.3em] text-xs">Timeless Pieces</p>
        </div>

        <div className="flex flex-col md:flex-row gap-6 mb-12">
          <div className="relative flex-1">
            <MagnifyingGlass size={20} className="absolute left-0 top-1/2 -translate-y-1/2 text-luxury-black/40" />
            <Input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-none border-0 border-b border-luxury-black/20 bg-transparent pl-8 py-3 font-manrope text-base focus-visible:ring-0 focus-visible:border-luxury-black"
              data-testid="search-input"
            />
          </div>

          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full md:w-64 rounded-none border-0 border-b border-luxury-black/20 bg-transparent font-manrope" data-testid="category-filter">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full md:w-64 rounded-none border-0 border-b border-luxury-black/20 bg-transparent font-manrope" data-testid="sort-filter">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="created_at">Newest</SelectItem>
              <SelectItem value="price">Price: Low to High</SelectItem>
              <SelectItem value="avg_rating">Highest Rated</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <p className="font-manrope text-luxury-black/60">Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-manrope text-luxury-black/60">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12" data-testid="products-grid">
            {products.map((product) => (
              <Link
                key={product.id}
                to={`/products/${product.id}`}
                className="group block"
                data-testid={`product-item-${product.id}`}
              >
                <div className="relative aspect-[3/4] overflow-hidden mb-6">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-105"
                  />
                  {product.stock === 0 && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <span className="font-manrope text-white uppercase tracking-[0.2em] text-xs">Out of Stock</span>
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <h3 className="font-manrope text-sm uppercase tracking-[0.2em] text-luxury-black/60">{product.name}</h3>
                  <p className="font-playfair text-2xl text-luxury-black">₹{product.price.toLocaleString()}</p>
                  {product.avg_rating > 0 && (
                    <p className="font-manrope text-xs text-luxury-black/60">★ {product.avg_rating.toFixed(1)} ({product.review_count})</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
