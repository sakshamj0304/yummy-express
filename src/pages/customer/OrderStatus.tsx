import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { CheckCircle2, ChefHat, Clock, Utensils, Flame } from 'lucide-react';
import { motion } from 'framer-motion';

export default function OrderStatus() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchOrder();
      
      // Subscribe to real-time updates for this specific order
      const subscription = supabase
        .channel(`order_${id}`)
        .on('postgres_changes', { 
          event: 'UPDATE', 
          schema: 'public', 
          table: 'orders', 
          filter: `id=eq.${id}` 
        }, payload => {
          setOrder((prev: any) => ({ ...prev, ...payload.new }));
        })
        .subscribe();

      return () => {
        supabase.removeChannel(subscription);
      };
    }
  }, [id]);

  async function fetchOrder() {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            quantity,
            price_at_time,
            menus (name, is_veg)
          )
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      setOrder(data);
    } catch (err) {
      console.error(err);
      setError('Order not found');
    } finally {
      setLoading(false);
    }
  }

  const getStatusStep = (status: string) => {
    switch (status) {
      case 'Placed': return 1;
      case 'Accepted': return 2;
      case 'Preparing': return 2;
      case 'Ready': return 3;
      case 'Served': return 4;
      case 'Completed': return 4;
      case 'Cancelled': return 0;
      default: return 1;
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-brand-cream">Loading...</div>;
  if (error || !order) return <div className="min-h-screen flex items-center justify-center bg-brand-cream text-red-500 font-bold">{error || 'Order not found'}</div>;

  const currentStep = getStatusStep(order.status);
  
  return (
    <div className="min-h-screen bg-brand-cream font-inter py-8 px-4">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-poppins font-bold text-brand-black">Order Status</h1>
          <p className="text-gray-500 mt-1">Order ID: <span className="font-mono text-xs">{id?.split('-')[0]}</span></p>
          <p className="text-gray-500 text-sm mt-1">For: <span className="font-semibold text-brand-black">{order.customer_name}</span> | Table: <span className="font-semibold text-brand-black">{order.table_number || 'Takeaway'}</span></p>
        </div>

        {/* Progress Tracker */}
        <div className="bg-brand-white rounded-card shadow-soft p-6 mb-6">
          {order.status === 'Cancelled' ? (
            <div className="text-center text-red-500 py-4 font-poppins font-bold text-xl">
              Order Cancelled
            </div>
          ) : (
            <>
              {order.status === 'Preparing' && (
                <div className="flex flex-col items-center justify-center mb-8 py-6">
                  <div className="relative">
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1], rotate: [-5, 5, -5] }} 
                      transition={{ duration: 2, repeat: Infinity }}
                      className="bg-brand-gold p-6 rounded-full shadow-[0_0_30px_rgba(244,168,37,0.5)] z-10 relative"
                    >
                      <ChefHat size={48} className="text-brand-black" />
                    </motion.div>
                    <motion.div 
                      animate={{ opacity: [0, 1, 0], y: [0, -20] }} 
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
                      className="absolute -top-8 left-1/4 text-gray-400"
                    >
                      <Flame size={24} />
                    </motion.div>
                    <motion.div 
                      animate={{ opacity: [0, 1, 0], y: [0, -20] }} 
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0.8 }}
                      className="absolute -top-10 right-1/4 text-gray-400"
                    >
                      <Flame size={24} />
                    </motion.div>
                  </div>
                  <h3 className="mt-6 font-poppins font-bold text-xl text-brand-black">Chef is preparing your food</h3>
                  <p className="text-gray-500 text-sm mt-1 animate-pulse">It will be ready soon...</p>
                </div>
              )}

              {order.status === 'Ready' && (
                <div className="flex flex-col items-center justify-center mb-8 py-6">
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="bg-green-500 p-6 rounded-full shadow-[0_0_30px_rgba(34,197,94,0.5)] mb-4"
                  >
                    <CheckCircle2 size={48} className="text-white" />
                  </motion.div>
                  <h3 className="font-poppins font-bold text-xl text-green-600">Your food is Ready!</h3>
                  <p className="text-gray-500 text-sm mt-1">{order.table_number ? 'Waiter is bringing it to your table.' : 'Please collect your order.'}</p>
                </div>
              )}

              <div className="relative flex justify-between items-center mb-4 px-2">
                <div className="absolute top-1/2 left-4 right-4 h-1.5 bg-gray-100 -z-10 -translate-y-1/2 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-brand-gold"
                    initial={{ width: '0%' }}
                    animate={{ width: `${(currentStep - 1) * 33.33}%` }}
                    transition={{ duration: 0.8, ease: "easeInOut" }}
                  />
                </div>

                {[
                  { label: 'Placed', icon: Clock, step: 1 },
                  { label: 'Preparing', icon: ChefHat, step: 2 },
                  { label: 'Ready', icon: CheckCircle2, step: 3 },
                  { label: 'Served', icon: Utensils, step: 4 },
                ].map((s) => {
                  const isActive = currentStep >= s.step;
                  const isCurrent = currentStep === s.step;
                  const Icon = s.icon;
                  return (
                    <div key={s.label} className="flex flex-col items-center gap-2 bg-brand-white px-2">
                      <motion.div 
                        animate={isCurrent ? { scale: [1, 1.1, 1] } : {}}
                        transition={isCurrent ? { duration: 1.5, repeat: Infinity } : {}}
                        className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all duration-500 ${isActive ? 'bg-brand-gold text-brand-black shadow-md' : 'bg-gray-100 text-gray-300'}`}
                      >
                        <Icon size={20} className={isCurrent && s.step === 2 ? 'animate-bounce' : ''} />
                      </motion.div>
                      <span className={`text-[10px] md:text-xs font-bold font-poppins transition-colors duration-500 ${isActive ? 'text-brand-black' : 'text-gray-400'}`}>
                        {s.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>

        {/* Order Details */}
        <div className="bg-brand-white rounded-card shadow-soft p-6 mb-6">
          <h2 className="font-poppins font-bold text-lg mb-4 border-b border-gray-100 pb-2">Order Details</h2>
          
          <div className="space-y-4 mb-6">
            {order.order_items.map((item: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${item.menus.is_veg ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="font-semibold">{item.quantity}x</span>
                  <span className="text-gray-700">{item.menus.name}</span>
                </div>
                <span className="font-semibold">₹{item.price_at_time * item.quantity}</span>
              </div>
            ))}
          </div>
          
          <div className="border-t border-gray-100 pt-4 flex justify-between items-center text-lg">
            <span className="font-poppins font-bold">Total Paid</span>
            <span className="font-poppins font-bold text-brand-gold">₹{order.total_amount}</span>
          </div>
        </div>

        {/* Review Section */}
        {(order.status === 'Served' || order.status === 'Completed') && (
          <ReviewSection order={order} />
        )}

        <div className="mt-8 text-center">
          <Link to="/" className="text-brand-gold font-poppins font-semibold hover:text-brand-orange transition-colors">
            ← Back to Menu
          </Link>
        </div>
      </div>
    </div>
  )
}

function ReviewSection({ order }: { order: any }) {
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if already reviewed
    async function checkReview() {
      const { data } = await supabase.from('order_reviews').select('id').eq('order_id', order.id).maybeSingle();
      if (data) setSubmitted(true);
    }
    checkReview();
  }, [order.id]);

  const handleSubmit = async () => {
    if (rating === 0) return alert('Please select a star rating');
    setLoading(true);
    
    const { error } = await supabase.from('order_reviews').insert([{
      order_id: order.id,
      rating,
      private_comment: reviewText
    }]);
    
    if (error) alert('Error submitting review');
    else {
      setSubmitted(true);
      if (rating >= 4) {
        // Fetch google maps link
        const { data } = await supabase.from('store_settings').select('google_maps_review_link').eq('id', 1).single();
        const url = data?.google_maps_review_link || 'https://g.page/r/your-restaurant/review';
        // Redirect to Google Maps for high ratings
        window.open(url, '_blank');
      }
    }
    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-card p-6 text-center">
        <h3 className="font-poppins font-bold text-green-700 mb-2">Thank you for your feedback! ❤️</h3>
        <p className="text-sm text-green-600">We hope to serve you again soon.</p>
      </div>
    );
  }

  return (
    <div className="bg-brand-white rounded-card shadow-soft p-6">
      <h3 className="font-poppins font-bold text-lg mb-4 text-center">How was your food?</h3>
      <div className="flex justify-center gap-2 mb-4">
        {[1, 2, 3, 4, 5].map((star) => (
          <button 
            key={star} 
            onClick={() => setRating(star)}
            className="focus:outline-none transition-transform hover:scale-110"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="36" 
              height="36" 
              viewBox="0 0 24 24" 
              fill={star <= rating ? "#F4A825" : "none"} 
              stroke={star <= rating ? "#F4A825" : "#cbd5e1"} 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </button>
        ))}
      </div>
      <textarea
        placeholder="Tell us what you liked (optional)"
        value={reviewText}
        onChange={e => setReviewText(e.target.value)}
        className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold resize-none mb-4"
        rows={3}
      />
      <button 
        onClick={handleSubmit}
        disabled={loading || rating === 0}
        className="w-full bg-brand-black text-brand-gold font-bold py-3 rounded-btn disabled:opacity-50 transition-colors hover:bg-gray-900"
      >
        {loading ? 'Submitting...' : 'Submit Review'}
      </button>
    </div>
  );
}
