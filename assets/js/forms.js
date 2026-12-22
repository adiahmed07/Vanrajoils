(() => {
  'use strict';

  const { escapeHtml, apiRequest } = window.VanrajUI;

  function wireForm(formId, type) {
    const form = document.getElementById(formId);
    if (!form) return;

    const statusEl = form.querySelector('[data-form-status]');
    const prefillProduct = new URLSearchParams(location.search).get('product');
    if (prefillProduct && form.elements.namedItem('productInterest')) {
      form.elements.namedItem('productInterest').value = prefillProduct;
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();
      const phoneEl = form.elements.namedItem('phone');
      const phone = phoneEl.value.replace(/\D/g, '');
      phoneEl.value = phone;
      phoneEl.setCustomValidity(/^\d{10}$/.test(phone) ? '' : 'Enter a valid 10-digit mobile number.');
      if (!form.reportValidity()) return;

      const fd = new FormData(form);
      const payload = {
        type,
        name: String(fd.get('name') || '').trim(),
        phone,
        email: String(fd.get('email') || '').trim(),
        company: String(fd.get('company') || '').trim(),
        city: String(fd.get('city') || '').trim(),
        productInterest: String(fd.get('productInterest') || '').trim(),
        quantity: String(fd.get('quantity') || '').trim(),
        message: String(fd.get('message') || '').trim()
      };

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) { submitBtn.disabled = true; }

      let savedId = null;
      try {
        const { res, data } = await apiRequest('/api/enquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok && data.id) savedId = data.id;
      } catch {
        // Backend offline; WhatsApp still sends the real details directly.
      }

      const lines = [
        type === 'bulk' ? '*BULK / WHOLESALE ENQUIRY - VANRAJ OIL MILL*' : '*CONTACT ENQUIRY - VANRAJ OIL MILL*',
        ...(savedId ? [`*Ref ID:* ENQ-${savedId}`] : []),
        `*Name:* ${payload.name}`,
        `*Phone:* ${payload.phone}`,
        ...(payload.company ? [`*Business:* ${payload.company}`] : []),
        ...(payload.city ? [`*City:* ${payload.city}`] : []),
        ...(payload.email ? [`*Email:* ${payload.email}`] : []),
        ...(payload.productInterest ? [`*Oil / Pack:* ${payload.productInterest}`] : []),
        ...(payload.quantity ? [`*Estimated Quantity:* ${payload.quantity}`] : []),
        ...(payload.message ? [`*Message:* ${payload.message}`] : [])
      ];
      const waUrl = `https://wa.me/${window.VANRAJ_CONFIG?.whatsappPhone || '919824465086'}?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      if (statusEl) {
        statusEl.hidden = false;
        statusEl.className = 'alert alert-success';
        statusEl.innerHTML = savedId
          ? `<strong>Enquiry saved (Ref: ENQ-${escapeHtml(savedId)}) &amp; opened in WhatsApp.</strong> Tap Send in WhatsApp to message the mill directly.`
          : `<strong>Opened in WhatsApp with your details.</strong> Tap Send in WhatsApp to complete your message (server record unavailable offline).`;
      }
      if (submitBtn) { submitBtn.disabled = false; }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    wireForm('contactForm', 'contact');
    wireForm('bulkOrderForm', 'bulk');
  });
})();
