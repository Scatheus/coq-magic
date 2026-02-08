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
                        Le paiement s'effectue généralement à la livraison (espèces — <strong>Cash On Delivery</strong>). Dans ce cas, le client s'engage à remettre au livreur le <strong>montant exact</strong> indiqué lors de la validation de la commande, au moment de la livraison. Des moyens de paiement électronique peuvent également être proposés selon disponibilité.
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
                        Nos plats peuvent contenir des allergènes (gluten, œufs, arachides, etc.) et peuvent être préparés dans un environnement où des traces d'allergènes sont susceptibles d'être présentes. Si vous souffrez d'une allergie alimentaire, il est impératif de nous le signaler dans la section "Notes" lors de votre commande et/ou de nous contacter par téléphone avant de commander. En l'absence d'information claire et préalable fournie par le client, <strong>Coq Magic ne pourra être tenu responsable</strong> d'une réaction allergique.
                    </p>
                </section>

                <section style={{ marginBottom: 32 }}>
                    <h3 style={{ color: 'var(--text)', marginBottom: 16 }}>6. Propriété de l'Infrastructure</h3>
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                        Le design, les photos et la marque Coq Magic sont la propriété exclusive de l'enseigne. L'architecture logicielle et le code source de cette plateforme sont protégés par le droit d'auteur et leur exploitation est strictement limitée au cadre du présent service. Toute reproduction ou tentative d'extraction de données est formellement interdite.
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
