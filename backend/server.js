import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import PDFDocument from 'pdfkit';
import { PrismaClient } from '@prisma/client';
import { s3Service } from './s3Service.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'invocio-super-secret-key-123';
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// Serve local uploads statically
app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Helper to map DB 'id' to API expected '_id'
const mapInvoice = (inv) => {
  if (!inv) return null;
  const { id, ...rest } = inv;
  return { _id: id, ...rest };
};

// Helper to generate PDF in memory and upload it
async function generateAndUploadPdf(invoice) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', async () => {
        const pdfBuffer = Buffer.concat(buffers);
        const filename = `invoice-${invoice.invoiceNumber || invoice.id}.pdf`;
        try {
          const url = await s3Service.uploadPdf(filename, pdfBuffer);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      });

      // Header / Brand
      doc
        .fillColor('#10b981')
        .fontSize(24)
        .text('INVOCIO', 50, 45, { align: 'left' })
        .fillColor('#4b5563')
        .fontSize(10)
        .text('Premium SaaS Invoicing', 50, 75)
        .moveDown(2);

      // Invoice Meta
      const metaTop = 45;
      doc
        .fillColor('#1f2937')
        .fontSize(16)
        .text('INVOICE', 350, metaTop, { align: 'right' })
        .fontSize(10)
        .fillColor('#4b5563')
        .text(`Invoice #: ${invoice.invoiceNumber}`, 350, metaTop + 25, { align: 'right' })
        .text(`Date: ${new Date(invoice.invoiceDate || invoice.createdAt).toLocaleDateString()}`, 350, metaTop + 40, { align: 'right' })
        .text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, 350, metaTop + 55, { align: 'right' })
        .moveDown(4);

      // Sender & Recipient Columns
      const companyTop = doc.y;
      doc
        .fontSize(11)
        .fillColor('#10b981')
        .text('FROM:', 50, companyTop)
        .fillColor('#1f2937')
        .fontSize(10)
        .text(invoice.companyName || 'My Company', 50, companyTop + 15)
        .fillColor('#4b5563')
        .text(invoice.companyEmail || '', 50, companyTop + 30)
        .text(invoice.companyAddress || '', 50, companyTop + 45);

      doc
        .fillColor('#10b981')
        .fontSize(11)
        .text('BILL TO:', 300, companyTop)
        .fillColor('#1f2937')
        .fontSize(10)
        .text(invoice.customerName || 'Customer Name', 300, companyTop + 15)
        .fillColor('#4b5563')
        .text(invoice.customerEmail || '', 300, companyTop + 30)
        .text(invoice.customerAddress || '', 300, companyTop + 45)
        .moveDown(5);

      // Draw a line before table
      const tableTop = doc.y + 40;
      doc
        .strokeColor('#e5e7eb')
        .lineWidth(1)
        .moveTo(50, tableTop)
        .lineTo(550, tableTop)
        .stroke();

      // Table Headers
      const headerY = tableTop + 10;
      doc
        .fillColor('#111827')
        .fontSize(10)
        .text('Item Description', 50, headerY)
        .text('Qty', 300, headerY, { width: 50, align: 'right' })
        .text('Unit Price', 380, headerY, { width: 70, align: 'right' })
        .text('Total', 470, headerY, { width: 80, align: 'right' });

      doc
        .strokeColor('#e5e7eb')
        .moveTo(50, headerY + 15)
        .lineTo(550, headerY + 15)
        .stroke();

      // Table Rows
      let currentY = headerY + 25;
      const items = invoice.items || [];
      items.forEach((item, i) => {
        const rowTotal = (Number(item.quantity) || 0) * (Number(item.unitPrice || item.price) || 0);

        doc
          .fillColor('#374151')
          .text(item.itemName || `Item ${i + 1}`, 50, currentY, { width: 230 })
          .text(String(item.quantity), 300, currentY, { width: 50, align: 'right' })
          .text(`$${Number(item.unitPrice || item.price).toFixed(2)}`, 380, currentY, { width: 70, align: 'right' })
          .text(`$${rowTotal.toFixed(2)}`, 470, currentY, { width: 80, align: 'right' });

        currentY += 20;
      });

      // Draw line under table
      doc
        .strokeColor('#e5e7eb')
        .moveTo(50, currentY + 5)
        .lineTo(550, currentY + 5)
        .stroke();

      // Totals Section
      const totalY = currentY + 20;
      const itemsSubtotal = items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice || item.price) || 0), 0);
      const taxRate = Number(invoice.taxPercentage) || 0;
      const taxVal = itemsSubtotal * (taxRate / 100);
      const totalVal = invoice.grandTotal || (itemsSubtotal + taxVal);

      doc
        .fillColor('#4b5563')
        .text('Subtotal:', 380, totalY, { width: 80, align: 'right' })
        .fillColor('#1f2937')
        .text(`$${itemsSubtotal.toFixed(2)}`, 470, totalY, { width: 80, align: 'right' });

      doc
        .fillColor('#4b5563')
        .text(`Tax (${taxRate}%):`, 380, totalY + 15, { width: 80, align: 'right' })
        .fillColor('#1f2937')
        .text(`$${taxVal.toFixed(2)}`, 470, totalY + 15, { width: 80, align: 'right' });

      doc
        .fillColor('#10b981')
        .fontSize(12)
        .text('Grand Total:', 380, totalY + 35, { width: 80, align: 'right' })
        .text(`$${totalVal.toFixed(2)}`, 470, totalY + 35, { width: 80, align: 'right' });

      // Footer
      doc
        .fillColor('#9ca3af')
        .fontSize(9)
        .text('Thank you for your business!', 50, 700, { align: 'center' });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

/* ─── AUTHENTICATION ROUTES ─── */

// User registration
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
      },
    });

    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json({
      message: 'Registration successful',
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// User login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password: _, ...userWithoutPassword } = user;
    res.json({
      message: 'Login successful',
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

/* ─── INVOICE CRUD ROUTES ─── */

// Get all invoices for logged-in user
app.get('/api/invoice', authenticateToken, async (req, res) => {
  try {
    const invoices = await prisma.invoice.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json(invoices.map(mapInvoice));
  } catch (error) {
    console.error('Fetch invoices error:', error);
    res.status(500).json({ message: 'Server error fetching invoices' });
  }
});

// Create new invoice
app.post('/api/invoice', authenticateToken, async (req, res) => {
  try {
    const {
      companyName, companyEmail, companyAddress,
      customerName, customerEmail, customerAddress,
      invoiceNumber, invoiceDate, dueDate,
      taxPercentage, status, items, subtotal, taxAmount, grandTotal
    } = req.body;

    let newInvoice = await prisma.invoice.create({
      data: {
        companyName: companyName || '',
        companyEmail: companyEmail || '',
        companyAddress: companyAddress || '',
        customerName: customerName || '',
        customerEmail: customerEmail || '',
        customerAddress: customerAddress || '',
        invoiceNumber: invoiceNumber || '',
        invoiceDate: invoiceDate || '',
        dueDate: dueDate || '',
        taxPercentage: Number(taxPercentage) || 0,
        status: status || 'draft',
        subtotal: Number(subtotal) || 0,
        taxAmount: Number(taxAmount) || 0,
        grandTotal: Number(grandTotal) || 0,
        userId: req.user.id,
        items: items || [],
      },
    });

    // Generate & upload PDF and link it
    try {
      const pdfUrl = await generateAndUploadPdf(newInvoice);
      newInvoice = await prisma.invoice.update({
        where: { id: newInvoice.id },
        data: { pdfUrl },
      });
    } catch (pdfErr) {
      console.error('Failed to pre-generate/upload PDF:', pdfErr);
    }

    res.status(201).json(mapInvoice(newInvoice));
  } catch (error) {
    console.error('Create invoice error:', error);
    res.status(500).json({ message: 'Server error creating invoice' });
  }
});

// Get invoice by ID
app.get('/api/invoice/:id', authenticateToken, async (req, res) => {
  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id: req.params.id },
    });

    if (!invoice || invoice.userId !== req.user.id) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    res.json(mapInvoice(invoice));
  } catch (error) {
    console.error('Fetch invoice by id error:', error);
    res.status(500).json({ message: 'Server error fetching invoice' });
  }
});

// Update invoice
app.put('/api/invoice/:id', authenticateToken, async (req, res) => {
  try {
    const {
      companyName, companyEmail, companyAddress,
      customerName, customerEmail, customerAddress,
      invoiceNumber, invoiceDate, dueDate,
      taxPercentage, status, items, subtotal, taxAmount, grandTotal
    } = req.body;

    // Check ownership first
    const existing = await prisma.invoice.findUnique({
      where: { id: req.params.id }
    });
    if (!existing || existing.userId !== req.user.id) {
      return res.status(404).json({ message: 'Invoice not found or unauthorized' });
    }

    let updated = await prisma.invoice.update({
      where: { id: req.params.id },
      data: {
        companyName,
        companyEmail,
        companyAddress,
        customerName,
        customerEmail,
        customerAddress,
        invoiceNumber,
        invoiceDate,
        dueDate,
        taxPercentage: taxPercentage !== undefined ? Number(taxPercentage) : undefined,
        status,
        items,
        subtotal: subtotal !== undefined ? Number(subtotal) : undefined,
        taxAmount: taxAmount !== undefined ? Number(taxAmount) : undefined,
        grandTotal: grandTotal !== undefined ? Number(grandTotal) : undefined,
      },
    });

    // Re-generate & upload PDF
    try {
      const pdfUrl = await generateAndUploadPdf(updated);
      updated = await prisma.invoice.update({
        where: { id: updated.id },
        data: { pdfUrl },
      });
    } catch (pdfErr) {
      console.error('Failed to update/upload PDF:', pdfErr);
    }

    res.json(mapInvoice(updated));
  } catch (error) {
    console.error('Update invoice error:', error);
    res.status(500).json({ message: 'Server error updating invoice' });
  }
});

// Delete invoice
app.delete('/api/invoice/:id', authenticateToken, async (req, res) => {
  try {
    const existing = await prisma.invoice.findUnique({
      where: { id: req.params.id }
    });
    if (!existing || existing.userId !== req.user.id) {
      return res.status(404).json({ message: 'Invoice not found or unauthorized' });
    }

    await prisma.invoice.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    console.error('Delete invoice error:', error);
    res.status(500).json({ message: 'Server error deleting invoice' });
  }
});

// Download PDF
app.get('/api/invoice/:id/pdf', authenticateToken, async (req, res) => {
  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id: req.params.id },
    });

    if (!invoice || invoice.userId !== req.user.id) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    // If we have a pre-generated local/S3 URL, serve it directly
    if (invoice.pdfUrl) {
      console.log(`[PDF Serving] Serving pre-generated PDF: ${invoice.pdfUrl}`);
      if (invoice.pdfUrl.startsWith('/api/uploads/')) {
        const fileRelativePath = invoice.pdfUrl.replace('/api/uploads/', '');
        const filePath = path.join(__dirname, 'uploads', fileRelativePath);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=invoice-${invoice.invoiceNumber || invoice.id}.pdf`);
        return res.sendFile(filePath);
      } else {
        // Direct redirect to cloud S3 URL
        return res.redirect(invoice.pdfUrl);
      }
    }

    // Fallback: Generate on the fly
    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=invoice-${invoice.invoiceNumber || invoice.id}.pdf`
    );

    doc.pipe(res);

    // Header / Brand
    doc
      .fillColor('#10b981')
      .fontSize(24)
      .text('INVOCIO', 50, 45, { align: 'left' })
      .fillColor('#4b5563')
      .fontSize(10)
      .text('Premium SaaS Invoicing', 50, 75)
      .moveDown(2);

    // Invoice Meta
    const metaTop = 45;
    doc
      .fillColor('#1f2937')
      .fontSize(16)
      .text('INVOICE', 350, metaTop, { align: 'right' })
      .fontSize(10)
      .fillColor('#4b5563')
      .text(`Invoice #: ${invoice.invoiceNumber}`, 350, metaTop + 25, { align: 'right' })
      .text(`Date: ${new Date(invoice.invoiceDate || invoice.createdAt).toLocaleDateString()}`, 350, metaTop + 40, { align: 'right' })
      .text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, 350, metaTop + 55, { align: 'right' })
      .moveDown(4);

    // Sender & Recipient Columns
    const companyTop = doc.y;
    doc
      .fontSize(11)
      .fillColor('#10b981')
      .text('FROM:', 50, companyTop)
      .fillColor('#1f2937')
      .fontSize(10)
      .text(invoice.companyName || 'My Company', 50, companyTop + 15)
      .fillColor('#4b5563')
      .text(invoice.companyEmail || '', 50, companyTop + 30)
      .text(invoice.companyAddress || '', 50, companyTop + 45);

    doc
      .fillColor('#10b981')
      .fontSize(11)
      .text('BILL TO:', 300, companyTop)
      .fillColor('#1f2937')
      .fontSize(10)
      .text(invoice.customerName || 'Customer Name', 300, companyTop + 15)
      .fillColor('#4b5563')
      .text(invoice.customerEmail || '', 300, companyTop + 30)
      .text(invoice.customerAddress || '', 300, companyTop + 45)
      .moveDown(5);

    // Draw a line before table
    const tableTop = doc.y + 40;
    doc
      .strokeColor('#e5e7eb')
      .lineWidth(1)
      .moveTo(50, tableTop)
      .lineTo(550, tableTop)
      .stroke();

    // Table Headers
    const headerY = tableTop + 10;
    doc
      .fillColor('#111827')
      .fontSize(10)
      .text('Item Description', 50, headerY)
      .text('Qty', 300, headerY, { width: 50, align: 'right' })
      .text('Unit Price', 380, headerY, { width: 70, align: 'right' })
      .text('Total', 470, headerY, { width: 80, align: 'right' });

    doc
      .strokeColor('#e5e7eb')
      .moveTo(50, headerY + 15)
      .lineTo(550, headerY + 15)
      .stroke();

    // Table Rows
    let currentY = headerY + 25;
    const items = invoice.items || [];
    items.forEach((item, i) => {
      const rowTotal = (Number(item.quantity) || 0) * (Number(item.unitPrice || item.price) || 0);

      doc
        .fillColor('#374151')
        .text(item.itemName || `Item ${i + 1}`, 50, currentY, { width: 230 })
        .text(String(item.quantity), 300, currentY, { width: 50, align: 'right' })
        .text(`$${Number(item.unitPrice || item.price).toFixed(2)}`, 380, currentY, { width: 70, align: 'right' })
        .text(`$${rowTotal.toFixed(2)}`, 470, currentY, { width: 80, align: 'right' });

      currentY += 20;
    });

    // Draw line under table
    doc
      .strokeColor('#e5e7eb')
      .moveTo(50, currentY + 5)
      .lineTo(550, currentY + 5)
      .stroke();

    // Totals Section
    const totalY = currentY + 20;
    const itemsSubtotal = items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice || item.price) || 0), 0);
    const taxRate = Number(invoice.taxPercentage) || 0;
    const taxVal = itemsSubtotal * (taxRate / 100);
    const totalVal = invoice.grandTotal || (itemsSubtotal + taxVal);

    doc
      .fillColor('#4b5563')
      .text('Subtotal:', 380, totalY, { width: 80, align: 'right' })
      .fillColor('#1f2937')
      .text(`$${itemsSubtotal.toFixed(2)}`, 470, totalY, { width: 80, align: 'right' });

    doc
      .fillColor('#4b5563')
      .text(`Tax (${taxRate}%):`, 380, totalY + 15, { width: 80, align: 'right' })
      .fillColor('#1f2937')
      .text(`$${taxVal.toFixed(2)}`, 470, totalY + 15, { width: 80, align: 'right' });

    doc
      .fillColor('#10b981')
      .fontSize(12)
      .text('Grand Total:', 380, totalY + 35, { width: 80, align: 'right' })
      .text(`$${totalVal.toFixed(2)}`, 470, totalY + 35, { width: 80, align: 'right' });

    // Footer
    doc
      .fillColor('#9ca3af')
      .fontSize(9)
      .text('Thank you for your business!', 50, 700, { align: 'center' });

    doc.end();
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ message: 'Server error generating PDF' });
  }
});

// Default root route
app.get('/', (req, res) => {
  res.json({ message: 'Invocio API Server Running' });
});

app.listen(PORT, () => {
  console.log(`🚀 Invocio API Server running on port ${PORT}`);
});
