import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import api from '../services/api';

export default function ProductDetailPage() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  const { productId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        const productResponse = await api.get(`/products/${productId}`);
        setProduct(productResponse.data);
        
        // Fetch reviews if available
        try {
          const reviewsResponse = await api.get(`/reviews/product/${productId}`);
          setReviews(reviewsResponse.data);
        } catch (err) {
          console.error("Error fetching reviews:", err);
          setReviews([]);
        }
        
        setLoading(false);
      } catch (err) {
        setError("Failed to load product details");
        console.error(err);
        setLoading(false);
      }
    };
    
    fetchProductDetails();
  }, [productId]);

  const handleAddToCart = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    addToCart({
      _id: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      seller: product.seller,
      quantity: 1
    });
  };

  if (loading) return (
    <div style={{ 
      width: '100%', 
      height: '80vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: '#1e1e1e' 
    }}>
      Loading product details...
    </div>
  );
  
  if (error) return (
    <div style={{ 
      width: '100%', 
      padding: '50px', 
      textAlign: 'center',
      color: 'red',
      background: '#1e1e1e'
    }}>
      {error}
    </div>
  );
  
  if (!product) return (
    <div style={{ 
      width: '100%', 
      padding: '50px', 
      textAlign: 'center',
      background: '#1e1e1e'
    }}>
      Product not found
    </div>
  );

  return (
    <div style={{
      width: '100%',
      padding: '20px',
      boxSizing: 'border-box',
      backgroundColor: '#1e1e1e'
    }}>
      <div style={{
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        gap: '30px',
        alignItems: 'flex-start',
        width: '100%',
        backgroundColor: '#2a2a2a',
        borderRadius: '10px',
        padding: '20px',
        boxSizing: 'border-box'
      }}>
        {/* Product Image */}
        <div style={{
          flex: isMobile ? '1 1 100%' : '1 1 40%',
          minWidth: isMobile ? '100%' : '300px',
          maxWidth: '100%',
          borderRadius: '8px',
          overflow: 'hidden',
          backgroundColor: '#f8fafc'
        }}>
          {product.image ? (
            <img 
              src={product.image} 
              alt={product.name} 
              style={{ width: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ 
              width: '100%', 
              aspectRatio: '1/1', 
              backgroundColor: '#e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#64748b'
            }}>
              No image available
            </div>
          )}
        </div>

        {/* Product Info */}
        <div style={{
          flex: isMobile ? '1 1 100%' : '1 1 60%',
          width: isMobile ? '100%' : 'auto',
        }}>
          <h1 style={{ 
            fontSize: '28px', 
            marginTop: '0',
            marginBottom: '10px' 
          }}>
            {product.name}
          </h1>
          
          <p style={{ 
            fontSize: '24px', 
            fontWeight: '600', 
            margin: '20px 0',
            color: '#818CF8' 
          }}>
            ₹{product.price}
          </p>
          
          <p style={{ marginBottom: '20px' }}>
            {product.description}
          </p>
          
          {product.inventory > 0 ? (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '10px', 
              marginBottom: '20px' 
            }}>
              <span style={{ 
                display: 'inline-block', 
                width: '10px', 
                height: '10px', 
                borderRadius: '50%', 
                backgroundColor: '#10B981'
              }}></span>
              <span>In Stock: {product.inventory}</span>
            </div>
          ) : (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '10px', 
              marginBottom: '20px',
              color: '#EF4444' 
            }}>
              <span style={{ 
                display: 'inline-block', 
                width: '10px', 
                height: '10px', 
                borderRadius: '50%', 
                backgroundColor: '#EF4444'
              }}></span>
              <span>Out of Stock</span>
            </div>
          )}
          
          <button
            onClick={handleAddToCart}
            disabled={product.inventory <= 0}
            style={{
              padding: '12px 24px',
              fontSize: '16px',
              fontWeight: '500',
              background: product.inventory > 0 ? 
                'linear-gradient(90deg, #6366F1 0%, #818CF8 100%)' : 
                '#9CA3AF',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: product.inventory > 0 ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s ease',
              width: isMobile ? '100%' : 'auto',
            }}
          >
            {product.inventory > 0 ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>

      {/* Reviews section */}
      <div style={{
        marginTop: '40px',
        width: '100%',
        backgroundColor: '#2a2a2a',
        borderRadius: '10px',
        padding: '20px',
        boxSizing: 'border-box'
      }}>
        <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Customer Reviews</h2>
        
        {reviews.length === 0 ? (
          <p style={{ color: '#94A3B8' }}>This product has no reviews yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {reviews.map(review => (
              <div key={review._id} style={{ 
                padding: '20px', 
                borderRadius: '8px', 
                backgroundColor: '#323232',
                border: '1px solid #404040'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '5px', marginBottom: '5px' }}>
                      {[...Array(5)].map((_, i) => (
                        <span 
                          key={i}
                          style={{ color: i < review.rating ? '#FBBF24' : '#525252' }}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <p style={{ margin: '0', fontWeight: '500' }}>
                      {review.user?.firstName} {review.user?.lastName}
                    </p>
                  </div>
                  <div style={{ color: '#94A3B8', fontSize: '14px' }}>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <p style={{ margin: '0' }}>{review.reviewText}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}