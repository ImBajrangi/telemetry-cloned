(() => {
  const dialog = document.querySelector('#studio');
  if (!dialog) return;
  const footer = document.querySelector('.studio-footer');
  dialog.append(footer.cloneNode(true));
  const trigger = document.querySelector('.directory-key');
  trigger.onclick = () => dialog.showModal();
  dialog.querySelector('.studio-title button').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target.closest('a,[data-cookie-settings]')) dialog.close();
    if (event.target !== dialog) return;
    const {left,right,top,bottom} = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  };
  document.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.target.closest('input,textarea,select,[contenteditable]')) return;
    if (e.key.toLowerCase() === 'i') dialog.open ? dialog.close() : dialog.showModal();
    if (dialog.open && /^[1-8]$/.test(e.key)) {
      const target = dialog.querySelectorAll('.section-list a')[Number(e.key) - 1];
      if (target) target.click();
    }
  });
})();
