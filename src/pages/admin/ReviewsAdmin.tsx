import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Star, MessageSquareQuote } from 'lucide-react';

interface Review {
  id: string;
  order_id: string;
  customer_name: string;
  rating: number;
  review_text: string;
  created_at: string;
}

export default function ReviewsAdmin() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  async function fetchReviews() {
    setLoading(true);
    const { data, error } = await supabase
      .from('customer_reviews')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error);
    } else if (data) {
      setReviews(data);
    }
    setLoading(false);
  }

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  return (
    <div className="max-w-6xl mx-auto pb-10">
      
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-poppins font-bold text-brand-black flex items-center gap-2">
            <Star className="text-brand-gold fill-brand-gold" />
            Customer Reviews
          </h1>
          <p className="text-gray-500 mt-1">See what your customers are saying about Yummy Express</p>
        </div>
        
        <div className="bg-white px-6 py-3 rounded-card shadow-sm border border-gray-100 flex items-center gap-4">
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Average Rating</p>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-2xl font-black text-brand-black">{averageRating}</span>
              <span className="text-sm text-gray-400">/ 5.0</span>
            </div>
          </div>
          <div className="w-12 h-12 bg-yellow-50 rounded-full flex items-center justify-center">
            <Star className="text-brand-gold fill-brand-gold" size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-8 text-center text-gray-500">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-card shadow-sm border border-gray-100 flex flex-col items-center">
            <MessageSquareQuote size={48} className="text-gray-200 mb-4" />
            <h3 className="text-xl font-bold text-gray-400 mb-2">No Reviews Yet</h3>
            <p className="text-gray-500 max-w-md">Once customers complete their orders, they will be prompted to leave a review. Those reviews will appear here.</p>
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="bg-white p-6 rounded-card shadow-sm border border-gray-100 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-brand-black">{review.customer_name || 'Anonymous Guest'}</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(review.created_at).toLocaleDateString()} at {new Date(review.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </p>
                </div>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star 
                      key={star} 
                      size={16} 
                      className={star <= review.rating ? "text-brand-gold fill-brand-gold" : "text-gray-200 fill-gray-200"} 
                    />
                  ))}
                </div>
              </div>
              
              <div className="flex-1">
                <p className="text-gray-700 italic text-sm leading-relaxed">
                  "{review.review_text || 'No comments provided.'}"
                </p>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-50 text-right">
                <span className="text-[10px] text-gray-400 font-mono">Order ID: {review.order_id.split('-')[0]}</span>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
