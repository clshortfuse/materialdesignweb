/**
 * Binds controls within one Material comparison document.
 * @param {Document|Element} [root]
 * @return {() => void} listener cleanup
 */
export function initializeMaterial3Comparison(root = document) {
  const comparison = root.querySelector('[data-material3-comparison]');
  const modeButtons = [...root.querySelectorAll('.review-controls button[data-mode]')];
  const opacityInput = root.querySelector('.opacity-control input');
  const opacityOutput = root.querySelector('.opacity-control output');
  if (!comparison || !opacityInput || !opacityOutput) return () => {};

  const cleanups = [];
  for (const button of modeButtons) {
    const handleMode = () => {
      comparison.dataset.mode = button.dataset.mode;
      for (const modeButton of modeButtons) {
        modeButton.setAttribute('aria-pressed', String(modeButton === button));
      }
    };
    button.addEventListener('click', handleMode);
    cleanups.push(() => button.removeEventListener('click', handleMode));
  }

  const handleOpacity = () => {
    comparison.style.setProperty('--reference-opacity', opacityInput.value);
    opacityOutput.value = `${Math.round(Number(opacityInput.value) * 100)}%`;
  };
  opacityInput.addEventListener('input', handleOpacity);
  cleanups.push(() => opacityInput.removeEventListener('input', handleOpacity));

  return () => {
    for (const cleanup of cleanups) {
      cleanup();
    }
  };
}

initializeMaterial3Comparison();
