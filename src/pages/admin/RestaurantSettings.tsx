import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Settings, Save, Store, MapPin, Receipt, QrCode, MessageSquareHeart } from 'lucide-react';

interface RestaurantSettings {
  id?: string;
  restaurant_name: string;
  address: string;
  gst_number: string;
  upi_id: string;
  thank_you_message: string;
}

export default function RestaurantSettings() {
  const [settings, setSettings] = useState<RestaurantSettings>({
    restaurant_name: 'Yummy Express Cafe',
    address: '',
    gst_number: '',
    upi_id: '',
    thank_you_message: 'Please visit again!'
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [id, setId] = useState<string | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    setLoading(true);
    const { data } = await supabase.from('restaurant_settings').select('*').limit(1).single();
    if (data) {
      setSettings(data);
      setId(data.id);
    }
    setLoading(false);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    if (id) {
      // Update
      const { error } = await supabase.from('restaurant_settings').update(settings).eq('id', id);
      if (error) alert('Error saving: ' + error.message);
      else alert('Settings saved successfully!');
    } else {
      // Insert
      const { data, error } = await supabase.from('restaurant_settings').insert([settings]).select().single();
      if (error) alert('Error saving: ' + error.message);
      else {
        setId(data.id);
        alert('Settings saved successfully!');
      }
    }
    
    setSaving(false);
  };

  if (loading) return <div className="p-8 text-center">Loading settings...</div>;

  return (
    <div className="max-w-3xl mx-auto pb-10">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-poppins font-bold text-brand-black flex items-center gap-2">
            <Settings className="text-brand-gold" />
            Restaurant Settings
          </h1>
          <p className="text-gray-500 mt-1">Configure your billing and app display details</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 md:p-8 space-y-8">
          
          {/* General Details */}
          <div>
            <h3 className="text-lg font-bold text-brand-black border-b border-gray-100 pb-2 mb-4">General Details</h3>
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                  <Store size={16} className="text-gray-400" />
                  Restaurant Name
                </label>
                <input
                  type="text"
                  required
                  value={settings.restaurant_name}
                  onChange={e => setSettings({...settings, restaurant_name: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-gold focus:bg-white transition-colors"
                />
              </div>
              
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                  <MapPin size={16} className="text-gray-400" />
                  Full Address (For Bill Print)
                </label>
                <textarea
                  rows={2}
                  value={settings.address}
                  onChange={e => setSettings({...settings, address: e.target.value})}
                  placeholder="e.g. 123 Food Street, MG Road, City"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-gold focus:bg-white transition-colors resize-none"
                />
              </div>
            </div>
          </div>

          {/* Billing & Tax */}
          <div>
            <h3 className="text-lg font-bold text-brand-black border-b border-gray-100 pb-2 mb-4">Billing & Tax</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                  <Receipt size={16} className="text-gray-400" />
                  GST Number (Optional)
                </label>
                <input
                  type="text"
                  value={settings.gst_number}
                  onChange={e => setSettings({...settings, gst_number: e.target.value})}
                  placeholder="e.g. 22AAAAA0000A1Z5"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-gold focus:bg-white transition-colors font-mono"
                />
              </div>
              
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                  <QrCode size={16} className="text-gray-400" />
                  UPI ID for Payments (Optional)
                </label>
                <input
                  type="text"
                  value={settings.upi_id}
                  onChange={e => setSettings({...settings, upi_id: e.target.value})}
                  placeholder="e.g. yournumber@paytm"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-gold focus:bg-white transition-colors"
                />
                <p className="text-xs text-gray-400 mt-1">If provided, a QR code will print on the bill.</p>
              </div>
            </div>
          </div>

          {/* Customer Experience */}
          <div>
            <h3 className="text-lg font-bold text-brand-black border-b border-gray-100 pb-2 mb-4">Customer Experience</h3>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                <MessageSquareHeart size={16} className="text-gray-400" />
                Thank You Message (Bottom of Bill)
              </label>
              <input
                type="text"
                value={settings.thank_you_message}
                onChange={e => setSettings({...settings, thank_you_message: e.target.value})}
                placeholder="e.g. Please visit again!"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-gold focus:bg-white transition-colors"
              />
            </div>
          </div>

        </div>
        
        <div className="bg-gray-50 p-6 border-t border-gray-200 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-brand-gold hover:bg-brand-orange text-brand-black font-poppins font-bold py-3 px-8 rounded-btn transition-colors shadow-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save size={20} />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
