import { useNavigate } from 'react-router-dom';
import { useAuthLang } from '../../context/AuthLangContext';
import AuthTopBar from '../../components/features/auth/AuthTopBar';
import RoleCard from '../../components/features/auth/RoleCard';

/**
 * Role Selection page (/auth/role-selection).
 * Lets visitors choose between Artisan and Customer before signing in or registering.
 */
function RoleSelection() {
  const navigate = useNavigate();
  const { t } = useAuthLang();

  return (
    <section className="relative overflow-hidden min-h-[calc(100vh-4rem)] bg-cream py-8 sm:py-12 px-4 sm:px-6">
      <img
        src="/images/bg-gond-deer.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.06] mix-blend-multiply"
      />
      <div className="relative z-10 max-w-[980px] mx-auto space-y-10">
        <AuthTopBar fallbackTo="/" />

        <div className="text-center space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            {t.heading}
          </h1>
          <p className="text-sm sm:text-base text-muted">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <RoleCard
            image="/images/role-artisan.jpg"
            imageAlt="Indian artisan working on a traditional handloom"
            title={t.artisanTitle}
            description={t.artisanDesc}
            secondaryText={t.artisanKannada}
            variant="terracotta"
            onClick={() => navigate('/auth/artisan/login')}
          />

          <RoleCard
            image="/images/role-customer.jpg"
            imageAlt="Indian handmade crafts arranged on a wooden table"
            title={t.customerTitle}
            description={t.customerDesc}
            secondaryText={t.customerKannada}
            variant="neutral"
            onClick={() => navigate('/auth/customer/login')}
          />
        </div>
      </div>
    </section>
  );
}

export default RoleSelection;
