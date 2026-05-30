'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Printer, 
  Save, 
  FileText, 
  Layers, 
  ArrowLeftRight,
  Info,
  CheckCircle2
} from 'lucide-react';
import { getBusinessProfile, saveGeneratedInvoice, saveSale } from '@/lib/storage';
import { formatCurrency, calculateGstAmount } from '@/lib/gst';
import { GeneratedInvoice, InvoiceLineItem, BusinessProfile, SalesInvoice } from '@/types';
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Label, Input, Select, Switch } from '@/components/ui';
import { ModernMinimalTemplate, ProfessionalGstTemplate, CompactBusinessTemplate } from '@/components/invoice/InvoiceTemplates';

export default function InvoiceGenerator() {
  const [mounted, setMounted] = useState(false);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  // Invoice parameters state
  const [templateId, setTemplateId] = useState<'minimal' | 'professional' | 'compact'>('minimal');
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().substring(0, 10);
  });
  
  // Client details
  const [customerName, setCustomerName] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');

  // IGST state (out-of-state trade)
  const [isIgst, setIsIgst] = useState(false);

  // Line items state
  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([
    {
      id: 'li-initial',
      description: 'SaaS Software Development Retainer',
      quantity: 1,
      unitPrice: 120000,
      gstRate: 18,
      cgst: 10800,
      sgst: 10800,
      igst: 0,
      amount: 120000,
      total: 141600
    }
  ]);

  const [notes, setNotes] = useState('Thank you for choosing LedgerFlow! Standard billing terms net 30 days.');

  useEffect(() => {
    setMounted(true);
    setBusinessProfile(getBusinessProfile());
  }, []);

  if (!mounted || !businessProfile) return null;

  // Handles line item property updates and recalculates CGST/SGST/IGST dynamically
  const updateLineItem = (id: string, field: keyof InvoiceLineItem, value: any) => {
    const updated = lineItems.map((item) => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
        
        // Recalculate amount
        const quantity = field === 'quantity' ? parseFloat(value) || 0 : item.quantity;
        const unitPrice = field === 'unitPrice' ? parseFloat(value) || 0 : item.unitPrice;
        const gstRate = field === 'gstRate' ? parseFloat(value) || 0 : item.gstRate;
        
        const amount = quantity * unitPrice;
        const totalGst = calculateGstAmount(amount, gstRate);
        
        let cgst = 0;
        let sgst = 0;
        let igst = 0;
        
        if (isIgst) {
          igst = totalGst;
        } else {
          cgst = Number((totalGst / 2).toFixed(2));
          sgst = Number((totalGst / 2).toFixed(2));
        }

        return {
          ...updatedItem,
          amount: Number(amount.toFixed(2)),
          cgst,
          sgst,
          igst,
          total: Number((amount + totalGst).toFixed(2))
        };
      }
      return item;
    });
    setLineItems(updated);
  };

  // Triggers tax re-alignment when IGST toggle is flipped
  const handleIgstToggle = (checked: boolean) => {
    setIsIgst(checked);
    const updated = lineItems.map((item) => {
      const totalGst = calculateGstAmount(item.amount, item.gstRate);
      let cgst = 0;
      let sgst = 0;
      let igst = 0;
      
      if (checked) {
        igst = totalGst;
      } else {
        cgst = Number((totalGst / 2).toFixed(2));
        sgst = Number((totalGst / 2).toFixed(2));
      }

      return {
        ...item,
        cgst,
        sgst,
        igst
      };
    });
    setLineItems(updated);
  };

  const addRow = () => {
    const newItem: InvoiceLineItem = {
      id: `li-${Date.now()}`,
      description: '',
      quantity: 1,
      unitPrice: 0,
      gstRate: 18,
      cgst: 0,
      sgst: 0,
      igst: 0,
      amount: 0,
      total: 0
    };
    setLineItems([...lineItems, newItem]);
  };

  const removeRow = (id: string) => {
    if (lineItems.length === 1) return; // Must have at least 1 row
    setLineItems(lineItems.filter(item => item.id !== id));
  };

  // Aggregated Summary values
  const subtotal = lineItems.reduce((sum, item) => sum + item.amount, 0);
  const totalCgst = lineItems.reduce((sum, item) => sum + item.cgst, 0);
  const totalSgst = lineItems.reduce((sum, item) => sum + item.sgst, 0);
  const totalIgst = lineItems.reduce((sum, item) => sum + item.igst, 0);
  const totalGst = totalIgst + totalCgst + totalSgst;
  const grandTotal = subtotal + totalGst;

  // Complete Invoice Object
  const generatedInvoice: GeneratedInvoice = {
    id: `inv-${Date.now()}`,
    invoiceNumber,
    date,
    dueDate,
    templateId,
    fromBusinessName: businessProfile.name,
    fromGstin: businessProfile.gstin,
    fromAddress: businessProfile.address,
    fromPhone: businessProfile.phone,
    fromEmail: businessProfile.email,
    toCustomerName: customerName || 'Valued Customer',
    toGstin: customerGstin || undefined,
    toAddress: customerAddress || 'Customer Address Details',
    toPhone: customerPhone || undefined,
    toEmail: customerEmail || undefined,
    lineItems,
    subtotal: Number(subtotal.toFixed(2)),
    totalGst: Number(totalGst.toFixed(2)),
    totalCgst: Number(totalCgst.toFixed(2)),
    totalSgst: Number(totalSgst.toFixed(2)),
    totalIgst: Number(totalIgst.toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
    notes,
    isIgst
  };

  const handlePrint = () => {
    // Standard beautiful browser printing.
    // CSS rules defined in globals.css will capture #print-area perfectly in A4 margins!
    window.print();
  };

  const handleSaveInvoice = () => {
    if (!customerName) {
      alert('Please fill out customer details before saving.');
      return;
    }

    // Save under dynamic invoice list
    saveGeneratedInvoice(generatedInvoice);

    // Automatically sync as a SALE INVOICE in database to update totals
    const mockSale: SalesInvoice = {
      id: `sal-sync-${generatedInvoice.id}`,
      customerName: generatedInvoice.toCustomerName,
      invoiceNumber: generatedInvoice.invoiceNumber,
      date: generatedInvoice.date,
      invoiceAmount: generatedInvoice.subtotal,
      gstRate: lineItems[0]?.gstRate || 18, // Default rate of first item
      gstAmount: generatedInvoice.totalGst,
      totalAmount: generatedInvoice.grandTotal,
      notes: `Generated via Invoice Builder. ${generatedInvoice.notes || ''}`
    };
    saveSale(mockSale);

    setSuccessMsg('Invoice saved successfully to database!');
    setTimeout(() => setSuccessMsg(''), 4000);

    // Notify listeners
    window.dispatchEvent(new Event('storage-update'));
  };

  return (
    <div className="flex flex-col gap-6 w-full animate-fade-in print:p-0">
      {/* Upper Navigation Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200/40 dark:border-zinc-800/40 pb-5 no-print">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Interactive Invoice Generator
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Build compliant GST invoices, choose layouts, export A4 PDF files, and track client revenue offline.
          </p>
        </div>

        {/* Quick Toolbar */}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4" />
            <span>Print / PDF</span>
          </Button>
          <Button size="sm" onClick={handleSaveInvoice} className="bg-brand-emerald hover:bg-brand-emerald/90 dark:bg-brand-emerald text-white shadow-lg shadow-emerald-500/10">
            <Save className="h-4 w-4" />
            <span>Save Invoice</span>
          </Button>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-4 py-3 rounded-xl flex items-center gap-2.5 text-xs animate-fade-in no-print">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span className="font-bold">{successMsg}</span>
        </div>
      )}

      {/* Split-Screen Dashboard editor */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
        {/* Left Side: Parameters Editor Panel */}
        <div className="flex flex-col gap-6 no-print">
          {/* Card 1: Core details */}
          <Card>
            <CardHeader className="border-b border-zinc-100 dark:border-zinc-900 pb-3 mb-4">
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="h-4.5 w-4.5 text-zinc-400" />
                <span>Invoice Ledger Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5 col-span-3 sm:col-span-1">
                  <Label htmlFor="invNo">Invoice Number</Label>
                  <Input id="invNo" value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} />
                </div>
                <div className="flex flex-col gap-1.5 col-span-3 sm:col-span-1">
                  <Label htmlFor="date">Billing Date</Label>
                  <Input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} />
                </div>
                <div className="flex flex-col gap-1.5 col-span-3 sm:col-span-1">
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input id="dueDate" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
                </div>
              </div>

              {/* IGST Toggle block */}
              <div className="p-3 bg-zinc-50/50 dark:bg-zinc-900/50 border border-zinc-200/40 dark:border-zinc-800/40 rounded-xl flex items-center justify-between mt-1">
                <div className="flex flex-col gap-0.5 max-w-[80%]">
                  <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1">
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    Integrated Interstate Trade (IGST)
                  </span>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                    Flipping this will calculate IGST instead of splitting CGST + SGST (Required for trade outside of Maharashtra).
                  </span>
                </div>
                <Switch checked={isIgst} onChange={handleIgstToggle} />
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Client Profile Billed To */}
          <Card>
            <CardHeader className="border-b border-zinc-100 dark:border-zinc-900 pb-3 mb-4">
              <CardTitle className="text-base flex items-center gap-2">
                <Layers className="h-4.5 w-4.5 text-zinc-400" />
                <span>Billed Customer (Consignee)</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-1">
                  <Label htmlFor="custName">Customer Company Name</Label>
                  <Input id="custName" placeholder="e.g. Acme Tech Solutions" value={customerName} onChange={e => setCustomerName(e.target.value)} />
                </div>
                <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-1">
                  <Label htmlFor="custGstin">GSTIN (Optional)</Label>
                  <Input id="custGstin" placeholder="e.g. 27AABCE9988C1Z2" className="font-mono" value={customerGstin} onChange={e => setCustomerGstin(e.target.value.toUpperCase())} />
                </div>
                <div className="flex flex-col gap-1.5 col-span-2">
                  <Label htmlFor="custAddress">Full Address</Label>
                  <Input id="custAddress" placeholder="e.g. Suite 10, BKC, Mumbai - 400051" value={customerAddress} onChange={e => setCustomerAddress(e.target.value)} />
                </div>
                <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-1">
                  <Label htmlFor="custEmail">Email Address</Label>
                  <Input id="custEmail" type="email" placeholder="e.g. accounts@acme.com" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} />
                </div>
                <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-1">
                  <Label htmlFor="custPhone">Phone Number</Label>
                  <Input id="custPhone" placeholder="e.g. +91 99999 88888" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Items Grid Row Builder */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-3 mb-4">
              <div>
                <CardTitle className="text-base">Line Procurement Items</CardTitle>
                <CardDescription className="text-xs">Add items to calculate totals automatically.</CardDescription>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addRow} className="h-8 py-0 gap-1 text-xs">
                <Plus className="h-3.5 w-3.5" />
                <span>Add Row</span>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-900 px-6">
                {lineItems.map((item, idx) => (
                  <div key={item.id} className="py-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 font-mono">Row #{idx + 1}</span>
                      {lineItems.length > 1 && (
                        <button 
                          type="button" 
                          onClick={() => removeRow(item.id)}
                          className="text-zinc-400 hover:text-rose-500 transition-colors p-1"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-6 gap-3">
                      <div className="flex flex-col gap-1.5 col-span-6 sm:col-span-3">
                        <Label htmlFor={`desc-${item.id}`}>Service Description</Label>
                        <Input 
                          id={`desc-${item.id}`} 
                          placeholder="e.g. Professional development consultancy" 
                          required 
                          value={item.description}
                          onChange={e => updateLineItem(item.id, 'description', e.target.value)}
                        />
                      </div>
                      
                      <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-1">
                        <Label htmlFor={`qty-${item.id}`}>Qty</Label>
                        <Input 
                          id={`qty-${item.id}`} 
                          type="number" 
                          min="1" 
                          required 
                          value={item.quantity}
                          onChange={e => updateLineItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 col-span-4 sm:col-span-2">
                        <Label htmlFor={`price-${item.id}`}>Unit Price (Excl. Tax)</Label>
                        <Input 
                          id={`price-${item.id}`} 
                          type="number" 
                          min="0" 
                          required 
                          value={item.unitPrice}
                          onChange={e => updateLineItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 col-span-3 sm:col-span-2">
                        <Label htmlFor={`rate-${item.id}`}>GST Rate (%)</Label>
                        <Select 
                          id={`rate-${item.id}`} 
                          value={item.gstRate}
                          onChange={e => updateLineItem(item.id, 'gstRate', parseFloat(e.target.value) || 18)}
                        >
                          <option value="5">5% GST</option>
                          <option value="12">12% GST</option>
                          <option value="18">18% GST</option>
                          <option value="28">28% GST</option>
                        </Select>
                      </div>

                      <div className="flex flex-col justify-end col-span-3 sm:col-span-4 text-right pr-2">
                        <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Line Sum (excl. Tax)</span>
                        <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mt-1">{formatCurrency(item.amount)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Notes Card */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="notes">Terms & Declaration Remarks</Label>
                <Input id="notes" placeholder="Specify declaration/payment instructions" value={notes} onChange={e => setNotes(e.target.value)} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Interactive Live Preview Panel */}
        <div className="flex flex-col gap-6 sticky top-6">
          {/* Template Swap Bar */}
          <Card className="no-print">
            <CardHeader className="pb-3 border-b border-zinc-100 dark:border-zinc-900">
              <CardTitle className="text-sm flex items-center gap-2">
                <Layers className="h-4.5 w-4.5 text-zinc-400" />
                <span>Choose Visual Skin</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 flex items-center gap-2">
              <Button 
                variant={templateId === 'minimal' ? 'primary' : 'outline'} 
                size="sm" 
                onClick={() => setTemplateId('minimal')}
                className="flex-1 text-xs"
              >
                Modern Minimal
              </Button>
              <Button 
                variant={templateId === 'professional' ? 'primary' : 'outline'} 
                size="sm" 
                onClick={() => setTemplateId('professional')}
                className="flex-1 text-xs"
              >
                Professional GST
              </Button>
              <Button 
                variant={templateId === 'compact' ? 'primary' : 'outline'} 
                size="sm" 
                onClick={() => setTemplateId('compact')}
                className="flex-1 text-xs"
              >
                Compact Business
              </Button>
            </CardContent>
          </Card>

          {/* Interactive Live Document Renderer */}
          <div className="print-container overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xl bg-white max-w-full w-full print:border-none print:shadow-none animate-fade-in">
            {templateId === 'minimal' && (
              <ModernMinimalTemplate invoice={generatedInvoice} logoUrl={businessProfile.logoUrl} />
            )}
            {templateId === 'professional' && (
              <ProfessionalGstTemplate invoice={generatedInvoice} logoUrl={businessProfile.logoUrl} />
            )}
            {templateId === 'compact' && (
              <CompactBusinessTemplate invoice={generatedInvoice} logoUrl={businessProfile.logoUrl} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
