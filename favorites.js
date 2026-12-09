const favoriteButtons = document.querySelectorAll('.favorite');
let hoveredFavorite = null;
let selectedFavorite = null;

function updateFavorites() {
  const visibleFavorite = hoveredFavorite || selectedFavorite;
  for (const button of favoriteButtons) {
    const expanded = button === visibleFavorite;
    button.setAttribute('aria-expanded', String(expanded));
    document.getElementById(button.getAttribute('aria-controls')).setAttribute('aria-hidden', String(!expanded));
  }
}

for (const button of favoriteButtons) {
  button.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') {
      hoveredFavorite = button;
      updateFavorites();
    }
  });
  button.addEventListener('pointerleave', () => {
    if (hoveredFavorite === button) {
      hoveredFavorite = null;
      updateFavorites();
    }
  });
  button.addEventListener('click', () => {
    selectedFavorite = selectedFavorite === button ? null : button;
    hoveredFavorite = null;
    updateFavorites();
  });
}

const favoritesSection = document.querySelector('#favorites');
favoritesSection.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    hoveredFavorite = null;
    selectedFavorite = null;
    updateFavorites();
  }
});

// Render a small repeating star field so it scrolls with the document without a full-page canvas.
const backdrop = document.createElement('canvas');
backdrop.width = 1019;
backdrop.height = 857;
const starsContext = backdrop.getContext('2d');
if (starsContext) {
  let seed = 91467;
  function nextStarValue() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < 220; i++) {
    const x = Math.floor(nextStarValue() * backdrop.width);
    const y = Math.floor(nextStarValue() * backdrop.height);
    const light = nextStarValue();
    starsContext.globalAlpha = 0.14 + light * 0.36;
    starsContext.fillStyle = ['#bdbaff', '#f2eeff', '#8289ca'][i % 3];
    const size = light > .82 ? 2 : 1;
    starsContext.fillRect(x, y, size, size);
    if (i % 27 === 0) {
      starsContext.fillRect(x - 2, y, 5, 1);
      starsContext.fillRect(x, y - 3, 1, 7);
    }
  }
  document.body.style.setProperty('--page-stars', 'url(' + backdrop.toDataURL() + ')');
}
