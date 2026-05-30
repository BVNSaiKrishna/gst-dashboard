'use client';

import React, { useEffect, useState } from 'react';
import { 
  ArrowDownLeft, 
  Search, 
  Plus, 
  Trash2, 
  Info,
  Calendar,
  Receipt,
  FileSpreadsheet,
  AlertCircle
} from 'lucide-react';
import { getPurchases, savePurchase, deletePurchase } from '@/lib/storage';
import { formatCurrency } from '@/lib/gst';
import { PurchaseInvoice } from '@/types';
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, Dialog, Input, Label, Select } from '@/components/ui';

export default function PurchasesPage() {
  const [mounted, setMounted] = useState(false);
  const [purchases, setPurchases] = useState<PurchaseInvoice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRate, setSelectedRate] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [form, setForm] = useState({
    supplierName: '',
    invoiceNumber: '',
    date: new Date().toISOString().substring(0, 10),
    invoiceAmount: '',
    gstRate: '18',
    notes: ''
  });

  const loadData = () => {
    setPurchases(getPurchases());
  };

  useEffect(() => {
    setMounted(true);
    loadData();

    // Listen for storage updates
    window.addEventListener('storage-update', loadData);
    return () => window.removeEventListener('storage-update', loadData);
  }, []);

  if (!mounted) return null;

  const handleAddPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(form.invoiceAmount);
    const rate = parseFloat(form.gstRate);
    if (isNaN(amt) || !form.supplierName || !form.invoiceNumber) return;

    const gstAmt = Number(((amt * rate) / 100).toFixed(2));
    const newPurchase: PurchaseInvoice = {
      id: `pur-${Date.now()}`,
      supplierName: form.supplierName,
      invoiceNumber: form.invoiceNumber,
      date: form.date,
      invoiceAmount: amt,
      gstRate: rate,
      gstAmount: gstAmt,
      totalAmount: Number((amt + gstAmt).toFixed(2)),
      notes: form.notes
    };

    const updated = savePurchase(newPurchase);
    setPurchases(updated);
    setIsModalOpen(false);

    // Reset Form
    setForm({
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

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this purchase invoice? This will reduce your Input Tax Credit.')) {
      const updated = deletePurchase(id);
      setPurchases(updated);
      window.dispatchEvent(new Event('storage-update'));
    }
  };

  // Filter & Search Logic
  const filteredPurchases = purchases.filter(p => {
    const matchesSearch = 
      p.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.notes && p.notes.toLowerCase().includes(searchTerm.toLowerCase()));
      
    const matchesRate = selectedRate === 'all' || p.gstRate.toString() === selectedRate;
    
    return matchesSearch && matchesRate;
  });

  // Calculate Metrics specifically for purchases
  const totalProcurement = filteredPurchases.reduce((sum, item) => sum + item.invoiceAmount, 0);
  const totalInputGst = filteredPurchases.reduce((sum, item) => sum + item.gstAmount, 0);
  const totalGstAmount = filteredPurchases.reduce((sum, item) => sum + item.totalAmount, 0);

  return (
    <div className="flex flex-col gap-6 w-full animate-fade-in">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200/40 dark:border-zinc-800/40 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Purchase Procurement Invoices
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Log, manage, and calculate eligible Input Tax Credits (ITC) from vendor bills.
          </p>
        </div>

        <Button size="sm" onClick={() => setIsModalOpen(true)} className="shadow-lg shadow-zinc-900/10 self-start md:self-auto">
          <Plus className="h-4 w-4" />
          <span>Add Purchase Bill</span>
        </Button>
      </div>

      {/* Analytics Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4.5">
        <Card className="hover:border-zinc-300/35 transition-all">
          <CardHeader className="pb-2">
            <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Aggregate Input GST</span>
            <h3 className="text-xl font-extrabold text-teal-600 dark:text-teal-400 tracking-tight mt-1">{formatCurrency(totalInputGst)}</h3>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-zinc-400 dark:text-zinc-500">Tax offset asset claimed this period</p>
          </CardContent>
        </Card>

        <Card className="hover:border-zinc-300/35 transition-all">
          <CardHeader className="pb-2">
            <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Procurement Volume</span>
            <h3 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight mt-1">{formatCurrency(totalProcurement)}</h3>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-zinc-400 dark:text-zinc-500">Excluding GST. Net expense spend.</p>
          </CardContent>
        </Card>

        <Card className="hover:border-zinc-300/35 transition-all">
          <CardHeader className="pb-2">
            <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Invoice volume</span>
            <h3 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight mt-1">{filteredPurchases.length} Invoices</h3>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-zinc-400 dark:text-zinc-500">Total processed supplier bills</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Table Section */}
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-900 pb-4">
          <div>
            <CardTitle className="text-base">Procurement Catalog</CardTitle>
            <CardDescription className="text-xs">Browse and search recorded business purchases.</CardDescription>
          </div>
          
          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-60">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
              <input 
                type="text" 
                placeholder="Search supplier, notes, bill..." 
                className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            
            <Select 
              value={selectedRate} 
              onChange={e => setSelectedRate(e.target.value)}
              className="text-xs py-1.5 h-9 w-32"
            >
              <option value="all">All Rates</option>
              <option value="5">5% GST</option>
              <option value="12">12% GST</option>
              <option value="18">18% GST</option>
              <option value="28">28% GST</option>
            </Select>
          </div>
        </CardHeader>

        {/* Content Table / Cards */}
        <CardContent className="p-0 overflow-x-auto">
          {filteredPurchases.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <Receipt className="h-12 w-12 text-zinc-300 dark:text-zinc-700 stroke-[1.5]" />
              <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mt-4">No purchases matching parameters</h3>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 max-w-xs mt-1">Try clearing search parameters or record a new purchase bill</p>
            </div>
          ) : (
            <table className="w-full border-collapse text-left text-xs min-w-[700px]">
              <thead>
                <tr className="bg-zinc-50/50 dark:bg-zinc-900/50 text-zinc-400 dark:text-zinc-500 font-bold border-b border-zinc-100 dark:border-zinc-900">
                  <th className="p-4">Supplier / Vendor</th>
                  <th className="p-4">Invoice No.</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-right">Taxable Subtotal</th>
                  <th className="p-4 text-center">GST Rate</th>
                  <th className="p-4 text-right text-teal-600 dark:text-teal-400">Input GST</th>
                  <th className="p-4 text-right">Total Amount</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900/60">
                {filteredPurchases.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-50/20 dark:hover:bg-zinc-900/10 transition-colors group">
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-zinc-900 dark:text-zinc-50">{p.supplierName}</span>
                        {p.notes && (
                          <span className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5 line-clamp-1 max-w-[200px] flex items-center gap-1">
                            <Info className="h-3 w-3 shrink-0" />
                            {p.notes}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 font-mono font-medium text-zinc-500 dark:text-zinc-400">{p.invoiceNumber}</td>
                    <td className="p-4 text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 mt-1.5 border-none">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="p-4 text-right font-semibold text-zinc-700 dark:text-zinc-300">{formatCurrency(p.invoiceAmount)}</td>
                    <td className="p-4 text-center">
                      <Badge variant="info" className="font-bold">{p.gstRate}%</Badge>
                    </td>
                    <td className="p-4 text-right font-bold text-teal-600 dark:text-teal-400">{formatCurrency(p.gstAmount)}</td>
                    <td className="p-4 text-right font-extrabold text-zinc-900 dark:text-zinc-100">{formatCurrency(p.totalAmount)}</td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all opacity-0 group-hover:opacity-100"
                        title="Delete bill"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* CREATE PURCHASE BILL DIALOG */}
      <Dialog 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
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
                value={form.supplierName}
                onChange={e => setForm({...form, supplierName: e.target.value})}
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="purInvoiceNo">Invoice Number</Label>
              <Input 
                id="purInvoiceNo" 
                placeholder="e.g. AWS-2026-99" 
                required 
                value={form.invoiceNumber}
                onChange={e => setForm({...form, invoiceNumber: e.target.value})}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="purDate">Billing Date</Label>
              <Input 
                id="purDate" 
                type="date" 
                required 
                value={form.date}
                onChange={e => setForm({...form, date: e.target.value})}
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
                value={form.invoiceAmount}
                onChange={e => setForm({...form, invoiceAmount: e.target.value})}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="purRate">GST Rate (%)</Label>
              <Select 
                id="purRate" 
                value={form.gstRate}
                onChange={e => setForm({...form, gstRate: e.target.value})}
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
              value={form.notes}
              onChange={e => setForm({...form, notes: e.target.value})}
            />
          </div>

          {form.invoiceAmount && !isNaN(parseFloat(form.invoiceAmount)) && (
            <div className="mt-2 p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl flex items-center justify-between text-xs">
              <div className="flex flex-col">
                <span className="text-zinc-400 dark:text-zinc-500 font-medium">Calculated Input GST</span>
                <span className="font-bold text-teal-600 dark:text-teal-400 text-sm mt-0.5">
                  {formatCurrency((parseFloat(form.invoiceAmount) * parseFloat(form.gstRate)) / 100)}
                </span>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-zinc-400 dark:text-zinc-500 font-medium">Total Bill Amount</span>
                <span className="font-extrabold text-zinc-900 dark:text-zinc-100 text-sm mt-0.5">
                  {formatCurrency(parseFloat(form.invoiceAmount) * (1 + parseFloat(form.gstRate)/100))}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-zinc-100 dark:border-zinc-900 pt-4 mt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm">Save Purchase</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
