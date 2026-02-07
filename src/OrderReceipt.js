import React, { useMemo } from 'react';

function formatDateTime(dateString) {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('fr-FR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function normalizeMoney(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export default function OrderReceipt({ order }) {
  const computed = useMemo(() => {
    const items = Array.isArray(order?.items) ? order.items : [];
    const lineTotal = items.reduce((sum, it) => {
      const qty = Math.max(1, Number(it?.qty ?? 1) || 1);
      const price = normalizeMoney(it?.price ?? 0);
      return sum + qty * price;
    }, 0);

    const subtotal = normalizeMoney(order?.subtotal ?? lineTotal);
    const tax = normalizeMoney(order?.tax ?? 0);
    const deliveryFee = normalizeMoney(order?.deliveryFee ?? order?.delivery_fee ?? 0);
    const total = normalizeMoney(order?.total ?? subtotal + tax + deliveryFee);

    return { items, subtotal, tax, deliveryFee, total };
  }, [order]);

  if (!order) return null;

  return (
    <div className="order-receipt print-section" id="order-receipt">
      <div className="order-receipt__inner">
        <div className="order-receipt__brand">
          <div className="order-receipt__brand-text">
            <span className="order-receipt__brand-coq">Coq</span>
            <span className="order-receipt__brand-magic">Magic</span>
          </div>
          <div className="order-receipt__brand-sub">Grillades au feu de bois</div>
        </div>

        <div className="order-receipt__divider" />

        <div className="order-receipt__meta">
          <div className="order-receipt__meta-row">
            <span className="order-receipt__label">Commande</span>
            <span className="order-receipt__value">#{order.order_number || order.id || ''}</span>
          </div>
          <div className="order-receipt__meta-row">
            <span className="order-receipt__label">Date</span>
            <span className="order-receipt__value">{formatDateTime(order.created_at) || ''}</span>
          </div>
          {order?.status && (
            <div className="order-receipt__meta-row">
              <span className="order-receipt__label">Statut</span>
              <span className="order-receipt__value">{String(order.status)}</span>
            </div>
          )}
        </div>

        <div className="order-receipt__divider" />

        <div className="order-receipt__section">
          <div className="order-receipt__section-title">Client</div>
          <div className="order-receipt__kv">
            <div className="order-receipt__kv-row">
              <span className="order-receipt__label">Nom</span>
              <span className="order-receipt__value">{order.customer_name || '—'}</span>
            </div>
            <div className="order-receipt__kv-row">
              <span className="order-receipt__label">Tél</span>
              <span className="order-receipt__value">{order.customer_phone || '—'}</span>
            </div>
            <div className="order-receipt__kv-row">
              <span className="order-receipt__label">Adresse</span>
              <span className="order-receipt__value order-receipt__wrap">{order.delivery_address || '—'}</span>
            </div>
            {order.delivery_zone && (
              <div className="order-receipt__kv-row">
                <span className="order-receipt__label">Zone</span>
                <span className="order-receipt__value">{order.delivery_zone}</span>
              </div>
            )}
          </div>
        </div>

        {order?.notes ? (
          <>
            <div className="order-receipt__divider" />
            <div className="order-receipt__section">
              <div className="order-receipt__section-title">Note</div>
              <div className="order-receipt__notes">{order.notes}</div>
            </div>
          </>
        ) : null}

        <div className="order-receipt__divider" />

        <div className="order-receipt__section">
          <div className="order-receipt__section-title">Articles</div>
          <div className="order-receipt__items">
            {computed.items.map((it, idx) => {
              const qty = Math.max(1, Number(it?.qty ?? 1) || 1);
              const title = String(it?.title || it?.name || '').trim();
              const price = normalizeMoney(it?.price ?? 0);
              const amount = qty * price;

              return (
                <div className="order-receipt__item" key={`${idx}-${title}`.slice(0, 140)}>
                  <div className="order-receipt__item-left">
                    <div className="order-receipt__item-title">{title || 'Article'}</div>
                    <div className="order-receipt__item-sub">{qty} x {price} DH</div>
                  </div>
                  <div className="order-receipt__item-right">{amount} DH</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="order-receipt__divider" />

        <div className="order-receipt__totals">
          <div className="order-receipt__meta-row">
            <span className="order-receipt__label">Sous-total</span>
            <span className="order-receipt__value">{computed.subtotal} DH</span>
          </div>
          {(computed.tax || 0) > 0 && (
            <div className="order-receipt__meta-row">
              <span className="order-receipt__label">Taxe</span>
              <span className="order-receipt__value">{computed.tax} DH</span>
            </div>
          )}
          {(computed.deliveryFee || 0) > 0 && (
            <div className="order-receipt__meta-row">
              <span className="order-receipt__label">Livraison</span>
              <span className="order-receipt__value">{computed.deliveryFee} DH</span>
            </div>
          )}
          <div className="order-receipt__divider" />
          <div className="order-receipt__meta-row order-receipt__meta-row--total">
            <span className="order-receipt__label">Total</span>
            <span className="order-receipt__value">{computed.total} DH</span>
          </div>
        </div>

        <div className="order-receipt__divider" />

        <div className="order-receipt__footer">
          <div className="order-receipt__thanks">Merci pour votre commande.</div>
          <div className="order-receipt__thanks-sub">Nous espérons vous revoir très bientôt chez Coq Magic.</div>
        </div>
      </div>
    </div>
  );
}
