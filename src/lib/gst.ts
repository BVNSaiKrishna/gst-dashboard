import { PurchaseInvoice, SalesInvoice, GeneratedInvoice, GstSummary } from '../types';

/**
 * Computes GST amount based on subtotal and rate
 */
export function calculateGstAmount(amount: number, ratePercent: number): number {
  if (isNaN(amount) || isNaN(ratePercent)) return 0;
  return Number(((amount * ratePercent) / 100).toFixed(2));
}

/**
 * Calculates a summary of all GST metrics across purchase and sales invoices
 */
export function calculateGstSummary(
  purchases: PurchaseInvoice[],
  sales: SalesInvoice[],
  generatedInvoices: GeneratedInvoice[] = []
): GstSummary {
  // Sum of purchase GST (Input GST)
  const totalPurchaseValue = purchases.reduce((sum, inv) => sum + (inv.invoiceAmount || 0), 0);
  const inputGst = purchases.reduce((sum, inv) => sum + (inv.gstAmount || 0), 0);

  // Sum of sales GST (Output GST)
  // Sales invoices represent sales tax collected
  const totalSalesValue = sales.reduce((sum, inv) => sum + (inv.invoiceAmount || 0), 0);
  const outputGst = sales.reduce((sum, inv) => sum + (inv.gstAmount || 0), 0);

  // Net calculations
  // Output GST (collected) - Input GST (paid)
  const netGst = outputGst - inputGst;

  let itcBalance = 0;
  let gstPayable = 0;

  if (netGst < 0) {
    // Input GST was higher, so we have ITC credit balance remaining
    itcBalance = Math.abs(netGst);
    gstPayable = 0;
  } else {
    // Output GST was higher, we must pay the difference
    itcBalance = 0;
    gstPayable = netGst;
  }

  return {
    inputGst: Number(inputGst.toFixed(2)),
    outputGst: Number(outputGst.toFixed(2)),
    itcBalance: Number(itcBalance.toFixed(2)),
    gstPayable: Number(gstPayable.toFixed(2)),
    totalPurchaseValue: Number(totalPurchaseValue.toFixed(2)),
    totalSalesValue: Number(totalSalesValue.toFixed(2)),
    purchaseCount: purchases.length,
    salesCount: sales.length,
  };
}

/**
 * Parse standard ISO dates to extract month names
 */
export function getMonthYearLabel(dateString: string): string {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Unknown';
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  } catch {
    return 'Unknown';
  }
}

/**
 * Formats dynamic currency values with Indian numbering system (e.g. 1,00,000.00)
 */
export function formatCurrency(amount: number): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '₹0.00';
  }
  // Indian formatting standard
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}
