(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const money = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
  const number = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : NaN;
  };
  const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const toolInfo = {
    gst: ["STANDARD CALCULATION", "GST Calculator", "Add GST to a taxable amount and see the tax breakdown.", "Taxable amount (₹)", "Taxable amount", "Including GST"],
    inclusive: ["GST-INCLUSIVE VALUE", "GST Inclusive Calculator", "Find the taxable value inside a price that already includes GST.", "Amount including GST (₹)", "Amount including GST", "GST already included"],
    exclusive: ["GST-EXCLUSIVE VALUE", "GST Exclusive Calculator", "Add GST to a base amount to calculate the final price.", "Taxable amount (₹)", "Taxable amount", "GST added"],
    cgst: ["CENTRAL GST", "CGST Calculator", "Calculate the CGST component for an intra-state supply.", "Taxable amount (₹)", "Taxable amount", "CGST + SGST added"],
    sgst: ["STATE GST", "SGST Calculator", "Calculate the SGST component for an intra-state supply.", "Taxable amount (₹)", "Taxable amount", "CGST + SGST added"],
    igst: ["INTEGRATED GST", "IGST Calculator", "Calculate IGST on a taxable amount for an inter-state calculation.", "Taxable amount (₹)", "Taxable amount", "IGST added"],
    reverse: ["REVERSE CALCULATION", "Reverse GST Calculator", "Back-calculate the taxable value and GST from a GST-inclusive total.", "Amount including GST (₹)", "Amount including GST", "GST included in total"]
  };
  let activeTool = "gst";
  let lastSummary = "";
  let lastResult = { taxable: 10000, gst: 1800, cgst: 900, sgst: 900, igst: 0, total: 11800, rate: 18 };

  function selectedRate() {
    const chosen = $("rate").value;
    const rate = chosen === "custom" ? number($("customRate").value) : number(chosen);
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) throw new Error("Enter a GST rate between 0% and 100%.");
    return rate;
  }
  function validateAmount() {
    const amount = number($("amount").value);
    if (!Number.isFinite(amount) || amount < 0) throw new Error("Enter a valid amount of ₹0 or more.");
    return amount;
  }
  function taxParts(taxable, rate, type) {
    const gst = round2(taxable * rate / 100);
    return {
      taxable: round2(taxable), gst,
      cgst: type === "intra" ? round2(gst / 2) : 0,
      sgst: type === "intra" ? round2(gst - round2(gst / 2)) : 0,
      igst: type === "inter" ? gst : 0,
      total: round2(taxable + gst), rate
    };
  }
  function renderResult(result, label, caption) {
    lastResult = result;
    $("totalLabel").textContent = label || "Final amount";
    $("finalAmount").textContent = money(result.total);
    $("totalCaption").textContent = caption || "Including GST";
    $("taxableResult").textContent = money(result.taxable);
    $("gstResult").textContent = money(result.gst);
    $("cgstResult").textContent = money(result.cgst);
    $("sgstResult").textContent = money(result.sgst);
    $("igstResult").textContent = money(result.igst);
    $("rateResult").textContent = `${Number(result.rate.toFixed(4))}%`;
    $("results").classList.remove("hidden");
    $("copyMessage").textContent = "";
    lastSummary = [
      "GSTCalc India – Calculation summary",
      `Taxable amount: ${money(result.taxable)}`,
      `GST rate: ${Number(result.rate.toFixed(4))}%`,
      `GST amount: ${money(result.gst)}`,
      `CGST: ${money(result.cgst)}`,
      `SGST: ${money(result.sgst)}`,
      `IGST: ${money(result.igst)}`,
      `Final amount: ${money(result.total)}`
    ].join("\n");
    $("results").querySelector(".result-status").textContent = "Calculation complete";
  }
  function calculate() {
    try {
      const amount = validateAmount();
      const rate = selectedRate();
      const type = $("taxType").value;
      let result, label = "Final amount", caption = "Including GST";
      if (activeTool === "inclusive" || activeTool === "reverse") {
        const taxable = amount / (1 + rate / 100);
        result = taxParts(taxable, rate, type);
        result.total = round2(amount);
        label = "Amount received";
        caption = "GST included in entered amount";
      } else {
        result = taxParts(amount, rate, type);
      }
      if (activeTool === "cgst") {
        result = taxParts(amount, rate, "intra");
      } else if (activeTool === "sgst") {
        result = taxParts(amount, rate, "intra");
      } else if (activeTool === "igst") {
        result = taxParts(amount, rate, "inter");
      }
      renderResult(result, label, caption);
    } catch (err) {
      alert(err.message);
    }
  }
  function setTool(tool) {
    activeTool = tool;
    document.querySelectorAll(".tool-link").forEach(b => b.classList.toggle("active", b.dataset.tool === tool));
    const invoice = tool === "invoice";
    $("singleCalculator").classList.toggle("hidden", invoice);
    $("invoiceCalculator").classList.toggle("hidden", !invoice);
    $("taxTypeField").classList.toggle("hidden", tool === "cgst" || tool === "sgst" || tool === "igst");
    if (toolInfo[tool]) {
      const [eyebrow, title, desc, amountLabel] = toolInfo[tool];
      $("toolEyebrow").textContent = eyebrow;
      $("toolTitle").textContent = title;
      $("toolDescription").textContent = desc;
      $("amountLabel").textContent = amountLabel;
      $("totalLabel").textContent = tool === "inclusive" || tool === "reverse" ? "Amount received" : "Final amount";
    } else {
      $("toolEyebrow").textContent = "MULTI-ITEM BILLING";
      $("toolTitle").textContent = "GST Invoice Calculator";
      $("toolDescription").textContent = "Add line items and calculate a consolidated GST breakdown.";
    }
    $("results").classList.toggle("hidden", invoice);
    if (invoice) calculateInvoice();
    else calculate();
  }
  function addInvoiceRow(desc = "", qty = 1, price = 1000, rate = 18) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><input class="item-desc" type="text" maxlength="80" placeholder="Product / service" aria-label="Item description"></td>
      <td><input class="item-qty" type="number" min="0" step="0.01" value="${qty}" aria-label="Quantity"></td>
      <td><input class="item-price" type="number" min="0" step="0.01" value="${price}" aria-label="Rate"></td>
      <td><select class="item-rate" aria-label="GST rate"><option value="5">5%</option><option value="12">12%</option><option value="18">18%</option><option value="28">28%</option><option value="custom">Custom</option></select><input class="item-custom hidden" type="number" min="0" max="100" step="0.01" value="18" aria-label="Custom GST rate"></td>
      <td><button class="remove-item" type="button" aria-label="Remove item">×</button></td>`;
    tr.querySelector(".item-desc").value = desc;
    tr.querySelector(".item-rate").value = [5,12,18,28].includes(Number(rate)) ? String(rate) : "custom";
    if (![5,12,18,28].includes(Number(rate))) { tr.querySelector(".item-custom").classList.remove("hidden"); tr.querySelector(".item-custom").value = rate; }
    tr.querySelector(".item-rate").addEventListener("change", e => tr.querySelector(".item-custom").classList.toggle("hidden", e.target.value !== "custom"));
    tr.querySelector(".remove-item").addEventListener("click", () => { tr.remove(); if (!$("invoiceRows").children.length) addInvoiceRow(); calculateInvoice(); });
    tr.querySelectorAll("input,select").forEach(el => el.addEventListener("input", calculateInvoice));
    $("invoiceRows").appendChild(tr);
  }
  function calculateInvoice() {
    try {
      let taxable = 0, gst = 0, cgst = 0, sgst = 0, igst = 0;
      const type = $("invoiceTaxType").value;
      const rows = [...$("invoiceRows").querySelectorAll("tr")];
      if (!rows.length) throw new Error("Add at least one invoice item.");
      for (const row of rows) {
        const qty = number(row.querySelector(".item-qty").value);
        const price = number(row.querySelector(".item-price").value);
        const selected = row.querySelector(".item-rate").value;
        const rate = selected === "custom" ? number(row.querySelector(".item-custom").value) : number(selected);
        if (![qty, price, rate].every(Number.isFinite) || qty < 0 || price < 0 || rate < 0 || rate > 100) throw new Error("Check each invoice item's quantity, rate and GST percentage.");
        const base = round2(qty * price);
        const itemTax = round2(base * rate / 100);
        taxable += base; gst += itemTax;
        if (type === "intra") { const itemCgst = round2(itemTax / 2); cgst += itemCgst; sgst += round2(itemTax - itemCgst); }
        else igst += itemTax;
      }
      taxable = round2(taxable); gst = round2(gst); cgst = round2(cgst); sgst = round2(sgst); igst = round2(igst);
      let total = round2(taxable + gst);
      if ($("rounding").value === "rupee") total = Math.round(total);
      const effectiveRate = taxable === 0 ? 0 : gst / taxable * 100;
      const result = { taxable, gst, cgst, sgst, igst, total, rate: effectiveRate };
      renderResult(result, "Invoice total", "Tax and total from entered line items");
      lastSummary = ["GSTCalc India – Invoice summary", `Taxable amount: ${money(taxable)}`, `GST amount: ${money(gst)}`, `CGST: ${money(cgst)}`, `SGST: ${money(sgst)}`, `IGST: ${money(igst)}`, `Invoice total: ${money(total)}`, `Effective GST rate: ${effectiveRate.toFixed(2)}%`].join("\n");
    } catch (err) {
      $("results").classList.add("hidden");
      if (err.message) $("toolDescription").textContent = err.message;
    }
  }

  document.querySelectorAll(".tool-link").forEach(b => b.addEventListener("click", () => setTool(b.dataset.tool)));
  $("calculateBtn").addEventListener("click", calculate);
  $("resetBtn").addEventListener("click", () => { $("amount").value = "10000"; $("rate").value = "18"; $("customRate").value = "18"; $("taxType").value = "intra"; $("customRateField").classList.add("hidden"); calculate(); });
  $("rate").addEventListener("change", () => { $("customRateField").classList.toggle("hidden", $("rate").value !== "custom"); calculate(); });
  ["amount","customRate","taxType"].forEach(id => $(id).addEventListener("input", calculate));
  $("copyBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      $("copyMessage").textContent = "Copied to clipboard.";
    } catch {
      const area = document.createElement("textarea"); area.value = lastSummary; document.body.appendChild(area); area.select();
      const ok = document.execCommand("copy"); area.remove();
      $("copyMessage").textContent = ok ? "Copied to clipboard." : "Copy unavailable in this browser.";
    }
  });
  $("addItemBtn").addEventListener("click", () => { addInvoiceRow("", 1, 1000, 18); calculateInvoice(); });
  $("invoiceCalculate").addEventListener("click", calculateInvoice);
  $("invoiceReset").addEventListener("click", () => { $("invoiceRows").innerHTML = ""; $("invoiceTaxType").value = "intra"; $("rounding").value = "paise"; addInvoiceRow("Item 1",1,1000,18); calculateInvoice(); });
  $("invoiceTaxType").addEventListener("change", calculateInvoice);
  $("rounding").addEventListener("change", calculateInvoice);
  $("menuToggle").addEventListener("click", () => {
    const open = $("mainNav").classList.toggle("open");
    $("menuToggle").setAttribute("aria-expanded", String(open));
  });
  $("mainNav").querySelectorAll("a").forEach(a => a.addEventListener("click", () => $("mainNav").classList.remove("open")));
  $("year").textContent = new Date().getFullYear();
  addInvoiceRow("Item 1", 1, 1000, 18);
  calculate();
})();