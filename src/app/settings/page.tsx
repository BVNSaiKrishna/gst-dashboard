'use client';

import React, { useEffect, useState } from 'react';
import { 
  Building2, 
  Upload, 
  Trash2, 
  RefreshCw, 
  CheckCircle2, 
  Mail, 
  Phone, 
  FileText,
  AlertCircle,
  Database,
  CloudLightning,
  Copy,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { 
  getBusinessProfile, 
  saveBusinessProfile, 
  resetAllData,
  getSheetsUrl,
  saveSheetsUrl,
  getSheetsApiKey,
  saveSheetsApiKey,
  syncFromGoogleSheets,
  forcePushToGoogleSheets
} from '@/lib/storage';
import { BusinessProfile } from '@/types';
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Label, Input } from '@/components/ui';

export default function SettingsPage() {
  const [mounted, setMounted] = useState(false);
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  
  // URL sync state
  const [sheetsUrl, setSheetsUrlState] = useState('');
  const [sheetsApiKey, setSheetsApiKeyState] = useState('');
  const [syncStatus, setSyncStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [isCodeOpen, setIsCodeOpen] = useState(false);

  // Success / Reset logs
  const [successMsg, setSuccessMsg] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    setMounted(true);
    setProfile(getBusinessProfile());
    setSheetsUrlState(getSheetsUrl());
    setSheetsApiKeyState(getSheetsApiKey());
  }, []);

  if (!mounted || !profile) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.name || !profile.gstin) {
      alert('Business name and GSTIN are required.');
      return;
    }

    saveBusinessProfile(profile);
    setSuccessMsg('Settings saved successfully!');
    setTimeout(() => setSuccessMsg(''), 4000);
    
    // Notify storage updates
    window.dispatchEvent(new Event('storage-update'));
  };

  const handleSheetsUrlSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSheetsUrl(sheetsUrl);
    saveSheetsApiKey(sheetsApiKey);
    setSuccessMsg('Google Sheets credentials updated successfully!');
    setTimeout(() => setSuccessMsg(''), 4000);
    
    // Trigger background sync if URL exists
    if (sheetsUrl) {
      handleTestConnection();
    }
  };

  const handleTestConnection = async () => {
    setSyncStatus('loading');
    const success = await syncFromGoogleSheets();
    if (success) {
      setSyncStatus('success');
      setSuccessMsg('Successfully synced data from Google Sheets!');
      setTimeout(() => setSuccessMsg(''), 4000);
      setProfile(getBusinessProfile()); // Reload profile if fetched
    } else {
      setSyncStatus('error');
      alert(
        'Connection Failed!\n\n' +
        'TypeError: Failed to fetch usually happens because of one of the following:\n\n' +
        '1. Deployment Access Role: Your Apps Script Web App must be deployed with Who has access set to "Anyone" (do not select "Anyone with Google account" or "Only myself").\n\n' +
        '2. Trailing Code Version: Google Apps Script requires you to create a "New Version" when updating code. In Apps Script editor, click Deploy > Manage deployments > Edit > Version: New Version, and re-deploy.\n\n' +
        '3. URL Type: Ensure you copied the Web App URL (ends with "/exec"), not the editor address bar URL.'
      );
    }
  };

  const handleForcePush = async () => {
    if (!confirm('This will overwrite any data on your Google Sheet with your current local browser data. Proceed?')) return;
    setSyncStatus('loading');
    const success = await forcePushToGoogleSheets();
    if (success) {
      setSyncStatus('success');
      setSuccessMsg('Successfully pushed local records up to Google Sheets!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } else {
      setSyncStatus('error');
    }
  };

  // Convert uploaded image file to base64 for offline storage
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Image size exceeds 2MB limit. Please upload a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setProfile({ ...profile, logoUrl: base64String });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setProfile({ ...profile, logoUrl: '' });
  };

  const handleResetData = () => {
    if (confirm('CAUTION: Are you sure you want to reset ALL data? This will clear all recorded purchases, sales, custom generated invoices, and settings. This cannot be undone.')) {
      resetAllData();
      setProfile(getBusinessProfile());
      setSheetsUrlState('');
      setSheetsApiKeyState('');
      setSyncStatus('idle');
      setResetSuccess(true);
      // Notify storage updates
      window.dispatchEvent(new Event('storage-update'));
    }
  };

  const handleExportBackup = () => {
    try {
      const purchases = JSON.parse(localStorage.getItem('gst_tracker_purchases') || '[]');
      const sales = JSON.parse(localStorage.getItem('gst_tracker_sales') || '[]');
      const generated = JSON.parse(localStorage.getItem('gst_tracker_generated') || '[]');
      const profileData = JSON.parse(localStorage.getItem('gst_tracker_profile') || '{}');
      
      const backupData = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        data: {
          purchases,
          sales,
          generated,
          profile: profileData
        }
      };

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(backupData, null, 2))}`;
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jsonString);
      const dateStr = new Date().toISOString().substring(0, 10);
      downloadAnchor.setAttribute('download', `ledgerflow_backup_${dateStr}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      setSuccessMsg('Backup exported successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (e) {
      alert('Failed to export backup: ' + e);
    }
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (!json.data || !json.data.purchases || !json.data.sales || !json.data.generated) {
          throw new Error('Invalid LedgerFlow backup schema. Core data nodes are missing.');
        }

        const data = json.data;
        localStorage.setItem('gst_tracker_purchases', JSON.stringify(data.purchases));
        localStorage.setItem('gst_tracker_sales', JSON.stringify(data.sales));
        localStorage.setItem('gst_tracker_generated', JSON.stringify(data.generated));
        if (data.profile) {
          localStorage.setItem('gst_tracker_profile', JSON.stringify(data.profile));
        }

        setSuccessMsg('Backup imported successfully!');
        setTimeout(() => setSuccessMsg(''), 4000);
        
        // Reload states
        setProfile(getBusinessProfile());
        
        // Notify storage update to update UI components
        window.dispatchEvent(new Event('storage-update'));

        // If Sheets URL is configured, push the newly imported data to the cloud automatically!
        if (getSheetsUrl()) {
          setSyncStatus('loading');
          const pushSuccess = await forcePushToGoogleSheets();
          if (pushSuccess) {
            setSyncStatus('success');
            setSuccessMsg('Backup imported and successfully pushed to Google Sheets!');
            setTimeout(() => setSuccessMsg(''), 5000);
          } else {
            setSyncStatus('error');
          }
        }
      } catch (err: any) {
        alert('Failed to import backup: ' + err.message);
      }
    };
    reader.readAsText(file);
    // Reset file input
    e.target.value = '';
  };

  // Google Apps Script source string to let them copy immediately!
  const appsScriptCode = `/**
 * LedgerFlow Google Sheets Backend Script (With Built-in Security)
 */

// ==================== SECURITY SETTING ====================
// enter a secret password / passphrase below (e.g. "my_secure_ledger_99")
// to secure your database. Leave blank ("") if you do not want password protection.
// If you set a value, you MUST enter the exact same password in LedgerFlow Settings!
var API_KEY = ""; 

function doGet(e) {
  // Validate Security Key
  if (API_KEY !== "" && e.parameter.apiKey !== API_KEY) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Unauthorized access: Invalid API Key" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  initSheets(ss);
  
  var purchases = getSheetData(ss.getSheetByName("purchases"));
  var sales = getSheetData(ss.getSheetByName("sales"));
  var generated = getSheetData(ss.getSheetByName("generated"));
  var profile = getSheetData(ss.getSheetByName("profile"))[0] || {};
  
  var result = {
    purchases: purchases,
    sales: sales,
    generated: generated,
    profile: profile
  };
  
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    // Validate Security Key
    if (API_KEY !== "" && e.parameter.apiKey !== API_KEY) {
      return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Unauthorized access: Invalid API Key" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    initSheets(ss);
    
    var params = JSON.parse(e.postData.contents);
    var action = params.action;
    var data = params.data;
    
    if (action === "savePurchase") {
      upsertRow(ss.getSheetByName("purchases"), data);
    } else if (action === "deletePurchase") {
      deleteRow(ss.getSheetByName("purchases"), data.id);
    } else if (action === "saveSale") {
      upsertRow(ss.getSheetByName("sales"), data);
    } else if (action === "deleteSale") {
      deleteRow(ss.getSheetByName("sales"), data.id);
    } else if (action === "saveGenerated") {
      upsertRow(ss.getSheetByName("generated"), data);
    } else if (action === "deleteGenerated") {
      deleteRow(ss.getSheetByName("generated"), data.id);
    } else if (action === "saveProfile") {
      saveProfileData(ss.getSheetByName("profile"), data);
    } else if (action === "bulkUpload") {
      bulkUploadData(ss, data);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: "success" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function initSheets(ss) {
  var tabs = ["purchases", "sales", "generated", "profile"];
  for (var i = 0; i < tabs.length; i++) {
    if (!ss.getSheetByName(tabs[i])) {
      var sheet = ss.insertSheet(tabs[i]);
      sheet.appendRow(["id", "json_data"]);
      sheet.getRange(1, 1, 1, 2).setFontWeight("bold");
    }
  }
}

function getSheetData(sheet) {
  if (!sheet) return [];
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  
  var values = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
  return values.map(function(r) { 
    return JSON.parse(r[0]); 
  });
}

function upsertRow(sheet, record) {
  if (!sheet || !record || !record.id) return;
  var lastRow = sheet.getLastRow();
  
  if (lastRow > 1) {
    var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (ids[i][0] === record.id) {
        sheet.getRange(i + 2, 2).setValue(JSON.stringify(record));
        return;
      }
    }
  }
  sheet.appendRow([record.id, JSON.stringify(record)]);
}

function deleteRow(sheet, id) {
  if (!sheet || !id) return;
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return;
  
  var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (ids[i][0] === id) {
      sheet.deleteRow(i + 2);
      return;
    }
  }
}

function saveProfileData(sheet, profile) {
  if (!sheet) return;
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, 2).clearContent();
  }
  sheet.appendRow(["business_profile", JSON.stringify(profile)]);
}

function bulkUploadData(ss, data) {
  if (!data) return;
  
  if (data.purchases) {
    var sheet = ss.getSheetByName("purchases");
    if(sheet.getLastRow() > 1) sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).clearContent();
    data.purchases.forEach(function(item) { upsertRow(sheet, item); });
  }
  
  if (data.sales) {
    var sheet = ss.getSheetByName("sales");
    if(sheet.getLastRow() > 1) sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).clearContent();
    data.sales.forEach(function(item) { upsertRow(sheet, item); });
  }
  
  if (data.generated) {
    var sheet = ss.getSheetByName("generated");
    if(sheet.getLastRow() > 1) sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).clearContent();
    data.generated.forEach(function(item) { upsertRow(sheet, item); });
  }
  
  if (data.profile) {
    var sheet = ss.getSheetByName("profile");
    saveProfileData(sheet, data.profile);
  }
}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(appsScriptCode);
    alert('Google Apps Script copied to clipboard! You can paste it into extensions window.');
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto animate-fade-in pb-12">
      {/* Title Header */}
      <div className="border-b border-zinc-200/40 dark:border-zinc-800/40 pb-5">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          Global Settings & Database
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Configure business metadata, brand visual invoice layout PDFs, and configure cloud synchronization sync.
        </p>
      </div>

      {successMsg && (
        <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-4 py-3 rounded-xl flex items-center gap-2.5 text-xs animate-fade-in">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
          <span className="font-bold">{successMsg}</span>
        </div>
      )}

      {resetSuccess && (
        <div className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 px-4 py-3 rounded-xl flex items-center gap-2.5 text-xs animate-fade-in">
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span className="font-bold">All local storage cache wiped! Re-seeded standard mock demo tables.</span>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left column: logo upload */}
        <div className="flex flex-col gap-6 md:col-span-1">
          <Card className="flex flex-col items-center text-center">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Brand Logo</CardTitle>
              <CardDescription className="text-[10px]">Appears on generated PDF bills</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4 mt-2">
              {profile.logoUrl ? (
                <div className="relative group rounded-xl border border-zinc-200 dark:border-zinc-800 p-2.5 bg-white max-w-full aspect-square w-32 flex items-center justify-center overflow-hidden">
                  <img src={profile.logoUrl} alt="Business logo" className="max-h-full max-w-full object-contain" />
                  <div className="absolute inset-0 bg-zinc-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-xl">
                    <button 
                      type="button" 
                      onClick={handleRemoveLogo}
                      className="p-2 rounded-lg bg-rose-600 text-white hover:bg-rose-500 active:scale-95 transition-all"
                      title="Remove Logo"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-32 w-32 rounded-xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center p-4 bg-zinc-50/50 dark:bg-zinc-900/50 text-zinc-400">
                  <Building2 className="h-8 w-8 stroke-[1.2] mb-1.5" />
                  <span className="text-[10px] font-semibold text-zinc-500">No logo set</span>
                </div>
              )}

              <div className="flex flex-col items-center gap-1.5 w-full">
                <input 
                  type="file" 
                  id="logo-upload-input"
                  accept="image/png, image/jpeg, image/webp"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  onClick={() => document.getElementById('logo-upload-input')?.click()}
                  className="w-full text-xs gap-1.5"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Image</span>
                </Button>
                <span className="text-[9px] text-zinc-400 dark:text-zinc-500">PNG or JPG. Max file size: 2MB.</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column: Form & Google Sheets Sync cards */}
        <div className="md:col-span-2 flex flex-col gap-6">
          
          {/* Card A: Business Settings Profile */}
          <Card>
            <CardHeader className="border-b border-zinc-100 dark:border-zinc-900 pb-3 mb-4">
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="h-4.5 w-4.5 text-zinc-400" />
                <span>Business Profile Parameters</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5 col-span-2">
                    <Label htmlFor="companyName">Registered Business Name</Label>
                    <Input 
                      id="companyName" 
                      placeholder="e.g. Acme Digital Solutions Pvt Ltd" 
                      required 
                      value={profile.name}
                      onChange={e => setProfile({ ...profile, name: e.target.value })}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-1">
                    <Label htmlFor="gstin">GSTIN (Registration Number)</Label>
                    <Input 
                      id="gstin" 
                      placeholder="e.g. 27AAPCA1234M1Z5" 
                      required 
                      maxLength={15}
                      className="font-mono"
                      value={profile.gstin}
                      onChange={e => setProfile({ ...profile, gstin: e.target.value.toUpperCase() })}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 col-span-2">
                    <Label htmlFor="address">Corporate Address</Label>
                    <Input 
                      id="address" 
                      placeholder="e.g. Suite 402, Nariman Point, Mumbai - 400021" 
                      required 
                      value={profile.address}
                      onChange={e => setProfile({ ...profile, address: e.target.value })}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-1">
                    <Label htmlFor="email">Finance Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                      <Input 
                        id="email" 
                        type="email"
                        placeholder="e.g. finance@acme.com" 
                        className="pl-9"
                        value={profile.email}
                        onChange={e => setProfile({ ...profile, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-1">
                    <Label htmlFor="phone">Finance Contact Phone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                      <Input 
                        id="phone" 
                        placeholder="e.g. +91 98765 43210" 
                        className="pl-9"
                        value={profile.phone}
                        onChange={e => setProfile({ ...profile, phone: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-zinc-100 dark:border-zinc-900 pt-4 mt-2 flex items-center justify-end">
                  <Button type="submit" size="sm">Save Business Details</Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Card B: Google Sheets Sync Engine integration */}
          <Card>
            <CardHeader className="border-b border-zinc-100 dark:border-zinc-900 pb-3 mb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Database className="h-4.5 w-4.5 text-zinc-400" />
                  <span>Google Sheets Sync Database</span>
                </CardTitle>
                
                {sheetsUrl ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <CloudLightning className="h-3.5 w-3.5 animate-pulse" />
                    Google Sheets Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                    Local Offline Sandbox
                  </span>
                )}
              </div>
              <CardDescription className="text-xs">
                Synchronize your ledger to a private Google Sheet for cloud safety and multi-device connection.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              
              {/* Apps Script Code Instructions Accordion */}
              <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-zinc-50/30 dark:bg-zinc-900/30 text-xs">
                <button 
                  type="button"
                  onClick={() => setIsCodeOpen(!isCodeOpen)}
                  className="w-full px-4 py-3 flex items-center justify-between font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-zinc-400" />
                    How to setup Google Sheets in 2 Minutes
                  </span>
                  {isCodeOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>

                {isCodeOpen && (
                  <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex flex-col gap-3 leading-relaxed text-zinc-600 dark:text-zinc-400">
                    <ol className="list-decimal list-inside flex flex-col gap-2">
                      <li>Open a new or existing Google Sheet.</li>
                      <li>Click **Extensions &gt; Apps Script** in top menu bar.</li>
                      <li>Delete all text in editor, click button below to copy script, and paste.</li>
                      <li>Click the **Save** disk icon (or Ctrl+S).</li>
                      <li>Click **Deploy &gt; New deployment** at the top right.</li>
                      <li>Click the gear icon next to "Select type", and select **Web app**.</li>
                      <li>Set fields: Execute as: **Me**, Who has access: **Anyone** (required so LedgerFlow can call it).</li>
                      <li>Click **Deploy** and authorize spreadsheet permission warnings.</li>
                      <li>Copy the generated **Web app URL** and paste it below, along with a secret key if you wish to lock down access!</li>
                    </ol>

                    <Button 
                      type="button" 
                      variant="secondary" 
                      size="sm" 
                      onClick={copyToClipboard}
                      className="mt-2 w-full gap-2 font-bold"
                    >
                      <Copy className="h-4 w-4" />
                      <span>Copy Google Apps Script Code</span>
                    </Button>
                  </div>
                )}
              </div>

              {/* Form Input for Sheets URL & API Key */}
              <form onSubmit={handleSheetsUrlSave} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="sheetsUrl">Google Apps Script Web App URL</Label>
                    <Input 
                      id="sheetsUrl" 
                      placeholder="https://script.google.com/macros/s/..." 
                      className="font-mono text-xs w-full"
                      value={sheetsUrl}
                      onChange={e => setSheetsUrlState(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="sheetsApiKey">API Security Passphrase (Optional)</Label>
                    <Input 
                      id="sheetsApiKey" 
                      type="password"
                      placeholder="e.g. my_secure_ledger_99" 
                      className="font-mono text-xs w-full"
                      value={sheetsApiKey}
                      onChange={e => setSheetsApiKeyState(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex justify-end mt-1">
                  <Button type="submit" size="sm" className="h-10 px-6 font-bold">
                    Save Credentials & Sync
                  </Button>
                </div>
              </form>

              {/* Action tools when URL is present */}
              {getSheetsUrl() && (
                <div className="p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/40 dark:border-zinc-800/40 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs mt-1">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-bold text-zinc-800 dark:text-zinc-200">Force Database Operations</span>
                    <span className="text-zinc-400 dark:text-zinc-500">Sync, import or overwrite cloud spreadsheets.</span>
                  </div>

                  <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm" 
                      onClick={handleTestConnection}
                      isLoading={syncStatus === 'loading'}
                      className="text-[11px] h-8 flex-1 sm:flex-initial"
                    >
                      Pull from Sheets
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm" 
                      onClick={handleForcePush}
                      isLoading={syncStatus === 'loading'}
                      className="text-[11px] h-8 flex-1 sm:flex-initial"
                    >
                      Push local to Sheets
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Card C: Local Data Backup & Diagnostics */}
          <Card>
            <CardHeader className="pb-2 border-b border-zinc-100 dark:border-zinc-900 mb-4">
              <CardTitle className="text-sm flex items-center gap-2">
                <Database className="h-4.5 w-4.5 text-zinc-400" />
                <span>Local Data Backup & Recovery</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Export or Import your entire LedgerFlow database schema as a single JSON file.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <p className="text-xs text-zinc-400 dark:text-zinc-500 leading-relaxed max-w-xl">
                Keep a local backup copy of your financial ledger. If you switch computers or if your Google Sheet breaks, you can re-import this JSON file to recover 100% of your records instantly.
              </p>
              
              <div className="flex items-center gap-3 mt-1">
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  onClick={handleExportBackup}
                  className="flex-1 sm:flex-initial text-xs gap-1.5"
                >
                  <FileText className="h-4 w-4" />
                  <span>Export JSON</span>
                </Button>

                <div>
                  <input 
                    type="file" 
                    id="import-backup-file" 
                    accept=".json" 
                    className="hidden"
                    onChange={handleImportBackup}
                  />
                  <Button 
                    type="button" 
                    variant="secondary" 
                    size="sm" 
                    onClick={() => document.getElementById('import-backup-file')?.click()}
                    className="flex-1 sm:flex-initial text-xs gap-1.5"
                  >
                    <Upload className="h-4 w-4" />
                    <span>Import JSON</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone Wiping Section */}
          <Card className="border-rose-500/10 bg-rose-500/[0.01]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-rose-500 flex items-center gap-2">
                <RefreshCw className="h-4.5 w-4.5" />
                <span>Danger Zone</span>
              </CardTitle>
              <CardDescription className="text-xs">Permanently reset this browser cache.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 leading-relaxed max-w-xl">
                Resetting will immediately wipe all recorded purchase bills, sales transactions, generated template files, base64 corporate assets, and the Google Sheets URL from your browser local storage cache. Standard sandbox dummy seeds will be populated upon re-initialization.
              </p>
              <div className="mt-4">
                <Button 
                  type="button" 
                  variant="danger" 
                  size="sm" 
                  onClick={handleResetData}
                  className="bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white border border-rose-500/20 shadow-none font-bold"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Reset All Local Storage</span>
                </Button>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
