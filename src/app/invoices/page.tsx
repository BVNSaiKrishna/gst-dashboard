'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Receipt, 
  Search, 
  ArrowDownLeft, 
  ArrowUpRight, 
  FileText, 
  Calendar,
  Layers, 
  Trash2,
  SlidersHorizontal,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { getPurchases, getSales, getGeneratedInvoices, deletePurchase, deleteSale, deleteGeneratedInvoice } from '@/lib/storage';
import { formatCurrency, getMonthYearLabel } from '@/lib/gst';
import { PurchaseInvoice, SalesInvoice, GeneratedInvoice } from '@/types';
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, Select } from '@/components/ui';

type UnifiedInvoice = 
  | (PurchaseInvoice & { type: 'purchase' })
  | (SalesInvoice & { type: 'sale' })
  | (GeneratedInvoice & { type: 'generated' });

export default function InvoicesPage() {
  const [mounted, setMounted] = useState(false);
  const [invoices, setInvoices] = useState<UnifiedInvoice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'purchase' | 'sale' | 'generated'>('all');
  const [selectedRate, setSelectedRate] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>('date-desc');

  const loadData = () => {
    const purchases = getPurchases().map(p => ({ ...p, type: 'purchase' as const }));
    const sales = getSales().map(s => ({ ...s, type: 'sale' as const }));
    const generated = getGeneratedInvoices().map(g => ({ ...g, type: 'generated' as const }));

    setInvoices([...purchases, ...sales, ...generated]);
  };

  useEffect(() => {
    setMounted(true);
    loadData();

    // Listen for storage updates
    window.addEventListener('storage-update', loadData);
    return () => window.removeEventListener('storage-update', loadData);
  }, []);

  if (!mounted) return null;

  const handleDelete = (id: string, type: 'purchase' | 'sale' | 'generated') => {
    if (confirm(`Are you sure you want to delete this ${type} invoice record?`)) {
      if (type === 'purchase') deletePurchase(id);
      else if (type === 'sale') deleteSale(id);
      else if (type === 'generated') deleteGeneratedInvoice(id);

      loadData();
      window.dispatchEvent(new Event('storage-update'));
    }
  };

  // Filter & Search Logic
  const filtered = invoices.filter(inv => {
    // Search
    let name = '';
    let notes = inv.notes || '';
    if (inv.type === 'purchase') name = inv.supplierName;
    else if (inv.type === 'sale') name = inv.customerName;
    else if (inv.type === 'generated') name = `${inv.toCustomerName} (${inv.fromBusinessName})`;

    const matchesSearch = 
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notes.toLowerCase().includes(searchTerm.toLowerCase());

    // Type
    const matchesType = selectedType === 'all' || inv.type === selectedType;

    // Rate filter
    let matchesRate = true;
    if (selectedRate !== 'all') {
      if (inv.type === 'generated') {
        matchesRate = inv.lineItems.some(item => item.gstRate.toString() === selectedRate);
      } else {
        matchesRate = inv.gstRate.toString() === selectedRate;
      }
    }

    return matchesSearch && matchesType && matchesRate;
  });

  // Sort Logic
  const sorted = [...filtered].sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    
    // Amount calculation depending on type
    const amountA = a.type === 'generated' ? a.grandTotal : a.totalAmount;
    const amountB = b.type === 'generated' ? b.grandTotal : b.totalAmount;

    if (sortBy === 'date-desc') return dateB - dateA;
    if (sortBy === 'date-asc') return dateA - dateB;
    if (sortBy === 'amount-desc') return amountB - amountA;
    if (sortBy === 'amount-asc') return amountA - amountB;
    return 0;
  });

  // Group Chronologically by Month Year
  const groupedInvoices: { [key: string]: UnifiedInvoice[] } = {};
  sorted.forEach(inv => {
    const label = getMonthYearLabel(inv.date);
    if (!groupedInvoices[label]) {
      groupedInvoices[label] = [];
    }
    groupedInvoices[label].push(inv);
  });

  // Unique chronological keys
  const groupKeys = Object.keys(groupedInvoices).sort((a, b) => {
    // Treat as dates for comparison
    const dateA = new Date(groupedInvoices[a][0].date).getTime();
    const dateB = new Date(groupedInvoices[b][0].date).getTime();
    return dateB - dateA; // Descending months
  });

  return (
    <div className="flex flex-col gap-6 w-full animate-fade-in">
      {/* Title Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200/40 dark:border-zinc-800/40 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Invoice Repository
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Browse, search, sort, and manage all your purchases, sales, and generated tax compliance templates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/generator">
            <Button size="sm" className="shadow-lg shadow-zinc-900/10">
              <Sparkles className="h-4 w-4" />
              <span>Launch Builder</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Unified Search & Filters Toolbar */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search Input */}
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-3 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
              <input 
                type="text" 
                placeholder="Search by client, supplier, invoice number, note..." 
                className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Type Filter */}
            <div className="flex flex-col gap-1.5 col-span-1">
              <Select 
                value={selectedType}
                onChange={e => setSelectedType(e.target.value as any)}
                className="h-11 py-2 text-sm"
              >
                <option value="all">All Types</option>
                <option value="purchase">Purchases (Procurement)</option>
                <option value="sale">Sales (Logged Revenue)</option>
                <option value="generated">Generated Invoices</option>
              </Select>
            </div>

            {/* Rate / Sort */}
            <div className="flex gap-2 col-span-1">
              <Select 
                value={selectedRate}
                onChange={e => setSelectedRate(e.target.value)}
                className="h-11 py-2 text-sm flex-1"
              >
                <option value="all">All Rates</option>
                <option value="5">5% GST</option>
                <option value="12">12% GST</option>
                <option value="18">18% GST</option>
                <option value="28">28% GST</option>
              </Select>

              <Select 
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="h-11 py-2 text-sm flex-1"
              >
                <option value="date-desc">Newest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="amount-desc">Highest Amount</option>
                <option value="amount-asc">Lowest Amount</option>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chronicled Monthly Groupings */}
      {groupKeys.length === 0 ? (
        <Card className="p-12 text-center flex flex-col items-center justify-center border-dashed">
          <Receipt className="h-14 w-14 text-zinc-300 dark:text-zinc-700 stroke-[1.2]" />
          <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200 mt-4">Invoice repository is empty</h3>
          <p className="text-sm text-zinc-400 dark:text-zinc-500 max-w-xs mt-1">
            No logged records match the active filters. Clear parameters or add data to populate catalog files.
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-8">
          {groupKeys.map(month => (
            <div key={month} className="flex flex-col gap-3.5">
              {/* Month Year divider bar */}
              <div className="flex items-center gap-4">
                <span className="text-sm font-extrabold tracking-tight text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-zinc-400" />
                  {month}
                </span>
                <div className="flex-1 h-[1px] bg-zinc-200/40 dark:bg-zinc-800/40" />
                <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wider font-mono">
                  {groupedInvoices[month].length} items
                </span>
              </div>

              {/* Grid of invoice cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {groupedInvoices[month].map((inv) => {
                  let clientName = '';
                  let amount = 0;
                  let tax = 0;
                  let badge = null;

                  if (inv.type === 'purchase') {
                    clientName = inv.supplierName;
                    amount = inv.totalAmount;
                    tax = inv.gstAmount;
                    badge = <Badge variant="success" className="bg-teal-500/10 text-teal-600 dark:text-teal-400 border-none font-bold">Purchase</Badge>;
                  } else if (inv.type === 'sale') {
                    clientName = inv.customerName;
                    amount = inv.totalAmount;
                    tax = inv.gstAmount;
                    badge = <Badge variant="info" className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-none font-bold">Sale</Badge>;
                  } else {
                    clientName = inv.toCustomerName;
                    amount = inv.grandTotal;
                    tax = inv.totalGst;
                    badge = <Badge variant="neutral" className="bg-zinc-900/10 dark:bg-zinc-100/10 text-zinc-900 dark:text-zinc-100 border-none font-bold">Generated</Badge>;
                  }

                  return (
                    <Card key={inv.id} className="relative overflow-hidden group hover:border-zinc-400/30 transition-all flex flex-col justify-between h-48 py-5 px-5">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500 font-semibold">{inv.invoiceNumber}</span>
                          {badge}
                        </div>
                        
                        <h3 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-50 truncate mt-2 group-hover:text-zinc-950 dark:group-hover:text-white transition-colors" title={clientName}>
                          {clientName}
                        </h3>
                        
                        <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">
                          Billed: {new Date(inv.date).toLocaleDateString('en-US', { dateStyle: 'medium' })}
                        </span>
                      </div>

                      <div className="flex items-end justify-between border-t border-zinc-100 dark:border-zinc-900/60 pt-4 mt-3">
                        <div className="flex flex-col">
                          <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Gross Value</span>
                          <span className="text-base font-black text-zinc-900 dark:text-white mt-0.5">{formatCurrency(amount)}</span>
                          <span className="text-[9px] text-zinc-400 dark:text-zinc-500 font-medium mt-0.5">GST included: {formatCurrency(tax)}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          {inv.type === 'generated' && (
                            <Link href="/generator">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="h-8 py-0 px-2.5 text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50"
                                title="View/Edit Template"
                              >
                                Edit
                              </Button>
                            </Link>
                          )}
                          
                          <button 
                            onClick={() => handleDelete(inv.id, inv.type)}
                            className="p-2 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                            title="Delete invoice record"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
