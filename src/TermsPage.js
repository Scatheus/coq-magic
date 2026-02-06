import React, { useEffect } from 'react';

export default function TermsPage() {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>
            <div className="section-title">
                <div>
                    <h2><span>Conditions</span> <span style={{ color: 'var(--accent)' }}>Générales</span></h2>
                    <div style={{ color: 'var(--muted)' }}>Dernière mise à jour : 06 Février 2026</div>
                </div>
            </div>

            <div className="card" style={{ maxWidth: 800, margin: '0 auto', padding: 32 }}>
                <section style={{ marginBottom: 32 }}>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>1. Acceptation des Conditions</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                        En accédant au site web de <strong>Coq Magic</strong> et en commandant nos produits, vous acceptez sans réserve les présentes Conditions Générales d'Utilisation (CGU) et de Vente (CGV).
                    </p>
                </section>

                <section style={{ marginBottom: 32 }}>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>2. Commandes et Disponibilité</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                        Nos plats sont proposés dans la limite des stocks disponibles. En cas d'indisponibilité d'un produit après passation de votre commande, nous vous en informerons dans les meilleurs délais pour vous proposer un remplacement ou une annulation.
                    </p>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6, marginTop: 12 }}>
                        Coq Magic se réserve le droit de refuser toute commande d'un client avec lequel il existerait un litige relatif au paiement d'une commande antérieure.
                    </p>
                </section>

                <section style={{ marginBottom: 32 }}>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>3. Prix et Paiement</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                        Les prix de nos produits sont indiqués en Dirhams Marocains (MAD) toutes taxes comprises (TTC). Coq Magic se réserve le droit de modifier ses prix à tout moment, mais les produits seront facturés sur la base des tarifs en vigueur au moment de la validation de la commande.
                    </p>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6, marginTop: 12 }}>
                        Le paiement s'effectue généralement à la livraison (espèces) ou via les moyens de paiement électronique disponibles sur le site.
                    </p>
                </section>

                <section style={{ marginBottom: 32 }}>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>4. Livraison</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                        Les délais de livraison indiqués sont des estimations et peuvent varier en fonction de l'affluence, des conditions de circulation ou de la météo. Coq Magic ne saurait être tenu responsable des conséquences dues à un retard d'acheminement, mais nous ferons toujours notre maximum pour vous livrer chaud et rapidement.
                    </p>
                </section>

                <section style={{ marginBottom: 32 }}>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>5. Allergènes et Santé</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                        Nos plats peuvent contenir des allergènes (gluten, œufs, arachides, etc.). Si vous souffrez d'une allergie alimentaire, il est impératif de nous le signaler dans la section "Notes" lors de votre commande ou de nous contacter par téléphone avant de commander. Coq Magic décline toute responsabilité en cas de réaction allergique si celle-ci n'a pas été signalée pro-activement.
                    </p>
                </section>

                <section style={{ marginBottom: 32 }}>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>6. Propriété Intellectuelle</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                        Tous les éléments du site Coq Magic (textes, images, logos, charte graphique) sont et restent la propriété intellectuelle et exclusive de Coq Magic. Nul n'est autorisé à reproduire, exploiter, rediffuser, ou utiliser à quelque titre que ce soit, même partiellement, des éléments du site.
                    </p>
                </section>

                <section>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>7. Juridiction</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                        Les présentes conditions sont soumises à la loi marocaine. En cas de litige, les tribunaux compétents de Rabat seront seuls compétents, après une tentative de règlement à l'amiable.
                    </p>
                </section>
            </div>
        </div>
    );
}
