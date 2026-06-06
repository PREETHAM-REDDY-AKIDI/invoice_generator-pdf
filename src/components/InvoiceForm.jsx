import { useForm, useFieldArray } from 'react-hook-form';
import { useEffect } from 'react';
import {
  Plus,
  Trash,
  FloppyDisk,
  Eye,
  FilePdf,
} from '@phosphor-icons/react';

const DEFAULT_ITEM = { itemName: '', quantity: 1, unitPrice: 0 };

export default function InvoiceForm({
  defaultValues,
  onSubmit,
  onPreview,
  onGeneratePdf,
  isSubmitting = false,
  submitLabel = 'Save Invoice',
}) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: defaultValues || {
      companyName: '',
      companyEmail: '',
      companyAddress: '',
      customerName: '',
      customerEmail: '',
      customerAddress: '',
      invoiceNumber: '',
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      items: [{ ...DEFAULT_ITEM }],
      taxPercentage: 0,
      status: 'draft',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const watchItems = watch('items');
  const watchTax = watch('taxPercentage');

  /* ─── Compute totals ─── */
  const subtotal = watchItems?.reduce((sum, item) => {
    return sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
  }, 0) || 0;

  const taxAmount = subtotal * ((Number(watchTax) || 0) / 100);
  const grandTotal = subtotal + taxAmount;

  /* ─── Pre-fill defaults from props ─── */
  useEffect(() => {
    if (defaultValues) {
      Object.keys(defaultValues).forEach((key) => {
        setValue(key, defaultValues[key]);
      });
    }
  }, [defaultValues, setValue]);

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  const sectionStyle = {
    padding: 24,
    borderBottom: '1px solid var(--color-surface-200)',
  };

  const sectionTitleStyle = {
    fontSize: 15,
    fontWeight: 600,
    marginBottom: 16,
    letterSpacing: '-0.01em',
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: 16,
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} id="invoice-form">
      <div className="card" style={{ overflow: 'hidden' }}>
        {/* ─── Section 1: Company Information ─── */}
        <div style={sectionStyle}>
          <h3 style={sectionTitleStyle}>Company Information</h3>
          <div style={gridStyle}>
            <div className="input-group">
              <label htmlFor="companyName">Company Name</label>
              <input
                id="companyName"
                className={`input-field ${errors.companyName ? 'error' : ''}`}
                placeholder="Acme Corp"
                {...register('companyName', { required: 'Company name is required' })}
              />
              {errors.companyName && (
                <span className="input-error">{errors.companyName.message}</span>
              )}
            </div>
            <div className="input-group">
              <label htmlFor="companyEmail">Company Email</label>
              <input
                id="companyEmail"
                type="email"
                className={`input-field ${errors.companyEmail ? 'error' : ''}`}
                placeholder="billing@acme.com"
                {...register('companyEmail', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
                })}
              />
              {errors.companyEmail && (
                <span className="input-error">{errors.companyEmail.message}</span>
              )}
            </div>
            <div className="input-group" style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="companyAddress">Company Address</label>
              <input
                id="companyAddress"
                className="input-field"
                placeholder="123 Business Ave, Suite 100"
                {...register('companyAddress')}
              />
            </div>
          </div>
        </div>

        {/* ─── Section 2: Customer Information ─── */}
        <div style={sectionStyle}>
          <h3 style={sectionTitleStyle}>Customer Information</h3>
          <div style={gridStyle}>
            <div className="input-group">
              <label htmlFor="customerName">Customer Name</label>
              <input
                id="customerName"
                className={`input-field ${errors.customerName ? 'error' : ''}`}
                placeholder="Jane Smith"
                {...register('customerName', { required: 'Customer name is required' })}
              />
              {errors.customerName && (
                <span className="input-error">{errors.customerName.message}</span>
              )}
            </div>
            <div className="input-group">
              <label htmlFor="customerEmail">Customer Email</label>
              <input
                id="customerEmail"
                type="email"
                className={`input-field ${errors.customerEmail ? 'error' : ''}`}
                placeholder="jane@company.com"
                {...register('customerEmail', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
                })}
              />
              {errors.customerEmail && (
                <span className="input-error">{errors.customerEmail.message}</span>
              )}
            </div>
            <div className="input-group" style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="customerAddress">Customer Address</label>
              <input
                id="customerAddress"
                className="input-field"
                placeholder="456 Client Blvd"
                {...register('customerAddress')}
              />
            </div>
          </div>
        </div>

        {/* ─── Section 3: Invoice Information ─── */}
        <div style={sectionStyle}>
          <h3 style={sectionTitleStyle}>Invoice Details</h3>
          <div style={gridStyle}>
            <div className="input-group">
              <label htmlFor="invoiceNumber">Invoice Number</label>
              <input
                id="invoiceNumber"
                className={`input-field ${errors.invoiceNumber ? 'error' : ''}`}
                placeholder="INV-001"
                style={{ fontFamily: 'var(--font-mono)' }}
                {...register('invoiceNumber', { required: 'Invoice number is required' })}
              />
              {errors.invoiceNumber && (
                <span className="input-error">{errors.invoiceNumber.message}</span>
              )}
            </div>
            <div className="input-group">
              <label htmlFor="invoiceDate">Invoice Date</label>
              <input
                id="invoiceDate"
                type="date"
                className={`input-field ${errors.invoiceDate ? 'error' : ''}`}
                {...register('invoiceDate', { required: 'Date is required' })}
              />
              {errors.invoiceDate && (
                <span className="input-error">{errors.invoiceDate.message}</span>
              )}
            </div>
            <div className="input-group">
              <label htmlFor="dueDate">Due Date</label>
              <input
                id="dueDate"
                type="date"
                className={`input-field ${errors.dueDate ? 'error' : ''}`}
                {...register('dueDate', { required: 'Due date is required' })}
              />
              {errors.dueDate && (
                <span className="input-error">{errors.dueDate.message}</span>
              )}
            </div>
          </div>
        </div>

        {/* ─── Section 4: Line Items ─── */}
        <div style={sectionStyle}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}
          >
            <h3 style={{ ...sectionTitleStyle, marginBottom: 0 }}>Line Items</h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => append({ ...DEFAULT_ITEM })}
              id="add-item-btn"
            >
              <Plus size={14} weight="bold" />
              Add Item
            </button>
          </div>

          {/* ─── Items header ─── */}
          <div
            className="hide-mobile"
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr 1fr 40px',
              gap: 12,
              padding: '0 0 8px',
              borderBottom: '1px solid var(--color-surface-200)',
              marginBottom: 12,
            }}
          >
            {['Item Name', 'Qty', 'Unit Price', 'Total', ''].map((h) => (
              <span
                key={h}
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--color-surface-600)',
                }}
              >
                {h}
              </span>
            ))}
          </div>

          {/* ─── Item rows ─── */}
          {fields.map((field, index) => {
            const qty = Number(watchItems?.[index]?.quantity) || 0;
            const price = Number(watchItems?.[index]?.unitPrice) || 0;
            const rowTotal = qty * price;

            return (
              <div
                key={field.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr 1fr 40px',
                  gap: 12,
                  alignItems: 'center',
                  marginBottom: 8,
                }}
                className="item-row"
              >
                <input
                  className={`input-field ${errors.items?.[index]?.itemName ? 'error' : ''}`}
                  placeholder="Service / Product"
                  {...register(`items.${index}.itemName`, { required: 'Item name is required' })}
                />
                <input
                  type="number"
                  min="1"
                  className="input-field"
                  placeholder="1"
                  style={{ fontFamily: 'var(--font-mono)' }}
                  {...register(`items.${index}.quantity`, {
                    valueAsNumber: true,
                    min: { value: 1, message: 'Min 1' },
                  })}
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="input-field"
                  placeholder="0.00"
                  style={{ fontFamily: 'var(--font-mono)' }}
                  {...register(`items.${index}.unitPrice`, {
                    valueAsNumber: true,
                    min: { value: 0, message: 'Min 0' },
                  })}
                />
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 600,
                    fontSize: 14,
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(16, 185, 129, 0.06)',
                    textAlign: 'right',
                  }}
                >
                  {formatCurrency(rowTotal)}
                </div>
                <button
                  type="button"
                  className="btn btn-danger btn-icon"
                  onClick={() => fields.length > 1 && remove(index)}
                  disabled={fields.length <= 1}
                  title="Remove item"
                  style={{ opacity: fields.length <= 1 ? 0.3 : 1 }}
                >
                  <Trash size={14} weight="bold" />
                </button>
              </div>
            );
          })}

          {/* ─── Mobile note for grid columns ─── */}
          <style>{`
            @media (max-width: 767px) {
              .item-row {
                grid-template-columns: 1fr 1fr !important;
                gap: 8px !important;
              }
              .item-row > *:first-child {
                grid-column: 1 / -1;
              }
            }
          `}</style>
        </div>

        {/* ─── Section 5: Tax & Totals ─── */}
        <div style={{ padding: 24 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
            }}
          >
            <div style={{ width: '100%', maxWidth: 360 }}>
              {/* Tax input */}
              <div className="input-group" style={{ marginBottom: 16 }}>
                <label htmlFor="taxPercentage">Tax Percentage (%)</label>
                <input
                  id="taxPercentage"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  className="input-field"
                  placeholder="0"
                  style={{ fontFamily: 'var(--font-mono)' }}
                  {...register('taxPercentage', { valueAsNumber: true })}
                />
              </div>

              {/* Totals breakdown */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  padding: '16px 0',
                  borderTop: '1px solid var(--color-surface-200)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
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
                    fontSize: 14,
                    color: 'var(--color-surface-700)',
                  }}
                >
                  <span>Tax ({Number(watchTax) || 0}%)</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>
                    {formatCurrency(taxAmount)}
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 18,
                    fontWeight: 700,
                    paddingTop: 12,
                    borderTop: '2px solid var(--color-accent-500)',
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
      </div>

      {/* ─── Action buttons ─── */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          marginTop: 24,
          justifyContent: 'flex-end',
        }}
      >
        {onPreview && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleSubmit(onPreview)}
            id="preview-invoice-btn"
          >
            <Eye size={16} weight="bold" />
            Preview
          </button>
        )}
        {onGeneratePdf && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleSubmit(onGeneratePdf)}
            id="generate-pdf-btn"
          >
            <FilePdf size={16} weight="bold" />
            Generate PDF
          </button>
        )}
        <button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={isSubmitting}
          id="save-invoice-btn"
          style={{ minWidth: 160 }}
        >
          <FloppyDisk size={16} weight="bold" />
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
