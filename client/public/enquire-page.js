(function () {
  'use strict';

  /* ── Helpers ── */

  function $(id) { return document.getElementById(id); }

  function val(id) {
    var el = $(id);
    return el ? el.value.trim() : '';
  }

  function setError(id, msg) {
    var el = $(id);
    if (el) el.textContent = msg;
  }

  function clearErrors() {
    ['eqNameErr','eqCompanyErr','eqEmailErr','eqRangeErr','eqNeedErr','eqGlobalErr']
      .forEach(function (id) { setError(id, ''); });
  }

  function formatDate(d) {
    var months = ['January','February','March','April','May','June',
                  'July','August','September','October','November','December'];
    return months[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  }

  function getContactMethod() {
    var checked = document.querySelector('input[name="contactMethod"]:checked');
    return checked ? checked.value : 'Email';
  }

  /* ── Radio pill styling ── */

  function initRadios() {
    var group = $('eqContactGroup');
    if (!group) return;
    var pills = group.querySelectorAll('.eq-radio-pill');
    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        pills.forEach(function (p) { p.classList.remove('selected'); });
        pill.classList.add('selected');
      });
    });
  }

  /* ── Brief generation ── */

  function pad(label, width) {
    while (label.length < width) label += ' ';
    return label;
  }

  function generateBrief(data, dateStr) {
    var sep = '\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500';
    var w = 20;
    return [
      'CLIENT BRIEF',
      'Generated ' + dateStr,
      '',
      sep,
      '',
      'CONTACT',
      pad('Name:', w)          + data.name,
      pad('Company:', w)       + data.company,
      pad('Email:', w)         + data.email,
      pad('Employee Range:', w) + data.range,
      pad('Contact via:', w)   + data.contactMethod,
      '',
      sep,
      '',
      'PROJECT',
      '',
      'Need:',
      data.need,
      '',
      'Current Tools:',
      data.tools || '(not specified)',
      '',
      pad('Timeline:', w) + (data.timeline || 'Not specified'),
      pad('Budget:', w)   + data.budget,
      '',
      sep,
      '',
      'Prepared for review by Oldowan Systems Inc.',
    ].join('\n');
  }

  /* ── Clipboard copy ── */

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    // Fallback for mobile Safari and older browsers
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try {
        document.execCommand('copy');
        document.body.removeChild(ta);
        resolve();
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });
  }

  /* ── Init ── */

  document.addEventListener('DOMContentLoaded', function () {
    initRadios();

    var form       = $('eqForm');
    var submitBtn  = $('eqSubmit');
    var formWrap   = $('eqFormWrap');
    var briefWrap  = $('eqBriefWrap');
    var briefCard  = $('eqBriefCard');
    var briefDate  = $('eqBriefDate');
    var copyBtn    = $('eqCopyBtn');
    var emailBtn   = $('eqEmailBtn');
    var copyConf   = $('eqCopyConfirm');
    var restartBtn = $('eqRestartBtn');

    var currentBrief = '';

    /* ── Form submit ── */
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();

      var hp = form.querySelector('[name="_hp"]');
      if (hp && hp.value) return; // Honeypot: bot detected, silently abort

      var name    = val('eqName');
      var company = val('eqCompany');
      var email   = val('eqEmail');
      var range   = val('eqRange');
      var need    = val('eqNeed');
      var valid   = true;

      if (!name)    { setError('eqNameErr',    'Name is required.');                         valid = false; }
      if (!company) { setError('eqCompanyErr', 'Company is required.');                      valid = false; }
      if (!email)   { setError('eqEmailErr',   'Email is required.');                        valid = false; }
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                      setError('eqEmailErr',   'Enter a valid email address.');               valid = false; }
      if (!range)   { setError('eqRangeErr',   'Please select an employee range.');          valid = false; }
      if (!need)    { setError('eqNeedErr',    'Please describe your project need.');        valid = false; }

      if (!valid) return;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Generating\u2026';

      var data = {
        name:          name,
        company:       company,
        email:         email,
        range:         range,
        need:          need,
        tools:         val('eqTools'),
        timeline:      val('eqTimeline'),
        budget:        val('eqBudget') || 'Not Sure Yet',
        contactMethod: getContactMethod(),
      };

      var now     = new Date();
      var dateStr = formatDate(now);
      currentBrief = generateBrief(data, dateStr);

      // Populate brief card
      briefCard.textContent = currentBrief;
      briefDate.textContent = dateStr;

      // Build mailto link
      var subject = 'Oldowan Enquiry \u2014 ' + data.company + ' \u2014 ' + data.range;
      emailBtn.href = 'mailto:josh@oldowan.systems'
        + '?subject=' + encodeURIComponent(subject)
        + '&body='    + encodeURIComponent(currentBrief);

      // Transition to brief view
      formWrap.style.display = 'none';
      briefWrap.style.display = 'block';
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // Fire-and-forget POST to backend (logged server-side; no email until backend wired)
      // TODO: Replace with one of:
      //   A. Resend          — add RESEND_API_KEY secret, uncomment in server/routes.ts
      //   B. Formspree       — POST to https://formspree.io/f/<YOUR_ID>
      //   C. Supabase Edge   — POST to your supabase edge function URL
      //   D. SMTP/Nodemailer — configure M365_USER + M365_PASS in environment secrets
      fetch('/api/enquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).catch(function () { /* non-critical — brief already shown */ });
    });

    /* ── Copy brief ── */
    copyBtn.addEventListener('click', function () {
      copyText(currentBrief)
        .then(function () {
          copyConf.style.display = 'inline';
          setTimeout(function () { copyConf.style.display = 'none'; }, 2500);
        })
        .catch(function () {
          // Last resort: select the card text so user can manually copy
          var r = document.createRange();
          r.selectNodeContents(briefCard);
          var s = window.getSelection();
          s.removeAllRanges();
          s.addRange(r);
        });
    });

    /* ── Restart ── */
    restartBtn.addEventListener('click', function () {
      form.reset();
      initRadios();
      // Re-mark the default radio pill
      var defaultPill = document.querySelector('.eq-radio-pill[data-value="Email"]');
      if (defaultPill) defaultPill.classList.add('selected');

      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Enquiry';
      currentBrief = '';
      copyConf.style.display = 'none';
      clearErrors();

      briefWrap.style.display = 'none';
      formWrap.style.display = 'block';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}());
