import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Package, Plus, AlertCircle, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Inventory() {
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New ingredient form
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('kg');
  const [stock, setStock] = useState('0');
  const [threshold, setThreshold] = useState('0');

  useEffect(() => {
    fetchInventory();
  }, []);

  async function fetchInventory() {
    const { data } = await supabase.from('ingredients').select('*').order('name');
    if (data) setIngredients(data);
    setLoading(false);
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const { error } = await supabase.from('ingredients').insert([{
      name,
      unit,
      current_stock: parseFloat(stock),
      threshold: parseFloat(threshold)
    }]);

    if (error) alert('Error adding ingredient: ' + error.message);
    else {
      setShowAdd(false);
      setName('');
      setStock('0');
      setThreshold('0');
      fetchInventory();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this ingredient?')) return;
    await supabase.from('ingredients').delete().eq('id', id);
    fetchInventory();
  };

  const handleUpdateStock = async (id: string, current: number, amount: number) => {
    const newStock = Math.max(0, current + amount);
    await supabase.from('ingredients').update({ current_stock: newStock }).eq('id', id);
    fetchInventory();
  };

  if (loading) return <div className="p-8 text-gray-500">Loading inventory...</div>;

  return (
    <div className="p-8 font-inter">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-poppins font-bold text-brand-black flex items-center gap-3">
            <Package className="text-brand-gold" size={32} />
            Inventory Management
          </h1>
          <p className="text-gray-500 mt-2">Track ingredients and auto-deduct stock on orders.</p>
        </div>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="bg-brand-black text-brand-gold font-poppins font-bold py-2 px-6 rounded-btn hover:bg-gray-900 transition-colors flex items-center gap-2 shadow-sm"
        >
          {showAdd ? 'Cancel' : <><Plus size={18} /> Add Ingredient</>}
        </button>
      </div>

      {showAdd && (
        <motion.form 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleAdd}
          className="bg-white p-6 rounded-card shadow-sm border border-gray-100 mb-8 grid grid-cols-1 md:grid-cols-5 gap-4 items-end"
        >
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Ingredient Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full border border-gray-200 p-2 rounded focus:outline-none focus:ring-2 focus:ring-brand-gold" placeholder="e.g. Tomato, Chicken" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Unit</label>
            <select value={unit} onChange={e => setUnit(e.target.value)} className="w-full border border-gray-200 p-2 rounded focus:outline-none focus:ring-2 focus:ring-brand-gold">
              <option value="kg">kg</option>
              <option value="g">grams</option>
              <option value="liters">liters</option>
              <option value="ml">ml</option>
              <option value="pieces">pieces</option>
              <option value="slices">slices</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Initial Stock</label>
            <input type="number" step="0.1" value={stock} onChange={e => setStock(e.target.value)} required className="w-full border border-gray-200 p-2 rounded focus:outline-none focus:ring-2 focus:ring-brand-gold" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Low Stock Alert at</label>
            <input type="number" step="0.1" value={threshold} onChange={e => setThreshold(e.target.value)} required className="w-full border border-gray-200 p-2 rounded focus:outline-none focus:ring-2 focus:ring-brand-gold" />
          </div>
          <button type="submit" className="bg-brand-gold hover:bg-brand-orange text-brand-black font-bold p-2 rounded transition-colors col-span-full md:col-span-5 shadow-sm">
            Save Ingredient
          </button>
        </motion.form>
      )}

      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="p-4 font-poppins font-semibold text-gray-600">Name</th>
              <th className="p-4 font-poppins font-semibold text-gray-600">Current Stock</th>
              <th className="p-4 font-poppins font-semibold text-gray-600">Status</th>
              <th className="p-4 font-poppins font-semibold text-gray-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {ingredients.length === 0 ? (
              <tr><td colSpan={4} className="p-8 text-center text-gray-500">No ingredients found. Add your first ingredient above.</td></tr>
            ) : (
              ingredients.map((ing) => {
                const isLow = ing.current_stock <= ing.threshold;
                return (
                  <tr key={ing.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-medium text-gray-800">{ing.name}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <span className={`font-bold ${isLow ? 'text-red-500' : 'text-green-600'}`}>
                          {ing.current_stock} {ing.unit}
                        </span>
                        <div className="flex bg-gray-100 rounded overflow-hidden">
                          <button onClick={() => handleUpdateStock(ing.id, ing.current_stock, -1)} className="px-2 hover:bg-gray-200">-</button>
                          <button onClick={() => handleUpdateStock(ing.id, ing.current_stock, 1)} className="px-2 border-l border-white hover:bg-gray-200">+</button>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      {isLow ? (
                        <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-100 px-2 py-1 rounded-full w-max">
                          <AlertCircle size={14} /> Low Stock (Below {ing.threshold})
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-green-700 bg-green-100 px-2 py-1 rounded-full">Healthy</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <button onClick={() => handleDelete(ing.id)} className="text-red-400 hover:text-red-600 p-1">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
      
      <div className="mt-8 bg-blue-50 p-6 rounded-card border border-blue-100">
        <h3 className="font-poppins font-bold text-blue-900 mb-2">How Auto-Deduct Works</h3>
        <p className="text-sm text-blue-800">
          When an order is placed, a database trigger automatically deducts the required ingredients from this inventory.
          To set up the recipes (which item uses which ingredients), you can create the `menu_ingredients` mappings directly via the Supabase dashboard or add a Recipe section here later.
        </p>
      </div>
    </div>
  );
}
