import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Heart, ShoppingCart } from '@phosphor-icons/react';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart, addToWishlist, wishlist } = useCart();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    fetchProduct();
    fetchReviews();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await axios.get(`${API_URL}/products/${id}`);
      setProduct(response.data);
    } catch (error) {
      toast.error('Failed to load product');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`${API_URL}/reviews/product/${id}`);
      setReviews(response.data);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }

    try {
      await addToCart(product.id, quantity);
      toast.success('Added to cart!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add to cart');
    }
  };

  const handleAddToWishlist = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add to wishlist');
      navigate('/login');
      return;
    }

    try {
      await addToWishlist(product.id);
      toast.success('Added to wishlist!');
    } catch (error) {
      toast.error('Failed to add to wishlist');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to write a review');
      navigate('/login');
      return;
    }

    try {
      await axios.post(
        `${API_URL}/reviews`,
        { product_id: id, rating, comment },
        { headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` } }
      );
      toast.success('Review submitted!');
      setComment('');
      setRating(5);
      fetchReviews();
      fetchProduct();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit review');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-luxury-cream flex items-center justify-center pt-20">
        <p className="font-manrope text-luxury-black/60">Loading...</p>
      </div>
    );
  }

  if (!product) return null;

  const isInWishlist = wishlist.product_ids.includes(product.id);

  return (
    <div className="min-h-screen bg-luxury-cream pt-32 pb-24" data-testid="product-detail-page">
      <div className="max-w-[1920px] mx-auto px-6 md:px-12 lg:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 mb-24">
          <div className="aspect-[3/4] overflow-hidden">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
              data-testid="product-image"
            />
          </div>

          <div className="space-y-8">
            <div>
              <p className="font-manrope text-luxury-black/60 uppercase tracking-[0.3em] text-xs mb-4">Premium Collection</p>
              <h1 className="font-playfair text-5xl md:text-6xl text-luxury-black tracking-tight mb-6" data-testid="product-name">
                {product.name}
              </h1>
              <p className="font-playfair text-4xl text-luxury-black mb-6" data-testid="product-price">
                ₹{product.price.toLocaleString()}
              </p>
              {product.avg_rating > 0 && (
                <p className="font-manrope text-sm text-luxury-black/60 mb-4">
                  ★ {product.avg_rating.toFixed(1)} ({product.review_count} reviews)
                </p>
              )}
              <p className="font-manrope text-base text-luxury-black/80 leading-relaxed mb-8" data-testid="product-description">
                {product.description}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center border border-luxury-black/20">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-6 py-3 font-manrope hover:bg-luxury-black/5"
                  data-testid="decrease-quantity"
                >
                  -
                </button>
                <span className="px-6 py-3 font-manrope" data-testid="product-quantity">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-6 py-3 font-manrope hover:bg-luxury-black/5"
                  data-testid="increase-quantity"
                >
                  +
                </button>
              </div>
              <p className="font-manrope text-sm text-luxury-black/60">Stock: {product.stock}</p>
            </div>

            <div className="flex gap-4">
              <Button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-1 bg-luxury-black text-white rounded-none px-12 py-6 hover:bg-luxury-black/90 font-manrope font-bold uppercase tracking-[0.2em] text-xs inline-flex items-center justify-center gap-3"
                data-testid="add-to-cart-button"
              >
                <ShoppingCart size={20} />
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </Button>
              <Button
                onClick={handleAddToWishlist}
                className="bg-transparent border border-luxury-black text-luxury-black rounded-none px-8 py-6 hover:bg-luxury-black hover:text-white"
                data-testid="add-to-wishlist-button"
              >
                <Heart size={20} weight={isInWishlist ? 'fill' : 'regular'} />
              </Button>
            </div>
          </div>
        </div>

        <div className="max-w-4xl" data-testid="reviews-section">
          <h2 className="font-playfair text-4xl text-luxury-black mb-8">Reviews</h2>

          {isAuthenticated && (
            <form onSubmit={handleReviewSubmit} className="mb-12 p-8 bg-white border border-luxury-black/10" data-testid="review-form">
              <h3 className="font-manrope text-lg font-semibold mb-4">Write a Review</h3>
              <div className="space-y-4">
                <div>
                  <label className="font-manrope text-sm mb-2 block">Rating</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(parseInt(e.target.value))}
                    className="w-full p-2 border border-luxury-black/20 font-manrope"
                    data-testid="rating-select"
                  >
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </div>
                <div>
                  <label className="font-manrope text-sm mb-2 block">Comment</label>
                  <Textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full p-3 border border-luxury-black/20 font-manrope rounded-none"
                    rows="4"
                    data-testid="review-comment"
                  />
                </div>
                <Button type="submit" className="bg-luxury-black text-white rounded-none px-8 py-3 hover:bg-luxury-black/90 font-manrope font-bold uppercase tracking-[0.2em] text-xs" data-testid="submit-review-button">
                  Submit Review
                </Button>
              </div>
            </form>
          )}

          <div className="space-y-6">
            {reviews.map((review) => (
              <div key={review.id} className="p-6 bg-white border border-luxury-black/10" data-testid={`review-${review.id}`}>
                <div className="flex items-center justify-between mb-3">
                  <p className="font-manrope font-semibold">{review.user_name}</p>
                  <p className="font-manrope text-sm text-luxury-black/60">★ {review.rating}/5</p>
                </div>
                {review.comment && (
                  <p className="font-manrope text-sm text-luxury-black/80">{review.comment}</p>
                )}
              </div>
            ))}
            {reviews.length === 0 && (
              <p className="font-manrope text-luxury-black/60 text-center py-8">No reviews yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
