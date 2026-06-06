import { Link } from 'react-router-dom';
import {
  Eye,
  PencilSimple,
  Trash,
  DownloadSimple,
  Receipt,
} from '@phosphor-icons/react';

function StatusBadge({ status }) {
  const statusMap = {
    paid: 'badge-paid',
    pending: 'badge-pending',
    overdue: 'badge-overdue',
    draft: 'badge-draft',
  };

  const key = status?.toLowerCase() || 'draft';
  return (
    <span className={`badge ${statusMap[key] || 'badge-draft'}`}>
      {status || 'Draft'}
    </span>
  );
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount || 0);
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function InvoiceTable({
  invoices = [],
  loading,
  onDelete,
  onDownloadPdf,
  showEmail = false,
  compact = false,
}) {
  if (loading) {
    return (
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: 16 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                gap: 16,
                padding: '14px 0',
                borderBottom: '1px solid var(--color-surface-200)',
              }}
            >
              <div className="skeleton" style={{ width: 100, height: 16 }} />
              <div className="skeleton" style={{ width: 140, height: 16 }} />
              <div className="skeleton" style={{ flex: 1, height: 16 }} />
              <div className="skeleton" style={{ width: 80, height: 16 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!invoices.length) {
    return (
      <div className="card empty-state">
        <Receipt size={64} style={{ opacity: 0.3, color: 'var(--color-surface-600)' }} />
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4, marginTop: 16 }}>
          No invoices yet
        </h3>
        <p style={{ fontSize: 14, color: 'var(--color-surface-600)', maxWidth: 320 }}>
          Create your first invoice to get started with tracking your revenue.
        </p>
        <Link
          to="/invoices/create"
          className="btn btn-primary"
          style={{ marginTop: 20 }}
        >
          Create Invoice
        </Link>
      </div>
    );
  }

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div style={{ overflowX: 'auto' }}>
        <table className="data-table" id="invoice-table">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Customer</th>
              {showEmail && <th className="hide-mobile">Email</th>}
              <th className="hide-mobile">Date</th>
              <th>Amount</th>
              <th>Status</th>
              {!compact && <th style={{ textAlign: 'right' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice._id || invoice.id}>
                <td>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 13,
                      fontWeight: 500,
                      color: 'var(--color-accent-400)',
                    }}
                  >
                    {invoice.invoiceNumber || `INV-${String(invoice._id || invoice.id).slice(-6).toUpperCase()}`}
                  </span>
                </td>
                <td>
                  <span style={{ fontWeight: 500 }}>
                    {invoice.customerName || invoice.customer?.name || '—'}
                  </span>
                </td>
                {showEmail && (
                  <td className="hide-mobile">
                    <span style={{ fontSize: 13, color: 'var(--color-surface-700)' }}>
                      {invoice.customerEmail || invoice.customer?.email || '—'}
                    </span>
                  </td>
                )}
                <td className="hide-mobile">
                  {formatDate(invoice.invoiceDate || invoice.date || invoice.createdAt)}
                </td>
                <td>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 600,
                      fontSize: 14,
                    }}
                  >
                    {formatCurrency(invoice.grandTotal || invoice.total || invoice.amount)}
                  </span>
                </td>
                <td>
                  <StatusBadge status={invoice.status} />
                </td>
                {!compact && (
                  <td>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: 4,
                      }}
                    >
                      <Link
                        to={`/invoices/${invoice._id || invoice.id}`}
                        className="btn btn-ghost btn-sm btn-icon"
                        title="View"
                        style={{ padding: 6 }}
                      >
                        <Eye size={16} weight="bold" />
                      </Link>
                      <Link
                        to={`/invoices/${invoice._id || invoice.id}/edit`}
                        className="btn btn-ghost btn-sm btn-icon"
                        title="Edit"
                        style={{ padding: 6 }}
                      >
                        <PencilSimple size={16} weight="bold" />
                      </Link>
                      <button
                        className="btn btn-ghost btn-sm btn-icon"
                        title="Download PDF"
                        onClick={() => onDownloadPdf?.(invoice._id || invoice.id)}
                        style={{ padding: 6 }}
                      >
                        <DownloadSimple size={16} weight="bold" />
                      </button>
                      <button
                        className="btn btn-danger btn-sm btn-icon"
                        title="Delete"
                        onClick={() => onDelete?.(invoice._id || invoice.id)}
                        style={{ padding: 6 }}
                      >
                        <Trash size={16} weight="bold" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

