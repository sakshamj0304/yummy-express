import { useState, useEffect } from 'react';
import { useCartStore } from '../../store/cartStore';
import { X, Minus, Plus, ShoppingBag, Loader2, Coins } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useNavigate } from 'react-router-dom';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, updateQuantity, removeItem, getTotal, clearCart, tableNumber, customerName, setCustomerName, customerPhone, setCustomerPhone } = useCartStore();
  const total = getTotal();
  const navigate = useNavigate();
  
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [nameInput, setNameInput] = useState(customerName || '');
  const [phoneInput, setPhoneInput] = useState(customerPhone || '');
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [orderType, setOrderType] = useState<'Takeaway' | 'Dine-in'>(tableNumber ? 'Dine-in' : 'Takeaway');
  const [manualTableNumber, setManualTableNumber] = useState(tableNumber || '');
  const [yummyCoins, setYummyCoins] = useState(0);
  const [useCoins, setUseCoins] = useState(false);
  
  const [upsellItem, setUpsellItem] = useState<any>(null);
  const [showUpsell, setShowUpsell] = useState(false);
  const [upsellDismissed, setUpsellDismissed] = useState(false);

  useEffect(() => {
    async function fetchCoins() {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data } = await supabase.from('profiles').select('yummy_coins').eq('id', session.user.id).single();
        if (data && data.yummy_coins) {
          setYummyCoins(data.yummy_coins);
        }
      }
    }
    if (isOpen) {
      fetchCoins();
    }
  }, [isOpen]);

  const coinsToEarn = Math.floor(total / 100);
  const discount = useCoins ? Math.min(yummyCoins, total) : 0;
  const finalTotal = total - discount;

  useEffect(() => {
    if (isOpen && tableNumber) {
      setOrderType('Dine-in');
      setManualTableNumber(tableNumber);
    }
  }, [isOpen, tableNumber]);

  if (!isOpen) return null;

  const handleCheckoutClick = async () => {
    // Upselling logic
    if (!upsellDismissed && items.length > 0) {
      const cartItemIds = items.map(i => i.id);
      
      const { data } = await supabase
        .from('menus')
        .select('*')
        .eq('is_available', true)
        .limit(20);
        
      if (data && data.length > 0) {
        const availableUpsells = data.filter(item => !cartItemIds.includes(item.id));
        
        if (availableUpsells.length > 0) {
          // Pick random one
          const randomItem = availableUpsells[Math.floor(Math.random() * availableUpsells.length)];
          setUpsellItem(randomItem);
          setShowUpsell(true);
          return;
        }
      }
    }
    
    proceedToNamePrompt();
  };

  const proceedToNamePrompt = () => {
    setShowUpsell(false);
    if (!customerName) {
      setShowNamePrompt(true);
    } else {
      processCheckout();
    }
  };

  const handleAddUpsell = () => {
    if (upsellItem) {
      const { addItem } = useCartStore.getState();
      addItem(upsellItem);
    }
    setUpsellDismissed(true);
    proceedToNamePrompt();
  };

  const handleDeclineUpsell = () => {
    setUpsellDismissed(true);
    proceedToNamePrompt();
  };

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim() && phoneInput.trim()) {
      if (orderType === 'Dine-in' && !manualTableNumber.trim()) {
        alert('Please enter a table number for Dine-in.');
        return;
      }
      setCustomerName(nameInput.trim());
      setCustomerPhone(phoneInput.trim());
      setShowNamePrompt(false);
      processCheckout(nameInput.trim(), phoneInput.trim());
    }
  };

  const processCheckout = async (nameToUse: string = customerName!, phoneToUse: string = customerPhone!) => {
    setIsCheckingOut(true);
    try {
      // Check if user is logged in
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('You must be logged in to place an order!');
        navigate('/customer-login');
        return;
      }

      // 1. Create the order
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert([{
          user_id: session.user.id,
          total_amount: finalTotal,
          status: 'Placed',
          payment_status: 'Pending',
          customer_name: nameToUse,
          customer_phone: phoneToUse,
          table_number: orderType === 'Dine-in' ? manualTableNumber.trim() : 'Takeaway'
        }])
        .select()
        .single();

      if (orderError) {
        if (orderError.message.includes('row-level security policy') || orderError.message.includes('Auth session')) {
          await supabase.auth.signOut();
          alert('Your session expired. Please login again.');
          navigate('/customer-login');
          return;
        }
        throw orderError;
      }

      // 2. Create the order items
      const orderItems = items.map(item => ({
        order_id: orderData.id,
        menu_id: item.id,
        quantity: item.quantity,
        price_at_time: item.price + (item.selectedAddons?.reduce((sum, a) => sum + a.price, 0) || 0),
        addons: item.selectedAddons || []
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // Deduct used coins and add earned coins
      if (useCoins || coinsToEarn > 0) {
        const newCoins = yummyCoins - discount + coinsToEarn;
        await supabase.from('profiles').update({ yummy_coins: newCoins }).eq('id', session.user.id);
      }

      // 3. Clear cart and redirect
      clearCart();
      onClose();
      navigate(`/order/${orderData.id}`);

    } catch (err) {
      console.error('Checkout failed:', err);
      alert('Failed to place order. Please try again.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/50 z-50 transition-opacity"
        onClick={onClose}
      />
      
      <div className="fixed inset-y-0 right-0 w-full md:w-[400px] bg-brand-bg shadow-2xl z-[60] flex flex-col transform transition-transform duration-300 ease-in-out">
        <div className="p-4 bg-brand-green text-white flex items-center justify-between shadow-soft">
          <div className="flex items-center gap-2">
            <ShoppingBag className="text-brand-gold" size={24} />
            <h2 className="font-poppins font-semibold text-lg">Your Order</h2>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {showNamePrompt ? (
            <form onSubmit={handleNameSubmit} className="space-y-4 bg-white p-6 rounded-card shadow-sm border border-gray-200">
              <h3 className="font-poppins font-bold text-lg mb-2 text-brand-text">Checkout Details</h3>
              <p className="font-poppins text-gray-500 text-sm mb-4">Please enter your details to complete the order:</p>
              
              <div className="space-y-3">
                <input 
                  type="text" 
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  placeholder="Your Name"
                  className="w-full border border-gray-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold bg-gray-50"
                  required
                  autoFocus
                />
                <input 
                  type="tel" 
                  value={phoneInput}
                  onChange={e => setPhoneInput(e.target.value.replace(/[^0-9+]/g, ''))}
                  placeholder="Phone Number (10 digits)"
                  minLength={10}
                  maxLength={13}
                  className="w-full border border-gray-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold bg-gray-50"
                  required
                />
                
                <div className="flex bg-gray-100 rounded-lg p-1">
                  {(['Takeaway', 'Dine-in'] as const).map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setOrderType(type)}
                      className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${
                        orderType === type ? 'bg-white text-brand-text shadow-sm scale-100' : 'text-gray-500 hover:text-gray-700 scale-95'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                {orderType === 'Dine-in' && (
                  <input
                    type="text"
                    value={manualTableNumber}
                    onChange={e => setManualTableNumber(e.target.value)}
                    placeholder="Table Number (e.g. T4)"
                    className="w-full border border-gray-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold bg-gray-50 animate-in fade-in slide-in-from-top-2"
                    required
                  />
                )}
              </div>
            </form>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <ShoppingBag size={48} className="mb-4 opacity-50" />
              <p className="font-poppins text-lg">Your cart is empty</p>
              <p className="text-sm font-inter">Add some delicious items from the menu!</p>
            </div>
          ) : (
            items.map(item => {
              const itemTotal = item.price + (item.selectedAddons?.reduce((sum, a) => sum + a.price, 0) || 0);
              return (
              <div key={item.cartItemId} className="bg-white border border-gray-200 p-4 rounded-card shadow-sm flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-poppins font-semibold text-brand-text line-clamp-1">{item.name}</h4>
                    {item.selectedAddons && item.selectedAddons.length > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        {item.selectedAddons.map(a => `${a.name} (+₹${a.price})`).join(', ')}
                      </p>
                    )}
                    <p className="text-brand-text font-poppins font-bold mt-1">₹{itemTotal}</p>
                  </div>
                  <button onClick={() => removeItem(item.cartItemId)} className="text-red-500 hover:bg-red-50 p-1 rounded-full transition-colors">
                    <X size={16} />
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 bg-gray-100 rounded-lg border border-gray-200 px-2 py-1">
                    <button 
                      onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                      className="text-gray-600 hover:text-brand-red transition-colors"
                    >
                      <Minus size={16} strokeWidth={3} />
                    </button>
                    <span className="font-poppins font-semibold min-w-[20px] text-center text-brand-text">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                      className="text-gray-600 hover:text-brand-red transition-colors"
                    >
                      <Plus size={16} strokeWidth={3} />
                    </button>
                  </div>
                  <p className="font-poppins font-bold text-brand-text">₹{itemTotal * item.quantity}</p>
                </div>
              </div>
            )})
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 bg-white border-t border-gray-200 shadow-[0_-4px_15px_rgba(0,0,0,0.05)] relative">
            
            {showUpsell ? (
              <div className="animate-in slide-in-from-bottom-2 fade-in bg-green-50 p-4 rounded-xl border border-green-200">
                <h3 className="font-poppins font-bold text-brand-text flex items-center gap-2 mb-2">
                  <span className="text-xl">💡</span> Pairs well with your order!
                </h3>
                <div className="flex gap-3 items-center mb-4">
                  {upsellItem?.image_url && (
                    <img src={upsellItem.image_url} alt={upsellItem.name} className="w-16 h-16 object-cover rounded-lg" />
                  )}
                  <div>
                    <p className="font-bold text-sm text-gray-800">{upsellItem?.name}</p>
                    <p className="text-brand-text font-bold">₹{upsellItem?.price}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={handleDeclineUpsell} className="flex-1 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-lg text-sm transition-colors">No Thanks</button>
                  <button onClick={handleAddUpsell} className="flex-1 py-2 bg-brand-red hover:bg-brand-red/90 text-white font-bold rounded-lg text-sm transition-colors shadow-sm">Add to Order</button>
                </div>
              </div>
            ) : showNamePrompt ? (
              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowNamePrompt(false)} 
                  className="w-1/3 py-3 rounded-btn text-gray-600 bg-gray-100 hover:bg-gray-200 font-semibold transition-colors"
                >
                  Back
                </button>
                <button 
                  type="button" 
                  onClick={handleNameSubmit}
                  disabled={isCheckingOut} 
                  className="w-2/3 bg-brand-red hover:bg-brand-red/90 text-white font-poppins font-bold py-3 rounded-btn transition-colors flex justify-center items-center shadow-md"
                >
                  {isCheckingOut ? <Loader2 size={20} className="animate-spin" /> : 'Confirm Order'}
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-2 mb-4 text-sm font-poppins">
                  {yummyCoins > 0 && (
                    <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex items-center gap-2 text-yellow-700 font-semibold">
                        <Coins size={16} /> Use Yummy Coins ({yummyCoins} available)
                      </div>
                      <input 
                        type="checkbox" 
                        checked={useCoins} 
                        onChange={(e) => setUseCoins(e.target.checked)}
                        className="w-4 h-4 text-brand-gold rounded focus:ring-brand-gold"
                      />
                    </div>
                  )}
                  {useCoins && (
                    <div className="flex justify-between text-green-600 font-medium">
                      <span>Coin Discount</span>
                      <span>-₹{discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-lg">
                    <span className="font-semibold text-brand-muted">Total Amount</span>
                    <span className="font-bold text-brand-text text-xl">₹{finalTotal}</span>
                  </div>
                  <div className="text-center text-xs text-yellow-600 font-semibold flex items-center justify-center gap-1">
                    <Coins size={12} /> You will earn {coinsToEarn} coins on this order!
                  </div>
                </div>
                <button 
                  onClick={handleCheckoutClick}
                  disabled={isCheckingOut}
                  className="w-full bg-brand-red hover:bg-brand-red/90 text-white font-poppins font-bold py-3 px-6 rounded-btn transition-colors flex items-center justify-center gap-2 shadow-md"
                >
                  {isCheckingOut ? <Loader2 size={20} className="animate-spin" /> : <>Place Order <ShoppingBag size={18} /></>}
                </button>
              </>
            )}

          </div>
        )}
      </div>
    </>
  );
}
