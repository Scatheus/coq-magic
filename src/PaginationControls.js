/*
  PaginationControls - Reusable pagination component for Admin Dashboard
  Features: Page navigation, page size toggle, loading state, URL sync
*/

import React from 'react';

// Icons
const IconChevronLeft = () => (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path d="M15 18l-6-6 6-6" />
    </svg>
);

const IconChevronRight = () => (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path d="M9 18l6-6-6-6" />
    </svg>
);

const IconFirst = () => (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path d="M11 18l-6-6 6-6M17 18l-6-6 6-6" />
    </svg>
);

const IconLast = () => (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path d="M7 18l6-6-6-6M13 18l6-6-6-6" />
    </svg>
);

/**
 * PaginationControls - Reusable pagination component
 * @param {number} currentPage - Current page number (1-indexed)
 * @param {number} totalPages - Total number of pages
 * @param {number} pageSize - Items per page
 * @param {number} totalItems - Total count of items (optional, for display)
 * @param {function} onPageChange - Callback when page changes: (newPage) => void
 * @param {function} onPageSizeChange - Callback when page size changes: (newSize) => void
 * @param {boolean} isLoading - Whether data is currently loading
 * @param {array} pageSizeOptions - Available page size options (default: [10, 20, 50])
 */
export default function PaginationControls({
    currentPage = 1,
    totalPages = 1,
    pageSize = 20,
    totalItems = 0,
    onPageChange,
    onPageSizeChange,
    isLoading = false,
    pageSizeOptions = [10, 20, 50]
}) {
    // Don't render if only 1 page and no page size options needed
    if (totalPages <= 1 && !onPageSizeChange) {
        return null;
    }

    const canGoPrev = currentPage > 1;
    const canGoNext = currentPage < totalPages;

    const handlePrev = () => {
        if (canGoPrev && onPageChange) {
            onPageChange(currentPage - 1);
        }
    };

    const handleNext = () => {
        if (canGoNext && onPageChange) {
            onPageChange(currentPage + 1);
        }
    };

    const handleFirst = () => {
        if (currentPage !== 1 && onPageChange) {
            onPageChange(1);
        }
    };

    const handleLast = () => {
        if (currentPage !== totalPages && onPageChange) {
            onPageChange(totalPages);
        }
    };

    const handlePageSizeChange = (e) => {
        if (onPageSizeChange) {
            onPageSizeChange(Number(e.target.value));
        }
    };

    // Calculate display range
    const startItem = totalItems > 0 ? ((currentPage - 1) * pageSize) + 1 : 0;
    const endItem = Math.min(currentPage * pageSize, totalItems);

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16,
            padding: '16px 0',
            borderTop: '1px solid var(--border)',
            marginTop: 20,
            opacity: isLoading ? 0.6 : 1,
            pointerEvents: isLoading ? 'none' : 'auto',
            transition: 'opacity 0.2s'
        }}>
            {/* Left: Page size selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>Afficher</span>
                <select
                    className="admin-select"
                    value={pageSize}
                    onChange={handlePageSizeChange}
                    disabled={isLoading}
                    style={{
                        padding: '10px 40px 10px 14px',
                        borderRadius: 10,
                        background: 'var(--card)',
                        border: '1px solid var(--border)',
                        color: 'var(--text)',
                        fontSize: 14,
                        cursor: 'pointer',
                        minHeight: 44,
                        appearance: 'none',
                        WebkitAppearance: 'none',
                        MozAppearance: 'none',
                        backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' fill='%23999' viewBox='0 0 24 24'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E\")",
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'right 14px center'
                    }}
                >
                    {pageSizeOptions.map(size => (
                        <option key={size} value={size}>{size}</option>
                    ))}
                </select>
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>par page</span>
            </div>

            {/* Center: Item range display */}
            {totalItems > 0 && (
                <div style={{ color: 'var(--muted)', fontSize: 13 }}>
                    {startItem}-{endItem} sur {totalItems}
                </div>
            )}

            {/* Right: Navigation buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {/* First page */}
                <button
                    type="button"
                    onClick={handleFirst}
                    disabled={!canGoPrev || isLoading}
                    title="Première page"
                    style={{
                        padding: '8px',
                        borderRadius: 6,
                        background: 'var(--card)',
                        border: '1px solid var(--border)',
                        color: canGoPrev ? 'var(--text)' : 'var(--muted)',
                        cursor: canGoPrev ? 'pointer' : 'not-allowed',
                        opacity: canGoPrev ? 1 : 0.5,
                        display: 'flex',
                        alignItems: 'center'
                    }}
                >
                    <IconFirst />
                </button>

                {/* Previous */}
                <button
                    type="button"
                    onClick={handlePrev}
                    disabled={!canGoPrev || isLoading}
                    title="Page précédente"
                    style={{
                        padding: '8px',
                        borderRadius: 6,
                        background: 'var(--card)',
                        border: '1px solid var(--border)',
                        color: canGoPrev ? 'var(--text)' : 'var(--muted)',
                        cursor: canGoPrev ? 'pointer' : 'not-allowed',
                        opacity: canGoPrev ? 1 : 0.5,
                        display: 'flex',
                        alignItems: 'center'
                    }}
                >
                    <IconChevronLeft />
                </button>

                {/* Page indicator */}
                <span style={{
                    padding: '8px 16px',
                    background: 'var(--accent)',
                    color: '#fff',
                    borderRadius: 6,
                    fontSize: 13,
                    fontWeight: 600,
                    minWidth: 80,
                    textAlign: 'center'
                }}>
                    {isLoading ? '...' : `${currentPage} / ${totalPages}`}
                </span>

                {/* Next */}
                <button
                    type="button"
                    onClick={handleNext}
                    disabled={!canGoNext || isLoading}
                    title="Page suivante"
                    style={{
                        padding: '8px',
                        borderRadius: 6,
                        background: 'var(--card)',
                        border: '1px solid var(--border)',
                        color: canGoNext ? 'var(--text)' : 'var(--muted)',
                        cursor: canGoNext ? 'pointer' : 'not-allowed',
                        opacity: canGoNext ? 1 : 0.5,
                        display: 'flex',
                        alignItems: 'center'
                    }}
                >
                    <IconChevronRight />
                </button>

                {/* Last page */}
                <button
                    type="button"
                    onClick={handleLast}
                    disabled={!canGoNext || isLoading}
                    title="Dernière page"
                    style={{
                        padding: '8px',
                        borderRadius: 6,
                        background: 'var(--card)',
                        border: '1px solid var(--border)',
                        color: canGoNext ? 'var(--text)' : 'var(--muted)',
                        cursor: canGoNext ? 'pointer' : 'not-allowed',
                        opacity: canGoNext ? 1 : 0.5,
                        display: 'flex',
                        alignItems: 'center'
                    }}
                >
                    <IconLast />
                </button>
            </div>
        </div>
    );
}
