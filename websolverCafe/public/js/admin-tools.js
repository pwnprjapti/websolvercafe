/**
 * WebSolverCafe Admin Tools - Invoice & Agreement Generator
 * Handles dynamic feature selection, live auto-calculations, modal preview, and print formatting.
 */

// Global State
let featuresCatalog = [];
let invoiceItems = [];
let agreementFeatures = [];
let proposalFeatures = [];

// Initialize data from embedded script tag
function initAdminTools() {
  try {
    const raw = document.getElementById('featuresLibraryData')?.textContent;
    if (raw) {
      featuresCatalog = JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to parse featuresLibraryData:', e);
    featuresCatalog = [];
  }

  // Pre-calculate initially if any items are selected
  recalculateInvoiceTotals();
  recalculateAgreementTotals();
  recalculateProposalTotals();
}

// ----------------------------------------------------
// Number to Words (Indian Currency INR)
// ----------------------------------------------------
function numberToWordsINR(amount) {
  let num = Math.round(Number(amount) || 0);
  if (num === 0) return 'Zero Rupees Only';
  if (num < 0) return 'Negative ' + numberToWordsINR(Math.abs(num));

  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function inWords(n) {
    if (n < 20) return a[n];
    const digit = n % 10;
    return b[Math.floor(n / 10)] + (digit ? ' ' + a[digit] : '');
  }

  let str = '';
  const crore = Math.floor(num / 10000000);
  num %= 10000000;
  const lakh = Math.floor(num / 100000);
  num %= 100000;
  const thousand = Math.floor(num / 1000);
  num %= 1000;
  const hundred = Math.floor(num / 100);
  num %= 100;

  if (crore) str += inWords(crore) + ' Crore ';
  if (lakh) str += inWords(lakh) + ' Lakh ';
  if (thousand) str += inWords(thousand) + ' Thousand ';
  if (hundred) str += inWords(hundred) + ' Hundred ';
  if (num) {
    if (str !== '') str += 'and ';
    str += inWords(num) + ' ';
  }
  return 'Rupees ' + str.trim() + ' Only';
}

// ----------------------------------------------------
// Feature Modals (Add, Edit, Delete)
// ----------------------------------------------------
function openAddFeatureModal(returnTab) {
  const modal = document.getElementById('addFeatureModal');
  const ret = document.getElementById('addFeatureReturnTab');
  if (ret) ret.value = returnTab || 'features';
  if (modal) modal.classList.remove('hidden');
}

function closeAddFeatureModal() {
  const modal = document.getElementById('addFeatureModal');
  if (modal) modal.classList.add('hidden');
}

function openEditFeatureModal(id, returnTab) {
  const feat = featuresCatalog.find(f => f.id === id);
  if (!feat) return;

  const form = document.getElementById('editFeatureForm');
  if (form) form.action = '/admin/features/update/' + encodeURIComponent(id);

  const ret = document.getElementById('editFeatureReturnTab');
  if (ret) ret.value = returnTab || 'features';

  const nameInput = document.getElementById('editFeatureName');
  if (nameInput) nameInput.value = feat.name || '';

  const costInput = document.getElementById('editFeatureCost');
  if (costInput) costInput.value = feat.cost || 0;

  const catInput = document.getElementById('editFeatureCategory');
  if (catInput) catInput.value = feat.category || 'General';

  const descInput = document.getElementById('editFeatureDescription');
  if (descInput) descInput.value = feat.description || '';

  const modal = document.getElementById('editFeatureModal');
  if (modal) modal.classList.remove('hidden');
}

function closeEditFeatureModal() {
  const modal = document.getElementById('editFeatureModal');
  if (modal) modal.classList.add('hidden');
}

function deleteFeaturePrompt(id, name, returnTab) {
  if (!confirm('Are you sure you want to delete feature: "' + name + '"?')) return;
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = '/admin/features/delete/' + encodeURIComponent(id);
  const hiddenTab = document.createElement('input');
  hiddenTab.type = 'hidden';
  hiddenTab.name = 'returnTab';
  hiddenTab.value = returnTab || 'features';
  form.appendChild(hiddenTab);
  document.body.appendChild(form);
  form.submit();
}

// ----------------------------------------------------
// Invoice Generator Functionality
// ----------------------------------------------------
function filterInvoiceFeatures(term) {
  const query = (term || '').toLowerCase().trim();
  const items = document.querySelectorAll('#invoiceFeaturesList .feature-invoice-item');
  items.forEach(el => {
    const name = el.getAttribute('data-name') || '';
    const desc = el.getAttribute('data-desc') || '';
    const cat = el.getAttribute('data-category') || '';
    if (!query || name.includes(query) || desc.includes(query) || cat.includes(query)) {
      el.style.display = 'flex';
    } else {
      el.style.display = 'none';
    }
  });
}

function toggleInvoiceFeature(featId, isChecked) {
  const feat = featuresCatalog.find(f => f.id === featId);
  if (!feat) return;

  if (isChecked) {
    // Only add if not already present
    if (!invoiceItems.some(it => it.id === featId)) {
      invoiceItems.push({
        id: featId,
        name: feat.name,
        description: feat.description || '',
        cost: Number(feat.cost) || 0,
        quantity: 1,
        total: Number(feat.cost) || 0
      });
    }
  } else {
    // Remove if unchecked
    invoiceItems = invoiceItems.filter(it => it.id !== featId);
  }

  renderInvoiceItemsTable();
  recalculateInvoiceTotals();
}

function addCustomInvoiceItem() {
  const newId = 'custom-' + Date.now();
  invoiceItems.push({
    id: newId,
    name: 'Custom Deliverable',
    description: '',
    cost: 5000,
    quantity: 1,
    total: 5000
  });

  renderInvoiceItemsTable();
  recalculateInvoiceTotals();
}

function removeInvoiceItem(index) {
  const it = invoiceItems[index];
  if (it && it.id) {
    const chk = document.getElementById('chk_inv_' + it.id);
    if (chk) chk.checked = false;
  }
  invoiceItems.splice(index, 1);
  renderInvoiceItemsTable();
  recalculateInvoiceTotals();
}

function updateInvoiceItem(index, field, value) {
  const it = invoiceItems[index];
  if (!it) return;

  if (field === 'cost') {
    it.cost = Math.max(0, Number(value) || 0);
  } else if (field === 'quantity') {
    it.quantity = Math.max(1, Number(value) || 1);
  } else {
    it[field] = value;
  }

  it.total = (it.cost || 0) * (it.quantity || 1);

  // Update line total text cell directly to maintain input focus
  const rowTotalEl = document.getElementById('inv_row_total_' + index);
  if (rowTotalEl) {
    rowTotalEl.textContent = '₹' + Number(it.total).toLocaleString('en-IN');
  }

  recalculateInvoiceTotals();
}

function renderInvoiceItemsTable() {
  const tbody = document.getElementById('invoiceItemsTableBody');
  const countBadge = document.getElementById('selectedInvoiceFeaturesCount');
  if (!tbody) return;

  if (countBadge) {
    countBadge.textContent = invoiceItems.length;
  }

  if (invoiceItems.length === 0) {
    tbody.innerHTML = `
      <tr id="emptyInvoiceRow">
        <td colspan="7" class="py-8 text-center text-xs text-slate-400">
          Select features from the panel above or click <strong>"+ Add Custom Item"</strong> to populate this invoice.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = invoiceItems.map((it, idx) => `
    <tr class="hover:bg-white/5 transition-colors">
      <td class="py-3 px-3 text-center font-mono text-slate-500">${idx + 1}</td>
      <td class="py-3 px-3">
        <input
          type="text"
          value="${escapeHtml(it.name)}"
          oninput="updateInvoiceItem(${idx}, 'name', this.value)"
          class="w-full px-2.5 py-1.5 rounded-lg bg-[#060F1A] border border-white/10 text-white text-xs font-semibold focus:outline-none focus:border-blue-400"
        />
      </td>
      <td class="py-3 px-3">
        <input
          type="text"
          value="${escapeHtml(it.description || '')}"
          placeholder="Deliverable details..."
          oninput="updateInvoiceItem(${idx}, 'description', this.value)"
          class="w-full px-2.5 py-1.5 rounded-lg bg-[#060F1A] border border-white/10 text-slate-300 text-xs focus:outline-none focus:border-blue-400"
        />
      </td>
      <td class="py-3 px-3 text-right">
        <input
          type="number"
          value="${it.cost}"
          min="0"
          step="100"
          oninput="updateInvoiceItem(${idx}, 'cost', this.value)"
          class="w-24 px-2 py-1.5 rounded-lg bg-[#060F1A] border border-white/10 text-white font-mono text-xs text-right focus:outline-none focus:border-blue-400"
        />
      </td>
      <td class="py-3 px-3 text-center">
        <input
          type="number"
          value="${it.quantity || 1}"
          min="1"
          step="1"
          oninput="updateInvoiceItem(${idx}, 'quantity', this.value)"
          class="w-14 px-2 py-1.5 rounded-lg bg-[#060F1A] border border-white/10 text-white font-mono text-xs text-center focus:outline-none focus:border-blue-400"
        />
      </td>
      <td class="py-3 px-3 text-right font-mono font-bold text-white text-xs" id="inv_row_total_${idx}">
        ₹${Number(it.total || 0).toLocaleString('en-IN')}
      </td>
      <td class="py-3 px-3 text-center">
        <button
          type="button"
          onclick="removeInvoiceItem(${idx})"
          class="w-6 h-6 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 flex items-center justify-center cursor-pointer transition-colors"
          title="Remove item"
        >
          <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        </button>
      </td>
    </tr>
  `).join('');
}

function recalculateInvoiceTotals() {
  const subtotal = invoiceItems.reduce((acc, it) => acc + (Number(it.total) || 0), 0);
  const discountInput = document.getElementById('inv_discount');
  const discount = Math.max(0, Number(discountInput?.value) || 0);

  const taxRateInput = document.getElementById('inv_taxRate');
  const taxRate = Math.max(0, Number(taxRateInput?.value) || 0);

  const taxable = Math.max(0, subtotal - discount);
  const taxAmount = Math.round(taxable * (taxRate / 100));
  const total = taxable + taxAmount;
  const words = numberToWordsINR(total);

  // Update Display Labels
  const lblSubtotal = document.getElementById('lbl_inv_subtotal');
  if (lblSubtotal) lblSubtotal.textContent = '₹' + subtotal.toLocaleString('en-IN');

  const lblTax = document.getElementById('lbl_inv_taxAmount');
  if (lblTax) lblTax.textContent = '+ ₹' + taxAmount.toLocaleString('en-IN');

  const lblTotal = document.getElementById('lbl_inv_total');
  if (lblTotal) lblTotal.textContent = '₹' + total.toLocaleString('en-IN');

  const lblWords = document.getElementById('lbl_inv_words');
  if (lblWords) lblWords.textContent = words;

  // Sync Hidden Form Fields
  const hiddenItems = document.getElementById('inv_items_json');
  if (hiddenItems) hiddenItems.value = JSON.stringify(invoiceItems);

  const hiddenSubtotal = document.getElementById('inv_subtotal_hidden');
  if (hiddenSubtotal) hiddenSubtotal.value = subtotal;

  const hiddenTax = document.getElementById('inv_taxAmount_hidden');
  if (hiddenTax) hiddenTax.value = taxAmount;

  const hiddenTotal = document.getElementById('inv_total_hidden');
  if (hiddenTotal) hiddenTotal.value = total;

  const hiddenWords = document.getElementById('inv_totalInWords_hidden');
  if (hiddenWords) hiddenWords.value = words;
}

function resetInvoiceForm() {
  if (!confirm('Clear all inputs and create a fresh invoice?')) return;
  invoiceItems = [];
  document.querySelectorAll('#invoiceFeaturesList input[type="checkbox"]').forEach(c => c.checked = false);
  const invNum = document.getElementById('inv_number');
  if (invNum) invNum.value = 'WSC-INV-' + Date.now().toString().slice(-6);
  const clientName = document.getElementById('inv_clientName');
  if (clientName) clientName.value = '';
  const clientComp = document.getElementById('inv_clientCompany');
  if (clientComp) clientComp.value = '';
  const clientEmail = document.getElementById('inv_clientEmail');
  if (clientEmail) clientEmail.value = '';
  const clientPhone = document.getElementById('inv_clientPhone');
  if (clientPhone) clientPhone.value = '';
  const clientAddr = document.getElementById('inv_clientAddress');
  if (clientAddr) clientAddr.value = '';
  const disc = document.getElementById('inv_discount');
  if (disc) disc.value = '0';
  renderInvoiceItemsTable();
  recalculateInvoiceTotals();
}

function previewInvoiceModal() {
  const invoiceNumber = document.getElementById('inv_number')?.value || 'DRAFT-INVOICE';
  const issueDate = document.getElementById('inv_issueDate')?.value || '';
  const dueDate = document.getElementById('inv_dueDate')?.value || '';
  const status = document.getElementById('inv_status')?.value || 'Paid';
  const clientName = document.getElementById('inv_clientName')?.value || 'Valued Client';
  const clientCompany = document.getElementById('inv_clientCompany')?.value || '';
  const clientEmail = document.getElementById('inv_clientEmail')?.value || '';
  const clientPhone = document.getElementById('inv_clientPhone')?.value || '';
  const clientAddress = document.getElementById('inv_clientAddress')?.value || '';

  const bankName = document.getElementById('inv_bankName')?.value || 'HDFC Bank';
  const accountNumber = document.getElementById('inv_accountNumber')?.value || '';
  const ifsc = document.getElementById('inv_ifsc')?.value || '';
  const upiId = document.getElementById('inv_upiId')?.value || '';
  const notes = document.getElementById('inv_notes')?.value || '';

  const subtotal = invoiceItems.reduce((acc, it) => acc + (it.total || 0), 0);
  const discount = Math.max(0, Number(document.getElementById('inv_discount')?.value) || 0);
  const taxRate = Math.max(0, Number(document.getElementById('inv_taxRate')?.value) || 0);
  const taxable = Math.max(0, subtotal - discount);
  const taxAmount = Math.round(taxable * (taxRate / 100));
  const total = taxable + taxAmount;
  const words = numberToWordsINR(total);

  const container = document.getElementById('invoicePreviewContent');
  if (!container) return;

  container.innerHTML = `
    <div class="space-y-6 text-slate-800 text-xs">
      
      <!-- Header -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-xl bg-white p-1.5 shadow-md border border-blue-400/40 flex items-center justify-center shrink-0">
            <img src="/images/logo-emblem.png" alt="WebSolverCafe Logo" class="w-full h-full object-contain" />
          </div>
          <div>
            <h2 class="text-xl font-black text-slate-900 font-heading flex items-center">
              WEBSOLVER<span class="text-blue-600">CAFE</span>
            </h2>
            <p class="text-[11px] font-bold text-blue-600 font-mono">SOLVE • BUILD • GROW</p>
            <p class="text-[10px] text-slate-500">Behind Makroniya Railway Station, Sagar, MP, India</p>
          </div>
        </div>

        <div class="text-left sm:text-right font-mono">
          <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-50 text-blue-700 border border-blue-200 mb-1">
            TAX INVOICE
          </span>
          <h3 class="text-base font-bold text-slate-900">${escapeHtml(invoiceNumber)}</h3>
          <p class="text-[11px] text-slate-500">Date: ${issueDate} ${dueDate ? ' | Due: ' + dueDate : ''}</p>
          <span class="font-bold text-xs ${status === 'Paid' ? 'text-emerald-600' : 'text-amber-600'}">${status}</span>
        </div>
      </div>

      <!-- Parties -->
      <div class="grid grid-cols-2 gap-4">
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <span class="text-[10px] uppercase font-mono font-bold text-slate-400 block">BILLED TO</span>
          <p class="font-bold text-slate-900 text-sm">${escapeHtml(clientName)}</p>
          ${clientCompany ? `<p class="font-semibold text-slate-700">${escapeHtml(clientCompany)}</p>` : ''}
          ${clientEmail ? `<p class="text-slate-600">${escapeHtml(clientEmail)}</p>` : ''}
          ${clientPhone ? `<p class="text-slate-600">${escapeHtml(clientPhone)}</p>` : ''}
          ${clientAddress ? `<p class="text-slate-500 text-[11px]">${escapeHtml(clientAddress)}</p>` : ''}
        </div>

        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <span class="text-[10px] uppercase font-mono font-bold text-slate-400 block">PAYMENT &amp; BANKING</span>
          <p class="font-bold text-slate-900">Bank: ${escapeHtml(bankName)}</p>
          ${accountNumber ? `<p class="font-mono text-slate-700">A/C: ${escapeHtml(accountNumber)}</p>` : ''}
          ${ifsc ? `<p class="font-mono text-slate-700">IFSC: ${escapeHtml(ifsc)}</p>` : ''}
          ${upiId ? `<p class="font-mono text-blue-700 font-bold">UPI: ${escapeHtml(upiId)}</p>` : ''}
        </div>
      </div>

      <!-- Line Items Table -->
      <div class="overflow-x-auto rounded-xl border border-slate-200">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-900 text-white font-mono text-[10px] uppercase">
            <tr>
              <th class="py-2.5 px-3 w-8 text-center">#</th>
              <th class="py-2.5 px-3">Description</th>
              <th class="py-2.5 px-3 text-right w-24">Rate (₹)</th>
              <th class="py-2.5 px-3 text-center w-14">Qty</th>
              <th class="py-2.5 px-3 text-right w-24">Total (₹)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${invoiceItems.map((it, idx) => `
              <tr class="${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}">
                <td class="py-2.5 px-3 text-center font-mono text-slate-400">${idx + 1}</td>
                <td class="py-2.5 px-3">
                  <div class="font-bold text-slate-900">${escapeHtml(it.name)}</div>
                  ${it.description ? `<div class="text-[11px] text-slate-500">${escapeHtml(it.description)}</div>` : ''}
                </td>
                <td class="py-2.5 px-3 text-right font-mono">₹${Number(it.cost).toLocaleString('en-IN')}</td>
                <td class="py-2.5 px-3 text-center font-mono">${it.quantity || 1}</td>
                <td class="py-2.5 px-3 text-right font-mono font-bold text-slate-900">₹${Number(it.total).toLocaleString('en-IN')}</td>
              </tr>
            `).join('')}
            ${invoiceItems.length === 0 ? `<tr><td colspan="5" class="py-4 text-center text-slate-400">No items in invoice.</td></tr>` : ''}
          </tbody>
        </table>
      </div>

      <!-- Financials -->
      <div class="flex flex-col items-end space-y-1.5 pt-2">
        <div class="flex justify-between w-64 text-slate-600">
          <span>Subtotal:</span>
          <span class="font-mono font-bold text-slate-800">₹${subtotal.toLocaleString('en-IN')}</span>
        </div>
        ${discount > 0 ? `
          <div class="flex justify-between w-64 text-emerald-700">
            <span>Discount:</span>
            <span class="font-mono font-bold">- ₹${discount.toLocaleString('en-IN')}</span>
          </div>
        ` : ''}
        ${taxRate > 0 ? `
          <div class="flex justify-between w-64 text-slate-600">
            <span>GST (${taxRate}%):</span>
            <span class="font-mono font-bold">+ ₹${taxAmount.toLocaleString('en-IN')}</span>
          </div>
        ` : ''}
        <div class="flex justify-between w-64 py-2 px-3 bg-slate-900 text-white rounded-xl text-sm font-bold mt-1">
          <span>Grand Total:</span>
          <span class="font-mono text-yellow-400">₹${total.toLocaleString('en-IN')}</span>
        </div>
        <p class="text-[11px] text-slate-500 italic pt-1">${words}</p>
      </div>

      ${notes ? `
        <div class="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-600 border border-slate-200">
          <strong>Notes:</strong> ${escapeHtml(notes)}
        </div>
      ` : ''}
    </div>
  `;

  const modal = document.getElementById('previewInvoiceModal');
  if (modal) modal.classList.remove('hidden');
}

function closePreviewInvoiceModal() {
  const modal = document.getElementById('previewInvoiceModal');
  if (modal) modal.classList.add('hidden');
}

function printCurrentInvoicePreview() {
  const content = document.getElementById('invoicePreviewContent');
  if (!content) return;
  const printWindow = window.open('', '_blank', 'width=800,height=900');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Invoice Print</title>
        <base href="${window.location.origin}/">
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          @page { size: A4; margin: 15mm; }
          body { font-family: sans-serif; background: #fff; color: #111; padding: 20px; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        </style>
      </head>
      <body>
        ${content.innerHTML}
        <script>
          function triggerPrint() {
            const images = Array.from(document.images);
            Promise.all(images.map(img => {
              if (img.complete) return Promise.resolve();
              return new Promise(resolve => {
                img.onload = img.onerror = resolve;
              });
            })).then(() => {
              setTimeout(() => {
                window.print();
              }, 250);
            });
          }
          window.addEventListener('load', triggerPrint);
          if (document.readyState === 'complete') triggerPrint();
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}

// ----------------------------------------------------
// Agreement Generator Functionality
// ----------------------------------------------------
function filterAgreementFeatures(term) {
  const query = (term || '').toLowerCase().trim();
  const items = document.querySelectorAll('#agreementFeaturesList .feature-agreement-item');
  items.forEach(el => {
    const name = el.getAttribute('data-name') || '';
    const desc = el.getAttribute('data-desc') || '';
    const cat = el.getAttribute('data-category') || '';
    if (!query || name.includes(query) || desc.includes(query) || cat.includes(query)) {
      el.style.display = 'flex';
    } else {
      el.style.display = 'none';
    }
  });
}

function toggleAgreementFeature(featId, isChecked) {
  const feat = featuresCatalog.find(f => f.id === featId);
  if (!feat) return;

  if (isChecked) {
    if (!agreementFeatures.some(f => f.id === featId)) {
      agreementFeatures.push({
        id: featId,
        name: feat.name,
        description: feat.description || '',
        cost: Number(feat.cost) || 0
      });
    }
  } else {
    agreementFeatures = agreementFeatures.filter(f => f.id !== featId);
  }

  recalculateAgreementTotals();
}

function recalculateAgreementTotals() {
  const totalCost = agreementFeatures.reduce((acc, f) => acc + (Number(f.cost) || 0), 0);
  const m1 = Math.round(totalCost * 0.40);
  const m2 = Math.round(totalCost * 0.40);
  const m3 = totalCost - m1 - m2;

  // Labels
  const lblCount = document.getElementById('selectedAgreementCount');
  if (lblCount) lblCount.textContent = agreementFeatures.length + ' items';

  const lblTotal = document.getElementById('lbl_agr_totalValuation');
  if (lblTotal) lblTotal.textContent = '₹' + totalCost.toLocaleString('en-IN');

  const lblMilestones = document.getElementById('lbl_agr_milestones_total');
  if (lblMilestones) lblMilestones.textContent = 'Total Value: ₹' + totalCost.toLocaleString('en-IN');

  const lblM1 = document.getElementById('lbl_agr_m1');
  if (lblM1) lblM1.textContent = '₹' + m1.toLocaleString('en-IN');

  const lblM2 = document.getElementById('lbl_agr_m2');
  if (lblM2) lblM2.textContent = '₹' + m2.toLocaleString('en-IN');

  const lblM3 = document.getElementById('lbl_agr_m3');
  if (lblM3) lblM3.textContent = '₹' + m3.toLocaleString('en-IN');

  // Sync Hidden Fields
  const hiddenFeats = document.getElementById('agr_features_json');
  if (hiddenFeats) hiddenFeats.value = JSON.stringify(agreementFeatures);

  const hiddenTotal = document.getElementById('agr_totalCost_hidden');
  if (hiddenTotal) hiddenTotal.value = totalCost;
}

function resetAgreementForm() {
  if (!confirm('Clear all inputs and create a fresh agreement?')) return;
  agreementFeatures = [];
  document.querySelectorAll('#agreementFeaturesList input[type="checkbox"]').forEach(c => c.checked = false);
  const num = document.getElementById('agr_number');
  if (num) num.value = 'WSC-AGR-' + Date.now().toString().slice(-6);
  const clientName = document.getElementById('agr_clientName');
  if (clientName) clientName.value = '';
  const clientComp = document.getElementById('agr_clientCompany');
  if (clientComp) clientComp.value = '';
  const clientEmail = document.getElementById('agr_clientEmail');
  if (clientEmail) clientEmail.value = '';
  const clientPhone = document.getElementById('agr_clientPhone');
  if (clientPhone) clientPhone.value = '';
  const clientAddr = document.getElementById('agr_clientAddress');
  if (clientAddr) clientAddr.value = '';
  recalculateAgreementTotals();
}

function previewAgreementModal() {
  const agreementNumber = document.getElementById('agr_number')?.value || 'DRAFT-AGREEMENT';
  const agreementDate = document.getElementById('agr_date')?.value || '';
  const effectiveDate = document.getElementById('agr_effectiveDate')?.value || '';
  const projectTitle = document.getElementById('agr_projectTitle')?.value || 'Software Development';
  const clientName = document.getElementById('agr_clientName')?.value || 'Client Signatory';
  const clientTitle = document.getElementById('agr_clientTitle')?.value || 'Authorized Representative';
  const clientCompany = document.getElementById('agr_clientCompany')?.value || 'Client Organization';
  const timeline = document.getElementById('agr_timeline')?.value || '4 - 6 Weeks';
  const warranty = document.getElementById('agr_warrantyPeriod')?.value || '30 Days';

  const totalCost = agreementFeatures.reduce((acc, f) => acc + (f.cost || 0), 0);
  const m1 = Math.round(totalCost * 0.40);
  const m2 = Math.round(totalCost * 0.40);
  const m3 = totalCost - m1 - m2;

  const container = document.getElementById('agreementPreviewContent');
  if (!container) return;

  container.innerHTML = `
    <div class="space-y-6 text-slate-800 text-xs leading-relaxed">
      
      <!-- Top Title -->
      <div class="flex items-center justify-between border-b-2 border-slate-900 pb-4">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-xl bg-white p-1.5 shadow-md border border-blue-400/40 flex items-center justify-center shrink-0">
            <img src="/images/logo-emblem.png" alt="WebSolverCafe Logo" class="w-full h-full object-contain" />
          </div>
          <div>
            <h2 class="text-xl font-black text-slate-900 font-heading flex items-center">
              WEBSOLVER<span class="text-blue-600">CAFE</span>
            </h2>
            <p class="text-[11px] font-mono text-blue-600 font-bold uppercase">Software Development Agreement</p>
          </div>
        </div>
        <div class="text-right font-mono text-[11px]">
          <p class="font-bold text-slate-900">${escapeHtml(agreementNumber)}</p>
          <p class="text-slate-500">Date: ${agreementDate}</p>
        </div>
      </div>

      <!-- Project Objective -->
      <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
        <p class="text-sm font-bold text-slate-900">Project: ${escapeHtml(projectTitle)}</p>
        <p class="text-slate-600 mt-1">Between <strong>WebSolverCafe</strong> and <strong>${escapeHtml(clientName)} (${escapeHtml(clientTitle)}), ${escapeHtml(clientCompany)}</strong>.</p>
        <p class="text-[11px] text-slate-500 mt-0.5">Effective Date: ${effectiveDate} | Timeline: ${timeline} | Warranty: ${warranty}</p>
      </div>

      <!-- Scope Deliverables -->
      <div class="space-y-2">
        <h4 class="font-bold text-slate-900 uppercase text-xs">1. Scope of Work &amp; Functional Deliverables</h4>
        <div class="overflow-x-auto rounded-xl border border-slate-200">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-900 text-white font-mono text-[10px] uppercase">
              <tr>
                <th class="py-2 px-3 w-8 text-center">#</th>
                <th class="py-2 px-3">Module</th>
                <th class="py-2 px-3">Description</th>
                <th class="py-2 px-3 text-right w-24">Valuation (₹)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${agreementFeatures.map((f, idx) => `
                <tr class="${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}">
                  <td class="py-2.5 px-3 text-center font-mono text-slate-400">${idx + 1}</td>
                  <td class="py-2.5 px-3 font-bold text-slate-900">${escapeHtml(f.name)}</td>
                  <td class="py-2.5 px-3 text-slate-600 text-[11px]">${escapeHtml(f.description)}</td>
                  <td class="py-2.5 px-3 text-right font-mono font-semibold">₹${Number(f.cost).toLocaleString('en-IN')}</td>
                </tr>
              `).join('')}
              ${agreementFeatures.length === 0 ? `<tr><td colspan="4" class="py-4 text-center text-slate-400">No specific features selected.</td></tr>` : ''}
            </tbody>
            <tfoot class="bg-slate-50 font-bold border-t border-slate-200">
              <tr>
                <td colspan="3" class="py-2 px-3 text-right uppercase font-mono">Total Project Valuation:</td>
                <td class="py-2 px-3 text-right font-mono text-blue-700 text-sm">₹${totalCost.toLocaleString('en-IN')}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <!-- Milestones -->
      <div class="space-y-2">
        <h4 class="font-bold text-slate-900 uppercase text-xs">2. Milestones &amp; Commercial Payment Terms</h4>
        <div class="grid grid-cols-3 gap-3">
          <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span class="font-bold text-blue-800">40% Kickoff Advance:</span>
            <p class="text-sm font-mono font-bold text-slate-900 mt-0.5">₹${m1.toLocaleString('en-IN')}</p>
          </div>
          <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span class="font-bold text-amber-800">40% Staging Demo:</span>
            <p class="text-sm font-mono font-bold text-slate-900 mt-0.5">₹${m2.toLocaleString('en-IN')}</p>
          </div>
          <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span class="font-bold text-emerald-800">20% Final Handover:</span>
            <p class="text-sm font-mono font-bold text-slate-900 mt-0.5">₹${m3.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>

      <!-- Signatures Preview -->
      <div class="pt-6 border-t-2 border-slate-900 grid grid-cols-2 gap-8">
        <div>
          <span class="text-[10px] font-bold font-mono text-slate-400 uppercase">FOR WEBSOLVERCAFE</span>
          <p class="font-bold text-slate-900">WebSolverCafe Technologies</p>
          <div class="h-8 border-b border-dashed border-slate-300 mt-2"></div>
          <p class="text-[10px] text-slate-500 mt-1">Authorized Signatory</p>
        </div>

        <div>
          <span class="text-[10px] font-bold font-mono text-slate-400 uppercase">FOR CLIENT</span>
          <p class="font-bold text-slate-900">${escapeHtml(clientCompany || clientName)}</p>
          <div class="h-8 border-b border-dashed border-slate-300 mt-2"></div>
          <p class="text-[10px] text-slate-500 mt-1">${escapeHtml(clientName)} (${escapeHtml(clientTitle)})</p>
        </div>
      </div>

    </div>
  `;

  const modal = document.getElementById('previewAgreementModal');
  if (modal) modal.classList.remove('hidden');
}

function closePreviewAgreementModal() {
  const modal = document.getElementById('previewAgreementModal');
  if (modal) modal.classList.add('hidden');
}

function printCurrentAgreementPreview() {
  const content = document.getElementById('agreementPreviewContent');
  if (!content) return;
  const printWindow = window.open('', '_blank', 'width=800,height=900');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Agreement Contract Print</title>
        <base href="${window.location.origin}/">
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          @page { size: A4; margin: 15mm; }
          body { font-family: sans-serif; background: #fff; color: #111; padding: 25px; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        </style>
      </head>
      <body>
        ${content.innerHTML}
        <script>
          function triggerPrint() {
            const images = Array.from(document.images);
            Promise.all(images.map(img => {
              if (img.complete) return Promise.resolve();
              return new Promise(resolve => {
                img.onload = img.onerror = resolve;
              });
            })).then(() => {
              setTimeout(() => {
                window.print();
              }, 250);
            });
          }
          window.addEventListener('load', triggerPrint);
          if (document.readyState === 'complete') triggerPrint();
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}

// ----------------------------------------------------
// Proposal Generator Functionality
// ----------------------------------------------------
function filterProposalFeatures(term) {
  const query = (term || '').toLowerCase().trim();
  const items = document.querySelectorAll('#proposalFeaturesList .feature-proposal-item');
  items.forEach(el => {
    const name = el.getAttribute('data-name') || '';
    const desc = el.getAttribute('data-desc') || '';
    const cat = el.getAttribute('data-category') || '';
    if (!query || name.includes(query) || desc.includes(query) || cat.includes(query)) {
      el.style.display = 'flex';
    } else {
      el.style.display = 'none';
    }
  });
}

function toggleProposalFeature(featId, isChecked) {
  const feat = featuresCatalog.find(f => f.id === featId);
  if (!feat) return;

  if (isChecked) {
    if (!proposalFeatures.some(f => f.id === featId)) {
      proposalFeatures.push({
        id: featId,
        name: feat.name,
        description: feat.description || '',
        cost: Number(feat.cost) || 0
      });
    }
  } else {
    proposalFeatures = proposalFeatures.filter(f => f.id !== featId);
  }

  recalculateProposalTotals();
}

function recalculateProposalTotals() {
  const subtotal = proposalFeatures.reduce((acc, f) => acc + (Number(f.cost) || 0), 0);
  const discountInput = document.getElementById('prop_discount');
  const discount = Math.max(0, Number(discountInput?.value) || 0);
  const totalCost = Math.max(0, subtotal - discount);
  const words = numberToWordsINR(totalCost);

  // Labels
  const lblCount = document.getElementById('selectedProposalCount');
  if (lblCount) lblCount.textContent = proposalFeatures.length + ' items';

  const lblSubtotal = document.getElementById('lbl_prop_subtotal');
  if (lblSubtotal) lblSubtotal.textContent = '₹' + subtotal.toLocaleString('en-IN');

  const lblSubtotalCalc = document.getElementById('lbl_prop_subtotal_calc');
  if (lblSubtotalCalc) lblSubtotalCalc.textContent = '₹' + subtotal.toLocaleString('en-IN');

  const lblTotal = document.getElementById('lbl_prop_totalCost');
  if (lblTotal) lblTotal.textContent = '₹' + totalCost.toLocaleString('en-IN');

  const lblWords = document.getElementById('lbl_prop_words');
  if (lblWords) lblWords.textContent = words;

  // Sync Hidden Fields
  const hiddenFeats = document.getElementById('prop_features_json');
  if (hiddenFeats) hiddenFeats.value = JSON.stringify(proposalFeatures);

  const hiddenSubtotal = document.getElementById('prop_subtotal_hidden');
  if (hiddenSubtotal) hiddenSubtotal.value = subtotal;

  const hiddenTotal = document.getElementById('prop_totalCost_hidden');
  if (hiddenTotal) hiddenTotal.value = totalCost;
}

function resetProposalForm() {
  if (!confirm('Clear all inputs and create a fresh proposal?')) return;
  proposalFeatures = [];
  document.querySelectorAll('#proposalFeaturesList input[type="checkbox"]').forEach(c => c.checked = false);
  const num = document.getElementById('prop_number');
  if (num) num.value = 'WSC-PROP-' + Date.now().toString().slice(-6);
  const clientName = document.getElementById('prop_clientName');
  if (clientName) clientName.value = '';
  const clientComp = document.getElementById('prop_clientCompany');
  if (clientComp) clientComp.value = '';
  const clientEmail = document.getElementById('prop_clientEmail');
  if (clientEmail) clientEmail.value = '';
  const clientPhone = document.getElementById('prop_clientPhone');
  if (clientPhone) clientPhone.value = '';
  const clientAddr = document.getElementById('prop_clientAddress');
  if (clientAddr) clientAddr.value = '';
  const disc = document.getElementById('prop_discount');
  if (disc) disc.value = '0';
  recalculateProposalTotals();
}

function previewProposalModal() {
  const proposalNumber = document.getElementById('prop_number')?.value || 'DRAFT-PROPOSAL';
  const proposalDate = document.getElementById('prop_date')?.value || '';
  const validUntil = document.getElementById('prop_validUntil')?.value || '';
  const projectTitle = document.getElementById('prop_projectTitle')?.value || 'Digital Solution';
  const clientName = document.getElementById('prop_clientName')?.value || 'Valued Client';
  const clientTitle = document.getElementById('prop_clientTitle')?.value || 'Decision Maker';
  const clientCompany = document.getElementById('prop_clientCompany')?.value || '';
  const techStack = document.getElementById('prop_techStack')?.value || '';
  const timeline = document.getElementById('prop_timeline')?.value || '4 - 6 Weeks';
  const executiveSummary = document.getElementById('prop_executiveSummary')?.value || '';
  const proposedSolution = document.getElementById('prop_proposedSolution')?.value || '';
  const paymentTerms = document.getElementById('prop_paymentTerms')?.value || '';

  const subtotal = proposalFeatures.reduce((acc, f) => acc + (f.cost || 0), 0);
  const discount = Math.max(0, Number(document.getElementById('prop_discount')?.value) || 0);
  const totalCost = Math.max(0, subtotal - discount);
  const words = numberToWordsINR(totalCost);

  const container = document.getElementById('proposalPreviewContent');
  if (!container) return;

  container.innerHTML = `
    <div class="space-y-6 text-slate-800 text-xs leading-relaxed">
      
      <!-- Top Title -->
      <div class="flex items-center justify-between border-b-2 border-slate-900 pb-4">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-xl bg-white p-1.5 shadow-md border border-blue-400/40 flex items-center justify-center shrink-0">
            <img src="/images/logo-emblem.png" alt="WebSolverCafe Logo" class="w-full h-full object-contain" />
          </div>
          <div>
            <h2 class="text-xl font-black text-slate-900 font-heading flex items-center">
              WEBSOLVER<span class="text-blue-600">CAFE</span>
            </h2>
            <p class="text-[11px] font-mono text-blue-600 font-bold uppercase">Business &amp; Technical Proposal</p>
          </div>
        </div>
        <div class="text-right font-mono text-[11px]">
          <p class="font-bold text-slate-900">${escapeHtml(proposalNumber)}</p>
          <p class="text-slate-500">Date: ${proposalDate} ${validUntil ? ' | Valid Until: ' + validUntil : ''}</p>
        </div>
      </div>

      <!-- Project Objective Box -->
      <div class="p-4 rounded-xl bg-gradient-to-r from-slate-900 to-blue-950 text-white space-y-1">
        <span class="text-[10px] font-mono uppercase tracking-wider text-sky-300 font-bold">PROJECT SOLUTION PROPOSAL</span>
        <h3 class="text-base font-bold text-white">${escapeHtml(projectTitle)}</h3>
        <p class="text-[11px] text-slate-300">Prepared for: <strong>${escapeHtml(clientName)} (${escapeHtml(clientTitle)}), ${escapeHtml(clientCompany)}</strong></p>
      </div>

      ${executiveSummary ? `
        <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
          <strong class="text-slate-900 block font-heading uppercase text-[11px]">1. Executive Summary &amp; Goals</strong>
          <p class="text-slate-600 text-[11px]">${escapeHtml(executiveSummary)}</p>
        </div>
      ` : ''}

      ${proposedSolution ? `
        <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
          <strong class="text-slate-900 block font-heading uppercase text-[11px]">2. Proposed Architecture &amp; Solution</strong>
          <p class="text-slate-600 text-[11px]">${escapeHtml(proposedSolution)}</p>
        </div>
      ` : ''}

      ${techStack ? `
        <div class="p-3 bg-blue-50/60 rounded-xl border border-blue-100 text-[11px]">
          <strong class="text-blue-950">Recommended Tech Stack:</strong> <span class="font-mono text-blue-800">${escapeHtml(techStack)}</span>
        </div>
      ` : ''}

      <!-- Scope Table -->
      <div class="space-y-2">
        <h4 class="font-bold text-slate-900 uppercase text-xs">3. Proposed Scope of Work &amp; Module Valuation</h4>
        <div class="overflow-x-auto rounded-xl border border-slate-200">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-900 text-white font-mono text-[10px] uppercase">
              <tr>
                <th class="py-2 px-3 w-8 text-center">#</th>
                <th class="py-2 px-3">Module</th>
                <th class="py-2 px-3">Deliverable Description</th>
                <th class="py-2 px-3 text-right w-24">Valuation (₹)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${proposalFeatures.map((f, idx) => `
                <tr class="${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}">
                  <td class="py-2.5 px-3 text-center font-mono text-slate-400">${idx + 1}</td>
                  <td class="py-2.5 px-3 font-bold text-slate-900">${escapeHtml(f.name)}</td>
                  <td class="py-2.5 px-3 text-slate-600 text-[11px]">${escapeHtml(f.description)}</td>
                  <td class="py-2.5 px-3 text-right font-mono font-semibold">₹${Number(f.cost).toLocaleString('en-IN')}</td>
                </tr>
              `).join('')}
              ${proposalFeatures.length === 0 ? `<tr><td colspan="4" class="py-4 text-center text-slate-400">Custom end-to-end digital engineering package.</td></tr>` : ''}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Financials -->
      <div class="p-4 rounded-xl bg-slate-900 text-white space-y-2 flex flex-col items-end">
        <div class="flex justify-between w-64 text-slate-300 text-xs">
          <span>Module Valuation Subtotal:</span>
          <span class="font-mono font-bold">₹${subtotal.toLocaleString('en-IN')}</span>
        </div>
        ${discount > 0 ? `
          <div class="flex justify-between w-64 text-emerald-400 text-xs">
            <span>Special Package Discount:</span>
            <span class="font-mono font-bold">- ₹${discount.toLocaleString('en-IN')}</span>
          </div>
        ` : ''}
        <div class="flex justify-between w-64 py-2 px-3 bg-slate-800 rounded-xl text-sm font-bold mt-1">
          <span>Total Project Investment:</span>
          <span class="font-mono text-yellow-400">₹${totalCost.toLocaleString('en-IN')}</span>
        </div>
        <p class="text-[10px] text-slate-400 italic">${words}</p>
      </div>

      <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600">
        <p><strong>Timeline:</strong> ${escapeHtml(timeline)}</p>
        <p><strong>Milestone Terms:</strong> ${escapeHtml(paymentTerms)}</p>
      </div>
    </div>
  `;

  const modal = document.getElementById('previewProposalModal');
  if (modal) modal.classList.remove('hidden');
}

function closePreviewProposalModal() {
  const modal = document.getElementById('previewProposalModal');
  if (modal) modal.classList.add('hidden');
}

function printCurrentProposalPreview() {
  const content = document.getElementById('proposalPreviewContent');
  if (!content) return;
  const printWindow = window.open('', '_blank', 'width=800,height=900');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Project Proposal Print</title>
        <base href="${window.location.origin}/">
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          @page { size: A4; margin: 15mm; }
          body { font-family: sans-serif; background: #fff; color: #111; padding: 25px; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        </style>
      </head>
      <body>
        ${content.innerHTML}
        <script>
          function triggerPrint() {
            const images = Array.from(document.images);
            Promise.all(images.map(img => {
              if (img.complete) return Promise.resolve();
              return new Promise(resolve => {
                img.onload = img.onerror = resolve;
              });
            })).then(() => {
              setTimeout(() => {
                window.print();
              }, 250);
            });
          }
          window.addEventListener('load', triggerPrint);
          if (document.readyState === 'complete') triggerPrint();
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}

// Utility: HTML Escaping
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Initialize on DOMContentLoaded
document.addEventListener('DOMContentLoaded', function() {
  initAdminTools();

  // Escape closes modals
  window.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      closeAddFeatureModal();
      closeEditFeatureModal();
      closePreviewInvoiceModal();
      closePreviewAgreementModal();
      closePreviewProposalModal();
    }
  });

  // Backdrop click dismisses modals
  ['addFeatureModal', 'editFeatureModal', 'previewInvoiceModal', 'previewAgreementModal', 'previewProposalModal'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', function(e) {
        if (e.target === this) {
          this.classList.add('hidden');
        }
      });
    }
  });
});

