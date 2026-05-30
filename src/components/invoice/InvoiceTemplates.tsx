'use client';

import React from 'react';
import { GeneratedInvoice } from '../../types';
import { formatCurrency } from '../../lib/gst';

interface TemplateProps {
  invoice: GeneratedInvoice;
  logoUrl?: string;
}

// ==================== 1. MODERN MINIMAL TEMPLATE ====================
export function ModernMinimalTemplate({ invoice, logoUrl }: TemplateProps) {
  return (
    <div className="p-6 md:p-8 bg-white text-zinc-900 border border-zinc-100 rounded-xl shadow-sm max-w-[210mm] mx-auto print:border-none print:shadow-none print:p-0 print:m-0" id="print-area">
      {/* Header Grid */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b border-zinc-100 pb-6 mb-6">
        <div className="flex flex-col gap-2">
          {logoUrl ? (
            <img src={logoUrl} alt="Logo" className="max-h-12 w-auto object-contain self-start mb-2" />
          ) : (
            <div className="h-10 w-10 rounded bg-zinc-900 flex items-center justify-center text-white font-bold text-lg mb-2">
              {invoice.fromBusinessName.substring(0, 1).toUpperCase()}
            </div>
          )}
          <h2 className="text-base font-bold leading-tight">{invoice.fromBusinessName}</h2>
          <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">{invoice.fromAddress}</p>
          <p className="text-[10px] font-mono text-zinc-500 uppercase mt-1">GSTIN: <span className="font-semibold">{invoice.fromGstin}</span></p>
        </div>

        <div className="text-left sm:text-right flex flex-col sm:items-end">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Tax Invoice</span>
          <span className="text-xl font-extrabold tracking-tight mt-1">{invoice.invoiceNumber}</span>
          
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
            <span className="text-zinc-500 text-left sm:text-right">Date:</span>
            <span className="font-semibold text-right">{new Date(invoice.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
            <span className="text-zinc-500 text-left sm:text-right">Due Date:</span>
            <span className="font-semibold text-right">{new Date(invoice.dueDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
          </div>
        </div>
      </div>

      {/* Bill To Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8 text-xs">
        <div>
          <span className="font-bold text-[10px] uppercase tracking-wider text-zinc-400 block mb-2">Billed To</span>
          <h3 className="font-bold text-sm text-zinc-800">{invoice.toCustomerName}</h3>
          <p className="text-zinc-500 mt-1 leading-relaxed max-w-xs">{invoice.toAddress}</p>
          {invoice.toGstin && (
            <p className="text-[10px] font-mono text-zinc-500 uppercase mt-1.5">GSTIN: <span className="font-semibold">{invoice.toGstin}</span></p>
          )}
        </div>
        
        {invoice.fromEmail || invoice.fromPhone ? (
          <div className="text-left sm:text-right flex flex-col sm:items-end">
            <span className="font-bold text-[10px] uppercase tracking-wider text-zinc-400 block mb-2">Sender Contact</span>
            {invoice.fromEmail && <p className="text-zinc-500">{invoice.fromEmail}</p>}
            {invoice.fromPhone && <p className="text-zinc-500 mt-0.5">{invoice.fromPhone}</p>}
          </div>
        ) : null}
      </div>

      {/* Line Items Table */}
      <div className="overflow-x-auto mb-6">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-zinc-200 text-zinc-400 font-bold">
              <th className="py-2.5">Item Description</th>
              <th className="py-2.5 text-center w-12">Qty</th>
              <th className="py-2.5 text-right w-24">Price</th>
              <th className="py-2.5 text-center w-16">GST %</th>
              <th className="py-2.5 text-right w-28">Tax Amount</th>
              <th className="py-2.5 text-right w-28">Net Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {invoice.lineItems.map((item) => {
              const tax = invoice.isIgst ? item.igst : (item.cgst + item.sgst);
              return (
                <tr key={item.id} className="text-zinc-700">
                  <td className="py-3 font-medium text-zinc-900">{item.description}</td>
                  <td className="py-3 text-center">{item.quantity}</td>
                  <td className="py-3 text-right">{formatCurrency(item.unitPrice)}</td>
                  <td className="py-3 text-center font-semibold">{item.gstRate}%</td>
                  <td className="py-3 text-right font-mono text-zinc-500">
                    {formatCurrency(tax)}
                    <span className="block text-[8px] text-zinc-400 mt-0.5 leading-none">
                      {invoice.isIgst ? 'IGST' : `CGST + SGST`}
                    </span>
                  </td>
                  <td className="py-3 text-right font-bold text-zinc-900">{formatCurrency(item.total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Calculations Summary */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-t border-zinc-100 pt-6 text-xs">
        <div className="flex-1 max-w-xs">
          {invoice.notes && (
            <>
              <span className="font-bold text-[10px] uppercase tracking-wider text-zinc-400 block mb-1.5">Terms & Notes</span>
              <p className="text-zinc-500 leading-relaxed text-[11px]">{invoice.notes}</p>
            </>
          )}
        </div>

        <div className="w-full sm:w-64 flex flex-col gap-2">
          <div className="flex justify-between text-zinc-500">
            <span>Subtotal (Excl. Tax)</span>
            <span className="font-medium">{formatCurrency(invoice.subtotal)}</span>
          </div>
          
          {invoice.isIgst ? (
            <div className="flex justify-between text-zinc-500">
              <span>Integrated GST (IGST)</span>
              <span className="font-mono">{formatCurrency(invoice.totalIgst)}</span>
            </div>
          ) : (
            <>
              <div className="flex justify-between text-zinc-500">
                <span>Central GST (CGST)</span>
                <span className="font-mono">{formatCurrency(invoice.totalCgst)}</span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>State GST (SGST)</span>
                <span className="font-mono">{formatCurrency(invoice.totalSgst)}</span>
              </div>
            </>
          )}
          
          <div className="border-t border-zinc-200 pt-2.5 mt-1 flex justify-between text-sm font-extrabold text-zinc-900">
            <span>Grand Total</span>
            <span className="text-base">{formatCurrency(invoice.grandTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== 2. PROFESSIONAL GST COMPLIANT TEMPLATE ====================
export function ProfessionalGstTemplate({ invoice, logoUrl }: TemplateProps) {
  return (
    <div className="p-6 md:p-8 bg-white text-zinc-900 border border-zinc-300 rounded-lg shadow-sm max-w-[210mm] mx-auto print:border-none print:shadow-none print:p-0 print:m-0" id="print-area">
      {/* Document Label Banner */}
      <div className="border-2 border-zinc-900 text-center py-1.5 mb-6 uppercase tracking-widest font-black text-sm">
        Tax Invoice
      </div>

      <div className="grid grid-cols-2 border border-zinc-200 divide-x divide-zinc-200 mb-6 text-xs">
        {/* Consignor details */}
        <div className="p-4 flex flex-col gap-1.5">
          <span className="font-bold text-[9px] uppercase tracking-wider text-zinc-400">Consignor (Seller)</span>
          {logoUrl && <img src={logoUrl} alt="Logo" className="max-h-8 w-auto object-contain self-start mb-1" />}
          <h2 className="font-extrabold text-sm leading-tight text-zinc-900">{invoice.fromBusinessName}</h2>
          <p className="text-zinc-500 leading-relaxed">{invoice.fromAddress}</p>
          <div className="mt-2 grid grid-cols-1 gap-0.5 border-t border-zinc-100 pt-2 font-mono">
            <p className="uppercase text-[10px]">GSTIN: <span className="font-bold text-zinc-900">{invoice.fromGstin}</span></p>
            {invoice.fromPhone && <p className="text-[10px]">PH: <span className="text-zinc-600">{invoice.fromPhone}</span></p>}
            {invoice.fromEmail && <p className="text-[10px]">EMAIL: <span className="text-zinc-600">{invoice.fromEmail}</span></p>}
          </div>
        </div>

        {/* Invoice details */}
        <div className="p-4 flex flex-col justify-between">
          <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
            <span className="text-zinc-400 font-bold uppercase text-[9px]">Invoice No:</span>
            <span className="font-mono font-bold text-zinc-900">{invoice.invoiceNumber}</span>
            
            <span className="text-zinc-400 font-bold uppercase text-[9px]">Dated:</span>
            <span className="font-bold">{new Date(invoice.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
            
            <span className="text-zinc-400 font-bold uppercase text-[9px]">Payment Due:</span>
            <span className="font-bold">{new Date(invoice.dueDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
          </div>

          <div className="mt-4 p-3 bg-zinc-50 border border-zinc-100 rounded text-center">
            <span className="text-[9px] uppercase font-bold text-zinc-400 tracking-wider block">Grand Total</span>
            <span className="text-lg font-black text-zinc-900 tracking-tight mt-0.5">{formatCurrency(invoice.grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Bill To */}
      <div className="border border-zinc-200 p-4 mb-6 text-xs bg-zinc-50/20">
        <span className="font-bold text-[9px] uppercase tracking-wider text-zinc-400 block mb-1">Consignee (Billed To)</span>
        <h3 className="font-black text-sm text-zinc-900">{invoice.toCustomerName}</h3>
        <p className="text-zinc-500 mt-1 leading-relaxed max-w-xl">{invoice.toAddress}</p>
        <div className="mt-2 flex gap-4 font-mono text-[10px]">
          {invoice.toGstin && <p className="uppercase">GSTIN: <span className="font-bold text-zinc-900">{invoice.toGstin}</span></p>}
          {invoice.toPhone && <p>PH: <span className="text-zinc-600">{invoice.toPhone}</span></p>}
          {invoice.toEmail && <p>EMAIL: <span className="text-zinc-600">{invoice.toEmail}</span></p>}
        </div>
      </div>

      {/* Structured GST Grid Table */}
      <div className="border border-zinc-200 overflow-x-auto mb-6">
        <table className="w-full text-left border-collapse text-xs min-w-[650px]">
          <thead>
            <tr className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-bold font-mono text-[9px] uppercase">
              <th className="p-3 w-8 text-center border-r border-zinc-200">#</th>
              <th className="p-3 border-r border-zinc-200">Description of Service/Goods</th>
              <th className="p-3 text-center w-12 border-r border-zinc-200">Qty</th>
              <th className="p-3 text-right w-24 border-r border-zinc-200">Rate</th>
              <th className="p-3 text-right w-24 border-r border-zinc-200">Taxable Val</th>
              
              {invoice.isIgst ? (
                <th className="p-3 text-right w-32 border-r border-zinc-200">IGST Amt</th>
              ) : (
                <>
                  <th className="p-3 text-right w-24 border-r border-zinc-200">CGST Amt</th>
                  <th className="p-3 text-right w-24 border-r border-zinc-200">SGST Amt</th>
                </>
              )}
              
              <th className="p-3 text-right w-28">Total Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {invoice.lineItems.map((item, idx) => (
              <tr key={item.id} className="text-zinc-700 font-medium">
                <td className="p-3 text-center border-r border-zinc-200 font-mono">{idx + 1}</td>
                <td className="p-3 border-r border-zinc-200 text-zinc-900 font-bold">{item.description}</td>
                <td className="p-3 text-center border-r border-zinc-200 font-mono">{item.quantity}</td>
                <td className="p-3 text-right border-r border-zinc-200 font-mono">{formatCurrency(item.unitPrice)}</td>
                <td className="p-3 text-right border-r border-zinc-200 font-mono">{formatCurrency(item.amount)}</td>
                
                {invoice.isIgst ? (
                  <td className="p-3 text-right border-r border-zinc-200 font-mono">
                    {formatCurrency(item.igst)}
                    <span className="block text-[8px] text-zinc-400 mt-0.5">@{item.gstRate}%</span>
                  </td>
                ) : (
                  <>
                    <td className="p-3 text-right border-r border-zinc-200 font-mono">
                      {formatCurrency(item.cgst)}
                      <span className="block text-[8px] text-zinc-400 mt-0.5">@{item.gstRate/2}%</span>
                    </td>
                    <td className="p-3 text-right border-r border-zinc-200 font-mono">
                      {formatCurrency(item.sgst)}
                      <span className="block text-[8px] text-zinc-400 mt-0.5">@{item.gstRate/2}%</span>
                    </td>
                  </>
                )}
                
                <td className="p-3 text-right font-bold text-zinc-950 font-mono">{formatCurrency(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Calculations Grid blocks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs border border-zinc-200 p-4 rounded bg-zinc-50/10">
        <div className="flex flex-col gap-2">
          {invoice.notes && (
            <>
              <span className="font-bold text-[9px] uppercase tracking-wider text-zinc-400">Declaration & Terms</span>
              <p className="text-zinc-500 leading-relaxed text-[11px] whitespace-pre-line">{invoice.notes}</p>
            </>
          )}
        </div>

        <div className="flex flex-col gap-2 font-mono">
          <div className="flex justify-between text-zinc-500">
            <span>TOTAL TAXABLE VALUE</span>
            <span>{formatCurrency(invoice.subtotal)}</span>
          </div>
          
          {invoice.isIgst ? (
            <div className="flex justify-between text-zinc-500">
              <span>INTEGRATED TAX (IGST)</span>
              <span>{formatCurrency(invoice.totalIgst)}</span>
            </div>
          ) : (
            <>
              <div className="flex justify-between text-zinc-500">
                <span>CENTRAL TAX (CGST)</span>
                <span>{formatCurrency(invoice.totalCgst)}</span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>STATE TAX (SGST)</span>
                <span>{formatCurrency(invoice.totalSgst)}</span>
              </div>
            </>
          )}
          
          <div className="flex justify-between text-zinc-500">
            <span>TOTAL GST AMOUNT</span>
            <span>{formatCurrency(invoice.totalGst)}</span>
          </div>
          
          <div className="border-t-2 border-zinc-900 pt-2.5 mt-1 flex justify-between font-black text-zinc-900 text-sm">
            <span>INVOICE GRAND TOTAL</span>
            <span>{formatCurrency(invoice.grandTotal)}</span>
          </div>
        </div>
      </div>

      <div className="text-[10px] text-zinc-400 mt-8 text-center italic border-t border-zinc-100 pt-4">
        This is a digitally generated valid tax invoice. No signature required.
      </div>
    </div>
  );
}

// ==================== 3. COMPACT BUSINESS TEMPLATE ====================
export function CompactBusinessTemplate({ invoice, logoUrl }: TemplateProps) {
  return (
    <div className="p-4 md:p-6 bg-white text-zinc-900 border border-zinc-200 rounded shadow-sm max-w-[210mm] mx-auto print:border-none print:shadow-none print:p-0 print:m-0 text-[11px]" id="print-area">
      {/* Simple Header */}
      <div className="flex justify-between items-start border-b border-zinc-300 pb-3 mb-3">
        <div>
          <h2 className="font-extrabold text-sm uppercase text-zinc-900 tracking-tight">{invoice.fromBusinessName}</h2>
          <p className="text-zinc-500 mt-0.5">{invoice.fromAddress}</p>
          <p className="font-mono mt-1 font-bold">GSTIN: {invoice.fromGstin}</p>
        </div>
        
        <div className="text-right">
          <span className="font-black text-xs uppercase bg-zinc-900 text-white px-1.5 py-0.5 rounded">TAX INVOICE</span>
          <p className="font-mono font-bold mt-1.5">No: {invoice.invoiceNumber}</p>
          <p className="text-zinc-500 mt-0.5">Date: {new Date(invoice.date).toLocaleDateString('en-IN')}</p>
        </div>
      </div>

      {/* Bill To */}
      <div className="bg-zinc-50 p-2.5 rounded border border-zinc-100 mb-3 grid grid-cols-2 gap-4">
        <div>
          <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">Billed To:</span>
          <span className="font-bold text-zinc-800">{invoice.toCustomerName}</span>
          <p className="text-zinc-500 mt-0.5 leading-normal">{invoice.toAddress}</p>
        </div>
        
        <div className="text-right font-mono flex flex-col justify-end">
          {invoice.toGstin && <p className="font-bold">GSTIN: {invoice.toGstin}</p>}
          {invoice.fromPhone && <p>PH: {invoice.fromPhone}</p>}
        </div>
      </div>

      {/* Simple Table */}
      <table className="w-full text-left mb-3">
        <thead>
          <tr className="border-b border-zinc-300 font-bold text-zinc-500 uppercase text-[9px]">
            <th className="py-1">Description</th>
            <th className="py-1 text-center w-8">Qty</th>
            <th className="py-1 text-right w-20">Price</th>
            <th className="py-1 text-center w-12">GST %</th>
            <th className="py-1 text-right w-24">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200">
          {invoice.lineItems.map((item) => (
            <tr key={item.id} className="text-zinc-700">
              <td className="py-1.5 font-bold text-zinc-900">{item.description}</td>
              <td className="py-1.5 text-center font-mono">{item.quantity}</td>
              <td className="py-1.5 text-right font-mono">{formatCurrency(item.unitPrice)}</td>
              <td className="py-1.5 text-center font-mono font-bold">{item.gstRate}%</td>
              <td className="py-1.5 text-right font-mono font-bold text-zinc-950">{formatCurrency(item.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Bottom Block */}
      <div className="flex justify-between items-start gap-4 border-t border-zinc-300 pt-3">
        <div className="flex-1 text-[10px] text-zinc-500 leading-normal">
          {invoice.notes && <p className="italic">Note: {invoice.notes}</p>}
        </div>
        
        <div className="w-48 font-mono flex flex-col gap-1 text-right">
          <div className="flex justify-between text-zinc-500">
            <span>Subtotal</span>
            <span>{formatCurrency(invoice.subtotal)}</span>
          </div>
          
          <div className="flex justify-between text-zinc-500">
            <span>Tax (GST)</span>
            <span>{formatCurrency(invoice.totalGst)}</span>
          </div>
          
          <div className="border-t border-zinc-300 pt-1 mt-1 flex justify-between font-black text-zinc-900">
            <span>TOTAL</span>
            <span>{formatCurrency(invoice.grandTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
