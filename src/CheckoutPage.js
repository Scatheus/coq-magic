/*
  Checkout Page Component for Coq Magic
  Professional checkout with WhatsApp verification and responsive design
*/

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useOrder } from './OrderContext';
import { useAuth } from './AuthContext';

// Professional SVGs (No Emojis)
function IconPhone() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>;
}

function IconLocation() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>;
}

function IconCheck() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>;
}

function IconArrowLeft() {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>;
}

export default function CheckoutPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const {
        cart,
        subtotal,
        tax,
        total,
        deliveryFee,
        minOrder,
        meetsMinimum,
        selectedCity,
        setSelectedCity,
        deliveryAddress,
        setDeliveryAddress,
        phoneNumber,
        setPhoneNumber,
        placeOrder,
        lastOrder,
        clearCart,
        customer,
        isLoading,
        error,
        setError
    } = useOrder();

    const [customerName, setCustomerName] = useState(customer?.name || '');
    const [step, setStep] = useState(1); // 1: Info, 2: Confirm, 3: Success

    useEffect(() => {
        if (cart.length === 0 && step !== 3) {
            navigate('/cart');
        }
        // Force scroll to top
        window.scrollTo(0, 0);
    }, [cart, navigate, step]);

    const handleNext = (e) => {
        e.preventDefault();

        if (!customerName.trim()) {
            setError('Veuillez entrer votre nom');
            return;
        }
        // Validate Moroccan phone format: 06/07/05 + 8 digits, with or without +212 prefix
        const phoneRegex = /^(\+212|0)?[567]\d{8}$/;
        const cleanPhone = phoneNumber.replace(/\s/g, '');
        if (!phoneNumber || !phoneRegex.test(cleanPhone)) {
            setError('Numéro invalide. Format: 0612345678 ou +212612345678');
            return;
        }
        if (!selectedCity) {
            setError('Veuillez sélectionner une ville');
            return;
        }
        if (!deliveryAddress.trim()) {
            setError('Veuillez entrer votre adresse');
            return;
        }
        if (!meetsMinimum) {
            setError(`Commande minimum: ${minOrder} DH`);
            return;
        }

        setError(null);
        setStep(2);
    };

    const handleConfirm = async () => {
        if (isLoading) return;

        const order = await placeOrder(customerName, user?.id);
        if (order) {
            // Order saved - staff will call customer to confirm
            setStep(3);
        }
    };

    if (step === 3 && lastOrder) {
        return (
            <div className="container" data-reveal style={{ paddingTop: 40, minHeight: '60vh', textAlign: 'center' }}>
                <div style={{ maxWidth: 600, margin: '0 auto' }}>
                    <div style={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        background: '#22c55e',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 24px',
                        color: 'white'
                    }}>
                        <IconCheck />
                    </div>
                    <h2 style={{ color: 'var(--text)', marginBottom: 16 }}>Commande Enregistrée</h2>
                    <p style={{ color: 'var(--muted)', marginBottom: 24, fontSize: 16, lineHeight: 1.6 }}>
                        Merci pour votre commande ! Votre numéro de commande est:
                    </p>
                    <div style={{
                        background: 'var(--bg)',
                        border: '2px dashed var(--border)',
                        borderRadius: 12,
                        padding: '16px 24px',
                        marginBottom: 24,
                        display: 'inline-block'
                    }}>
                        <span style={{ fontSize: 24, fontWeight: 700, color: 'var(--accent)', letterSpacing: 2 }}>
                            #{lastOrder.order_number}
                        </span>
                    </div>
                    <div style={{
                        background: 'rgba(34, 197, 94, 0.1)',
                        border: '1px solid rgba(34, 197, 94, 0.3)',
                        borderRadius: 12,
                        padding: 20,
                        marginBottom: 32
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 8 }}>
                            <IconPhone />
                            <span style={{ fontWeight: 600, color: 'var(--text)' }}>Nous vous appelons sous peu</span>
                        </div>
                        <p style={{ color: 'var(--muted)', fontSize: 14, margin: 0 }}>
                            Un membre de notre équipe vous contactera dans les prochaines minutes pour confirmer votre commande et l'adresse de livraison.
                        </p>
                    </div>
                    <Link
                        to="/"
                        className="btn primary"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '16px 32px', textDecoration: 'none' }}
                        onClick={() => clearCart()}
                    >
                        Retour à l'accueil
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container" data-reveal style={{ paddingTop: 40, minHeight: '80vh', maxWidth: '100%', overflowX: 'hidden' }}>
            {/* Steps Header */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 40, gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: step >= 1 ? 1 : 0.5 }}>
                    <div style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: step >= 1 ? 'var(--accent)' : 'var(--card)',
                        color: step >= 1 ? 'white' : 'var(--muted)',
                        border: '1px solid var(--border)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 700
                    }}>1</div>
                    <span style={{ color: 'var(--text)', fontWeight: 600, fontSize: 14 }}>Informations</span>
                </div>
                <div style={{ width: 40, height: 1, background: 'var(--border)', marginTop: 14 }}></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: step >= 2 ? 1 : 0.5 }}>
                    <div style={{
                        width: 28, height: 28,
                        borderRadius: '50%',
                        background: step >= 2 ? 'var(--accent)' : 'var(--card)',
                        color: step >= 2 ? 'white' : 'var(--muted)',
                        border: '1px solid var(--border)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 700
                    }}>2</div>
                    <span style={{ color: 'var(--text)', fontWeight: 600, fontSize: 14 }}>Confirmation</span>
                </div>
            </div>

            <div style={{ maxWidth: 640, margin: '0 auto', background: 'var(--card)', borderRadius: 24, padding: '24px 20px', border: '1px solid var(--border)' }}>
                {error && (
                    <div style={{
                        background: 'rgba(239, 68, 68, 0.1)',
                        color: '#ef4444',
                        padding: 16,
                        borderRadius: 12,
                        marginBottom: 24,
                        fontSize: 14,
                        fontWeight: 500,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12
                    }}>
                        <div style={{ width: 4, height: 4, background: 'currentColor', borderRadius: '50%' }}></div>
                        {error}
                    </div>
                )}

                {step === 1 && (
                    <form onSubmit={handleNext}>
                        <h3 style={{ margin: '0 0 24px', fontSize: 20, color: 'var(--text)' }}>Vos Coordonnées</h3>

                        <div style={{ marginBottom: 20 }}>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginBottom: 8, textTransform: 'uppercase' }}>Nom Complet</label>
                            <input
                                required
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder="Entrez votre nom"
                                style={{
                                    width: '100%',
                                    padding: 16,
                                    borderRadius: 12,
                                    background: 'var(--luxury-dark)',
                                    border: '1px solid var(--border)',
                                    color: 'var(--text)',
                                    fontSize: 16
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: 20 }}>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginBottom: 8, textTransform: 'uppercase' }}>Téléphone</label>
                            <div style={{ display: 'flex', gap: 12 }}>
                                <div style={{
                                    padding: '16px 20px',
                                    borderRadius: 12,
                                    background: 'var(--luxury-dark)',
                                    border: '1px solid var(--border)',
                                    color: 'var(--muted)',
                                    fontWeight: 600
                                }}>+212</div>
                                <input
                                    required
                                    type="tel"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value.replace(/[^0-9]/g, ''))}
                                    placeholder="6XX XXX XXX"
                                    style={{
                                        flex: 1,
                                        width: '100%',
                                        padding: 16,
                                        borderRadius: 12,
                                        background: 'var(--luxury-dark)',
                                        border: '1px solid var(--border)',
                                        color: 'var(--text)',
                                        fontSize: 16
                                    }}
                                />
                            </div>
                        </div>

                        <div style={{ marginBottom: 24 }}>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginBottom: 8, textTransform: 'uppercase' }}>Ville de Livraison</label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                {['Rabat', 'Salé', 'Témara', 'Autre'].map(city => (
                                    <button
                                        key={city}
                                        type="button"
                                        onClick={() => setSelectedCity(city)}
                                        style={{
                                            padding: 16,
                                            borderRadius: 12,
                                            background: selectedCity === city ? 'var(--accent)' : 'var(--luxury-dark)',
                                            color: selectedCity === city ? 'white' : 'var(--text)',
                                            border: '1px solid var(--border)',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        {city}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div style={{ marginBottom: 24 }}>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginBottom: 8, textTransform: 'uppercase' }}>Adresse Exacte</label>
                            <textarea
                                required
                                value={deliveryAddress}
                                onChange={(e) => setDeliveryAddress(e.target.value)}
                                placeholder="Quartier, Rue, Immeuble..."
                                rows={3}
                                style={{
                                    width: '100%',
                                    padding: 16,
                                    borderRadius: 12,
                                    background: 'var(--luxury-dark)',
                                    border: '1px solid var(--border)',
                                    color: 'var(--text)',
                                    fontSize: 16,
                                    resize: 'none'
                                }}
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn primary"
                            style={{
                                width: '100%',
                                padding: 18,
                                fontSize: 16,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 12
                            }}
                        >
                            Suivant <IconArrowLeft style={{ transform: 'rotate(180deg)' }} />
                        </button>
                    </form>
                )}

                {step === 2 && (
                    <div>
                        <h3 style={{ margin: '0 0 24px', fontSize: 20, color: 'var(--text)' }}>Récapitulatif</h3>

                        <div style={{ background: 'var(--luxury-dark)', borderRadius: 16, padding: 20, marginBottom: 24 }}>
                            {cart.map(item => (
                                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: 15 }}>
                                    <div style={{ color: 'var(--text)' }}>
                                        <span style={{ color: 'var(--accent)', fontWeight: 700, marginRight: 8 }}>{item.qty}x</span>
                                        {item.title}
                                    </div>
                                    <div style={{ color: 'var(--text)', fontWeight: 600 }}>
                                        {item.price * item.qty} DH
                                    </div>
                                </div>
                            ))}
                            <div style={{ height: 1, background: 'var(--border)', margin: '16px 0' }}></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14, color: 'var(--muted)' }}>
                                <span>Sous-total</span>
                                <span>{subtotal} DH</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14, color: 'var(--muted)' }}>
                                <span>Taxes (10%)</span>
                                <span>{tax} DH</span>
                            </div>
                            {deliveryFee > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14, color: 'var(--muted)' }}>
                                    <span>Livraison</span>
                                    <span>{deliveryFee} DH</span>
                                </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, marginTop: 12 }}>
                                <span style={{ color: 'var(--text)', fontWeight: 700 }}>Total</span>
                                <span style={{ color: 'var(--accent)', fontWeight: 900 }}>{total} DH</span>
                            </div>
                        </div>

                        <div style={{ marginBottom: 24, fontSize: 14, color: 'var(--muted)', lineHeight: 1.6 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                                <IconPhone /> {customerName} (+212 {phoneNumber})
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <IconLocation /> {deliveryAddress}, {selectedCity}
                            </div>
                        </div>

                        <button
                            onClick={handleConfirm}
                            className="btn primary"
                            disabled={isLoading}
                            style={{
                                width: '100%',
                                padding: 18,
                                fontSize: 16,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 12
                            }}
                        >
                            {isLoading ? 'Traitement...' : 'Confirmer Commande'}
                        </button>

                        <button
                            onClick={() => setStep(1)}
                            className="btn"
                            style={{
                                width: '100%',
                                padding: 16,
                                marginTop: 12,
                                color: 'var(--muted)'
                            }}
                        >
                            Modifier les informations
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
