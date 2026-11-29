/* Ziprion Tech — packages page: "Choose …" buttons open the contact page with the package pre-selected. */
document.querySelectorAll('[data-tier]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    location.href = 'contact.html?package=' + encodeURIComponent(btn.getAttribute('data-tier'));
  });
});
