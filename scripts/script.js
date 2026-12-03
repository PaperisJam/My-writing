// Top-Level Colophon Configuration
const COPYRIGHT_TEXT = "Copyright &copy; 2026";
const RUN_NUMBERS = "03 12 1989";

let allPosts = [];
let originalBioHTML = '';

document.addEventListener('DOMContentLoaded', () => {
  // Save original left panel bio HTML state on initial page load
  const leftPanel = document.getElementById('left-panel');
  if (leftPanel) {
    originalBioHTML = leftPanel.innerHTML;
  }

  initApp();
  setupSectionNavigation();
});

async function initApp() {
  allPosts = await fetchPostIndex();
  renderPostsList(allPosts);

  // Check URL hash on direct landing or refresh
  handleRoute();

  // Listen for browser Back / Forward buttons
  window.addEventListener('popstate', handleRoute);
}

// Helper to determine URL hash slug from post data
function getPostSlug(post) {
  if (post.slug) return post.slug;
  if (post.file) return post.file.split('/').pop().replace('.md', '');
  return post.number;
}

// 1. Fetch JSON index (Most recently added to the JSON file appear first)
async function fetchPostIndex() {
  try {
    const res = await fetch('posts.json');
    if (!res.ok) throw new Error('posts.json not found');
    const posts = await res.json();
    
    // Reverse the array so the latest additions are at the top
    return posts.reverse();
  } catch (err) {
    console.error('Error loading post index:', err);
    return [];
  }
}

// 2. Render Recent Posts List
function renderPostsList(postsToRender) {
  const listContainer = document.getElementById('posts-list');
  if (!listContainer) return;
  
  listContainer.innerHTML = '';

  if (postsToRender.length === 0) {
    listContainer.innerHTML = '<li style="opacity: 0.5; padding: 0.5rem 0;">No entries found.</li>';
    return;
  }

  postsToRender.forEach(post => {
    const li = document.createElement('li');
    li.className = 'post-row';
    const slug = getPostSlug(post);
    li.setAttribute('data-slug', slug);

    // Render 18+ badge inside loop if "explicit: true" is in posts.json
    const explicitTag = post.explicit ? '<span class="age-badge">18+</span>' : '';

    li.innerHTML = `
      <span class="post-title">${post.title} ${explicitTag}</span>
      <span class="post-number">${post.number}</span>
    `;
    
    li.addEventListener('click', () => {
      renderPostOnLeft(post, true);
    });
    
    listContainer.appendChild(li);
  });
}

// 3. Lazy Load & Render Markdown Content
async function renderPostOnLeft(post, updateHistory = true) {
  const leftPanel = document.getElementById('left-panel');
  if (!leftPanel) return;

  const slug = getPostSlug(post);

  // Update URL history
  if (updateHistory) {
    history.pushState({ slug }, '', `#${slug}`);
  }

  // Highlight active row in index
  document.querySelectorAll('.post-row').forEach(row => {
    if (row.getAttribute('data-slug') === slug) {
      row.classList.add('active-reading');
    } else {
      row.classList.remove('active-reading');
    }
  });

  // Loading state
  leftPanel.innerHTML = `
    <div>
      <div class="reading-header">
        <button id="reset-bio-btn" class="back-link">&larr; Back to Bio</button>
      </div>
      <p style="opacity: 0.6; font-style: italic;">Loading story...</p>
    </div>
    <div class="colophon">
      <p>${COPYRIGHT_TEXT}</p>
      <div class="run-numbers">${RUN_NUMBERS}</div>
    </div>
  `;

  document.getElementById('reset-bio-btn').addEventListener('click', () => restoreBio(true));

  try {
    const res = await fetch(post.file);
    if (!res.ok) throw new Error(`Could not fetch ${post.file}`);
    
    const rawText = await res.text();
    const markdownBody = rawText.replace(/^---\r?\n[\s\S]+?\r?\n---\r?\n/, '');
    
    // Configure marked to respect single line breaks in Obsidian
    marked.setOptions({
      breaks: true,
      gfm: true
    });

    const bodyHtml = marked.parse(markdownBody);

    leftPanel.innerHTML = `
      <div>
        <div class="reading-header">
          <button id="reset-bio-btn" class="back-link">&larr; Back to Bio</button>
        </div>
        
        <article class="green-reader-content">
          <div class="story-meta">${post.category || post.section || ''} ${post.date ? '&bull; ' + post.date : ''}</div>
          <h1 class="story-title">${post.title}</h1>
          <div class="markdown-body">${bodyHtml}</div>

          <div class="story-footer">
            <button id="scroll-to-top" class="back-link">&uarr; Back to Top</button>
          </div>
        </article>
      </div>

      <div class="colophon">
        <p>${COPYRIGHT_TEXT}</p>
        <div class="run-numbers">${RUN_NUMBERS}</div>
      </div>
    `;

    leftPanel.scrollTop = 0;

    document.getElementById('reset-bio-btn').addEventListener('click', () => restoreBio(true));
    document.getElementById('scroll-to-top').addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
      document.body.scrollTo({ top: 0, behavior: 'smooth' });
      leftPanel.scrollTo({ top: 0, behavior: 'smooth' });
    });

  } catch (err) {
    console.error(`Error loading story file:`, err);
    leftPanel.innerHTML = `
      <div>
        <div class="reading-header">
          <button id="reset-bio-btn" class="back-link">&larr; Back to Bio</button>
        </div>
        <p style="opacity: 0.8; margin-top: 1rem;">Unable to load content. Verify that <code>${post.file}</code> exists in your posts folder.</p>
      </div>
      <div class="colophon">
        <p>${COPYRIGHT_TEXT}</p>
        <div class="run-numbers">${RUN_NUMBERS}</div>
      </div>
    `;
    document.getElementById('reset-bio-btn').addEventListener('click', () => restoreBio(true));
  }
}

// 4. Restore Bio Panel
function restoreBio(updateHistory = true) {
  const leftPanel = document.getElementById('left-panel');
  if (leftPanel) {
    leftPanel.innerHTML = originalBioHTML;
    leftPanel.scrollTop = 0;
  }
  document.querySelectorAll('.post-row').forEach(row => row.classList.remove('active-reading'));

  if (updateHistory && window.location.hash) {
    history.pushState(null, '', window.location.pathname + window.location.search);
  }
}

// 5. Handle URL Hash Routing
function handleRoute() {
  const hash = window.location.hash.replace('#', '');
  
  if (hash && allPosts.length > 0) {
    const matchedPost = allPosts.find(p => getPostSlug(p) === hash || p.number.toString() === hash);
    if (matchedPost) {
      renderPostOnLeft(matchedPost, false);
      return;
    }
  }

  restoreBio(false);
}

// 6. Section Filter Navigation
function setupSectionNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(btn => {
    btn.addEventListener('click', (e) => {
      navItems.forEach(i => i.classList.remove('active'));
      e.currentTarget.classList.add('active');

      const selectedSection = e.currentTarget.getAttribute('data-section');
      if (selectedSection === 'All') {
        renderPostsList(allPosts);
      } else {
        const filtered = allPosts.filter(p => p.section === selectedSection);
        renderPostsList(filtered);
      }
    });
  });
}