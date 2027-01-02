import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  ShieldCheck,
  Boxes,
  UserCircle,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useAuthLang } from '../../../context/AuthLangContext';
import { Sidebar, SidebarBody, SidebarItem, useSidebar } from '../../ui/sidebar';

const CUSTOMER_NAV_COPY = {
  en: {
    mobileTitle: 'Customer Dashboard',
    workspace: 'Customer',
    overview: 'Overview',
    orders: 'My Orders',
    shop: 'Browse Crafts',
    verify: 'Verify Passport',
    bulk: 'Bulk Orders',
    profile: 'My Profile',
    logout: 'Logout',
  },
  kn: {
    mobileTitle: 'ಗ್ರಾಹಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    workspace: 'ಗ್ರಾಹಕ',
    overview: 'ಅವಲೋಕನ',
    orders: 'ನನ್ನ ಆರ್ಡರ್‌ಗಳು',
    shop: 'ಕಲೆಗಳನ್ನು ನೋಡಿ',
    verify: 'ಪಾಸ್‌ಪೋರ್ಟ್ ಪರಿಶೀಲಿಸಿ',
    bulk: 'ಸಗಟು ಆರ್ಡರ್‌ಗಳು',
    profile: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
    logout: 'ಲಾಗ್‌ಔಟ್',
  },
  hi: {
    mobileTitle: 'ग्राहक डैशबोर्ड',
    workspace: 'ग्राहक',
    overview: 'अवलोकन',
    orders: 'मेरे ऑर्डर',
    shop: 'शिल्प देखें',
    verify: 'पासपोर्ट जांचें',
    bulk: 'थोक ऑर्डर',
    profile: 'मेरी प्रोफ़ाइल',
    logout: 'लॉगआउट',
  },
};

function CustomerSidebarInner({ activeId, onSelectTab }) {
  const { user, logout } = useAuth();
  const { lang } = useAuthLang();
  const { open } = useSidebar();
  const navigate = useNavigate();

  const c = CUSTOMER_NAV_COPY[lang] || CUSTOMER_NAV_COPY.en;
  const customerName = user?.name || c.workspace;

  const handleLogout = async () => {
    await logout();
    navigate('/auth/customer/login', { replace: true });
  };

  const handleTab = (id) => {
    if (onSelectTab) {
      onSelectTab(id);
    } else if (id === 'profile') {
      navigate('/customer/dashboard', { state: { tab: 'profile' } });
    } else if (id === 'overview') {
      navigate('/customer/dashboard', { state: { tab: 'overview' } });
    }
  };

  const items = [
    { id: 'overview', label: c.overview, icon: <LayoutDashboard className="h-5 w-5" />, onClick: () => handleTab('overview') },
    { id: 'orders', label: c.orders, icon: <Package className="h-5 w-5" />, to: '/account/orders' },
    { id: 'shop', label: c.shop, icon: <ShoppingBag className="h-5 w-5" />, to: '/shop' },
    { id: 'verify', label: c.verify, icon: <ShieldCheck className="h-5 w-5" />, to: '/verify' },
    { id: 'bulk', label: c.bulk, icon: <Boxes className="h-5 w-5" />, to: '/bulk' },
    { id: 'profile', label: c.profile, icon: <UserCircle className="h-5 w-5" />, onClick: () => handleTab('profile') },
  ];

  return (
    <SidebarBody title={c.mobileTitle} className="justify-between gap-6">
      <div className="space-y-4">
        {/* Identity Header */}
        <div
          className={`flex items-center gap-3 pb-3 border-b border-sand ${
            open ? 'px-1.5' : 'md:justify-center'
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sand bg-terracotta/15 font-serif text-base font-bold text-terracotta">
            {customerName.charAt(0).toUpperCase()}
          </div>
          <div className={`min-w-0 ${open ? 'block' : 'md:hidden'}`}>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-terracotta truncate">
              {c.workspace}
            </p>
            <p className="font-serif text-sm font-bold text-ink truncate">
              {customerName}
            </p>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex flex-col gap-1.5">
          {items.map((item) => (
            <SidebarItem
              key={item.id}
              label={item.label}
              icon={item.icon}
              active={activeId === item.id}
              to={item.to}
              onClick={item.onClick}
            />
          ))}
        </div>
      </div>

      {/* Footer Logout */}
      <div className="border-t border-sand pt-3">
        <SidebarItem
          label={c.logout}
          icon={<LogOut className="h-5 w-5" />}
          onClick={handleLogout}
          danger
        />
      </div>
    </SidebarBody>
  );
}

/**
 * Reusable collapsible icon sidebar shared across Customer Dashboard & Orders pages.
 */
export default function CustomerSidebar({ activeId = 'overview', onSelectTab }) {
  return (
    <Sidebar>
      <CustomerSidebarInner activeId={activeId} onSelectTab={onSelectTab} />
    </Sidebar>
  );
}
