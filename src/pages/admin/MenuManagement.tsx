import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Trash2, Edit, X } from 'lucide-react';
import type { MenuItem } from '../../store/cartStore';
import { useOutletContext } from 'react-router-dom';
import { generateAIDescription, generateAIImageUrl, generateAITags } from '../../utils/aiGenerator';

export default function MenuManagement() {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { role } = useOutletContext<{ role: string }>();

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionType, setActionType] = useState<'ADD_MENU' | 'EDIT_MENU' | 'DELETE_MENU' | null>(null);
  const [selectedItem, setSelectedItem] = useState<Partial<MenuItem> | null>(null);
  
  // Tags & Addons state for modal
  const [tagsInput, setTagsInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [imageInput, setImageInput] = useState('');
  const [addons, setAddons] = useState<{ id?: string, name: string, price: number, is_active: boolean }[]>([]);

  useEffect(() => {
    fetchMenus();
  }, []);

  async function fetchMenus() {
    setLoading(true);
    const { data, error } = await supabase.from('menus').select(`
      *,
      menu_addons (*)
    `).order('created_at', { ascending: false });
    if (data) setMenus(data);
    if (error) console.error(error);
    setLoading(false);
  }

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionType || !selectedItem) return;

    if (role === 'admin') {
      try {
        const { menu_addons, ...baseItem } = selectedItem;
        
        // AI Auto-Generation Logic
        const finalName = baseItem.name || '';
        let tags = tagsInput.split(',').map(t => t.trim()).filter(t => t);
        if (tags.length === 0) tags = generateAITags(finalName);
        
        let description = descInput.trim();
        if (!description) description = generateAIDescription(finalName);
        
        let image_url = imageInput.trim();
        if (!image_url) image_url = generateAIImageUrl(finalName);

        const dataToSave = { ...baseItem, tags, description, image_url };
        
        if (actionType === 'ADD_MENU') {
          const { data, error } = await supabase.from('menus').insert([dataToSave]).select().single();
          if (error) throw error;
          
          if (data && addons.length > 0) {
            const addonsToInsert = addons.map(a => ({ menu_id: data.id, name: a.name, price: a.price, is_active: a.is_active }));
            await supabase.from('menu_addons').insert(addonsToInsert);
          }
        } else if (actionType === 'EDIT_MENU') {
          const { id, ...updateData } = dataToSave;
          await supabase.from('menus').update(updateData).eq('id', id);
          
          // Handle addons (delete all old and insert new, simple approach)
          await supabase.from('menu_addons').delete().eq('menu_id', id);
          if (addons.length > 0) {
            const addonsToInsert = addons.map(a => ({ menu_id: id, name: a.name, price: a.price, is_active: a.is_active }));
            await supabase.from('menu_addons').insert(addonsToInsert);
          }
        } else if (actionType === 'DELETE_MENU') {
          await supabase.from('menus').delete().eq('id', selectedItem.id);
        }
        fetchMenus();
        setIsModalOpen(false);
      } catch (err) {
        console.error(err);
      }
    } else {
      alert('Only admins can currently edit full menu features with addons.');
    }
  };

  const openModal = (type: 'ADD_MENU' | 'EDIT_MENU' | 'DELETE_MENU', item?: MenuItem) => {
    setActionType(type);
    if (item) {
      setSelectedItem(item);
      setTagsInput(item.tags ? item.tags.join(', ') : '');
      setDescInput(item.description || '');
      setImageInput(item.image_url || '');
      setAddons(item.menu_addons || []);
    } else {
      setSelectedItem({ name: '', price: 0, is_veg: true, is_available: true, category_id: '' });
      setTagsInput('');
      setDescInput('');
      setImageInput('');
      setAddons([]);
    }
    setIsModalOpen(true);
  };

  const addAddonField = () => {
    setAddons([...addons, { name: '', price: 0, is_active: true }]);
  };

  const removeAddonField = (index: number) => {
    setAddons(addons.filter((_, i) => i !== index));
  };

  const updateAddonField = (index: number, field: string, value: any) => {
    const newAddons = [...addons];
    newAddons[index] = { ...newAddons[index], [field]: value };
    setAddons(newAddons);
  };

  return (
    <div className="bg-brand-white rounded-card shadow-soft p-6 relative">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-poppins font-bold text-brand-black">Menu Management</h2>
        <button 
          onClick={() => openModal('ADD_MENU')}
          className="bg-brand-gold hover:bg-brand-orange text-brand-black font-poppins font-semibold py-2 px-4 rounded-btn transition-colors flex items-center gap-2"
        >
          <Plus size={20} /> {role === 'admin' ? 'Add Item' : 'Request Add Item'}
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading menu items...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-gray-100 text-gray-500 font-poppins">
                <th className="p-3">Name</th>
                <th className="p-3">Tags</th>
                <th className="p-3">Price</th>
                <th className="p-3">Type</th>
                <th className="p-3 text-center">Availability</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {menus.map(item => (
                <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="p-3 font-medium text-brand-black">
                    {item.name}
                    {item.menu_addons && item.menu_addons.length > 0 && (
                      <span className="ml-2 text-xs text-brand-orange">({item.menu_addons.length} Add-ons)</span>
                    )}
                  </td>
                  <td className="p-3 text-xs text-gray-500">
                    {item.tags?.join(', ') || '-'}
                  </td>
                  <td className="p-3 text-brand-gold font-bold">₹{item.price}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${item.is_veg ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {item.is_veg ? 'Veg' : 'Non-Veg'}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <button
                      onClick={async () => {
                        if (role === 'admin') {
                          await supabase.from('menus').update({ is_available: !item.is_available }).eq('id', item.id);
                          fetchMenus();
                        } else {
                          alert('Only admin can toggle availability directly.');
                        }
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                        item.is_available ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'
                      }`}
                    >
                      {item.is_available ? 'In Stock' : 'Out of Stock'}
                    </button>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => openModal('EDIT_MENU', item)}
                        className="p-2 text-gray-400 hover:text-blue-500 transition-colors"
                      >
                        <Edit size={18} />
                      </button>
                      <button 
                        onClick={() => openModal('DELETE_MENU', item)}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-brand-white p-6 rounded-card w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold font-poppins mb-4">
              {actionType === 'ADD_MENU' && 'Add Menu Item'}
              {actionType === 'EDIT_MENU' && 'Edit Menu Item'}
              {actionType === 'DELETE_MENU' && 'Delete Menu Item?'}
            </h3>
            
            <form onSubmit={handleAction} className="space-y-4">
              {actionType !== 'DELETE_MENU' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Name</label>
                      <input 
                        type="text" 
                        value={selectedItem?.name || ''} 
                        onChange={e => setSelectedItem({...selectedItem, name: e.target.value})}
                        className="w-full border p-2 rounded focus:ring-2 focus:ring-brand-gold outline-none" 
                        required 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Price (₹)</label>
                      <input 
                        type="number" 
                        value={selectedItem?.price || 0} 
                        onChange={e => setSelectedItem({...selectedItem, price: Number(e.target.value)})}
                        className="w-full border p-2 rounded focus:ring-2 focus:ring-brand-gold outline-none" 
                        required 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Category ID (UUID)</label>
                    <input 
                      type="text" 
                      value={selectedItem?.category_id || ''} 
                      onChange={e => setSelectedItem({...selectedItem, category_id: e.target.value})}
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-brand-gold outline-none" 
                      required 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 flex justify-between">
                      Tags (Comma separated)
                      <span className="text-xs text-brand-orange font-normal">Leave empty for AI auto-tag</span>
                    </label>
                    <input 
                      type="text" 
                      value={tagsInput} 
                      onChange={e => setTagsInput(e.target.value)}
                      placeholder="e.g., Bestseller, Must Try"
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-brand-gold outline-none" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 flex justify-between">
                      Description
                      <span className="text-xs text-brand-orange font-normal">Leave empty for AI desc</span>
                    </label>
                    <textarea 
                      value={descInput} 
                      onChange={e => setDescInput(e.target.value)}
                      placeholder="Appetizing description of the dish..."
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-brand-gold outline-none h-16" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 flex justify-between">
                      Image URL
                      <span className="text-xs text-brand-orange font-normal">Leave empty for AI Image</span>
                    </label>
                    <input 
                      type="text" 
                      value={imageInput} 
                      onChange={e => setImageInput(e.target.value)}
                      placeholder="https://..."
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-brand-gold outline-none" 
                    />
                  </div>

                  <div className="border-t pt-4 mt-4">
                    <div className="flex justify-between items-center mb-3">
                      <label className="block text-sm font-bold">Add-ons / Customizations</label>
                      <button type="button" onClick={addAddonField} className="text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded">
                        + Add Option
                      </button>
                    </div>
                    {addons.map((addon, index) => (
                      <div key={index} className="flex items-center gap-2 mb-2">
                        <input 
                          type="text" 
                          placeholder="Name (e.g. Extra Cheese)"
                          value={addon.name}
                          onChange={(e) => updateAddonField(index, 'name', e.target.value)}
                          className="flex-1 border p-2 rounded text-sm"
                          required
                        />
                        <input 
                          type="number" 
                          placeholder="Price"
                          value={addon.price}
                          onChange={(e) => updateAddonField(index, 'price', Number(e.target.value))}
                          className="w-20 border p-2 rounded text-sm"
                          required
                        />
                        <button type="button" onClick={() => removeAddonField(index)} className="p-2 text-red-500 hover:bg-red-50 rounded">
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                    {addons.length === 0 && <p className="text-xs text-gray-500">No add-ons for this item.</p>}
                  </div>
                </>
              )}

              {actionType === 'DELETE_MENU' && (
                <p className="text-gray-600">Are you sure you want to delete {selectedItem?.name}?</p>
              )}

              <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className={`px-4 py-2 rounded text-white font-bold ${actionType === 'DELETE_MENU' ? 'bg-red-500 hover:bg-red-600' : 'bg-brand-black text-brand-gold hover:bg-gray-900'}`}
                >
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
