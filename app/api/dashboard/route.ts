import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Invoice from '@/models/Invoice';
import Purchase from '@/models/Purchase';
import Product from '@/models/Product';
import { getAuthUser } from '@/lib/auth';
import { startOfMonth, subMonths, format } from 'date-fns';

export async function GET(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();

  // Aggregate stats in parallel
  const [
    invoiceAgg,
    purchaseAgg,
    totalProducts,
    productAgg,
    lowStockProducts,
    recentInvoices,
  ] = await Promise.all([
    Invoice.aggregate([{ $group: { _id: null, total: { $sum: '$grandTotal' }, count: { $sum: 1 } } }]),
    Purchase.aggregate([{ $group: { _id: null, total: { $sum: '$grandTotal' } } }]),
    Product.countDocuments(),
    Product.aggregate([{ $group: { _id: null, inventoryValue: { $sum: { $multiply: ['$price', '$quantity'] } } } }]),
    Product.find({ $expr: { $lte: ['$quantity', '$lowStockThreshold'] } })
      .populate('category', 'name')
      .populate('supplier', 'name')
      .limit(10),
    Invoice.find().sort({ createdAt: -1 }).limit(5),
  ]);

  const totalSales = invoiceAgg[0]?.total ?? 0;
  const totalPurchases = purchaseAgg[0]?.total ?? 0;
  const inventoryValue = productAgg[0]?.inventoryValue ?? 0;
  const lowStockCount = lowStockProducts.length;
  const totalInvoices = invoiceAgg[0]?.count ?? 0;

  // Monthly revenue for last 6 months
  const monthlyRevenue = [];
  for (let i = 5; i >= 0; i--) {
    const monthStart = startOfMonth(subMonths(new Date(), i));
    const monthEnd = startOfMonth(subMonths(new Date(), i - 1));
    const label = format(monthStart, 'MMM yy');

    const [sales, purchases] = await Promise.all([
      Invoice.aggregate([
        { $match: { createdAt: { $gte: monthStart, $lt: monthEnd } } },
        { $group: { _id: null, total: { $sum: '$grandTotal' } } },
      ]),
      Purchase.aggregate([
        { $match: { createdAt: { $gte: monthStart, $lt: monthEnd } } },
        { $group: { _id: null, total: { $sum: '$grandTotal' } } },
      ]),
    ]);

    monthlyRevenue.push({
      month: label,
      sales: sales[0]?.total ?? 0,
      purchases: purchases[0]?.total ?? 0,
    });
  }

  return NextResponse.json({
    success: true,
    data: {
      totalSales,
      totalPurchases,
      inventoryValue,
      totalProducts,
      lowStockCount,
      totalInvoices,
      monthlyRevenue,
      lowStockProducts,
      recentInvoices,
    },
  });
}
