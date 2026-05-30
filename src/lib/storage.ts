import { PurchaseInvoice, SalesInvoice, GeneratedInvoice, BusinessProfile } from '../types';

const STORAGE_KEYS = {
  PURCHASES: 'gst_tracker_purchases',
  SALES: 'gst_tracker_sales',
  GENERATED: 'gst_tracker_generated',
  PROFILE: 'gst_tracker_profile',
  THEME: 'gst_tracker_theme',
  SHEETS_URL: 'gst_tracker_sheets_url',
  SHEETS_API_KEY: 'gst_tracker_sheets_api_key'
};

const DEFAULT_PROFILE: BusinessProfile = {
  name: 'Acme Digital Solutions Private Limited',
  gstin: '27AAPCA1234M1Z5',
  address: 'Suite 402, 4th Floor, Maker Chambers IV, Nariman Point, Mumbai, Maharashtra - 400021',
  phone: '+91 98765 43210',
  email: 'finance@acmedigital.com',
  logoUrl: '' 
};

// Seeding Mock Data
const SEED_PURCHASES: PurchaseInvoice[] = [
  {
    id: 'p-1',
    supplierName: 'Vercel hosting Services',
    invoiceNumber: 'VRC-2026-8819',
    date: '2026-01-10',
    invoiceAmount: 120000,
    gstRate: 18,
    gstAmount: 21600,
    totalAmount: 141600,
    notes: 'Enterprise platform cloud hosting & CDN'
  },
  {
    id: 'p-2',
    supplierName: 'Amazon Web Services India',
    invoiceNumber: 'AWS-99210-2026',
    date: '2026-02-15',
    invoiceAmount: 85000,
    gstRate: 18,
    gstAmount: 15300,
    totalAmount: 100300,
    notes: 'Database clusters and S3 backups'
  },
  {
    id: 'p-3',
    supplierName: 'Google Cloud India Pvt Ltd',
    invoiceNumber: 'GCP-771829',
    date: '2026-03-05',
    invoiceAmount: 250000,
    gstRate: 18,
    gstAmount: 45000,
    totalAmount: 295000,
    notes: 'Kubernetes cluster deployment & GPU workloads'
  },
  {
    id: 'p-4',
    supplierName: 'Stripe Payments India',
    invoiceNumber: 'STR-2026-092',
    date: '2026-04-18',
    invoiceAmount: 45000,
    gstRate: 18,
    gstAmount: 8100,
    totalAmount: 53100,
    notes: 'Merchant gateway handling commissions'
  },
  {
    id: 'p-5',
    supplierName: 'Airtel Business Connectivity',
    invoiceNumber: 'ART-99281-DEL',
    date: '2026-05-12',
    invoiceAmount: 15000,
    gstRate: 18,
    gstAmount: 2700,
    totalAmount: 17700,
    notes: 'Dedicated high-speed office fiber leased line'
  },
  {
    id: 'p-6',
    supplierName: 'Adobe Creative Cloud Enterprise',
    invoiceNumber: 'ADB-CRE-0912',
    date: '2026-05-24',
    invoiceAmount: 32000,
    gstRate: 18,
    gstAmount: 5760,
    totalAmount: 37760,
    notes: 'Team subscription licences for design suite'
  }
];

const SEED_SALES: SalesInvoice[] = [
  {
    id: 's-1',
    customerName: 'Aether Capital Corporation',
    invoiceNumber: 'INV-2026-001',
    date: '2026-01-20',
    invoiceAmount: 180000,
    gstRate: 18,
    gstAmount: 32400,
    totalAmount: 212400,
    notes: 'Strategic SaaS product development retainer'
  },
  {
    id: 's-2',
    customerName: 'Bubble Technologies Ltd',
    invoiceNumber: 'INV-2026-002',
    date: '2026-02-22',
    invoiceAmount: 95000,
    gstRate: 18,
    gstAmount: 17100,
    totalAmount: 112100,
    notes: 'UI/UX consultation workshop & design deliverables'
  },
  {
    id: 's-3',
    customerName: 'Chevron Global Logistics',
    invoiceNumber: 'INV-2026-003',
    date: '2026-03-25',
    invoiceAmount: 320000,
    gstRate: 18,
    gstAmount: 57600,
    totalAmount: 377600,
    notes: 'Custom ERP logistics module backend deployment'
  },
  {
    id: 's-4',
    customerName: 'Deltax Performance Media',
    invoiceNumber: 'INV-2026-004',
    date: '2026-04-28',
    invoiceAmount: 150000,
    gstRate: 18,
    gstAmount: 27000,
    totalAmount: 177000,
    notes: 'Corporate website design and search optimization audit'
  },
  {
    id: 's-5',
    customerName: 'Enterprise Labs Inc',
    invoiceNumber: 'INV-2026-005',
    date: '2026-05-15',
    invoiceAmount: 280000,
    gstRate: 18,
    gstAmount: 50400,
    totalAmount: 330400,
    notes: 'Software license delivery & core platform integration'
  },
  {
    id: 's-6',
    customerName: 'Flow Venture Partners',
    invoiceNumber: 'INV-2026-006',
    date: '2026-05-28',
    invoiceAmount: 120000,
    gstRate: 18,
    gstAmount: 21600,
    totalAmount: 141600,
    notes: 'Digital system automation & automation scripts'
  }
];

const SEED_GENERATED: GeneratedInvoice[] = [
  {
    id: 'gen-1',
    invoiceNumber: 'INV-2026-005',
    date: '2026-05-15',
    dueDate: '2026-06-15',
    templateId: 'minimal',
    fromBusinessName: 'Acme Digital Solutions Private Limited',
    fromGstin: '27AAPCA1234M1Z5',
    fromAddress: 'Suite 402, Maker Chambers IV, Nariman Point, Mumbai - 400021',
    fromPhone: '+91 98765 43210',
    fromEmail: 'finance@acmedigital.com',
    toCustomerName: 'Enterprise Labs Inc',
    toGstin: '27AABCE9988C1Z2',
    toAddress: '99 Bandra Kurla Complex, Bandra East, Mumbai - 400051',
    toPhone: '+91 99999 88888',
    toEmail: 'billing@enterpriselabs.com',
    isIgst: false,
    lineItems: [
      {
        id: 'li-1',
        description: 'Premium Cloud Platform Orchestration Setup',
        quantity: 1,
        unitPrice: 150000,
        gstRate: 18,
        cgst: 13500,
        sgst: 13500,
        igst: 0,
        amount: 150000,
        total: 177000
      },
      {
        id: 'li-2',
        description: 'Custom Dashboard Component & API Bridging',
        quantity: 10,
        unitPrice: 13000,
        gstRate: 18,
        cgst: 11700,
        sgst: 11700,
        igst: 0,
        amount: 130000,
        total: 153400
      }
    ],
    subtotal: 280000,
    totalGst: 50400,
    totalCgst: 25200,
    totalSgst: 25200,
    totalIgst: 0,
    grandTotal: 330400,
    notes: 'Thank you for your business. Payment terms net 30 days.'
  }
];

const isClient = () => typeof window !== 'undefined';

// ==================== GOOGLE SHEETS SYNC IMPLEMENTATIONS ====================

export function getSheetsUrl(): string {
  if (!isClient()) return '';
  return localStorage.getItem(STORAGE_KEYS.SHEETS_URL) || '';
}

export function saveSheetsUrl(url: string): void {
  if (!isClient()) return;
  if (url) {
    localStorage.setItem(STORAGE_KEYS.SHEETS_URL, url.trim());
  } else {
    localStorage.removeItem(STORAGE_KEYS.SHEETS_URL);
  }
}

export function getSheetsApiKey(): string {
  if (!isClient()) return '';
  return localStorage.getItem(STORAGE_KEYS.SHEETS_API_KEY) || '';
}

export function saveSheetsApiKey(key: string): void {
  if (!isClient()) return;
  if (key) {
    localStorage.setItem(STORAGE_KEYS.SHEETS_API_KEY, key.trim());
  } else {
    localStorage.removeItem(STORAGE_KEYS.SHEETS_API_KEY);
  }
}

function buildSyncUrl(baseUrl: string): string {
  if (!baseUrl) return '';
  const apiKey = getSheetsApiKey();
  if (!apiKey) return baseUrl;
  
  const separator = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${separator}apiKey=${encodeURIComponent(apiKey)}`;
}

/**
 * Triggers background sync POST request to Google Sheet API Web App
 */
async function syncToGoogleSheets(action: string, data: any): Promise<boolean> {
  const baseUrl = getSheetsUrl();
  if (!baseUrl) return false;
  const url = buildSyncUrl(baseUrl);

  try {
    const response = await fetch(url, {
      method: 'POST',
      mode: 'no-cors', // Apps script redirects, no-cors handles bypass
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action, data })
    });
    return true;
  } catch (error) {
    console.error('Failed to sync to Google Sheets:', error);
    return false;
  }
}

/**
 * Pulls all records from Google Sheets and overwrites the local cache.
 */
export async function syncFromGoogleSheets(): Promise<boolean> {
  const baseUrl = getSheetsUrl();
  if (!baseUrl) return false;
  const url = buildSyncUrl(baseUrl);

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network response not ok');
    
    const data = await response.json();
    
    if (data.purchases) {
      localStorage.setItem(STORAGE_KEYS.PURCHASES, JSON.stringify(data.purchases));
    }
    if (data.sales) {
      localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(data.sales));
    }
    if (data.generated) {
      localStorage.setItem(STORAGE_KEYS.GENERATED, JSON.stringify(data.generated));
    }
    if (data.profile && data.profile.name) {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(data.profile));
    }
    
    // Dispatch local update to redraw pages
    window.dispatchEvent(new Event('storage-update'));
    return true;
  } catch (error) {
    console.error('Failed to pull from Google Sheets:', error);
    return false;
  }
}

/**
 * Forces a complete export of current local storage data to the sheet in bulk
 */
export async function forcePushToGoogleSheets(): Promise<boolean> {
  const baseUrl = getSheetsUrl();
  if (!baseUrl) return false;

  const purchases = getPurchases();
  const sales = getSales();
  const generated = getGeneratedInvoices();
  const profile = getBusinessProfile();

  const payload = {
    purchases,
    sales,
    generated,
    profile
  };

  return syncToGoogleSheets('bulkUpload', payload);
}

// ==================== CORE STORAGE GETTERS & SETTERS (DUAL MODE) ====================

export function getPurchases(): PurchaseInvoice[] {
  if (!isClient()) return [];
  const stored = localStorage.getItem(STORAGE_KEYS.PURCHASES);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.PURCHASES, JSON.stringify(SEED_PURCHASES));
    return SEED_PURCHASES;
  }
  return JSON.parse(stored);
}

export function savePurchase(invoice: PurchaseInvoice): PurchaseInvoice[] {
  const current = getPurchases();
  const index = current.findIndex(p => p.id === invoice.id);
  if (index >= 0) {
    current[index] = invoice;
  } else {
    current.unshift(invoice);
  }
  localStorage.setItem(STORAGE_KEYS.PURCHASES, JSON.stringify(current));
  
  // Background cloud push
  if (getSheetsUrl()) {
    syncToGoogleSheets('savePurchase', invoice);
  }
  
  return current;
}

export function deletePurchase(id: string): PurchaseInvoice[] {
  const current = getPurchases().filter(p => p.id !== id);
  localStorage.setItem(STORAGE_KEYS.PURCHASES, JSON.stringify(current));
  
  // Background cloud push
  if (getSheetsUrl()) {
    syncToGoogleSheets('deletePurchase', { id });
  }
  
  return current;
}

export function getSales(): SalesInvoice[] {
  if (!isClient()) return [];
  const stored = localStorage.getItem(STORAGE_KEYS.SALES);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(SEED_SALES));
    return SEED_SALES;
  }
  return JSON.parse(stored);
}

export function saveSale(invoice: SalesInvoice): SalesInvoice[] {
  const current = getSales();
  const index = current.findIndex(s => s.id === invoice.id);
  if (index >= 0) {
    current[index] = invoice;
  } else {
    current.unshift(invoice);
  }
  localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(current));
  
  // Background cloud push
  if (getSheetsUrl()) {
    syncToGoogleSheets('saveSale', invoice);
  }
  
  return current;
}

export function deleteSale(id: string): SalesInvoice[] {
  const current = getSales().filter(s => s.id !== id);
  localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(current));
  
  // Background cloud push
  if (getSheetsUrl()) {
    syncToGoogleSheets('deleteSale', { id });
  }
  
  return current;
}

export function getGeneratedInvoices(): GeneratedInvoice[] {
  if (!isClient()) return [];
  const stored = localStorage.getItem(STORAGE_KEYS.GENERATED);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.GENERATED, JSON.stringify(SEED_GENERATED));
    return SEED_GENERATED;
  }
  return JSON.parse(stored);
}

export function saveGeneratedInvoice(invoice: GeneratedInvoice): GeneratedInvoice[] {
  const current = getGeneratedInvoices();
  const index = current.findIndex(g => g.id === invoice.id);
  if (index >= 0) {
    current[index] = invoice;
  } else {
    current.unshift(invoice);
  }
  localStorage.setItem(STORAGE_KEYS.GENERATED, JSON.stringify(current));
  
  // Background cloud push
  if (getSheetsUrl()) {
    syncToGoogleSheets('saveGenerated', invoice);
  }
  
  return current;
}

export function deleteGeneratedInvoice(id: string): GeneratedInvoice[] {
  const current = getGeneratedInvoices().filter(g => g.id !== id);
  localStorage.setItem(STORAGE_KEYS.GENERATED, JSON.stringify(current));
  
  // Background cloud push
  if (getSheetsUrl()) {
    syncToGoogleSheets('deleteGenerated', { id });
  }
  
  return current;
}

export function getBusinessProfile(): BusinessProfile {
  if (!isClient()) return DEFAULT_PROFILE;
  const stored = localStorage.getItem(STORAGE_KEYS.PROFILE);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(DEFAULT_PROFILE));
    return DEFAULT_PROFILE;
  }
  return JSON.parse(stored);
}

export function saveBusinessProfile(profile: BusinessProfile): BusinessProfile {
  if (isClient()) {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  }
  
  // Background cloud push
  if (getSheetsUrl()) {
    syncToGoogleSheets('saveProfile', profile);
  }
  
  return profile;
}

export function resetAllData(): void {
  if (!isClient()) return;
  localStorage.removeItem(STORAGE_KEYS.PURCHASES);
  localStorage.removeItem(STORAGE_KEYS.SALES);
  localStorage.removeItem(STORAGE_KEYS.GENERATED);
  localStorage.removeItem(STORAGE_KEYS.PROFILE);
  localStorage.removeItem(STORAGE_KEYS.SHEETS_URL);
  localStorage.removeItem(STORAGE_KEYS.SHEETS_API_KEY);
}
