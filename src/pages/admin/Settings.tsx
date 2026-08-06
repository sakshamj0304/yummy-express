import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Save, Settings as SettingsIcon } from 'lucide-react';

export default function Settings() {
  const [googleMapsLink, setGoogleMapsLink] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    const { data } = await supabase.from('store_settings').select('*').eq('id', 1).single();
    if (data) {
      setGoogleMapsLink(data.google_maps_review_link || '');
    }
    setLoading(false);
  }

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase.from('store_settings').upsert({
      id: 1,
      google_maps_review_link: googleMapsLink
    });
    
    if (error) {
      alert('Error saving settings: ' + error.message);
    } else {
      alert('Settings saved successfully!');
    }
    setSaving(false);
  };

  if (loading) return <div className="p-8 text-gray-500">Loading settings...</div>;

  return (
    <div className="p-8 font-inter">
      <div className="mb-8">
        <h1 className="text-3xl font-poppins font-bold text-brand-black flex items-center gap-3">
          <SettingsIcon className="text-brand-gold" size={32} />
          Store Settings
        </h1>
        <p className="text-gray-500 mt-2">Manage your cafe's global configurations.</p>
      </div>

      <div className="bg-white p-6 rounded-card shadow-sm max-w-2xl">
        <h2 className="font-poppins font-bold text-lg mb-4">Google Reviews</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Google Maps Review Link
            </label>
            <input
              type="url"
              value={googleMapsLink}
              onChange={(e) => setGoogleMapsLink(e.target.value)}
              placeholder="https://g.page/r/..."
              className="w-full border border-gray-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold"
            />
            <p className="text-xs text-gray-500 mt-2">
              Customers who rate 4 or 5 stars will be redirected to this link to leave a public review.
            </p>
          </div>
          
          <button 
            onClick={handleSave}
            disabled={saving}
            className="bg-brand-black text-brand-gold font-poppins font-bold py-3 px-6 rounded-btn hover:bg-gray-900 transition-colors flex items-center gap-2"
          >
            <Save size={18} /> {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
}
