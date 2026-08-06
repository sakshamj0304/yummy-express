import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useNavigate, Link } from 'react-router-dom';
import { Calendar as CalendarIcon, Clock, Users, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BookTable() {
  const navigate = useNavigate();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [partySize, setPartySize] = useState('2');
  const [specialRequests, setSpecialRequests] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time || !partySize) return alert('Please fill all required fields');
    
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('You need to login to book a table.');
        navigate('/customer-login');
        return;
      }

      const { error } = await supabase.from('table_reservations').insert([{
        user_id: session.user.id,
        date,
        time,
        party_size: parseInt(partySize),
        special_requests: specialRequests
      }]);

      if (error) throw error;
      setSuccess(true);
    } catch (err: any) {
      alert('Error booking table: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-brand-cream font-inter flex flex-col items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="bg-green-500 p-6 rounded-full shadow-lg mb-6"
        >
          <CheckCircle2 size={48} className="text-white" />
        </motion.div>
        <h1 className="text-3xl font-poppins font-bold text-brand-black mb-2 text-center">Table Requested!</h1>
        <p className="text-gray-600 text-center max-w-md mb-8">
          Your request for a table on <strong>{date}</strong> at <strong>{time}</strong> for <strong>{partySize} people</strong> has been sent. We will confirm your reservation shortly.
        </p>
        <Link to="/" className="bg-brand-gold hover:bg-brand-orange text-brand-black font-poppins font-bold py-3 px-8 rounded-btn transition-colors shadow-md">
          Back to Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-cream font-inter pb-20">
      <header className="bg-brand-black text-brand-white p-4 shadow-md sticky top-0 z-30 flex items-center gap-4">
        <Link to="/" className="text-brand-gold hover:text-white transition-colors">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="text-xl font-poppins font-bold">Book a Table</h1>
      </header>

      <div className="max-w-md mx-auto p-4 mt-6">
        <div className="bg-white rounded-card shadow-soft p-6">
          <p className="text-gray-500 mb-6 text-sm">
            Reserve a table in advance. We will keep your table ready for you!
          </p>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-brand-black mb-2 flex items-center gap-2">
                <CalendarIcon size={16} className="text-brand-gold" /> Date
              </label>
              <input 
                type="date" 
                value={date}
                onChange={e => setDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full border border-gray-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold bg-gray-50"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-black mb-2 flex items-center gap-2">
                <Clock size={16} className="text-brand-gold" /> Time
              </label>
              <input 
                type="time" 
                value={time}
                onChange={e => setTime(e.target.value)}
                className="w-full border border-gray-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold bg-gray-50"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-black mb-2 flex items-center gap-2">
                <Users size={16} className="text-brand-gold" /> Number of Guests
              </label>
              <select 
                value={partySize}
                onChange={e => setPartySize(e.target.value)}
                className="w-full border border-gray-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold bg-gray-50"
                required
              >
                {[1,2,3,4,5,6,7,8,9,10,11,12].map(n => (
                  <option key={n} value={n}>{n} People</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-black mb-2">
                Special Requests (Optional)
              </label>
              <textarea 
                value={specialRequests}
                onChange={e => setSpecialRequests(e.target.value)}
                placeholder="E.g., Window seat, Birthday celebration..."
                className="w-full border border-gray-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold bg-gray-50 resize-none h-24"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-brand-black hover:bg-gray-900 text-brand-gold font-poppins font-bold py-4 rounded-btn transition-colors mt-6 shadow-md"
            >
              {loading ? 'Submitting...' : 'Request Table'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
