import React from 'react';

/**
 * GlowingRedShadow - A premium, animated red border effect for new orders.
 * Features flowing marquee-style border animation with ping notification dot.
 */
export default function GlowingRedShadow({ children }) {
    return (
        <div className="relative rounded-xl transition-all duration-300"
            style={{
                position: 'relative',
                borderRadius: '16px',
                border: '1px solid rgba(239, 68, 68, 0.4)', // Slightly stronger border
                background: 'rgba(239, 68, 68, 0.03)', // Very subtle red tint
                overflow: 'visible',
                marginBottom: '16px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)' // Subtle shadow
            }}
        >
            {/* Animated Marquee-Style Border */}
            <div style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                borderRadius: '16px',
                padding: '2px',
                background: 'linear-gradient(90deg, transparent, rgba(239, 68, 68, 0.8), transparent)',
                backgroundSize: '200% 100%',
                animation: 'marquee-border 3s linear infinite',
                mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                maskComposite: 'xor',
                WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                WebkitMaskComposite: 'xor'
            }}>
                {/* Inner animated glow */}
                <div style={{
                    position: 'absolute',
                    inset: '2px',
                    borderRadius: '14px',
                    background: 'linear-gradient(90deg, transparent, rgba(239, 68, 68, 0.4), transparent)',
                    backgroundSize: '200% 100%',
                    animation: 'marquee-border-reverse 2s linear infinite'
                }}></div>
            </div>

            {/* Pulse overlay effect */}
            <div style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                borderRadius: '16px',
                boxShadow: '0 0 0 1px rgba(239, 68, 68, 0.0) inset',
                animation: 'pulse-border-red 2s cubic-bezier(0.4, 0, 0.2, 1) infinite'
            }}></div>

            {/* Ping Notification Dot */}
            <div style={{
                position: 'absolute',
                top: '-6px',
                right: '-6px',
                width: '12px',
                height: '12px',
                zIndex: 10
            }}>
                {/* Ping Animation Ring */}
                <span style={{
                    position: 'absolute',
                    display: 'inline-flex',
                    height: '100%',
                    width: '100%',
                    borderRadius: '50%',
                    backgroundColor: '#ef4444',
                    opacity: 0.75,
                    animation: 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite'
                }}></span>
                {/* Solid Dot */}
                <span style={{
                    position: 'relative',
                    display: 'inline-flex',
                    borderRadius: '50%',
                    height: '12px',
                    width: '12px',
                    backgroundColor: '#ef4444'
                }}></span>
            </div>

            {/* Content Container */}
            <div style={{ position: 'relative', zIndex: 1 }}>
                {children}
            </div>

            <style>{`
                @keyframes marquee-border {
                    0% { background-position: -200% 0; }
                    100% { background-position: 200% 0; }
                }
                @keyframes marquee-border-reverse {
                    0% { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }
                @keyframes pulse-border-red {
                    0% { box-shadow: 0 0 0 0px rgba(239, 68, 68, 0.0) inset; }
                    50% { box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.3) inset; }
                    100% { box-shadow: 0 0 0 0px rgba(239, 68, 68, 0.0) inset; }
                }
                @keyframes ping {
                    75%, 100% { transform: scale(2); opacity: 0; }
                }
            `}</style>
        </div>
    );
}
