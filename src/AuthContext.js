/*
  AuthContext - Supabase Authentication with Role-Based Access Control
  
  Provides:
  - Login/Logout/SignUp functions
  - User state management
  - Role-based access checking
  - Session persistence
*/

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from './supabaseClient';

const AuthContext = createContext(null);

// Role hierarchy for permission checking
const ROLE_HIERARCHY = {
    admin: 4,
    manager: 3,
    equipier: 2,
    client: 1,
    visitor: 0
};

const VALID_ROLES = ['admin', 'manager', 'equipier', 'client'];

// Role can come from: 1) JWT app_metadata (after Supabase SQL sets raw_app_meta_data), 2) user_profiles table
function getRoleFromUser(user) {
    const fromJwt = user?.app_metadata?.user_role;
    if (fromJwt && VALID_ROLES.includes(fromJwt)) return fromJwt;
    return null;
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Initialize auth state
    useEffect(() => {
        let isMounted = true;
        let timeoutId = null;
        console.log('AuthProvider: Initializing...');

        const initAuth = async () => {
            try {
                // STEP 1: Immediately restore profile from localStorage (fast restore)
                const savedProfile = localStorage.getItem('coq_profile');
                if (savedProfile && isMounted) {
                    try {
                        const parsed = JSON.parse(savedProfile);
                        if (parsed && parsed.role) {
                            console.log('AuthProvider: Restored profile from localStorage:', parsed);
                            setProfile(parsed);
                        }
                    } catch (e) {
                        console.error('Failed to parse saved profile:', e);
                        localStorage.removeItem('coq_profile');
                    }
                }

                // STEP 2: Check for demo accounts
                const savedAuth = localStorage.getItem('coq_auth');
                if (savedAuth && isMounted) {
                    try {
                        const parsed = JSON.parse(savedAuth);
                        if (parsed.user?.id?.startsWith('demo-')) {
                            console.log('Restoring demo session:', parsed.user.email);
                            setUser(parsed.user);
                            setProfile(parsed.profile);
                            setLoading(false);
                            return; // Demo session restored, skip Supabase
                        }
                    } catch (e) {
                        console.error('Failed to parse saved auth:', e);
                        localStorage.removeItem('coq_auth');
                    }
                }

                if (!isSupabaseConfigured()) {
                    setLoading(false);
                    return;
                }

                // STEP 3: Get session with short timeout so we don't block UI when Supabase is slow (e.g. project paused/cold start)
                const GET_SESSION_TIMEOUT_MS = 4000;
                const sessionPromise = supabase.auth.getSession();
                let session = null;
                let sessionError = null;
                let getSessionTimedOut = false;
                try {
                    const result = await Promise.race([
                        sessionPromise.then(({ data, error }) => ({ session: data?.session, error })),
                        new Promise((_, reject) =>
                            setTimeout(() => reject(new Error('getSession timeout')), GET_SESSION_TIMEOUT_MS)
                        )
                    ]);
                    session = result.session;
                    sessionError = result.error;
                } catch (raceErr) {
                    getSessionTimedOut = (raceErr?.message === 'getSession timeout');
                    if (getSessionTimedOut) {
                        console.warn('Auth: getSession slow, using cached profile for fast UI');
                    }
                }

                if (!isMounted) return;

                if (session?.user) {
                    setUser(session.user);
                    const savedProfileRaw = localStorage.getItem('coq_profile');
                    if (savedProfileRaw && isMounted) {
                        try {
                            const parsed = JSON.parse(savedProfileRaw);
                            if (parsed?.role && parsed?.email === session.user.email) setProfile(parsed);
                        } catch (e) { /* ignore */ }
                    }
                    if (isMounted) {
                        setLoading(false);
                        if (timeoutId) clearTimeout(timeoutId);
                    }
                    (async () => {
                        try {
                            let { data: profileData } = await supabase
                                .from('user_profiles')
                                .select('*')
                                .eq('id', session.user.id)
                                .maybeSingle();
                            if (!profileData) {
                                const byEmail = await supabase
                                    .from('user_profiles')
                                    .select('*')
                                    .eq('email', session.user.email)
                                    .maybeSingle();
                                if (byEmail.data) profileData = byEmail.data;
                            }
                            if (isMounted) {
                                const effectiveRole = getRoleFromUser(session.user) || profileData?.role || 'client';
                                const finalProfile = { ...(profileData || {}), role: effectiveRole, email: session.user.email };
                                setProfile(finalProfile);
                                localStorage.setItem('coq_profile', JSON.stringify(finalProfile));
                            }
                        } catch (e) { /* ignore */ }
                    })();
                } else if (sessionError) {
                    setUser(null);
                    setProfile(null);
                    localStorage.removeItem('coq_profile');
                    if (isMounted) { setLoading(false); if (timeoutId) clearTimeout(timeoutId); }
                } else if (getSessionTimedOut) {
                    // getSession() was slow - show UI from cache; when it resolves we'll update
                    const savedProfileRaw = localStorage.getItem('coq_profile');
                    const parsed = savedProfileRaw ? (() => { try { return JSON.parse(savedProfileRaw); } catch (e) { return null; } })() : null;
                    if (parsed?.role && parsed?.email && isMounted) {
                        setUser({ id: parsed.id, email: parsed.email });
                        setProfile(parsed);
                        setLoading(false);
                        if (timeoutId) clearTimeout(timeoutId);
                        sessionPromise.then(({ data }) => {
                            if (!isMounted) return;
                            if (data?.session?.user) {
                                setUser(data.session.user);
                                setProfile(prev => prev ? { ...prev, email: data.session.user.email } : prev);
                            } else {
                                setUser(null);
                                setProfile(null);
                                localStorage.removeItem('coq_profile');
                            }
                        }).catch(() => {});
                    } else {
                        setUser(null);
                        setProfile(null);
                        if (isMounted) { setLoading(false); if (timeoutId) clearTimeout(timeoutId); }
                    }
                } else {
                    setUser(null);
                    setProfile(null);
                    localStorage.removeItem('coq_profile');
                    if (isMounted) { setLoading(false); if (timeoutId) clearTimeout(timeoutId); }
                }
            } catch (err) {
                // Suppress AbortError - this happens during React StrictMode double-mounting
                if (err.name === 'AbortError') {
                    console.log('Auth init aborted (expected during development)');
                    return;
                }
                console.error('Auth init error:', err);
            } finally {
                if (isMounted) {
                    setLoading(false);
                    if (timeoutId) clearTimeout(timeoutId);
                }
            }
        };

        // Failsafe timeout so we never hang forever (profile is restored from localStorage so dashboard won't show Accès Refusé)
        timeoutId = setTimeout(() => {
            if (isMounted) {
                console.warn('Auth init timeout (12s) - forcing loading to false');
                setLoading(false);
            }
        }, 12000);

        initAuth();

        // Listen for auth changes
        let subscription = null;
        if (isSupabaseConfigured()) {
            const { data } = supabase.auth.onAuthStateChange(
                async (event, session) => {
                    if (!isMounted) return;

                    // Don't clear state on INITIAL_SESSION with null - let initAuth's getSession() drive state (avoids wiping profile on refresh)
                    if (!session?.user) {
                        if (event === 'SIGNED_OUT') {
                            setUser(null);
                            setProfile(null);
                        }
                        if (isMounted) setLoading(false);
                        return;
                    }

                    setUser(session.user);
                    // Restore profile from localStorage immediately so UI never sees user without profile
                    const savedProfileRaw = localStorage.getItem('coq_profile');
                    if (savedProfileRaw) {
                        try {
                            const parsed = JSON.parse(savedProfileRaw);
                            if (parsed?.role && parsed?.email === session.user.email) setProfile(parsed);
                        } catch (e) { /* ignore */ }
                    }
                    try {
                        console.log('Fetching profile for:', session.user.email, session.user.id);

                            let { data: profileData, error: profileError } = await supabase
                                .from('user_profiles')
                                .select('*')
                                .eq('id', session.user.id)
                                .maybeSingle();

                            if (profileError) console.error('Profile fetch by ID error:', profileError);
                            if (profileData) console.log('Profile found by ID:', profileData);

                            if (profileError || !profileData) {
                                console.log('Profile not found by ID, trying email...');
                                const byEmail = await supabase
                                    .from('user_profiles')
                                    .select('*')
                                    .eq('email', session.user.email)
                                    .maybeSingle();

                                if (byEmail.error) console.error('Profile fetch by Email error:', byEmail.error);
                                if (byEmail.data) {
                                    console.log('Profile found by Email:', byEmail.data);
                                    profileData = byEmail.data;
                                }
                            }

                            if (isMounted) {
                                const roleFromJwt = getRoleFromUser(session.user);
                                const effectiveRole = roleFromJwt || profileData?.role || 'client';
                                const finalProfile = { ...profileData, role: effectiveRole, email: session.user.email };
                                console.log('Setting final profile:', finalProfile);
                                setProfile(finalProfile);
                                localStorage.setItem('coq_profile', JSON.stringify(finalProfile));
                            }
                        } catch (err) {
                            console.error('CRITICAL PROFILE FETCH ERROR:', err);
                            if (isMounted) {
                                setProfile({ role: 'client', email: session.user.email });
                            }
                        }
                    if (isMounted) setLoading(false);
                }
            );
            subscription = data?.subscription;
        }

        return () => {
            isMounted = false;
            if (timeoutId) clearTimeout(timeoutId);
            subscription?.unsubscribe();
        };
    }, []);


    // Sign up new user
    const signUp = async (email, password, fullName, phone = null) => {
        setError(null);
        try {
            if (!isSupabaseConfigured()) {
                // Demo mode signup
                const demoUser = { id: `demo-${Date.now()}`, email };
                const demoProfile = {
                    id: demoUser.id,
                    email,
                    full_name: fullName,
                    phone,
                    role: 'client'
                };
                setUser(demoUser);
                setProfile(demoProfile);
                localStorage.setItem('coq_auth', JSON.stringify({ user: demoUser, profile: demoProfile }));
                return { success: true };
            }

            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: { full_name: fullName, phone }
                }
            });

            if (error) throw error;

            // Create user profile
            if (data.user) {
                // Check if profile exists first (race condition with trigger)
                const { data: existing } = await supabase
                    .from('user_profiles')
                    .select('id')
                    .eq('id', data.user.id)
                    .single();

                if (!existing) {
                    await supabase.from('user_profiles').insert([{
                        id: data.user.id,
                        email,
                        full_name: fullName,
                        phone,
                        role: 'client' // Default role for self-signup
                    }]);
                }
            }

            return { success: true, user: data.user };
        } catch (err) {
            setError(err.message);
            return { success: false, error: err.message };
        }
    };

    // Demo accounts for testing (works without Supabase)
    const DEMO_ACCOUNTS = {
        'admin@coqmagic.ma': { password: 'admin123', role: 'admin', name: 'Admin Test' },
        'manager@coqmagic.ma': { password: 'manager123', role: 'manager', name: 'Manager Test' },
        'equipier@coqmagic.ma': { password: 'equipier123', role: 'equipier', name: 'Équipier Test' },
        'client@coqmagic.ma': { password: 'client123', role: 'client', name: 'Client Test' }
    };

    // Sign in with email/password
    const signIn = async (email, password) => {
        setError(null);

        // Check for demo accounts first (works offline)
        const demoAccount = DEMO_ACCOUNTS[email.toLowerCase()];
        if (demoAccount && password === demoAccount.password) {
            const demoUser = { id: `demo-${email}`, email };
            const demoProfile = {
                id: demoUser.id,
                email,
                role: demoAccount.role,
                full_name: demoAccount.name
            };
            setUser(demoUser);
            setProfile(demoProfile);
            localStorage.setItem('coq_auth', JSON.stringify({ user: demoUser, profile: demoProfile }));
            console.log(`Demo login: ${email} as ${demoAccount.role}`);
            return { success: true, user: demoUser };
        }

        try {
            // Add 10 second timeout to prevent hanging forever
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Connexion timeout - Supabase ne répond pas. Vérifiez votre connexion internet ou si le projet Supabase est actif.')), 10000)
            );

            const signInPromise = supabase.auth.signInWithPassword({
                email,
                password
            });

            const { data, error } = await Promise.race([signInPromise, timeoutPromise]);

            if (error) throw error;
            return { success: true, user: data.user };
        } catch (err) {
            setError(err.message);
            return { success: false, error: err.message };
        }
    };

    // Sign in with Google
    const signInWithGoogle = async () => {
        setError(null);
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: window.location.origin
                }
            });

            if (error) throw error;
            return { success: true };
        } catch (err) {
            setError(err.message);
            return { success: false, error: err.message };
        }
    };

    // Clear error
    const clearError = () => {
        setError(null);
    };

    // Sign out
    const signOut = async () => {
        try {
            // Clear React state first
            setUser(null);
            setProfile(null);

            if (isSupabaseConfigured()) {
                // Sign out from Supabase
                await supabase.auth.signOut();

                // Force clear ALL Supabase-related localStorage items
                // This ensures no session data persists
                const keysToRemove = [];
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key && (key.includes('supabase') || key.includes('sb-'))) {
                        keysToRemove.push(key);
                    }
                }
                keysToRemove.forEach(key => localStorage.removeItem(key));
            }

            // Also clear our custom auth storage
            localStorage.removeItem('coq_auth');
            localStorage.removeItem('coq_profile');

            return { success: true };
        } catch (err) {
            console.error('Logout error:', err);
            // Force local cleanup anyway
            setUser(null);
            setProfile(null);
            localStorage.removeItem('coq_auth');
            localStorage.removeItem('coq_profile');
            return { success: true };
        }
    };

    // Check if user has required role
    const hasRole = (requiredRole) => {
        if (!profile) return false;
        const userLevel = ROLE_HIERARCHY[profile.role] || 0;
        const requiredLevel = ROLE_HIERARCHY[requiredRole] || 0;
        return userLevel >= requiredLevel;
    };

    // Check exact role match
    const isRole = (role) => {
        return profile?.role === role;
    };

    // Get role display name
    const getRoleDisplayName = (role) => {
        const names = {
            admin: 'Administrateur',
            manager: 'Gérant',
            equipier: 'Équipier',
            client: 'Client'
        };
        return names[role] || role;
    };

    // Create staff member (admin only)
    const createStaffMember = async (email, password, fullName, role, branch = null) => {
        if (!hasRole('admin')) {
            return { success: false, error: 'Permission refusée' };
        }

        try {
            if (!isSupabaseConfigured()) {
                // Demo mode
                const demoUsers = JSON.parse(localStorage.getItem('coq_demo_users') || '[]');
                const newUser = { id: `staff-${Date.now()}`, email };
                const newProfile = {
                    id: newUser.id,
                    email,
                    full_name: fullName,
                    role,
                    branch,
                    is_active: true
                };
                demoUsers.push({ email, password, user: newUser, profile: newProfile });
                localStorage.setItem('coq_demo_users', JSON.stringify(demoUsers));
                return { success: true, profile: newProfile };
            }

            // Create auth user
            const { data: authData, error: authError } = await supabase.auth.admin.createUser({
                email,
                password,
                email_confirm: true
            });

            if (authError) throw authError;

            // Create profile with role
            const { data: profileData, error: profileError } = await supabase
                .from('user_profiles')
                .insert([{
                    id: authData.user.id,
                    email,
                    full_name: fullName,
                    role,
                    branch,
                    is_active: true
                }])
                .select()
                .single();

            if (profileError) throw profileError;

            return { success: true, profile: profileData };
        } catch (err) {
            return { success: false, error: err.message };
        }
    };

    // Get all staff members (admin/manager only)
    const getStaffMembers = async () => {
        if (!hasRole('manager')) {
            return { success: false, error: 'Permission refusée' };
        }

        try {
            if (!isSupabaseConfigured()) {
                const demoUsers = JSON.parse(localStorage.getItem('coq_demo_users') || '[]');
                const staff = demoUsers
                    .filter(u => ['admin', 'manager', 'equipier'].includes(u.profile?.role))
                    .map(u => u.profile);
                return { success: true, staff };
            }

            const { data, error } = await supabase
                .from('user_profiles')
                .select('*')
                .in('role', ['admin', 'manager', 'equipier'])
                .order('created_at', { ascending: false });

            if (error) throw error;
            return { success: true, staff: data };
        } catch (err) {
            return { success: false, error: err.message };
        }
    };

    const value = {
        user,
        profile,
        loading,
        error,
        isAuthenticated: !!user,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
        hasRole,
        isRole,
        getRoleDisplayName,
        createStaffMember,
        getStaffMembers,
        setError,
        clearError
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
