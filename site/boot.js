// Runs before first paint, so a saved daylight theme shows without a flash. Dark neon is the default.
(function () {
  var root = document.documentElement;
  function saved(value) { try { return value ? localStorage.setItem('carsearch-theme', value) : localStorage.getItem('carsearch-theme'); } catch (e) { return null; } }
  if (saved() === 'light') root.dataset.theme = 'light';
  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('theme').addEventListener('click', function () {
      root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      saved(root.dataset.theme);
    });
  });
})();
