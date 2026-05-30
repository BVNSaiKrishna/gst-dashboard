export interface PurchaseInvoice {
  id: string;
  supplierName: string;
  invoiceNumber: string;
  date: string;
  invoiceAmount: number; // excluding GST
  gstRate: number;      // e.g. 18 for 18%
  gstAmount: number;    // (invoiceAmount * gstRate) / 100
  totalAmount: number;  // invoiceAmount + gstAmount
  notes?: string;
}

export interface SalesInvoice {
  id: string;
  customerName: string;
  invoiceNumber: string;
  date: string;
  invoiceAmount: number; // excluding GST
  gstRate: number;      // e.g. 18 for 18%
  gstAmount: number;    // (invoiceAmount * gstRate) / 100
  totalAmount: number;  // invoiceAmount + gstAmount
  notes?: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  gstRate: number;      // e.g. 5, 12, 18, 28
  cgst: number;
  sgst: number;
  igst: number;
  amount: number;       // quantity * unitPrice
  total: number;        // amount + cgst + sgst + igst
}

export interface GeneratedInvoice {
  id: string;
  invoiceNumber: string;
  date: string;
  dueDate: string;
  templateId: 'minimal' | 'professional' | 'compact';
  
  // From details
  fromBusinessName: string;
  fromGstin: string;
  fromAddress: string;
  fromPhone?: string;
  fromEmail?: string;
  
  // To details
  toCustomerName: string;
  toGstin?: string;
  toAddress: string;
  toPhone?: string;
  toEmail?: string;
  
  // Items & Calculations
  lineItems: InvoiceLineItem[];
  subtotal: number;
  totalGst: number;
  totalCgst: number;
  totalSgst: number;
  totalIgst: number;
  grandTotal: number;
  notes?: string;
  isIgst: boolean; // Toggle between CGST+SGST or IGST
}

export interface BusinessProfile {
  name: string;
  gstin: string;
  address: string;
  phone: string;
  email: string;
  logoUrl?: string; // base64 representation
}

export interface GstSummary {
  inputGst: number;
  outputGst: number;
  itcBalance: number;
  gstPayable: number;
  totalPurchaseValue: number;
  totalSalesValue: number;
  purchaseCount: number;
  salesCount: number;
}
