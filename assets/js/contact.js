/* Ziprion Tech — contact page: pre-select, file check and form submission (Web3Forms). */
(function () {
  'use strict';
  var form = document.getElementById('contactForm');
  if (!form) return;
  var select = document.getElementById('service');
  var btn = document.getElementById('submitBtn');
  var msgBox = document.getElementById('formMsg');
  var fileInput = document.getElementById('docUpload');
  var fileError = document.getElementById('fileError');

  // Pre-select the service or package passed in the link:
  //   contact.html?service=plc-scada    contact.html?package=Business%20Website%20(Small%20/%20Starter)
  (function preselect() {
    if (!select) return;
    var params = new URLSearchParams(location.search);
    var slug = params.get('service');
    var pkg = params.get('package');
    var opt = null;
    if (slug) opt = select.querySelector('option[data-slug="' + CSS.escape(slug) + '"]');
    if (!opt && pkg) opt = Array.prototype.find.call(select.options, function (o) { return o.value === pkg; });
    if (opt) {
      select.value = opt.value;
      form.classList.add('plan-pulse');
      setTimeout(function () { form.classList.remove('plan-pulse'); }, 1200);
    }
  })();

  // Attachment check: max 10 MB and only document types.
  // A rejected file is removed and an error shown — the form itself stays sendable.
  var MAX = 10 * 1024 * 1024;
  var OK_EXT = /\.(pdf|docx?|xlsx?|pptx?)$/i;
  function showFileError(text) {
    fileError.textContent = text;
    fileError.style.display = 'block';
  }
  if (fileInput) {
    fileInput.addEventListener('change', function () {
      fileError.style.display = 'none';
      var f = fileInput.files && fileInput.files[0];
      if (!f) return;
      if (!OK_EXT.test(f.name)) {
        fileInput.value = '';
        showFileError('Please attach a PDF, Word, Excel or PowerPoint file.');
      } else if (f.size > MAX) {
        fileInput.value = '';
        showFileError('This file is larger than 10MB. Please choose a smaller file, or send without an attachment.');
      }
    });
  }

  function show(text, ok) {
    msgBox.className = 'form-msg show ' + (ok ? 'msg-success' : 'msg-error');
    msgBox.textContent = text;
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (btn.disabled) return; // prevent double submits
    btn.disabled = true;
    btn.textContent = 'Sending...';
    msgBox.className = 'form-msg';
    msgBox.textContent = '';
    try {
      var res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } });
      var json = await res.json();
      if (res.status === 200 && json.success) {
        form.reset();
        show('✓ Thank you! Your message has been sent. We will get back to you within one business day.', true);
        btn.textContent = 'Sent ✓';
        setTimeout(function () { msgBox.classList.remove('show'); btn.textContent = 'Send Message'; btn.disabled = false; }, 6000);
        return;
      }
      console.error('Form submission error:', json);
      show('Sorry, your message could not be sent (' + (json.message || 'unknown error') + '). Please email us at hello@semanticreworks.com or message us on WhatsApp.', false);
    } catch (err) {
      console.error('Form network error:', err);
      show('Sorry, we could not send your message. Please check your internet connection, or email us at hello@semanticreworks.com.', false);
    }
    btn.textContent = 'Send Message';
    btn.disabled = false;
  });
})();
