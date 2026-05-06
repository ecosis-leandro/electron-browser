const form = document.getElementById('nav-form');
const urlInput = document.getElementById('url-input');
const bypassToggle = document.getElementById('bypass-toggle');
const status = document.getElementById('status');

function setStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle('error', isError);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const result = await window.electronBrowser.navigate(urlInput.value);

  if (result.ok) {
    setStatus(`Navegando para ${result.url}`);
  } else {
    setStatus(`Falha ao navegar: ${result.error}`, true);
  }
});

bypassToggle.addEventListener('change', async () => {
  const result = await window.electronBrowser.setBypass(bypassToggle.checked);

  if (result.ok) {
    setStatus(
      result.enabled
        ? 'Bypass de frame protection ativado. Recarregue/pesquise novamente para aplicar.'
        : 'Bypass de frame protection desativado.'
    );
  } else {
    setStatus('Não foi possível alterar o bypass.', true);
  }
});
