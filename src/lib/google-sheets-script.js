/**
 * LedgerFlow Google Sheets Backend Script (With Built-in Security)
 * 
 * Instructions:
 * 1. Open your Google Sheet (https://sheets.google.com).
 * 2. Click on Extensions > Apps Script.
 * 3. Delete any default code in Code.gs and paste this entire script.
 * 4. Configure the optional security API_KEY variable below to protect your database!
 * 5. Click the "Save" icon (or Ctrl+S).
 * 6. Click "Deploy" > "New deployment".
 * 7. Select type: "Web app" (click gear icon next to "Select type").
 * 8. Set:
 *    - Execute as: "Me" (your-email)
 *    - Who has access: "Anyone"
 * 9. Click "Deploy" and authorize permissions.
 * 10. Copy the Web app URL and paste it in LedgerFlow Settings along with your Secret API Key!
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

// Helpers for Sheet structure creation & upserting rows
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
    if (sheet.getLastRow() > 1) sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).clearContent();
    data.purchases.forEach(function (item) { upsertRow(sheet, item); });
  }
  
  if (data.sales) {
    var sheet = ss.getSheetByName("sales");
    if (sheet.getLastRow() > 1) sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).clearContent();
    data.sales.forEach(function (item) { upsertRow(sheet, item); });
  }
  
  if (data.generated) {
    var sheet = ss.getSheetByName("generated");
    if (sheet.getLastRow() > 1) sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).clearContent();
    data.generated.forEach(function (item) { upsertRow(sheet, item); });
  }
  
  if (data.profile) {
    var sheet = ss.getSheetByName("profile");
    saveProfileData(sheet, data.profile);
  }
}
