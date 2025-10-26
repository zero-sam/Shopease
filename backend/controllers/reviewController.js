const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

// Create a new review
exports.createReview = async (req, res) => {
  try {
    const { productId, orderId, rating, reviewText } = req.body;
    const userId = req.user._id;

    // Verify the user has purchased this product
    const order = await Order.findOne({ 
      _id: orderId,
      buyer: userId,
      "items.product": productId,
      status: { $in: ["Delivered", "Completed"] }
    });

    if (!order) {
      return res.status(403).json({ 
        message: "You can only review products you've purchased and received" 
      });
    }

    // Check if user already reviewed this product
    const existingReview = await Review.findOne({ user: userId, product: productId });
    
    if (existingReview) {
      // Update existing review
      existingReview.rating = rating;
      existingReview.reviewText = reviewText;
      await existingReview.save();
      return res.status(200).json({ 
        message: "Review updated successfully", 
        review: existingReview 
      });
    }

    // Create new review
    const review = new Review({
      user: userId,
      product: productId,
      rating,
      reviewText,
      orderReference: orderId
    });

    await review.save();

    // Update product rating
    await updateProductRating(productId);

    res.status(201).json({ 
      message: "Review added successfully", 
      review 
    });
  } catch (error) {
    console.error('Create Review Error:', error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get reviews for a product
exports.getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const reviews = await Review.find({ product: productId })
      .populate('user', 'firstName lastName')
      .sort({ createdAt: -1 });
      
    res.status(200).json(reviews);
  } catch (error) {
    console.error('Get Reviews Error:', error);
    res.status(500).json({ message: "Server error" });
  }
};

// Helper function to update product rating
async function updateProductRating(productId) {
  const reviews = await Review.find({ product: productId });
  
  if (reviews.length > 0) {
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;
    
    await Product.findByIdAndUpdate(productId, { 
      rating: averageRating.toFixed(1),
      reviewCount: reviews.length
    });
  }
}