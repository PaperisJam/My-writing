document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn = document.getElementById('themeToggleBtn');
  const dropdown = document.getElementById('themeDropdown');

  if (!toggleBtn || !dropdown) return;

  const options = dropdown.querySelectorAll('.theme-option');

// 1. Apply the saved theme, or default to theme-christmas for new visitors
  const defaultTheme = 'theme-christmas';
  const activeTheme = localStorage.getItem('portfolioTheme') || defaultTheme;

  // Clear all possible theme classes from body
  document.body.classList.remove(
    'theme-penguin',
    'theme-midnight',
    'theme-christmas',
    'theme-plum',
    'theme-sage-green'
  );

  // Apply the active theme
  document.body.classList.add(activeTheme);

  // Update the active state highlight in the dropdown list
  options.forEach(opt => {
    if (opt.getAttribute('data-theme') === activeTheme) {
      opt.classList.add('active');
    } else {
      opt.classList.remove('active');
    }
  });

  // 2. Toggle dropdown visibility on click
  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown.classList.toggle('open');
  });

  // 3. Close dropdown if clicking anywhere else on the page
  window.addEventListener('click', () => {
    dropdown.classList.remove('open');
  });

  // 4. Handle theme selection & save to browser memory
  options.forEach(option => {
    option.addEventListener('click', () => {
      const selectedTheme = option.getAttribute('data-theme');

      // Clear all possible theme classes from body
      document.body.classList.remove(
        'theme-penguin', 
        'theme-midnight', 
        'theme-christmas', 
        'theme-plum',
        'theme-sage-green'
      );

      // Add the chosen theme class
      document.body.classList.add(selectedTheme);

      // Save the choice to localStorage so it survives a refresh
      localStorage.setItem('portfolioTheme', selectedTheme);

      // Update active highlight class
      options.forEach(opt => opt.classList.remove('active'));
      option.classList.add('active');

      // Close menu
      dropdown.classList.remove('open');
    });
  });
});