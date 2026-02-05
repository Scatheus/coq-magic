import React from 'react';

/**
 * GlowingRedShadow - A premium, subtle red pulsed border effect for new orders.
 * Includes a "Ping" notification dot in the top right.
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
            {/* Minimalist Red Border Animation */}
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
