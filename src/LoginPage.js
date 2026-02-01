/*
  LoginPage - Professional login page for Coq Magic
  Based on restaurant industry best practices:
  - Login is OPTIONAL for customers (guest checkout available)
  - This page is for returning customers who want order history/loyalty
*/

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

// SVG Icons
function IconMail() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>;
}

function IconLock() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>;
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

// Inject CSS with mobile-optimized Google button
const INJECT_CSS = `
.login-page{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:var(--bg)}
.login-card{width:100%;max-width:420px;background:var(--card);border-radius:20px;padding:40px 32px;border:1px solid var(--border);box-shadow:0 20px 60px rgba(0,0,0,0.15)}
.login-logo{text-align:center;margin-bottom:32px}
.login-logo img{height:60px;margin-bottom:16px}
.login-logo h1{font-size:28px;font-weight:900;color:var(--text);margin:0}
.login-logo p{color:var(--muted);margin-top:8px;font-size:14px}
.login-form{display:flex;flex-direction:column;gap:20px}
.input-group{position:relative}
.input-group input{width:100%;padding:16px 16px 16px 48px;border-radius:12px;border:2px solid var(--border);background:var(--luxury-dark);color:var(--text);font-size:15px;transition:all 0.3s;box-sizing:border-box}
.input-group input:focus{outline:none;border-color:var(--accent);background:var(--card)}
.input-group input::placeholder{color:var(--muted)}
.input-icon{position:absolute;left:16px;top:50%;transform:translateY(-50%);color:var(--muted);pointer-events:none}
.input-toggle{position:absolute;right:16px;top:50%;transform:translateY(-50%);color:var(--muted);cursor:pointer;background:none;border:none;padding:4px}
.input-toggle:hover{color:var(--accent)}
.login-btn{width:100%;padding:16px;border-radius:12px;border:none;background:linear-gradient(135deg,var(--accent),var(--gold));color:white;font-size:16px;font-weight:700;cursor:pointer;transition:all 0.3s;font-family:'Unbounded',sans-serif}
.login-btn:hover{transform:translateY(-2px);box-shadow:0 8px 25px rgba(220,20,20,0.3)}
.login-btn:disabled{opacity:0.6;cursor:not-allowed;transform:none}
.login-error{background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);color:#ef4444;padding:12px 16px;border-radius:10px;font-size:14px;margin-bottom:8px}
.login-links{text-align:center;margin-top:24px;padding-top:24px;border-top:1px solid var(--border)}
.login-links a{color:var(--accent);text-decoration:none;font-weight:600;font-size:14px}
.login-links a:hover{text-decoration:underline}
.login-divider{display:flex;align-items:center;gap:16px;margin:20px 0;color:var(--muted);font-size:13px}
.login-divider::before,.login-divider::after{content:'';flex:1;height:1px;background:var(--border)}
.google-btn{width:100%;padding:16px 20px;border-radius:12px;border:2px solid var(--border);background:var(--card);color:var(--text);font-size:15px;font-weight:600;cursor:pointer;transition:all 0.3s;display:flex;align-items:center;justify-content:center;gap:12px;box-sizing:border-box;font-family:'Inter',sans-serif}
.google-btn:hover{border-color:var(--accent);background:var(--luxury-dark);transform:translateY(-2px)}
.google-btn:disabled{opacity:0.6;cursor:not-allowed;transform:none}
.google-btn svg{flex-shrink:0}
.skip-link{display:block;text-align:center;margin-top:20px;color:var(--muted);font-size:13px;text-decoration:none;transition:color 0.3s}
.skip-link:hover{color:var(--accent)}

@media(max-width:480px){
  .login-card{padding:32px 20px;border-radius:16px}
  .login-logo h1{font-size:24px}
  .login-form{gap:16px}
  .input-group input{padding:14px 14px 14px 44px;font-size:16px}
  .login-btn,.google-btn{padding:14px 16px;font-size:15px}
  .google-btn{gap:10px}
}
`;

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { signIn, signInWithGoogle, error, clearError } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);

    // Where to redirect after login
    const from = location.state?.from?.pathname || '/';

    // Clear error when component mounts
    useEffect(() => {
        clearError();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        clearError();

        if (!email || !password) {
            return;
        }

        setIsSubmitting(true);
        const result = await signIn(email, password);
        setIsSubmitting(false);

        if (result.success) {
            navigate(from, { replace: true });
        }
    };

    const handleGoogleSignIn = async () => {
        setIsGoogleLoading(true);
        await signInWithGoogle();
        // Note: Google OAuth will redirect, so we don't need to handle success here
    };

    // Inject styles
    useEffect(() => {
        if (!document.getElementById('login-styles')) {
            const style = document.createElement('style');
            style.id = 'login-styles';
            style.textContent = INJECT_CSS;
            document.head.appendChild(style);
        }
    }, []);

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-logo">
                    <img src="/coqlogo-Photoroom.png" alt="Coq Magic" onError={(e) => { e.target.style.display = 'none'; }} />
                    <h1>Coq Magic</h1>
                    <p>Connectez-vous à votre compte</p>
                </div>

                {error && (
                    <div className="login-error">{error}</div>
                )}

                {/* Google Sign-In - Recommended for ease */}
                <button
                    onClick={handleGoogleSignIn}
                    className="google-btn"
                    disabled={isGoogleLoading}
                >
                    <IconGoogle />
                    <span>{isGoogleLoading ? 'Redirection...' : 'Continuer avec Google'}</span>
                </button>

                <div className="login-divider">ou avec email</div>

                <form className="login-form" onSubmit={handleSubmit}>
                    <div className="input-group">
                        <span className="input-icon"><IconMail /></span>
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <span className="input-icon"><IconLock /></span>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Mot de passe"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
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

                    <button
                        type="submit"
                        className="login-btn"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Connexion...' : 'Se Connecter'}
                    </button>
                </form>

                <div className="login-links">
                    <p style={{ color: 'var(--muted)', marginBottom: 12 }}>
                        Pas encore de compte?
                    </p>
                    <Link to="/signup" onClick={clearError}>Créer un compte</Link>
                </div>

                {/* Skip to ordering - Best practice for restaurant sites */}
                <Link to="/menu" className="skip-link">
                    Continuer sans compte →
                </Link>
            </div>
        </div>
    );
}
