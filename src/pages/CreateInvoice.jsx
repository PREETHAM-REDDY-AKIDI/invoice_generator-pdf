import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInvoiceStore } from '../store/invoiceStore';
import InvoiceForm from '../components/InvoiceForm';
import toast from 'react-hot-toast';

export default function CreateInvoice() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { createInvoice } = useInvoiceStore();

  const handleSubmit = async (data) => {
    try {
      setIsSubmitting(true);
      const payload = {
        ...data,
        subtotal: data.items.reduce(
          (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
          0
        ),
        taxAmount:
          data.items.reduce(
            (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
            0
          ) * ((Number(data.taxPercentage) || 0) / 100),
        grandTotal:
          data.items.reduce(
            (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
            0
          ) *
          (1 + (Number(data.taxPercentage) || 0) / 100),
      };

      const created = await createInvoice(payload);
      toast.success('Invoice created successfully');
      navigate(`/invoices/${created._id || created.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to create invoice');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePreview = (data) => {
    toast('Preview is available after saving the invoice', {
      icon: '📄',
    });
  };

  const handleGeneratePdf = async (data) => {
    toast('Save the invoice first to generate a PDF', {
      icon: '📄',
    });
  };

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
          Create Invoice
        </h1>
        <p style={{ fontSize: 14, color: 'var(--color-surface-700)' }}>
          Fill in the details to generate a new invoice
        </p>
      </div>

      <InvoiceForm
        onSubmit={handleSubmit}
        onPreview={handlePreview}
        onGeneratePdf={handleGeneratePdf}
        isSubmitting={isSubmitting}
        submitLabel="Create Invoice"
      />
    </div>
  );
}
