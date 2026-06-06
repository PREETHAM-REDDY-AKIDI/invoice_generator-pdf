import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { invoiceAPI } from '../services/api';
import InvoiceTable from '../components/InvoiceTable';
import toast from 'react-hot-toast';
import {
  MagnifyingGlass,
  Plus,
  SortAscending,
  SortDescending,
  CaretLeft,
  CaretRight,
} from '@phosphor-icons/react';

const ITEMS_PER_PAGE = 10;

import { useInvoiceStore } from '../store/invoiceStore';

export default function Invoices() {
  const { invoices, loading, fetchInvoices, deleteInvoice } = useInvoiceStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  /* ─── Filtered + Sorted ─── */
  const filteredInvoices = useMemo(() => {
    let result = [...invoices];
    const q = searchQuery.toLowerCase().trim();

    if (q) {
      result = result.filter(
        (inv) =>
          (inv.invoiceNumber || '').toLowerCase().includes(q) ||
          (inv.customerName || inv.customer?.name || '').toLowerCase().includes(q) ||
          (inv.customerEmail || inv.customer?.email || '').toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      let valA, valB;
      if (sortField === 'date') {
        valA = new Date(a.invoiceDate || a.date || a.createdAt || 0).getTime();
        valB = new Date(b.invoiceDate || b.date || b.createdAt || 0).getTime();
      } else if (sortField === 'amount') {
        valA = a.grandTotal || a.total || a.amount || 0;
        valB = b.grandTotal || b.total || b.amount || 0;
      } else {
        valA = (a.invoiceNumber || '').toLowerCase();
        valB = (b.invoiceNumber || '').toLowerCase();
      }

      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [invoices, searchQuery, sortField, sortDir]);

  /* ─── Pagination ─── */
  const totalPages = Math.ceil(filteredInvoices.length / ITEMS_PER_PAGE);
  const paginatedInvoices = filteredInvoices.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortField, sortDir]);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this invoice?')) return;
    try {
      await deleteInvoice(id);
      toast.success('Invoice deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleDownloadPdf = async (id) => {
    try {
      const { data } = await invoiceAPI.downloadPdf(id);
      const url = window.URL.createObjectURL(new Blob([data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('PDF downloaded');
    } catch {
      toast.error('Failed to download PDF');
    }
  };

  const SortIcon = sortDir === 'asc' ? SortAscending : SortDescending;

  return (
    <div className="page-enter">
      {/* ─── Header ─── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 24,
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: '-0.03em',
              marginBottom: 4,
            }}
          >
            Invoices
          </h1>
          <p style={{ fontSize: 14, color: 'var(--color-surface-700)' }}>
            Manage and track all your invoices
          </p>
        </div>
        <Link to="/invoices/create" className="btn btn-primary" id="create-invoice-btn">
          <Plus size={16} weight="bold" />
          New Invoice
        </Link>
      </div>

      {/* ─── Toolbar ─── */}
      <div
        className="card"
        style={{
          padding: 16,
          marginBottom: 16,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          alignItems: 'center',
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: 400 }}>
          <MagnifyingGlass
            size={16}
            weight="bold"
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-surface-600)',
            }}
          />
          <input
            className="input-field"
            placeholder="Search invoices or customers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: 36, width: '100%' }}
            id="invoice-search-input"
          />
        </div>

        {/* Sort buttons */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className={`btn btn-sm ${sortField === 'date' ? 'btn-secondary' : 'btn-ghost'}`}
            onClick={() => toggleSort('date')}
            id="sort-by-date-btn"
          >
            {sortField === 'date' && <SortIcon size={14} weight="bold" />}
            Date
          </button>
          <button
            className={`btn btn-sm ${sortField === 'amount' ? 'btn-secondary' : 'btn-ghost'}`}
            onClick={() => toggleSort('amount')}
            id="sort-by-amount-btn"
          >
            {sortField === 'amount' && <SortIcon size={14} weight="bold" />}
            Amount
          </button>
        </div>

        {/* Count badge */}
        <span
          style={{
            marginLeft: 'auto',
            fontSize: 12,
            fontFamily: 'var(--font-mono)',
            color: 'var(--color-surface-600)',
            fontWeight: 500,
          }}
        >
          {filteredInvoices.length} invoice{filteredInvoices.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* ─── Table ─── */}
      <InvoiceTable
        invoices={paginatedInvoices}
        loading={loading}
        onDelete={handleDelete}
        onDownloadPdf={handleDownloadPdf}
        showEmail
      />

      {/* ─── Pagination ─── */}
      {totalPages > 1 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginTop: 24,
          }}
        >
          <div className="pagination">
            <button
              className="pagination-btn"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              aria-label="Previous page"
            >
              <CaretLeft size={14} weight="bold" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className={`pagination-btn ${page === currentPage ? 'active' : ''}`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
            <button
              className="pagination-btn"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              aria-label="Next page"
            >
              <CaretRight size={14} weight="bold" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
