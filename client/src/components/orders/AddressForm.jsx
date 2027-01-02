/**
 * Accessible shipping address form with inline validation for 10-digit phone
 * and 6-digit pincode. Uses trilingual labels & placeholders from props.
 */
export function validateAddress(address, t) {
  const errors = {};
  if (!address.fullName?.trim()) errors.fullName = t.addrErrName;
  const phoneDigits = String(address.phone || '').replace(/\D/g, '');
  if (phoneDigits.length !== 10) errors.phone = t.addrErrPhone;
  if (!address.line1?.trim()) errors.line1 = t.addrErrLine1;
  if (!address.city?.trim()) errors.city = t.addrErrCity;
  if (!address.state?.trim()) errors.state = t.addrErrState;
  const pinDigits = String(address.pincode || '').replace(/\D/g, '');
  if (pinDigits.length !== 6) errors.pincode = t.addrErrPincode;
  return errors;
}

export function AddressForm({ address, errors = {}, onChange, t }) {
  const fieldClass = (hasError) =>
    `w-full rounded-xl border px-3.5 py-2.5 text-sm text-ink bg-cream/60 placeholder:text-muted/80 focus:outline-none focus:ring-2 transition ${
      hasError
        ? 'border-red-400 focus:ring-red-200'
        : 'border-sand focus:border-terracotta focus:ring-terracotta/20'
    }`;

  const update = (key, value) => {
    onChange({ ...address, [key]: value });
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="addr-fullName" className="mb-1.5 block text-xs font-semibold text-ink leading-snug">
            {t.addrFullName} *
          </label>
          <input
            id="addr-fullName"
            type="text"
            autoComplete="name"
            placeholder={t.addrFullNamePh}
            value={address.fullName}
            onChange={(e) => update('fullName', e.target.value)}
            aria-invalid={Boolean(errors.fullName)}
            className={fieldClass(errors.fullName)}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label htmlFor="addr-phone" className="mb-1.5 block text-xs font-semibold text-ink leading-snug">
            {t.addrPhone} *
          </label>
          <input
            id="addr-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={10}
            placeholder={t.addrPhonePh}
            value={address.phone}
            onChange={(e) => update('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
            aria-invalid={Boolean(errors.phone)}
            className={`${fieldClass(errors.phone)} num-lining`}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="addr-line1" className="mb-1.5 block text-xs font-semibold text-ink leading-snug">
          {t.addrLine1} *
        </label>
        <input
          id="addr-line1"
          type="text"
          autoComplete="street-address"
          placeholder={t.addrLine1Ph}
          value={address.line1}
          onChange={(e) => update('line1', e.target.value)}
          aria-invalid={Boolean(errors.line1)}
          className={fieldClass(errors.line1)}
        />
        {errors.line1 && (
          <p className="mt-1 text-xs text-red-600">{errors.line1}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="addr-city" className="mb-1.5 block text-xs font-semibold text-ink leading-snug">
            {t.addrCity} *
          </label>
          <input
            id="addr-city"
            type="text"
            autoComplete="address-level2"
            placeholder={t.addrCityPh}
            value={address.city}
            onChange={(e) => update('city', e.target.value)}
            aria-invalid={Boolean(errors.city)}
            className={fieldClass(errors.city)}
          />
          {errors.city && (
            <p className="mt-1 text-xs text-red-600">{errors.city}</p>
          )}
        </div>

        <div>
          <label htmlFor="addr-state" className="mb-1.5 block text-xs font-semibold text-ink leading-snug">
            {t.addrState} *
          </label>
          <input
            id="addr-state"
            type="text"
            autoComplete="address-level1"
            placeholder={t.addrStatePh}
            value={address.state}
            onChange={(e) => update('state', e.target.value)}
            aria-invalid={Boolean(errors.state)}
            className={fieldClass(errors.state)}
          />
          {errors.state && (
            <p className="mt-1 text-xs text-red-600">{errors.state}</p>
          )}
        </div>

        <div>
          <label htmlFor="addr-pincode" className="mb-1.5 block text-xs font-semibold text-ink leading-snug">
            {t.addrPincode} *
          </label>
          <input
            id="addr-pincode"
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            placeholder={t.addrPincodePh}
            value={address.pincode}
            onChange={(e) => update('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
            aria-invalid={Boolean(errors.pincode)}
            className={`${fieldClass(errors.pincode)} num-lining`}
          />
          {errors.pincode && (
            <p className="mt-1 text-xs text-red-600">{errors.pincode}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default AddressForm;
