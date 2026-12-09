// Google Apps Script — receives a trip from index.html and appends a row to the sheet.
// Deploy: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.

const SHEET_ID = '1sLJZXzgKrhqd9a6g-UYzXx2kg6OFWP0b4obsKhU7UXU'; // "רישום נסיעות" in the Drive folder

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    const name = String(data.name || '').trim().slice(0, 100);
    const destination = String(data.destination || '').trim().slice(0, 200);
    if (!name || !destination) {
      return json_({ ok: false, error: 'missing fields' });
    }
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
    const now = Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'dd/MM/yyyy HH:mm');
    // Prefix "'" so text starting with = + - @ is never treated as a formula
    sheet.appendRow([now, "'" + name, "'" + destination]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ ok: true, status: 'running' });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
