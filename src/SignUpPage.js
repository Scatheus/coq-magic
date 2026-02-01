/*
  SignUpPage - Client registration page for Coq Magic
  Best practice: Login optional, but accounts enable order history & loyalty
*/

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from './AuthContext';

// SVG Icons
function IconMail() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>;
}

function IconLock() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>;
}

function IconUser() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;
}

function IconPhone() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>;
}

function IconCheck() {
    return <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;
}

function IconEye() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>;
}

function IconEyeOff() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>;
}

function IconGoogle() {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
    );
}

// Inject CSS with mobile optimization
const INJECT_CSS = `
.signup-page{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:var(--bg)}
.signup-card{width:100%;max-width:440px;background:var(--card);border-radius:20px;padding:40px 32px;border:1px solid var(--border);box-shadow:0 20px 60px rgba(0,0,0,0.15)}
.signup-logo{text-align:center;margin-bottom:28px}
.signup-logo img{height:50px;margin-bottom:12px}
.signup-logo h1{font-size:24px;font-weight:900;color:var(--text);margin:0}
.signup-logo p{color:var(--muted);margin-top:8px;font-size:14px}
.signup-form{display:flex;flex-direction:column;gap:16px}
.input-group{position:relative}
.input-group input{width:100%;padding:14px 14px 14px 44px;border-radius:10px;border:2px solid var(--border);background:var(--luxury-dark);color:var(--text);font-size:15px;transition:all 0.3s;box-sizing:border-box}
.input-group input:focus{outline:none;border-color:var(--accent);background:var(--card)}
.input-group input::placeholder{color:var(--muted)}
.input-icon{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--muted);pointer-events:none}
.input-toggle{position:absolute;right:14px;top:50%;transform:translateY(-50%);color:var(--muted);cursor:pointer;background:none;border:none;padding:4px}
.signup-btn{width:100%;padding:14px;border-radius:10px;border:none;background:linear-gradient(135deg,var(--accent),var(--gold));color:white;font-size:15px;font-weight:700;cursor:pointer;transition:all 0.3s;font-family:'Unbounded',sans-serif;margin-top:8px}
.signup-btn:hover{transform:translateY(-2px);box-shadow:0 8px 25px rgba(220,20,20,0.3)}
.signup-btn:disabled{opacity:0.6;cursor:not-allowed;transform:none}
.signup-error{background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);color:#ef4444;padding:12px 16px;border-radius:10px;font-size:14px}
.signup-success{background:var(--card);border:2px solid rgba(34,197,94,0.3);padding:32px 24px;border-radius:16px;text-align:center}
.signup-success-icon{width:64px;height:64px;background:rgba(34,197,94,0.1);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 20px;color:#22c55e}
.signup-links{text-align:center;margin-top:20px;padding-top:20px;border-top:1px solid var(--border)}
.signup-links a{color:var(--accent);text-decoration:none;font-weight:600;font-size:14px}
.password-strength{height:4px;border-radius:2px;margin-top:8px;background:var(--border);overflow:hidden}
.password-strength-bar{height:100%;border-radius:2px;transition:all 0.3s}
.signup-divider{display:flex;align-items:center;gap:16px;margin:16px 0;color:var(--muted);font-size:13px}
.signup-divider::before,.signup-divider::after{content:'';flex:1;height:1px;background:var(--border)}
.google-btn{width:100%;padding:16px 20px;border-radius:12px;border:2px solid var(--border);background:var(--card);color:var(--text);font-size:15px;font-weight:600;cursor:pointer;transition:all 0.3s;display:flex;align-items:center;justify-content:center;gap:12px;box-sizing:border-box;font-family:'Inter',sans-serif}
.google-btn:hover{border-color:var(--accent);background:var(--luxury-dark);transform:translateY(-2px)}
.google-btn:disabled{opacity:0.6;cursor:not-allowed;transform:none}
.google-btn svg{flex-shrink:0}
.skip-link{display:block;text-align:center;margin-top:16px;color:var(--muted);font-size:13px;text-decoration:none;transition:color 0.3s}
.skip-link:hover{color:var(--accent)}
.email-note{background:rgba(59,130,246,0.1);border:1px solid rgba(59,130,246,0.2);border-radius:8px;padding:12px;margin-top:16px;font-size:13px;color:var(--muted);line-height:1.5}
.email-note strong{color:var(--text)}

@media(max-width:480px){
  .signup-card{padding:28px 20px;border-radius:16px}
  .signup-logo h1{font-size:22px}
  .signup-form{gap:14px}
  .input-group input{padding:13px 13px 13px 40px;font-size:16px}
  .signup-btn,.google-btn{padding:14px 16px;font-size:15px}
  .google-btn{gap:10px}
}
`;

export default function SignUpPage() {
    const { signUp, signInWithGoogle, error, clearError } = useAuth();

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [localError, setLocalError] = useState(null);

    // Clear errors on mount
    useEffect(() => {
        clearError();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const updateField = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        setLocalError(null);
    };

    // Password strength checker
    const getPasswordStrength = (password) => {
        let strength = 0;
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        return strength;
    };

    const strengthColors = ['#ef4444', '#f97316', '#eab308', '#22c55e'];
    const strength = getPasswordStrength(formData.password);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError(null);
        clearError();

        // Validation
        if (!formData.fullName || !formData.email || !formData.password) {
            setLocalError('Veuillez remplir tous les champs obligatoires');
            return;
        }

        if (formData.password.length < 6) {
            setLocalError('Le mot de passe doit contenir au moins 6 caractères');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setLocalError('Les mots de passe ne correspondent pas');
            return;
        }

        setIsSubmitting(true);
        const result = await signUp(
            formData.email,
            formData.password,
            formData.fullName,
            formData.phone || null
        );
        setIsSubmitting(false);

        if (result.success) {
            setSuccess(true);
        }
    };

    const handleGoogleSignIn = async () => {
        setIsGoogleLoading(true);
        await signInWithGoogle();
        // Google OAuth will redirect
    };

    // Inject styles
    useEffect(() => {
        if (!document.getElementById('signup-styles')) {
            const style = document.createElement('style');
            style.id = 'signup-styles';
            style.textContent = INJECT_CSS;
            document.head.appendChild(style);
        }
    }, []);

    if (success) {
        return (
            <div className="signup-page">
                <div className="signup-card">
                    <div className="signup-success">
                        <div className="signup-success-icon">
                            <IconCheck />
                        </div>
                        <h2 style={{ color: 'var(--text)', marginBottom: 12, fontSize: 22 }}>Vérifiez votre email</h2>
                        <p style={{ color: 'var(--muted)', margin: '0 0 20px', lineHeight: 1.6, fontSize: 14 }}>
                            Un email de confirmation a été envoyé à<br />
                            <strong style={{ color: 'var(--text)' }}>{formData.email}</strong>
                        </p>
                        <div className="email-note">
                            <strong>Vous ne voyez pas l'email?</strong><br />
                            Vérifiez votre dossier spam ou courrier indésirable.
                        </div>
                        <Link
                            to="/menu"
                            className="btn primary"
                            style={{
                                display: 'inline-block',
                                marginTop: 24,
                                padding: '14px 32px',
                                textDecoration: 'none',
                                borderRadius: 10
                            }}
                        >
                            Voir le menu
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const displayError = localError || error;

    return (
        <div className="signup-page">
            <div className="signup-card">
                <div className="signup-logo">
                    <img src="/coqlogo-Photoroom.png" alt="Coq Magic" onError={(e) => { e.target.style.display = 'none'; }} />
                    <h1>Créer un compte</h1>
                    <p>Suivez vos commandes et gagnez des récompenses</p>
                </div>

                {displayError && (
                    <div className="signup-error" style={{ marginBottom: 16 }}>{displayError}</div>
                )}

                {/* Google Sign-In - Quick signup option */}
                <button
                    onClick={handleGoogleSignIn}
                    className="google-btn"
                    disabled={isGoogleLoading}
                >
                    <IconGoogle />
                    <span>{isGoogleLoading ? 'Redirection...' : 'Continuer avec Google'}</span>
                </button>

                <div className="signup-divider">ou avec email</div>

                <form className="signup-form" onSubmit={handleSubmit}>
                    <div className="input-group">
                        <span className="input-icon"><IconUser /></span>
                        <input
                            type="text"
                            placeholder="Nom complet *"
                            value={formData.fullName}
                            onChange={(e) => updateField('fullName', e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <span className="input-icon"><IconMail /></span>
                        <input
                            type="email"
                            placeholder="Email *"
                            value={formData.email}
                            onChange={(e) => updateField('email', e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <span className="input-icon"><IconPhone /></span>
                        <input
                            type="tel"
                            placeholder="Téléphone (optionnel)"
                            value={formData.phone}
                            onChange={(e) => updateField('phone', e.target.value)}
                        />
                    </div>

                    <div className="input-group">
                        <span className="input-icon"><IconLock /></span>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Mot de passe *"
                            value={formData.password}
                            onChange={(e) => updateField('password', e.target.value)}
                            autoComplete="new-password"
                            required
                        />
                        <button
                            type="button"
                            className="input-toggle"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <IconEyeOff /> : <IconEye />}
                        </button>
                    </div>

                    {formData.password && (
                        <div className="password-strength">
                            <div
                                className="password-strength-bar"
                                style={{
                                    width: `${(strength / 4) * 100}%`,
                                    background: strengthColors[strength - 1] || strengthColors[0]
                                }}
                            />
                        </div>
                    )}

                    <div className="input-group">
                        <span className="input-icon"><IconLock /></span>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Confirmer le mot de passe *"
                            value={formData.confirmPassword}
                            onChange={(e) => updateField('confirmPassword', e.target.value)}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="signup-btn"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Création...' : 'Créer mon compte'}
                    </button>
                </form>

                <div className="signup-links">
                    <p style={{ color: 'var(--muted)', marginBottom: 12 }}>
                        Déjà un compte?
                    </p>
                    <Link to="/login" onClick={clearError}>Se connecter</Link>
                </div>

                {/* Skip to ordering - Restaurant best practice */}
                <Link to="/menu" className="skip-link">
                    Commander en tant qu'invité →
                </Link>
            </div>
        </div>
    );
}
