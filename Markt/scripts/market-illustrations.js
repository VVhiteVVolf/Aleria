// Dynamische Warenlisten und Dialoge behalten ihre Texte, auch wenn ein Bildhost ausfällt.
document.addEventListener('error', event => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement)) return;
  if (image.closest('.slot')) {
    image.remove();
    return;
  }
  if (!image.matches('.item-media img, .animal-media img, .modal-item-image, .compare-table img')) return;
  const notice = document.createElement('span');
  notice.className = 'market-illustration-missing';
  notice.textContent = 'Ohne Abbildung';
  if (image.alt) notice.setAttribute('title', image.alt);
  image.replaceWith(notice);
}, true);
