import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { invoiceAPI } from '../services/api';
import { useInvoiceStore } from '../store/invoiceStore';
import toast from 'react-hot-toast';
import {
  PencilSimple,
  Trash,
  DownloadSimple,
  ArrowLeft,
} from '@phosphor-icons/react';

function formatCurrency(val) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

const statusMap = {
  paid: 'badge-paid',
  pending: 'badge-pending',
  overdue: 'badge-overdue',
  draft: 'badge-draft',
};

export default function InvoiceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const { deleteInvoice } = useInvoiceStore();

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const fetchInvoice = async () => {
    try {
      setLoading(true);
      const { data } = await invoiceAPI.getById(id);
      setInvoice(data.invoice || data);
    } catch {
      toast.error('Failed to load invoice');
      navigate('/invoices');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this invoice?')) return;
    try {
      await deleteInvoice(id);
      toast.success('Invoice deleted');
      navigate('/invoices');
    } catch {
      toast.error('Failed to delete invoice');
    }
  };

  const handleDownloadPdf = async () => {
    try {
      const { data } = await invoiceAPI.downloadPdf(id);
      const url = window.URL.createObjectURL(new Blob([data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${invoice?.invoiceNumber || id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('PDF downloaded');
    } catch {
      toast.error('Failed to download PDF');
    }
  };

  if (loading) {
    return (
      <div className="page-enter">
        <div className="skeleton" style={{ width: 120, height: 20, marginBottom: 24 }} />
        <div className="card" style={{ padding: 32 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ width: '100%', height: 24, marginBottom: 16 }} />
          ))}
        </div>
      </div>
    );
  }

  if (!invoice) return null;

  const items = invoice.items || [];
  const subtotal = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice || item.price) || 0),
    0
  );
  const taxRate = invoice.taxPercentage || invoice.taxRate || 0;
  const taxAmount = subtotal * (taxRate / 100);
  const grandTotal = invoice.grandTotal || invoice.total || subtotal + taxAmount;

  const sectionLabel = {
    fontSize: 11,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: 'var(--color-surface-600)',
    marginBottom: 12,
  };

  const fieldLabel = {
    fontSize: 12,
    color: 'var(--color-surface-600)',
    marginBottom: 2,
  };

  const fieldValue = {
    fontSize: 14,
    fontWeight: 500,
  };

  return (
    <div className="page-enter">
      {/* ─── Top bar ─── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 32,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link to="/invoices" className="btn btn-ghost btn-sm" id="back-to-invoices-btn">
            <ArrowLeft size={16} weight="bold" />
            Back
          </Link>
          <div>
            <h1
              style={{
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: '-0.02em',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-accent-400)' }}>
                {invoice.invoiceNumber}
              </span>
              <span className={`badge ${statusMap[invoice.status?.toLowerCase()] || 'badge-draft'}`}>
                {invoice.status || 'Draft'}
              </span>
            </h1>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link
            to={`/invoices/${id}/edit`}
            className="btn btn-secondary btn-sm"
            id="edit-invoice-btn"
          >
            <PencilSimple size={14} weight="bold" />
            Edit
          </Link>
          <button
            className="btn btn-secondary btn-sm"
            onClick={handleDownloadPdf}
            id="download-pdf-btn"
          >
            <DownloadSimple size={14} weight="bold" />
            PDF
          </button>
          <button
            className="btn btn-danger btn-sm"
            onClick={handleDelete}
            id="delete-invoice-btn"
          >
            <Trash size={14} weight="bold" />
            Delete
          </button>
        </div>
      </div>

      {/* ─── Invoice card ─── */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {/* Company + Customer */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 32,
            padding: 32,
            borderBottom: '1px solid var(--color-surface-200)',
          }}
        >
          <div>
            <div style={sectionLabel}>From</div>
            <div style={{ ...fieldValue, fontSize: 16, fontWeight: 600, marginBottom: 4 }}>
              {invoice.companyName || '—'}
            </div>
            <div style={{ fontSize: 13, color: 'var(--color-surface-700)', lineHeight: 1.6 }}>
              {invoice.companyEmail && <div>{invoice.companyEmail}</div>}
              {invoice.companyAddress && <div>{invoice.companyAddress}</div>}
            </div>
          </div>

          <div>
            <div style={sectionLabel}>Bill To</div>
            <div style={{ ...fieldValue, fontSize: 16, fontWeight: 600, marginBottom: 4 }}>
              {invoice.customerName || invoice.customer?.name || '—'}
            </div>
            <div style={{ fontSize: 13, color: 'var(--color-surface-700)', lineHeight: 1.6 }}>
              {(invoice.customerEmail || invoice.customer?.email) && (
                <div>{invoice.customerEmail || invoice.customer?.email}</div>
              )}
              {(invoice.customerAddress || invoice.customer?.address) && (
                <div>{invoice.customerAddress || invoice.customer?.address}</div>
              )}
            </div>
          </div>
        </div>

        {/* Invoice Meta */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 24,
            padding: '24px 32px',
            borderBottom: '1px solid var(--color-surface-200)',
          }}
        >
          <div>
            <div style={fieldLabel}>Invoice Number</div>
            <div style={{ ...fieldValue, fontFamily: 'var(--font-mono)' }}>
              {invoice.invoiceNumber}
            </div>
          </div>
          <div>
            <div style={fieldLabel}>Invoice Date</div>
            <div style={fieldValue}>
              {formatDate(invoice.invoiceDate || invoice.date)}
            </div>
          </div>
          <div>
            <div style={fieldLabel}>Due Date</div>
            <div style={fieldValue}>
              {formatDate(invoice.dueDate)}
            </div>
          </div>
        </div>

        {/* Items table */}
        <div style={{ padding: '0' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th style={{ textAlign: 'center' }}>Qty</th>
                <th style={{ textAlign: 'right' }}>Unit Price</th>
                <th style={{ textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => {
                const rowTotal =
                  (Number(item.quantity) || 0) * (Number(item.unitPrice || item.price) || 0);
                return (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>
                      {item.itemName || item.name || `Item ${i + 1}`}
                    </td>
                    <td
                      style={{
                        textAlign: 'center',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      {item.quantity}
                    </td>
                    <td
                      style={{
                        textAlign: 'right',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      {formatCurrency(item.unitPrice || item.price)}
                    </td>
                    <td
                      style={{
                        textAlign: 'right',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 600,
                      }}
                    >
                      {formatCurrency(rowTotal)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div style={{ padding: '24px 32px', display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ width: '100%', maxWidth: 320 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                fontSize: 14,
                color: 'var(--color-surface-700)',
              }}
            >
              <span>Subtotal</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>
                {formatCurrency(subtotal)}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                fontSize: 14,
                color: 'var(--color-surface-700)',
              }}
            >
              <span>Tax ({taxRate}%)</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>
                {formatCurrency(taxAmount)}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '16px 0 0',
                borderTop: '2px solid var(--color-accent-500)',
                fontSize: 20,
                fontWeight: 700,
                color: 'var(--color-accent-400)',
              }}
            >
              <span>Grand Total</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>
                {formatCurrency(grandTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
