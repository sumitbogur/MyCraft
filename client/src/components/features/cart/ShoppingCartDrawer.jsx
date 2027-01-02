import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '../../../context/CartContext';
import { useAuthLang } from '../../../context/AuthLangContext';
import { translateTerm } from '../../../i18n/catalogTranslations';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '../../ui/drawer';

const CART_DRAWER_COPY = {
  en: {
    trigger: 'Cart',
    title: 'Shopping Cart',
    items: 'items',
    item: 'item',
    desc: 'Review your handcrafted pieces before checkout.',
    empty: 'Your cart is empty',
    browse: 'Browse Crafts',
    each: 'each',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    free: 'Free',
    total: 'Total',
    continueShopping: 'Continue Shopping',
    checkout: 'Checkout',
  },
  kn: {
    trigger: 'ಕಾರ್ಟ್',
    title: 'ಶಾಪಿಂಗ್ ಕಾರ್ಟ್',
    items: 'ವಸ್ತುಗಳು',
    item: 'ವಸ್ತು',
    desc: 'ಚೆಕ್‌ಔಟ್‌ಗೆ ಮೊದಲು ನಿಮ್ಮ ಕಲಾಕೃತಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    empty: 'ನಿಮ್ಮ ಕಾರ್ಟ್ ಖಾಲಿಯಾಗಿದೆ',
    browse: 'ಕಲೆಗಳನ್ನು ನೋಡಿ',
    each: 'ಒಂದಕ್ಕೆ',
    subtotal: 'ಉಪಮೊತ್ತ',
    shipping: 'ವಿತರಣೆ',
    free: 'ಉಚಿತ',
    total: 'ಒಟ್ಟು',
    continueShopping: 'ಖರೀದಿ ಮುಂದುವರಿಸಿ',
    checkout: 'ಚೆಕ್‌ಔಟ್',
  },
  hi: {
    trigger: 'कार्ट',
    title: 'शॉपिंग कार्ट',
    items: 'वस्तुएं',
    item: 'वस्तु',
    desc: 'चेकआउट से पहले अपने हस्तनिर्मित शिल्प देखें।',
    empty: 'आपका कार्ट खाली है',
    browse: 'शिल्प देखें',
    each: 'प्रति',
    subtotal: 'उपयोग',
    shipping: 'शिपिंग',
    free: 'निःशुल्क',
    total: 'कुल',
    continueShopping: 'खरीदारी जारी रखें',
    checkout: 'चेकआउट',
  },
};

/**
 * Interactive Vaul Shopping Cart Drawer wired to CartContext and AuthLangContext.
 */
export default function ShoppingCartDrawer() {
  const { items, updateQty, removeFromCart, cartCount, cartTotal } = useCart();
  const { lang } = useAuthLang();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const c = CART_DRAWER_COPY[lang] || CART_DRAWER_COPY.en;

  const handleCheckout = () => {
    setOpen(false);
    navigate('/checkout');
  };

  const handleBrowse = () => {
    setOpen(false);
    navigate('/shop');
  };

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <button
          type="button"
          aria-label="My Cart"
          title="My Cart"
          className="relative inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-full border border-sand bg-white text-ink hover:text-terracotta hover:border-terracotta/50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 shrink-0"
        >
          <ShoppingCart className="w-4 h-4 shrink-0" />
          <span className="hidden xl:inline text-xs font-semibold">{c.trigger}</span>
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 xl:static min-w-[17px] h-[17px] px-1 rounded-full bg-terracotta text-white text-[10px] font-bold flex items-center justify-center leading-none">
              {cartCount}
            </span>
          )}
        </button>
      </DrawerTrigger>

      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-terracotta" />
            <span>
              {c.title} ({cartCount} {cartCount === 1 ? c.item : c.items})
            </span>
          </DrawerTitle>
          <DrawerDescription>{c.desc}</DrawerDescription>
        </DrawerHeader>

        <DrawerBody className="max-h-[60vh] overflow-y-auto">
          {items.length === 0 ? (
            <div className="text-center py-8 space-y-3">
              <ShoppingCart className="w-12 h-12 text-sand mx-auto" />
              <p className="text-sm text-muted">{c.empty}</p>
              <button
                type="button"
                onClick={handleBrowse}
                className="px-5 py-2 rounded-full border border-terracotta/40 bg-white text-xs font-semibold text-terracotta hover:bg-terracotta hover:text-white transition"
              >
                {c.browse}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-3 p-3 bg-white border border-sand rounded-2xl"
                >
                  <img
                    src={item.image || '/images/cobalt-vase.webp'}
                    alt={translateTerm(item.title, lang)}
                    className="w-14 h-14 rounded-xl object-cover border border-sand shrink-0 bg-cream"
                  />
                  <div className="flex-1 min-w-[120px]">
                    <h3 className="font-serif text-sm font-semibold text-ink truncate">
                      {translateTerm(item.title, lang)}
                    </h3>
                    <p className="text-[11px] text-muted truncate">
                      ₹{item.price.toLocaleString('en-IN')} {c.each}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => updateQty(item.id, item.qty - 1)}
                      className="w-7 h-7 rounded-lg border border-sand bg-cream hover:bg-sand/60 flex items-center justify-center text-ink transition"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-semibold text-ink">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => updateQty(item.id, item.qty + 1)}
                      className="w-7 h-7 rounded-lg border border-sand bg-cream hover:bg-sand/60 flex items-center justify-center text-ink transition"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="text-right flex items-center sm:flex-col sm:items-end gap-2 sm:gap-1 ml-auto">
                    <p className="text-xs font-bold text-ink">
                      ₹{(item.price * item.qty).toLocaleString('en-IN')}
                    </p>
                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() => removeFromCart(item.id)}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Order Summary */}
              <div className="bg-white border border-sand rounded-2xl p-4 space-y-2 text-xs mt-4">
                <div className="flex justify-between text-muted">
                  <span>{c.subtotal}</span>
                  <span className="text-ink font-medium">
                    ₹{cartTotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>{c.shipping}</span>
                  <span className="text-forest font-medium">{c.free}</span>
                </div>
                <div className="border-t border-sand pt-2 flex justify-between text-sm font-bold text-ink">
                  <span>{c.total}</span>
                  <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          )}
        </DrawerBody>

        <DrawerFooter className="grid-cols-1 sm:grid-cols-2">
          <DrawerClose asChild>
            <button
              type="button"
              className="w-full py-2.5 px-4 rounded-full border border-sand bg-white text-ink text-xs font-semibold hover:bg-sand/40 transition"
            >
              {c.continueShopping}
            </button>
          </DrawerClose>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={handleCheckout}
            className="w-full py-2.5 px-4 rounded-full bg-terracotta text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {c.checkout} (₹{cartTotal.toLocaleString('en-IN')})
          </button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
