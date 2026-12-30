// GAS Version 1.00  popo-score の保存先
// 合言葉はコードに書かない。「プロジェクトの設定 → スクリプト プロパティ」に PASS を登録する。

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const req = JSON.parse(e.postData.contents);
    const pass = PropertiesService.getScriptProperties().getProperty('PASS');
    if (!pass || req.pass !== pass) return reply({ ok: false, error: '合言葉がちがいます' });
    if (!/^[a-z0-9-]{1,40}:[a-z0-9-]{1,20}$/.test(req.key)) return reply({ ok: false, error: 'bad key' });
    lock.waitLock(10000);
    const sheet = tab('state', ['key', 'updatedAt', 'json']);
    const keys = sheet.getDataRange().getValues().map(r => r[0]);
    const row = keys.indexOf(req.key) + 1;
    if (req.action === 'get') {
      return reply({ ok: true, state: row ? JSON.parse(sheet.getRange(row, 3).getValue()) : null });
    }
    if (req.action === 'put') {
      const json = JSON.stringify(req.state);
      if (json.length > 45000) return reply({ ok: false, error: 'too large' });
      const at = Number(req.state.updatedAt) || 0;
      // 古い記録で新しい記録を上書きしない
      if (!row || at >= Number(sheet.getRange(row, 2).getValue())) {
        sheet.getRange(row || sheet.getLastRow() + 1, 1, 1, 3).setValues([[req.key, at, json]]);
      }
      const s = req.summary;
      if (s) {
        tab('log', ['日時', 'だれ', '正解', '問題数', '1文字ミリ秒', '覚えた字の数'])
          .appendRow([new Date(), req.key, Number(s.correct), Number(s.total), Number(s.value), Number(s.known)]);
      }
      return reply({ ok: true });
    }
    return reply({ ok: false, error: 'bad action' });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'server error' });
  } finally {
    lock.releaseLock();
  }
}

function tab(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.appendRow(header); }
  return s;
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
