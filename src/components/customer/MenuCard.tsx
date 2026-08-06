import { useState } from 'react';
import { useCartStore } from '../../store/cartStore';
import { X, Check, Minus, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { type GroupedMenuItem } from '../../utils/groupMenus';

export default function MenuCard({ groupedItem }: { groupedItem: GroupedMenuItem }) {
  const { items: cartItems, addItem, updateQuantity } = useCartStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAddons, setSelectedAddons] = useState<{ id: string, name: string, price: number }[]>([]);

  const activeItem = groupedItem.variants[selectedVariantIdx];
  const activeAddons = activeItem?.menu_addons?.filter(a => a.is_active) || [];
  const tags = groupedItem.tags || [];

  // Check if current variant (without addons) is in cart for inline quantity
  const cartItem = cartItems.find(i => i.id === activeItem.id && (!i.selectedAddons || i.selectedAddons.length === 0));

  const handleAddClick = () => {
    if (activeAddons.length > 0) {
      setIsModalOpen(true);
    } else {
      addItem(activeItem);
    }
  };

  const handleConfirmAddons = () => {
    addItem(activeItem, selectedAddons);
    setIsModalOpen(false);
    setSelectedAddons([]);
  };

  const toggleAddon = (addon: any) => {
    if (selectedAddons.find(a => a.id === addon.id)) {
      setSelectedAddons(selectedAddons.filter(a => a.id !== addon.id));
    } else {
      setSelectedAddons([...selectedAddons, addon]);
    }
  };

  // Helper to extract variant name like "Half" or "Full" from the original name
  const getVariantLabel = (fullName: string, baseName: string) => {
    const label = fullName.replace(baseName, '').replace(/[()]/g, '').trim();
    return label || 'Reg';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-brand-card rounded-2xl shadow-sm flex flex-col h-full border border-gray-200 relative overflow-hidden group hover:border-brand-green/30 hover:shadow-md transition-all"
    >
      <div className="p-4 flex flex-col flex-grow relative overflow-hidden">
        <div className="flex items-center gap-2 mb-2.5">
          {/* Veg/Non-Veg Indicator */}
          <div className="flex items-center justify-center w-4 h-4 border border-gray-300 rounded-sm shrink-0">
            <div className={`w-2 h-2 rounded-full ${groupedItem.is_veg ? 'bg-green-600' : 'bg-red-600'}`}></div>
          </div>
          
          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pointer-events-none">
              {tags.map((tag, idx) => {
                const isBestseller = tag.toLowerCase() === 'bestseller' || tag.toLowerCase() === 'must try ✨';
                return (
                  <div key={idx} className={`text-[9px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider flex items-center gap-0.5 ${isBestseller ? 'text-brand-red bg-brand-red/10 border border-brand-red/20' : 'text-brand-muted bg-gray-100 border border-gray-200'}`}>
                    {isBestseller && <span>★</span>} {tag.replace(/✨|👨‍🍳|🌶️|🍰|🧀|🍔|🥤|🥗/g, '')}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <h3 className="font-poppins font-semibold text-brand-text text-lg mb-1.5 pr-2">{groupedItem.baseName}</h3>
        
        <p className="text-brand-muted text-xs font-inter line-clamp-2 mb-5 leading-relaxed">{groupedItem.description}</p>

        <div className="mt-auto space-y-4">
          {/* Variant Selector (if multiple variants exist) */}
          {groupedItem.variants.length > 1 && (
            <div className="flex bg-gray-100 rounded-lg p-1 border border-gray-200">
              {groupedItem.variants.map((variant, idx) => (
                <button
                  key={variant.id}
                  onClick={() => setSelectedVariantIdx(idx)}
                  className={`flex-1 text-xs font-semibold py-1.5 rounded-md transition-all ${
                    selectedVariantIdx === idx 
                      ? 'bg-brand-green text-white shadow-sm' 
                      : 'text-brand-muted hover:text-brand-text hover:bg-gray-200/50'
                  }`}
                >
                  {getVariantLabel(variant.name, groupedItem.baseName)}
                </button>
              ))}
            </div>
          )}

          {/* Price and Add/Quantity Button */}
          <div className="flex items-center justify-between">
            <p className="text-brand-text font-poppins font-bold text-lg">₹{activeItem.price}</p>
            
            {cartItem && activeAddons.length === 0 ? (
              // Interactive Quantity Counter
              <div className="flex items-center bg-brand-red/10 border border-brand-red/20 rounded-lg overflow-hidden h-9 shadow-sm">
                <button 
                  onClick={() => updateQuantity(cartItem.cartItemId, cartItem.quantity - 1)}
                  className="w-8 h-full flex items-center justify-center text-brand-red hover:bg-brand-red hover:text-white transition-colors"
                >
                  <Minus size={14} strokeWidth={3} />
                </button>
                <span className="w-6 text-center text-brand-text font-bold text-sm bg-white h-full flex items-center justify-center">{cartItem.quantity}</span>
                <button 
                  onClick={() => updateQuantity(cartItem.cartItemId, cartItem.quantity + 1)}
                  className="w-8 h-full flex items-center justify-center text-brand-red hover:bg-brand-red hover:text-white transition-colors"
                >
                  <Plus size={14} strokeWidth={3} />
                </button>
              </div>
            ) : (
              // Add Button
              <button 
                onClick={handleAddClick}
                className="bg-brand-red hover:bg-brand-red/90 text-white shadow-sm font-poppins font-bold h-9 px-6 rounded-lg transition-all text-sm relative"
              >
                ADD
                {activeAddons.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-orange opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-orange border border-[#1E1E22]"></span>
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/80 z-50 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-sm bg-[#18181B] border border-gray-800 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
            >
              <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50">
                <div>
                  <h3 className="font-poppins font-bold text-brand-text">Customize {activeItem.name}</h3>
                  <p className="text-xs text-brand-muted font-medium">₹{activeItem.price}</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-brand-red bg-white border border-gray-200 rounded-full p-1.5 transition-colors">
                  <X size={18} />
                </button>
              </div>
              
              <div className="p-4 max-h-[50vh] overflow-y-auto custom-scrollbar bg-white">
                <h4 className="font-semibold text-sm mb-3 text-brand-muted">Add-ons</h4>
                <div className="space-y-2">
                  {activeAddons.map(addon => {
                    const isSelected = selectedAddons.some(a => a.id === addon.id);
                    return (
                      <button
                        key={addon.id}
                        onClick={() => toggleAddon(addon)}
                        className={`w-full flex justify-between items-center p-3 rounded-xl border transition-all ${
                          isSelected ? 'border-brand-green bg-brand-green/5' : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded flex items-center justify-center border ${
                            isSelected ? 'bg-brand-green border-brand-green text-white' : 'border-gray-300 text-transparent'
                          }`}>
                            <Check size={14} strokeWidth={3} />
                          </div>
                          <span className={`font-medium ${isSelected ? 'text-brand-green' : 'text-brand-text'}`}>{addon.name}</span>
                        </div>
                        <span className="text-sm font-semibold text-brand-muted">+₹{addon.price}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
              
              <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-between items-center">
                <div className="font-poppins font-bold text-lg text-brand-text">
                  Total: <span className="text-brand-green">₹{activeItem.price + selectedAddons.reduce((sum, a) => sum + a.price, 0)}</span>
                </div>
                <button 
                  onClick={handleConfirmAddons}
                  className="bg-brand-red text-white shadow-sm font-bold py-2.5 px-6 rounded-xl hover:bg-brand-red/90 transition-colors"
                >
                  Add to Cart
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
