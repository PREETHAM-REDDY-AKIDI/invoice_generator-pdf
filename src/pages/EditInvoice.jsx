import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { invoiceAPI } from '../services/api';
import { useInvoiceStore } from '../store/invoiceStore';
import InvoiceForm from '../components/InvoiceForm';
import toast from 'react-hot-toast';

export default function EditInvoice() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { updateInvoice } = useInvoiceStore();

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const fetchInvoice = async () => {
    try {
      setLoading(true);
      const { data } = await invoiceAPI.getById(id);
      const inv = data.invoice || data;

      setInvoice({
        companyName: inv.companyName || '',
        companyEmail: inv.companyEmail || '',
        companyAddress: inv.companyAddress || '',
        customerName: inv.customerName || inv.customer?.name || '',
        customerEmail: inv.customerEmail || inv.customer?.email || '',
        customerAddress: inv.customerAddress || inv.customer?.address || '',
        invoiceNumber: inv.invoiceNumber || '',
        invoiceDate: inv.invoiceDate
          ? new Date(inv.invoiceDate).toISOString().split('T')[0]
          : '',
        dueDate: inv.dueDate
          ? new Date(inv.dueDate).toISOString().split('T')[0]
          : '',
        items: inv.items?.length
          ? inv.items.map((item) => ({
              itemName: item.itemName || item.name || '',
              quantity: item.quantity || 1,
              unitPrice: item.unitPrice || item.price || 0,
            }))
          : [{ itemName: '', quantity: 1, unitPrice: 0 }],
        taxPercentage: inv.taxPercentage || inv.taxRate || 0,
        status: inv.status || 'draft',
      });
    } catch {
      toast.error('Failed to load invoice');
      navigate('/invoices');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data) => {
    try {
      setIsSubmitting(true);
      const subtotal = data.items.reduce(
        (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
        0
      );
      const taxAmount = subtotal * ((Number(data.taxPercentage) || 0) / 100);

      const payload = {
        ...data,
        subtotal,
        taxAmount,
        grandTotal: subtotal + taxAmount,
      };

      await updateInvoice(id, payload);
      toast.success('Invoice updated');
      navigate(`/invoices/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to update invoice');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-enter">
        <div style={{ marginBottom: 32 }}>
          <div className="skeleton" style={{ width: 200, height: 28, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: 300, height: 16 }} />
        </div>
        <div className="card" style={{ padding: 32 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ width: '100%', height: 40, marginBottom: 16 }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div style={{ marginBottom: 32 }}>
        <h1
          style={{
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            marginBottom: 4,
          }}
        >
          Edit Invoice
        </h1>
        <p style={{ fontSize: 14, color: 'var(--color-surface-700)' }}>
          Update invoice{' '}
          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-accent-400)' }}>
            {invoice?.invoiceNumber}
          </span>
        </p>
      </div>

      <InvoiceForm
        defaultValues={invoice}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        submitLabel="Save Changes"
      />
    </div>
  );
}
