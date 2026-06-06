import { useState, useEffect } from 'react';
import { invoiceAPI } from '../services/api';
import StatsCard from '../components/StatsCard';
import { RevenueChart, InvoiceCountChart } from '../components/Charts';
import InvoiceTable from '../components/InvoiceTable';
import toast from 'react-hot-toast';
import {
  Receipt,
  CurrencyDollar,
  Users,
  CalendarBlank,
} from '@phosphor-icons/react';
import { useInvoiceStore } from '../store/invoiceStore';

export default function Dashboard() {
  const { invoices, loading, fetchInvoices, deleteInvoice } = useInvoiceStore();
  const [chartData, setChartData] = useState([]);
  const [stats, setStats] = useState({
    totalInvoices: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    monthRevenue: 0,
  });

  useEffect(() => {
    fetchInvoices(true); // Refresh data when Dashboard mounts
  }, [fetchInvoices]);

  useEffect(() => {
    computeStats(invoices);
    setChartData(computeChartData(invoices));
  }, [invoices]);

  const computeChartData = (invoiceList) => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const result = [];

    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const monthIdx = d.getMonth();
      const monthLabel = monthNames[monthIdx];
      const key = `${year}-${monthIdx}`;

      result.push({
        key,
        month: monthLabel,
        year,
        revenue: 0,
        invoices: 0,
      });
    }

    invoiceList.forEach((inv) => {
      const dateStr = inv.invoiceDate || inv.date || inv.createdAt;
      if (!dateStr) return;
      
      const d = new Date(dateStr);
      const year = d.getFullYear();
      const monthIdx = d.getMonth();
      const key = `${year}-${monthIdx}`;

      const bucket = result.find((b) => b.key === key);
      if (bucket) {
        bucket.revenue += Number(inv.grandTotal || inv.total || inv.amount || 0);
        bucket.invoices += 1;
      }
    });

    return result.map(({ month, revenue, invoices }) => ({
      month,
      revenue,
      invoices,
    }));
  };

  const computeStats = (invoiceList) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const totalRevenue = invoiceList.reduce(
      (sum, inv) => sum + (inv.grandTotal || inv.total || inv.amount || 0),
      0
    );

    const uniqueCustomers = new Set(
      invoiceList.map((inv) => inv.customerEmail || inv.customer?.email).filter(Boolean)
    );

    const monthRevenue = invoiceList
      .filter((inv) => {
        const d = new Date(inv.invoiceDate || inv.date || inv.createdAt);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce(
        (sum, inv) => sum + (inv.grandTotal || inv.total || inv.amount || 0),
        0
      );

    setStats({
      totalInvoices: invoiceList.length,
      totalRevenue,
      totalCustomers: uniqueCustomers.size,
      monthRevenue,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this invoice?')) return;
    try {
      await deleteInvoice(id);
      toast.success('Invoice deleted');
    } catch {
      toast.error('Failed to delete invoice');
    }
  };

  const handleDownloadPdf = async (id) => {
    try {
      const { data } = await invoiceAPI.downloadPdf(id);
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${id}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('PDF downloaded');
    } catch {
      toast.error('Failed to download PDF');
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  return (
    <div className="page-enter">
      {/* ─── Page header ─── */}
      <div style={{ marginBottom: 32 }}>
        <h1
          style={{
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            marginBottom: 4,
          }}
        >
          Dashboard
        </h1>
        <p style={{ fontSize: 14, color: 'var(--color-surface-700)' }}>
          Overview of your invoicing activity
        </p>
      </div>

      {/* ─── Stats grid ─── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
          marginBottom: 32,
        }}
      >
        <StatsCard
          title="Total Invoices"
          value={loading ? '—' : stats.totalInvoices}
          icon={Receipt}
          trend={12}
          trendLabel="vs last month"
          loading={loading}
        />
        <StatsCard
          title="Total Revenue"
          value={loading ? '—' : formatCurrency(stats.totalRevenue)}
          icon={CurrencyDollar}
          trend={8.5}
          trendLabel="vs last month"
          loading={loading}
        />
        <StatsCard
          title="Total Customers"
          value={loading ? '—' : stats.totalCustomers}
          icon={Users}
          trend={5}
          trendLabel="new this month"
          loading={loading}
        />
        <StatsCard
          title="This Month"
          value={loading ? '—' : formatCurrency(stats.monthRevenue)}
          icon={CalendarBlank}
          loading={loading}
        />
      </div>

      {/* ─── Charts (asymmetric grid, not equal 50/50) ─── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
          gap: 16,
          marginBottom: 32,
        }}
      >
        <RevenueChart data={chartData} />
        <InvoiceCountChart data={chartData} />
      </div>

      {/* ─── Recent invoices ─── */}
      <div style={{ marginBottom: 16 }}>
        <h2
          style={{
            fontSize: 17,
            fontWeight: 600,
            letterSpacing: '-0.01em',
            marginBottom: 16,
          }}
        >
          Recent Invoices
        </h2>
        <InvoiceTable
          invoices={invoices.slice(0, 5)}
          loading={loading}
          onDelete={handleDelete}
          onDownloadPdf={handleDownloadPdf}
        />
      </div>
    </div>
  );
}
