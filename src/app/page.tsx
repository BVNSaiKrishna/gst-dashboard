'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { 
  ArrowDownLeft, 
  ArrowUpRight, 
  Plus, 
  ShieldCheck, 
  AlertTriangle,
  Receipt,
  FileSpreadsheet,
  Briefcase,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

import { 
  getPurchases, 
  getSales, 
  savePurchase, 
  saveSale,
  getBusinessProfile
} from '../lib/storage';
import { calculateGstSummary, formatCurrency } from '../lib/gst';
import { PurchaseInvoice, SalesInvoice, BusinessProfile } from '../types';
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, Dialog, Input, Label, Select } from '../components/ui';

// Hydrate Recharts client-side only to ensure zero hydration issues
const GstOverviewChart = dynamic(
  () => import('../components/dashboard/GstOverviewChart'),
  { ssr: false, loading: () => <div className="h-80 w-full animate-pulse bg-zinc-100 dark:bg-zinc-900 rounded-xl flex items-center justify-center text-sm text-zinc-400">Loading charts...</div> }
);

export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const [purchases, setPurchases] = useState<PurchaseInvoice[]>([]);
  const [sales, setSales] = useState<SalesInvoice[]>([]);
  const [profile, setProfile] = useState<BusinessProfile | null>(null);

  // Quick Action Modal states
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);

  // Form states
  const [purchaseForm, setPurchaseForm] = useState({
    supplierName: '',
    invoiceNumber: '',
    date: new Date().toISOString().substring(0, 10),
    invoiceAmount: '',
    gstRate: '18',
    notes: ''
  });

  const [saleForm, setSaleForm] = useState({
    customerName: '',
    invoiceNumber: '',
    date: new Date().toISOString().substring(0, 10),
    invoiceAmount: '',
    gstRate: '18',
    notes: ''
  });

  const loadData = () => {
    const p = getPurchases();
    const s = getSales();
    const prof = getBusinessProfile();
    setPurchases(p);
    setSales(s);
    setProfile(prof);
  };

  useEffect(() => {
    setMounted(true);
    loadData();

    // Listen for storage updates
    window.addEventListener('storage-update', loadData);
    return () => window.removeEventListener('storage-update', loadData);
  }, []);

  if (!mounted) return null;

  const summary = calculateGstSummary(purchases, sales);

  // Combine invoices for chronological feed
  const recentActivities = [
    ...purchases.map(p => ({ ...p, type: 'purchase' as const })),
    ...sales.map(s => ({ ...s, type: 'sale' as const }))
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const handleAddPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(purchaseForm.invoiceAmount);
    const rate = parseFloat(purchaseForm.gstRate);
    if (isNaN(amt) || !purchaseForm.supplierName || !purchaseForm.invoiceNumber) return;

    const gstAmt = Number(((amt * rate) / 100).toFixed(2));
    const newPurchase: PurchaseInvoice = {
      id: `pur-${Date.now()}`,
      supplierName: purchaseForm.supplierName,
      invoiceNumber: purchaseForm.invoiceNumber,
      date: purchaseForm.date,
      invoiceAmount: amt,
      gstRate: rate,
      gstAmount: gstAmt,
      totalAmount: Number((amt + gstAmt).toFixed(2)),
      notes: purchaseForm.notes
    };

    savePurchase(newPurchase);
    setIsPurchaseModalOpen(false);
    
    // Reset form
    setPurchaseForm({
      supplierName: '',
      invoiceNumber: '',
      date: new Date().toISOString().substring(0, 10),
      invoiceAmount: '',
      gstRate: '18',
      notes: ''
    });

    // Notify listeners
    window.dispatchEvent(new Event('storage-update'));
  };

  const handleAddSale = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(saleForm.invoiceAmount);
    const rate = parseFloat(saleForm.gstRate);
    if (isNaN(amt) || !saleForm.customerName || !saleForm.invoiceNumber) return;

    const gstAmt = Number(((amt * rate) / 100).toFixed(2));
    const newSale: SalesInvoice = {
      id: `sal-${Date.now()}`,
      customerName: saleForm.customerName,
      invoiceNumber: saleForm.invoiceNumber,
      date: saleForm.date,
      invoiceAmount: amt,
      gstRate: rate,
      gstAmount: gstAmt,
      totalAmount: Number((amt + gstAmt).toFixed(2)),
      notes: saleForm.notes
    };

    saveSale(newSale);
    setIsSaleModalOpen(false);
    
    // Reset form
    setSaleForm({
      customerName: '',
      invoiceNumber: '',
      date: new Date().toISOString().substring(0, 10),
      invoiceAmount: '',
      gstRate: '18',
      notes: ''
    });

    // Notify listeners
    window.dispatchEvent(new Event('storage-update'));
  };

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Title Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200/40 dark:border-zinc-800/40 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Workspace</span>
            <span className="text-zinc-300 dark:text-zinc-700">/</span>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
              <Briefcase className="h-3 w-3" />
              {profile?.name || 'Company Profile'}
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 mt-1">
            Financial GST Dashboard
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Real-time Input Credit tracking, calculations, and visual health metrics.
          </p>
        </div>

        {/* Quick Actions Panel */}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsPurchaseModalOpen(true)}>
            <ArrowDownLeft className="h-4 w-4 text-teal-500" />
            <span>Log Purchase</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIsSaleModalOpen(true)}>
            <ArrowUpRight className="h-4 w-4 text-indigo-500" />
            <span>Log Sale</span>
          </Button>
          <Link href="/generator">
            <Button size="sm" className="shadow-lg shadow-zinc-900/10">
              <Plus className="h-4 w-4" />
              <span>Create Invoice</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Modern High-Fidelity Health Indicator Banner */}
      <div className={`rounded-2xl border p-5 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between transition-all duration-300 ${
        summary.gstPayable > 0 
          ? 'bg-amber-500/5 dark:bg-amber-500/[0.03] border-amber-500/20 text-zinc-800 dark:text-zinc-200' 
          : 'bg-emerald-500/5 dark:bg-emerald-500/[0.03] border-emerald-500/20 text-zinc-800 dark:text-zinc-200'
      }`}>
        <div className="flex gap-4.5 items-start">
          <div className={`p-3 rounded-xl border ${
            summary.gstPayable > 0 
              ? 'bg-amber-500/10 border-amber-500/35 text-amber-600 dark:text-amber-400' 
              : 'bg-emerald-500/10 border-emerald-500/35 text-emerald-600 dark:text-emerald-400'
          }`}>
            {summary.gstPayable > 0 ? <AlertTriangle className="h-6 w-6" /> : <ShieldCheck className="h-6 w-6" />}
          </div>
          
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-base">
                {summary.gstPayable > 0 ? 'Net Tax Payable (Filing Deficit)' : 'Positive Input Credit (ITC Cushion)'}
              </span>
              <Badge variant={summary.gstPayable > 0 ? 'warning' : 'success'}>
                {summary.gstPayable > 0 ? 'Action Recommended' : 'Optimal'}
              </Badge>
            </div>
            
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl leading-relaxed">
              {summary.gstPayable > 0 
                ? `You have a net GST liability of ${formatCurrency(summary.gstPayable)}. You collected more tax on sales than you paid on purchases. Upload pending supplier purchase invoices to offset this balance.`
                : `Superb! Your Input Tax Credit (ITC) balance of ${formatCurrency(summary.itcBalance)} completely offsets your collected tax. You have zero tax payable for this period, with surplus credit saved.`
              }
            </p>
          </div>
        </div>

        <div className="text-right flex flex-col md:items-end self-stretch md:self-auto justify-between border-t md:border-t-0 border-zinc-200/50 dark:border-zinc-800/50 pt-3.5 md:pt-0">
          <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Estimated Tax Balance</span>
          <span className={`text-xl font-extrabold tracking-tight mt-0.5 ${summary.gstPayable > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
            {summary.gstPayable > 0 ? formatCurrency(summary.gstPayable) : `-${formatCurrency(summary.itcBalance)}`}
          </span>
        </div>
      </div>

      {/* Core 6 Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Metric 1: Input GST */}
        <Card className="relative overflow-hidden group hover:border-teal-500/35 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform" />
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Input GST (Paid)</span>
              <Badge variant="neutral" className="bg-teal-500/10 text-teal-600 dark:text-teal-400 border-none font-bold">ITC Pool</Badge>
            </div>
            <h2 className="text-2xl font-black text-zinc-950 dark:text-white tracking-tight mt-2">{formatCurrency(summary.inputGst)}</h2>
          </CardHeader>
          <CardContent className="mt-1 flex items-center justify-between">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Total GST paid on purchases</span>
            <span className="text-xs font-semibold text-teal-500 dark:text-teal-400 flex items-center gap-1">
              {summary.purchaseCount} bills
            </span>
          </CardContent>
        </Card>

        {/* Metric 2: Output GST */}
        <Card className="relative overflow-hidden group hover:border-indigo-500/35 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform" />
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Output GST (Collected)</span>
              <Badge variant="neutral" className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-none font-bold">Collected</Badge>
            </div>
            <h2 className="text-2xl font-black text-zinc-950 dark:text-white tracking-tight mt-2">{formatCurrency(summary.outputGst)}</h2>
          </CardHeader>
          <CardContent className="mt-1 flex items-center justify-between">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Total GST collected on sales</span>
            <span className="text-xs font-semibold text-indigo-500 dark:text-indigo-400 flex items-center gap-1">
              {summary.salesCount} invoices
            </span>
          </CardContent>
        </Card>

        {/* Metric 3: ITC Balance or GST Payable */}
        <Card className={`relative overflow-hidden group border transition-all ${
          summary.gstPayable > 0 
            ? 'hover:border-amber-500/40 bg-gradient-to-br from-white/80 to-amber-500/[0.01] dark:from-zinc-950/80 dark:to-amber-500/[0.005]' 
            : 'hover:border-emerald-500/40 bg-gradient-to-br from-white/80 to-emerald-500/[0.01] dark:from-zinc-950/80 dark:to-emerald-500/[0.005]'
        }`}>
          <div className={`absolute top-0 right-0 w-24 h-24 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform ${summary.gstPayable > 0 ? 'bg-amber-500/5' : 'bg-emerald-500/5'}`} />
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
                {summary.gstPayable > 0 ? 'Net GST Payable' : 'Available ITC Balance'}
              </span>
              <Badge variant={summary.gstPayable > 0 ? 'warning' : 'success'} className="font-bold border-none">
                {summary.gstPayable > 0 ? 'Payable' : 'Exempt'}
              </Badge>
            </div>
            <h2 className={`text-2xl font-black tracking-tight mt-2 ${summary.gstPayable > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
              {summary.gstPayable > 0 ? formatCurrency(summary.gstPayable) : formatCurrency(summary.itcBalance)}
            </h2>
          </CardHeader>
          <CardContent className="mt-1 flex items-center justify-between">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {summary.gstPayable > 0 ? 'Net tax due for payment' : 'Carry forward credit asset'}
            </span>
            <span className={`text-xs font-semibold ${summary.gstPayable > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
              Net Offset
            </span>
          </CardContent>
        </Card>

        {/* Metric 4: Total Purchases Value */}
        <Card className="hover:border-zinc-400/35 transition-all">
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Purchase Volume</span>
              <ArrowDownLeft className="h-4 w-4 text-zinc-400" />
            </div>
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight mt-2">{formatCurrency(summary.totalPurchaseValue)}</h2>
          </CardHeader>
          <CardContent className="mt-1">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Excluding GST. Net procurement cost.</p>
          </CardContent>
        </Card>

        {/* Metric 5: Total Sales Value */}
        <Card className="hover:border-zinc-400/35 transition-all">
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Sales Revenue</span>
              <ArrowUpRight className="h-4 w-4 text-zinc-400" />
            </div>
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight mt-2">{formatCurrency(summary.totalSalesValue)}</h2>
          </CardHeader>
          <CardContent className="mt-1">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Excluding GST. Gross operational billing.</p>
          </CardContent>
        </Card>

        {/* Metric 6: Net Operating Margin */}
        <Card className="hover:border-zinc-400/35 transition-all">
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Operating Spreads</span>
              <FileSpreadsheet className="h-4 w-4 text-zinc-400" />
            </div>
            <h2 className={`text-2xl font-bold tracking-tight mt-2 ${
              (summary.totalSalesValue - summary.totalPurchaseValue) >= 0 ? 'text-emerald-500' : 'text-rose-500'
            }`}>
              {formatCurrency(summary.totalSalesValue - summary.totalPurchaseValue)}
            </h2>
          </CardHeader>
          <CardContent className="mt-1">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Gross transaction delta (Sales - Purchases).</p>
          </CardContent>
        </Card>
      </div>

      {/* Main content grid: Chart & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly GST Overview Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>GST Trend Analysis</CardTitle>
              <CardDescription>Visual comparison of Input GST (paid) vs Output GST (collected) by month.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <GstOverviewChart purchases={purchases} sales={sales} />
          </CardContent>
        </Card>

        {/* Recent Invoices & Actions */}
        <Card className="flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Chronological log of transactions.</CardDescription>
            </div>
            <Link href="/invoices">
              <Button variant="ghost" size="sm" className="p-1.5 h-auto">
                <span className="text-xs">View all</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between">
            {recentActivities.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <Receipt className="h-10 w-10 text-zinc-300 dark:text-zinc-700 stroke-[1.5]" />
                <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mt-3">No activity logged</span>
                <span className="text-xs text-zinc-400 dark:text-zinc-500 max-w-xs mt-1">Record a purchase or sales invoice to get started</span>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-900">
                {recentActivities.map((act) => (
                  <div key={act.id} className="py-3 flex items-center justify-between text-xs group">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg border ${
                        act.type === 'purchase'
                          ? 'bg-teal-500/10 border-teal-500/25 text-teal-600 dark:text-teal-400'
                          : 'bg-indigo-500/10 border-indigo-500/25 text-indigo-600 dark:text-indigo-400'
                      }`}>
                        {act.type === 'purchase' ? <ArrowDownLeft className="h-4.5 w-4.5" /> : <ArrowUpRight className="h-4.5 w-4.5" />}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200 group-hover:text-zinc-900 dark:group-hover:text-zinc-50 transition-colors">
                          {act.type === 'purchase' ? (act as PurchaseInvoice).supplierName : (act as SalesInvoice).customerName}
                        </span>
                        <span className="text-zinc-400 dark:text-zinc-500 font-medium">
                          {act.invoiceNumber} • {new Date(act.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="font-bold text-zinc-900 dark:text-zinc-50">{formatCurrency(act.totalAmount)}</span>
                      <span className="text-zinc-400 dark:text-zinc-500">GST: {formatCurrency(act.gstAmount)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-zinc-100 dark:border-zinc-900 pt-4 mt-4 flex items-center justify-center">
              <Link href="/generator" className="w-full">
                <Button variant="outline" size="sm" className="w-full flex items-center justify-center gap-2 group">
                  <span className="text-xs">Launch GST Invoice Builder</span>
                  <ExternalLink className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* QUICK ADD PURCHASE MODAL */}
      <Dialog 
        isOpen={isPurchaseModalOpen} 
        onClose={() => setIsPurchaseModalOpen(false)}
        title="Log Purchase Invoice"
        description="Record supply procurement bills to increase your Input Tax Credit pool."
      >
        <form onSubmit={handleAddPurchase} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5 col-span-2">
              <Label htmlFor="supplierName">Supplier Name</Label>
              <Input 
                id="supplierName" 
                placeholder="e.g. AWS Cloud Services" 
                required 
                value={purchaseForm.supplierName}
                onChange={e => setPurchaseForm({...purchaseForm, supplierName: e.target.value})}
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="purInvoiceNo">Invoice Number</Label>
              <Input 
                id="purInvoiceNo" 
                placeholder="e.g. AWS-2026-99" 
                required 
                value={purchaseForm.invoiceNumber}
                onChange={e => setPurchaseForm({...purchaseForm, invoiceNumber: e.target.value})}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="purDate">Billing Date</Label>
              <Input 
                id="purDate" 
                type="date" 
                required 
                value={purchaseForm.date}
                onChange={e => setPurchaseForm({...purchaseForm, date: e.target.value})}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="purAmt">Invoice Subtotal (excluding GST)</Label>
              <Input 
                id="purAmt" 
                type="number" 
                step="0.01" 
                min="0" 
                placeholder="e.g. 50000" 
                required 
                value={purchaseForm.invoiceAmount}
                onChange={e => setPurchaseForm({...purchaseForm, invoiceAmount: e.target.value})}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="purRate">GST Rate (%)</Label>
              <Select 
                id="purRate" 
                value={purchaseForm.gstRate}
                onChange={e => setPurchaseForm({...purchaseForm, gstRate: e.target.value})}
              >
                <option value="5">5% (Essential)</option>
                <option value="12">12% (Standard Lower)</option>
                <option value="18">18% (Standard General)</option>
                <option value="28">28% (Luxury / Demerit)</option>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="purNotes">Internal Notes</Label>
            <Input 
              id="purNotes" 
              placeholder="e.g. AWS hosting cluster expenses for backend team" 
              value={purchaseForm.notes}
              onChange={e => setPurchaseForm({...purchaseForm, notes: e.target.value})}
            />
          </div>

          {purchaseForm.invoiceAmount && !isNaN(parseFloat(purchaseForm.invoiceAmount)) && (
            <div className="mt-2 p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl flex items-center justify-between text-xs">
              <div className="flex flex-col">
                <span className="text-zinc-400 dark:text-zinc-500 font-medium">Calculated Input GST</span>
                <span className="font-bold text-teal-600 dark:text-teal-400 text-sm mt-0.5">
                  {formatCurrency((parseFloat(purchaseForm.invoiceAmount) * parseFloat(purchaseForm.gstRate)) / 100)}
                </span>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-zinc-400 dark:text-zinc-500 font-medium">Total Bill Amount</span>
                <span className="font-extrabold text-zinc-900 dark:text-zinc-100 text-sm mt-0.5">
                  {formatCurrency(parseFloat(purchaseForm.invoiceAmount) * (1 + parseFloat(purchaseForm.gstRate)/100))}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-zinc-100 dark:border-zinc-900 pt-4 mt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsPurchaseModalOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm">Save Purchase</Button>
          </div>
        </form>
      </Dialog>

      {/* QUICK ADD SALE MODAL */}
      <Dialog 
        isOpen={isSaleModalOpen} 
        onClose={() => setIsSaleModalOpen(false)}
        title="Log Sales Invoice"
        description="Record outbound business services to track Output GST obligations."
      >
        <form onSubmit={handleAddSale} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5 col-span-2">
              <Label htmlFor="customerName">Customer Name</Label>
              <Input 
                id="customerName" 
                placeholder="e.g. Acme Labs Private Ltd" 
                required 
                value={saleForm.customerName}
                onChange={e => setSaleForm({...saleForm, customerName: e.target.value})}
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="saleInvoiceNo">Invoice Number</Label>
              <Input 
                id="saleInvoiceNo" 
                placeholder="e.g. INV-2026-10" 
                required 
                value={saleForm.invoiceNumber}
                onChange={e => setSaleForm({...saleForm, invoiceNumber: e.target.value})}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="saleDate">Billing Date</Label>
              <Input 
                id="saleDate" 
                type="date" 
                required 
                value={saleForm.date}
                onChange={e => setSaleForm({...saleForm, date: e.target.value})}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="saleAmt">Invoice Subtotal (excluding GST)</Label>
              <Input 
                id="saleAmt" 
                type="number" 
                step="0.01" 
                min="0" 
                placeholder="e.g. 100000" 
                required 
                value={saleForm.invoiceAmount}
                onChange={e => setSaleForm({...saleForm, invoiceAmount: e.target.value})}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="saleRate">GST Rate (%)</Label>
              <Select 
                id="saleRate" 
                value={saleForm.gstRate}
                onChange={e => setSaleForm({...saleForm, gstRate: e.target.value})}
              >
                <option value="5">5% (Essential)</option>
                <option value="12">12% (Standard Lower)</option>
                <option value="18">18% (Standard General)</option>
                <option value="28">28% (Luxury / Demerit)</option>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="saleNotes">Internal Notes</Label>
            <Input 
              id="saleNotes" 
              placeholder="e.g. Consulting fee for web-app design workshops" 
              value={saleForm.notes}
              onChange={e => setSaleForm({...saleForm, notes: e.target.value})}
            />
          </div>

          {saleForm.invoiceAmount && !isNaN(parseFloat(saleForm.invoiceAmount)) && (
            <div className="mt-2 p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl flex items-center justify-between text-xs">
              <div className="flex flex-col">
                <span className="text-zinc-400 dark:text-zinc-500 font-medium">Calculated Output GST</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400 text-sm mt-0.5">
                  {formatCurrency((parseFloat(saleForm.invoiceAmount) * parseFloat(saleForm.gstRate)) / 100)}
                </span>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-zinc-400 dark:text-zinc-500 font-medium">Total Bill Amount</span>
                <span className="font-extrabold text-zinc-900 dark:text-zinc-100 text-sm mt-0.5">
                  {formatCurrency(parseFloat(saleForm.invoiceAmount) * (1 + parseFloat(saleForm.gstRate)/100))}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-zinc-100 dark:border-zinc-900 pt-4 mt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsSaleModalOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm">Save Sale</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
