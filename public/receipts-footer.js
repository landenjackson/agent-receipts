/**
 * receiptsFooter — render the receipts line for an agent answer (vanilla JS).
 * Two honest states: evidence listed, or the admission.
 * Usage:  assistantCard.appendChild(receiptsFooter(data.receipts));
 */
function receiptsFooter(rc) {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const foot = document.createElement('div');
  foot.style.cssText = 'margin-top:10px; padding-top:8px; border-top:1px solid ' +
    'rgba(255,255,255,0.05); font-family:JetBrains Mono,monospace; font-size:10.5px; color:#94A3B8;';
  const lines = [];

  if (rc && rc.web && rc.web.length) {
    const links = rc.web.map(w => w.url
      ? '<a href="' + esc(w.url) + '" target="_blank" rel="noopener">' + esc(w.title || w.domain) + '</a>'
      : esc(w.title || w.domain));
    lines.push('web: ' + links.join(' · '));
  }
  if (rc && rc.memoryCount > 0) lines.push('memory recall: ' + rc.memoryCount + ' item(s), scoped to you');
  if (rc && rc.documentAttached) lines.push('your attached document was analyzed');
  if (rc && rc.onDeviceRunway) lines.push('built on your on-device data');

  if (lines.length) {
    foot.innerHTML = '<b>🧾 RECEIPTS</b> — ' + lines.join('<br>');
  } else {
    // THE HONEST STATE — the disclosure ShellBench found the industry missing
    foot.innerHTML = '<b>🧾 No receipts</b> — model reasoning only. Verify before acting.';
  }
  return foot;
}
if (typeof module !== 'undefined') module.exports = { receiptsFooter };
