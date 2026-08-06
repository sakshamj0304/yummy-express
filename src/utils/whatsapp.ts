import { supabase } from '../lib/supabase';

export async function sendWhatsAppBill(orderId: string) {
  try {
    // Fetch order details
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (orderError) throw orderError;
    if (!order) throw new Error('Order not found');

    // Fetch order items
    const { data: items, error: itemsError } = await supabase
      .from('order_items')
      .select(`
        quantity,
        price_at_time,
        menus (name)
      `)
      .eq('order_id', orderId);

    if (itemsError) throw itemsError;

    // Fetch restaurant settings for name and phone
    const { data: settings } = await supabase
      .from('restaurant_settings')
      .select('*')
      .single();

    const restaurantName = settings?.restaurant_name || 'Yummy Express';

    // Format the message
    let message = `*${restaurantName}*\n`;
    message += `------------------------\n`;
    message += `*Order ID:* ${order.id.slice(0, 8).toUpperCase()}\n`;
    message += `*Date:* ${new Date(order.created_at).toLocaleString('en-IN')}\n`;
    message += `*Name:* ${order.customer_name || 'Walk-in'}\n`;
    if (order.table_number) {
      message += `*Table:* ${order.table_number}\n`;
    }
    message += `------------------------\n`;
    
    // Items
    items?.forEach((item: any) => {
      const name = item.menus?.name || 'Unknown Item';
      message += `${item.quantity}x ${name} - ₹${item.price_at_time * item.quantity}\n`;
    });
    
    message += `------------------------\n`;
    message += `*Total Amount: ₹${order.total_amount}*\n`;
    message += `------------------------\n`;
    message += `Thank you for choosing ${restaurantName}! 🙏`;

    // Encode message
    const encodedMessage = encodeURIComponent(message);

    // Format phone number
    let phoneStr = order.customer_phone || '';
    // Strip all non-numeric characters
    phoneStr = phoneStr.replace(/\D/g, '');
    
    // Add country code if missing (assuming India +91)
    if (phoneStr.length === 10) {
      phoneStr = '91' + phoneStr;
    }

    let whatsappUrl = `https://wa.me/`;
    if (phoneStr && phoneStr.length >= 10) {
      whatsappUrl += `${phoneStr}?text=${encodedMessage}`;
    } else {
      // Fallback if no phone number provided: just open WA with text
      whatsappUrl += `?text=${encodedMessage}`;
    }

    window.open(whatsappUrl, '_blank');
    
  } catch (error) {
    console.error('Failed to send WhatsApp bill:', error);
    alert('Could not generate WhatsApp bill. Please try again.');
  }
}
