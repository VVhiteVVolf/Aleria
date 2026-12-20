document.querySelector('.toolbar').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  for (const card of document.querySelectorAll('.spell')) card.open = button.id === 'expand-all';
});
