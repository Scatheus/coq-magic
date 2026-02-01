/*
  Order Context for Coq Magic
  Provides global state management for cart, checkout, and order status
*/

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
    createOrder,
    isCustomerBlacklisted,
    getOrCreateCustomer,
    generateOTP,
    storeOTP,
    verifyOTP,
    isSupabaseConfigured,
    formatMoroccanPhone
} from './supabaseClient';

// Create context
const OrderContext = createContext();

// Custom hook to use order context
export function useOrder() {
    const context = useContext(OrderContext);
    if (!context) {
        throw new Error('useOrder must be used within an OrderProvider');
    }
    return context;
}

// Order Provider component
export function OrderProvider({ children }) {
    // Cart state (persisted to localStorage)
    const [cart, setCart] = useState(() => {
        try {
            const saved = localStorage.getItem('coq_cart');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    // Customer state
    const [customer, setCustomer] = useState(() => {
        try {
            const saved = localStorage.getItem('coq_customer');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    // Checkout state
    const [checkoutStep, setCheckoutStep] = useState('cart'); // cart, phone, address, confirm, success
    const [selectedCity, setSelectedCity] = useState(null);
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [orderNotes, setOrderNotes] = useState('');
    const [lastOrder, setLastOrder] = useState(null);

    // Phone verification state
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otpCode, setOtpCode] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const [verificationError, setVerificationError] = useState('');

    // Loading states
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // Persist cart to localStorage
    useEffect(() => {
        localStorage.setItem('coq_cart', JSON.stringify(cart));
    }, [cart]);

    // Persist customer to localStorage
    useEffect(() => {
        if (customer) {
            localStorage.setItem('coq_customer', JSON.stringify(customer));
        }
    }, [customer]);

    // Load delivery zones removed - using simple city selection now

    // Cart functions
    const addToCart = useCallback((item) => {
        setCart(prev => {
            const existing = prev.find(i => i.id === item.id);
            if (existing) {
                return prev.map(i =>
                    i.id === item.id
                        ? { ...i, qty: i.qty + (item.qty || 1) }
                        : i
                );
            }
            return [...prev, { ...item, qty: item.qty || 1 }];
        });
    }, []);

    const removeFromCart = useCallback((itemId) => {
        setCart(prev => prev.filter(i => i.id !== itemId));
    }, []);

    const updateQuantity = useCallback((itemId, qty) => {
        if (qty <= 0) {
            removeFromCart(itemId);
            return;
        }
        setCart(prev => prev.map(i =>
            i.id === itemId ? { ...i, qty } : i
        ));
    }, [removeFromCart]);

    const clearCart = useCallback(() => {
        setCart([]);
    }, []);

    // Calculate totals - 10% tax (consistent with Cart), FREE DELIVERY
    const TAX_RATE = 0.1;
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const tax = Math.round(subtotal * TAX_RATE);
    const deliveryFee = 0; // Free delivery
    const total = subtotal + tax + deliveryFee;
    const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

    // Minimum order validation (kept low)
    const minOrder = 50;
    const meetsMinimum = subtotal >= minOrder;

    // Phone verification functions
    const sendOTP = useCallback(async () => {
        if (!phoneNumber || phoneNumber.length < 9) {
            setVerificationError('Veuillez entrer un numéro de téléphone valide');
            return false;
        }

        setIsVerifying(true);
        setVerificationError('');

        try {
            const formattedPhone = formatMoroccanPhone(phoneNumber);

            // Check if blacklisted
            const isBlacklisted = await isCustomerBlacklisted(formattedPhone);
            if (isBlacklisted) {
                setVerificationError('Ce numéro ne peut pas passer de commande. Contactez le restaurant.');
                setIsVerifying(false);
                return false;
            }

            // Generate and store OTP
            const code = generateOTP();

            if (isSupabaseConfigured()) {
                await storeOTP(formattedPhone, code);
            }

            // In production, you would send this via SMS/WhatsApp
            // For now, we'll show it in an alert (REMOVE IN PRODUCTION!)
            console.log('OTP Code:', code);
            alert(`📱 Code de vérification: ${code}\n\n(En production, ce code sera envoyé par WhatsApp)`);

            setOtpSent(true);
            setIsVerifying(false);
            return true;
        } catch (err) {
            setVerificationError('Erreur lors de l\'envoi du code. Réessayez.');
            setIsVerifying(false);
            return false;
        }
    }, [phoneNumber]);

    const verifyPhone = useCallback(async () => {
        if (!otpCode || otpCode.length !== 6) {
            setVerificationError('Veuillez entrer le code à 6 chiffres');
            return false;
        }

        setIsVerifying(true);
        setVerificationError('');

        try {
            const formattedPhone = formatMoroccanPhone(phoneNumber);

            let isValid = true;
            if (isSupabaseConfigured()) {
                const result = await verifyOTP(formattedPhone, otpCode);
                isValid = result.valid;
            }

            if (isValid) {
                // Get or create customer
                const customerResult = await getOrCreateCustomer(formattedPhone);
                if (customerResult.success) {
                    setCustomer({
                        ...customerResult.customer,
                        phone: formattedPhone,
                        is_verified: true
                    });
                } else {
                    // Fallback for non-Supabase
                    setCustomer({
                        phone: formattedPhone,
                        is_verified: true
                    });
                }

                setCheckoutStep('address');
                setIsVerifying(false);
                return true;
            } else {
                setVerificationError('Code incorrect. Réessayez.');
                setIsVerifying(false);
                return false;
            }
        } catch (err) {
            setVerificationError('Erreur de vérification. Réessayez.');
            setIsVerifying(false);
            return false;
        }
    }, [phoneNumber, otpCode]);

    // Place order
    const placeOrder = useCallback(async (customerName) => {
        if (!meetsMinimum) {
            setError(`Commande minimum: ${minOrder} DH`);
            return null;
        }

        if (!selectedCity) {
            setError('Veuillez sélectionner une ville');
            return null;
        }

        if (!deliveryAddress.trim()) {
            setError('Veuillez entrer votre adresse de livraison');
            return null;
        }

        setIsLoading(true);
        setError(null);

        try {
            const orderData = {
                customerName: customerName,
                customerPhone: customer?.phone || phoneNumber,
                deliveryAddress: deliveryAddress,
                deliveryZone: selectedCity,
                items: cart.map(item => ({
                    id: item.id,
                    title: item.title,
                    price: item.price,
                    qty: item.qty
                })),
                subtotal: subtotal,
                tax: tax,
                deliveryFee: deliveryFee,
                total: total,
                paymentMethod: 'COD',
                notes: orderNotes
            };

            let order;

            if (isSupabaseConfigured()) {
                try {
                    // Add 10 second timeout to prevent hanging forever
                    const timeoutPromise = new Promise((_, reject) =>
                        setTimeout(() => reject(new Error('timeout')), 10000)
                    );

                    const result = await Promise.race([createOrder(orderData), timeoutPromise]);

                    if (!result.success) {
                        throw new Error(result.error);
                    }
                    order = result.order;
                } catch (supabaseError) {
                    // Fallback to localStorage if Supabase fails/times out
                    console.warn('Supabase order failed, using localStorage:', supabaseError.message);
                    order = {
                        ...orderData,
                        id: `local-${Date.now()}`,
                        order_number: `COQ-${Date.now().toString(36).toUpperCase()}`,
                        status: 'pending',
                        created_at: new Date().toISOString()
                    };
                    const orders = JSON.parse(localStorage.getItem('coq_orders') || '[]');
                    orders.push(order);
                    localStorage.setItem('coq_orders', JSON.stringify(orders));
                }
            } else {
                // Fallback for local testing
                order = {
                    ...orderData,
                    id: `local-${Date.now()}`,
                    order_number: `COQ-${Date.now().toString(36).toUpperCase()}`,
                    status: 'pending',
                    created_at: new Date().toISOString()
                };

                // Save to localStorage for testing
                const orders = JSON.parse(localStorage.getItem('coq_orders') || '[]');
                orders.push(order);
                localStorage.setItem('coq_orders', JSON.stringify(orders));
            }

            setLastOrder(order);
            clearCart();
            setCheckoutStep('success');
            setIsLoading(false);

            return order;
        } catch (err) {
            setError(err.message || 'Erreur lors de la commande');
            setIsLoading(false);
            return null;
        }
    }, [cart, customer, phoneNumber, selectedCity, deliveryAddress, orderNotes, subtotal, tax, total, meetsMinimum, minOrder, clearCart]);

    // Reset checkout
    const resetCheckout = useCallback(() => {
        setCheckoutStep('cart');
        setSelectedCity(null);
        setDeliveryAddress('');
        setOrderNotes('');
        setPhoneNumber('');
        setOtpCode('');
        setOtpSent(false);
        setVerificationError('');
        setError(null);
    }, []);

    // Context value
    const value = {
        // Cart
        cart,
        cartCount,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,

        // Totals
        subtotal,
        deliveryFee,
        total,
        minOrder,
        meetsMinimum,

        // Customer
        customer,
        setCustomer,

        // Checkout flow
        checkoutStep,
        setCheckoutStep,
        selectedCity,
        setSelectedCity,
        deliveryAddress,
        setDeliveryAddress,
        orderNotes,
        setOrderNotes,

        // Phone verification
        phoneNumber,
        setPhoneNumber,
        otpCode,
        setOtpCode,
        otpSent,
        sendOTP,
        verifyPhone,
        isVerifying,
        verificationError,

        // Order
        placeOrder,
        lastOrder,
        resetCheckout,

        // Loading/Error
        isLoading,
        error,
        setError
    };

    return (
        <OrderContext.Provider value={value}>
            {children}
        </OrderContext.Provider>
    );
}

export default OrderContext;
