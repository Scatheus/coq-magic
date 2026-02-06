import React, { useEffect } from 'react';

export default function PrivacyPage() {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>
            <div className="section-title">
                <div>
                    <h2><span>Politique de</span> <span style={{ color: 'var(--accent)' }}>Confidentialité</span></h2>
                    <div style={{ color: 'var(--muted)' }}>Dernière mise à jour : 06 Février 2026</div>
                </div>
            </div>

            <div className="card" style={{ maxWidth: 800, margin: '0 auto', padding: 32 }}>
                <section style={{ marginBottom: 32 }}>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>1. Introduction</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                        Chez <strong>Coq Magic</strong>, nous accordons une grande importance à la confidentialité de vos données. Cette politique vise à vous informer de manière transparente sur les données que nous collectons, l'utilisation que nous en faisons et vos droits, conformément à la réglementation en vigueur au Maroc (Loi 09-08) et aux standards internationaux.
                    </p>
                </section>

                <section style={{ marginBottom: 32 }}>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>2. Collecte des Données via Google OAuth</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6, marginBottom: 12 }}>
                        Pour faciliter votre inscription et votre connexion, nous utilisons le service d'authentification <strong>Google Sign-In</strong>. Lorsque vous choisissez de vous connecter via Google, nous recevons et stockons les informations suivantes :
                    </p>
                    <ul style={{ color: 'var(--muted)', lineHeight: 1.6, paddingLeft: 20 }}>
                        <li><strong>Adresse Email :</strong> Pour identifier votre compte et vous envoyer les confirmations de commande.</li>
                        <li><strong>Nom Complet :</strong> Pour personnaliser votre expérience et l'affichage sur votre profil.</li>
                        <li><strong>Photo de Profil :</strong> (Optionnel) Pour personnaliser votre avatar dans l'espace utilisateur.</li>
                    </ul>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6, marginTop: 12 }}>
                        Nous ne récupérons <strong>aucun mot de passe</strong> Google ni aucune autre donnée privée (contacts, drive, etc.).
                    </p>
                </section>

                <section style={{ marginBottom: 32 }}>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>3. Conformité à la Loi 09-08 (Maroc)</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                        Conformément à la loi n° 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel, vous disposez d'un droit d'accès, de rectification et d'opposition au traitement de vos données personnelles.
                    </p>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6, marginTop: 12 }}>
                        Ce traitement a fait l'objet d'une déclaration auprès de la <strong>CNDP</strong> (Commission Nationale de contrôle de la protection des Données à caractère Personnel).
                    </p>
                </section>

                <section style={{ marginBottom: 32 }}>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>4. Utilisation des Données</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                        Vos données sont utilisées exclusivement pour :
                    </p>
                    <ul style={{ color: 'var(--muted)', lineHeight: 1.6, paddingLeft: 20 }}>
                        <li>Gérer vos commandes et livraisons.</li>
                        <li>Vous contacter en cas de problème avec une commande.</li>
                        <li>Améliorer nos services et personnaliser votre expérience.</li>
                    </ul>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6, marginTop: 12 }}>
                        Nous ne vendons, ni ne louons, ni ne partageons vos données avec des tiers à des fins commerciales sans votre consentement explicite.
                    </p>
                </section>

                <section style={{ marginBottom: 32 }}>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>5. Sécurité</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                        Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles (chiffrement SSL, pare-feu, accès restreints) pour protéger vos données contre tout accès non autorisé, perte ou altération.
                    </p>
                </section>

                <section style={{ marginBottom: 32 }}>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>6. Suppression des Données</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                        Vous pouvez à tout moment demander la suppression complète de votre compte et de vos données associées :
                    </p>
                    <ul style={{ color: 'var(--muted)', lineHeight: 1.6, paddingLeft: 20 }}>
                        <li>Directement depuis votre espace <strong>Mon Compte</strong> (si l'option est disponible).</li>
                        <li>Ou en nous envoyant un email à : <strong>privacy@coqmagic.ma</strong></li>
                    </ul>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6, marginTop: 12 }}>
                        Si vous avez utilisé Google Sign-In, vous pouvez également révoquer l'accès de notre application via les <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>paramètres de sécurité Google</a>.
                    </p>
                </section>

                <section>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>7. Contact</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                        Pour toute question concernant cette politique de confidentialité, vous pouvez nous contacter à l'adresse suivante :<br /><br />
                        <strong>Coq Magic</strong><br />
                        Service Juridique / Données Personnelles<br />
                        Rabat, Maroc<br />
                        Email : restocoq.nk@gmail.com
                    </p>
                </section>
            </div>
        </div>
    );
}
