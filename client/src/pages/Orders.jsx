import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, PackageSearch } from 'lucide-react';
import api from '../api/api';
import { useAuthLang } from '../context/AuthLangContext';
import { getOrderFilterCategory } from '../utils/orderStatus';
import OrderCard from '../components/features/orders/OrderCard';
import TrackingTimeline from '../components/features/orders/TrackingTimeline';
import EmptyState from '../components/features/orders/EmptyState';
import { LumaSpin } from '../components/ui/luma-spin';
import CustomerSidebar from '../components/features/dashboard/CustomerSidebar';

/**
 * Master-detail Orders & Tracking page (/account/orders).
 * - Desktop: order cards left, sticky tracking panel right.
 * - Mobile: list first; tapping an order opens a full-screen sheet with Back button.
 */
function Orders() {
  const { t, lang } = useAuthLang();
  const [searchParams, setSearchParams] = useSearchParams();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(searchParams.get('order') || '');
  const [mobileDetailOpen, setMobileDetailOpen] = useState(Boolean(searchParams.get('order')));

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get('/orders/mine')
      .then(({ data }) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : [];
        setOrders(list);
        const paramId = searchParams.get('order');
        if (paramId && list.some((o) => String(o._id) === String(paramId))) {
          setSelectedId(paramId);
        } else if (list.length > 0 && !selectedId) {
          setSelectedId(list[0]._id);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || '');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filters = [
    { id: 'all', label: t.ordersFilterAll },
    { id: 'in_progress', label: t.ordersFilterInProgress },
    { id: 'delivered', label: t.ordersFilterDelivered },
    { id: 'cancelled', label: t.ordersFilterCancelled },
  ];

  const filteredOrders = useMemo(() => {
    if (filter === 'all') return orders;
    return orders.filter((o) => getOrderFilterCategory(o.status) === filter);
  }, [orders, filter]);

  const selectedOrder =
    filteredOrders.find((o) => String(o._id) === String(selectedId)) ||
    filteredOrders[0] ||
    null;

  const handleSelectOrder = (id) => {
    setSelectedId(id);
    setMobileDetailOpen(true);
    setSearchParams({ order: id }, { replace: true });
  };

  const handleCloseMobileDetail = () => {
    setMobileDetailOpen(false);
  };

  const handleCancelOrder = async (orderId, reason) => {
    const { data } = await api.patch(`/orders/${orderId}/cancel`, { reason });
    setOrders((prev) =>
      prev.map((o) => (String(o._id) === String(orderId) ? data : o))
    );
  };

  return (
    <div className="relative min-h-[100dvh] overflow-x-clip">
      <img
        src="/images/bg-dashboard-mandala.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-[0.10] z-0"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8 flex flex-col md:flex-row gap-6">
        <CustomerSidebar activeId="orders" />
        <main className="flex-1 min-w-0 space-y-6">
        <header className="space-y-1">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink leading-tight">
            {t.ordersPageTitle}
          </h1>
          <p className="text-sm text-muted leading-relaxed">{t.ordersPageSub}</p>
        </header>

        {/* Filter Chips */}
        {orders.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label={t.ordersPageTitle}>
            {filters.map((chip) => {
              const active = filter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilter(chip.id)}
                  aria-pressed={active}
                  className={`rounded-full border px-4 py-1.5 text-xs sm:text-sm font-semibold leading-snug transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
                    active
                      ? 'border-terracotta bg-terracotta text-white shadow-sm'
                      : 'border-sand bg-white text-ink hover:border-terracotta/45'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl border border-sand bg-white p-12 flex flex-col items-center gap-4 text-sm text-muted shadow-sm">
            <LumaSpin label={t.ordersLoading} />
            <span>{t.ordersLoading}</span>
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title={t.ordersEmptyTitle}
            description={t.ordersEmptySub}
            actionLabel={t.cartExploreBtn}
            actionTo="/shop"
          />
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title={t.ordersFilterEmptyTitle}
            description={t.ordersFilterEmptySub}
            actionLabel={t.ordersFilterAll}
            onAction={() => setFilter('all')}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-5 items-start">
            {/* Left: Master List */}
            <div className="lg:col-span-2 space-y-3 min-w-0">
              {filteredOrders.map((order) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  selected={selectedOrder?._id === order._id}
                  onClick={() => handleSelectOrder(order._id)}
                  lang={lang}
                  moreLabel={t.ordersMoreItems}
                />
              ))}
            </div>

            {/* Right: Desktop Sticky Tracking Panel */}
            <div className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 min-w-0">
              {selectedOrder ? (
                <TrackingTimeline
              order={selectedOrder}
              lang={lang}
              t={t}
              onCancelOrder={handleCancelOrder}
            />
              ) : (
                <div className="rounded-3xl border border-sand bg-white p-10 text-center text-sm text-muted">
                  {t.ordersSelectPrompt}
                </div>
              )}
            </div>
          </div>
        )}
        </main>
      </div>

      {/* Mobile Full-Screen Order Detail Sheet */}
      <AnimatePresence>
        {mobileDetailOpen && selectedOrder && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden fixed inset-0 z-[60] bg-cream overflow-y-auto px-4 py-5 pb-10 space-y-4"
            data-lenis-prevent
          >
            <button
              type="button"
              onClick={handleCloseMobileDetail}
              className="inline-flex items-center gap-2 rounded-full border border-sand bg-white px-4 py-2 text-xs font-semibold text-ink shadow-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              {t.ordersBackToList}
            </button>

            <TrackingTimeline
              order={selectedOrder}
              lang={lang}
              t={t}
              onCancelOrder={handleCancelOrder}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Orders;
