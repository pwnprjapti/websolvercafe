export function parsePriceAmount(priceStr) {
  const cleaned = String(priceStr || '').replace(/[^0-9.]/g, '');
  const num = parseFloat(cleaned);
  return Number.isFinite(num) && num > 0 ? Math.round(num * 100) / 100 : 0;
}

export function generateUniquePayableAmount(baseAmount, existingOrders = []) {
  let candidate = Math.round(baseAmount * 100) / 100;
  const fifteenMinsAgo = Date.now() - 15 * 60 * 1000;

  while (true) {
    const checkStr = candidate.toFixed(2);
    const hasCollision = existingOrders.some((o) => {
      if ((o.status || 'pending') !== 'pending') return false;
      const oAmt = o.payableAmount ? Number(o.payableAmount).toFixed(2) : null;
      if (oAmt !== checkStr) return false;
      const createdMs = o.createdTimestamp ? Number(o.createdTimestamp) : Date.parse(o.createdAt || '') || 0;
      return createdMs === 0 || createdMs >= fifteenMinsAgo;
    });

    if (!hasCollision) {
      return checkStr;
    }
    candidate = Math.round((candidate + 0.01) * 100) / 100;
  }
}

export function buildUpiPayload({ upiId, merchantName, amount, orderId, mcc = '' }) {
  const formattedAmt = Number(amount).toFixed(2);
  const cleanMcc = String(mcc || '').trim();
  let upiUrl =
    'upi://pay?pa=' + encodeURIComponent(String(upiId).trim()) +
    '&pn=' + encodeURIComponent(String(merchantName || 'WebSolverCafe').trim()) +
    '&am=' + formattedAmt +
    '&tn=' + encodeURIComponent(String(orderId)) +
    '&cu=INR';

  // Only include merchant-only mc/tr params when an explicit custom MCC is configured (avoids GPay rejections on personal VPAs)
  if (cleanMcc && cleanMcc !== '5411') {
    upiUrl += '&mc=' + encodeURIComponent(cleanMcc) + '&tr=' + encodeURIComponent(String(orderId));
  }

  const qrImage =
    'https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&ecc=M&data=' +
    encodeURIComponent(upiUrl);

  return { upiUrl, qrImage, amount: formattedAmt };
}

export function extractAmountAndUtr(message) {
  const msg = String(message || '');
  let amount = null;
  let utr = null;

  let m = msg.match(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)/i);
  if (m) {
    amount = parseFloat(m[1].replace(/,/g, ''));
  } else if ((m = msg.match(/([\d,]+(?:\.\d{1,2})?)\s*(?:rupaye|rupees|rs|inr)/i))) {
    amount = parseFloat(m[1].replace(/,/g, ''));
  } else if ((m = msg.match(/(?:received|credited|deposited|paid|prapt\s*hue)\s*(?:of|for)?\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d{1,2})?)/i))) {
    amount = parseFloat(m[1].replace(/,/g, ''));
  } else if ((m = msg.match(/([\d,]+(?:\.\d{1,2})?)\s*(?:received|credited|deposited|prapt)/i))) {
    amount = parseFloat(m[1].replace(/,/g, ''));
  }

  if ((m = msg.match(/(?:utr|rrn|ref(?:\s*no\.?)?|txn\s*id)[\s:\/-]*([0-9]{10,18})/i))) {
    utr = m[1].trim();
  } else if ((m = msg.match(/UPI[\s\/:-]+(?:CR[\s\/:-]+)?([0-9]{10,18})/i))) {
    utr = m[1].trim();
  } else if ((m = msg.match(/\b([0-9]{12})\b/))) {
    utr = m[1].trim();
  }

  return {
    amount: Number.isFinite(amount) && amount > 0 ? amount : null,
    utr,
  };
}
