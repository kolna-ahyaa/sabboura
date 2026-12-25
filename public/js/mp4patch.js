(function (g) {
  'use strict';
  let movieTs = 1000;
  function walk(dv, start, end, durationMs) {
    let pos = start;
    while (pos + 8 <= end) {
      let size = dv.getUint32(pos);
      const type = String.fromCharCode(dv.getUint8(pos+4), dv.getUint8(pos+5), dv.getUint8(pos+6), dv.getUint8(pos+7));
      let hdr = 8;
      if (size === 1 && pos + 16 <= end) { size = Number(dv.getBigUint64(pos + 8)); hdr = 16; }
      else if (size === 0) size = end - pos;
      if (size < hdr || pos + size > end) break;
      const p = pos + hdr, boxEnd = pos + size;
      if (type === 'moov' || type === 'trak' || type === 'mdia' || type === 'mvex') {
        walk(dv, p, boxEnd, durationMs);
      } else if (type === 'mvhd' || type === 'mdhd' || type === 'tkhd' || type === 'mehd') {
        const v = dv.getUint8(p), is64 = (v === 1);
        let ts = 1000, durOff = 0;
        if (type === 'mvhd' || type === 'mdhd') { ts = dv.getUint32(p + (is64 ? 20 : 12)); durOff = p + (is64 ? 24 : 16); }
        else if (type === 'tkhd') { ts = movieTs; durOff = p + (is64 ? 28 : 20); }
        else if (type === 'mehd') { ts = movieTs; durOff = p + 4; }
        if (type === 'mvhd') movieTs = ts || 1000;
        const d = Math.max(0, Math.round(durationMs / 1000 * ts));
        if (durOff > 0 && durOff + (is64 ? 8 : 4) <= boxEnd) {
          if (is64) dv.setBigUint64(durOff, BigInt(d), false);
          else dv.setUint32(durOff, Math.min(0xFFFFFFFF, d), false);
        }
      }
      pos += size;
    }
  }
  function patchDuration(arrayBuffer, durationMs) {
    try { const dv = new DataView(arrayBuffer); walk(dv, 0, dv.byteLength, durationMs); } catch (e) {}
    return arrayBuffer;
  }
  g.SabbouraMp4 = { patchDuration: patchDuration };
})(window);
