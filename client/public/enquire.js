(function () {
  'use strict';

  function openEnquireModal() {
    var overlay = document.getElementById('dfModalOverlay');
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    var first = overlay.querySelector('input:not([tabindex="-1"]), select');
    if (first) first.focus();
  }

  function closeEnquireModal() {
    document.getElementById('dfModalOverlay').style.display = 'none';
    document.body.style.overflow = '';
  }

  function handleOverlayClick(e) {
    if (e.target === document.getElementById('dfModalOverlay')) closeEnquireModal();
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeEnquireModal();
  });

  function clearErrors() {
    ['dfNameErr', 'dfEmailErr', 'dfGlobalErr'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = '';
    });
  }

  document.addEventListener('submit', function (e) {
    if (!e.target || e.target.id !== 'dfForm') return;
    e.preventDefault();
    clearErrors();

    var name     = document.getElementById('dfName').value.trim();
    var email    = document.getElementById('dfEmail').value.trim();
    var honeypot = document.querySelector('[name="_honeypot"]').value;

    // Silently abort — bot detected
    if (honeypot) return;

    var valid = true;
    if (!name) {
      document.getElementById('dfNameErr').textContent = 'Name is required.';
      valid = false;
    }
    if (!email) {
      document.getElementById('dfEmailErr').textContent = 'Email is required.';
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      document.getElementById('dfEmailErr').textContent = 'Enter a valid email address.';
      valid = false;
    }
    if (!valid) return;

    var btn = document.getElementById('dfSubmitBtn');
    btn.disabled = true;
    btn.textContent = 'Sending\u2026';

    fetch('/api/enquire', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name:         name,
        company:      document.getElementById('dfCompany').value.trim(),
        email:        email,
        phone:        document.getElementById('dfPhone').value.trim(),
        website:      document.getElementById('dfWebsite').value.trim(),
        employeeSize: document.getElementById('dfSize').value,
        interest:     document.getElementById('dfInterest').value,
        message:      document.getElementById('dfMessage').value.trim(),
        _honeypot:    honeypot
      })
    })
    .then(function (res) {
      return res.json().then(function (d) { return { ok: res.ok, data: d }; });
    })
    .then(function (r) {
      if (r.ok) {
        document.getElementById('dfForm').style.display = 'none';
        document.getElementById('dfModalSuccess').style.display = 'block';
      } else {
        document.getElementById('dfGlobalErr').textContent =
          (r.data && r.data.error) || 'Something went wrong. Please try again.';
        btn.disabled = false;
        btn.textContent = 'Send Enquiry';
      }
    })
    .catch(function () {
      document.getElementById('dfGlobalErr').textContent = 'Connection error. Please try again.';
      btn.disabled = false;
      btn.textContent = 'Send Enquiry';
    });
  });

  // Expose to onclick attributes in HTML
  window.openEnquireModal   = openEnquireModal;
  window.closeEnquireModal  = closeEnquireModal;
  window.handleOverlayClick = handleOverlayClick;
}());
