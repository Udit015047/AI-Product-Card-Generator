import { triggerConfetti } from './confetti.js';

// Initialize Lucide Icons helper using global CDN script
function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const cursorGlow = document.getElementById('cursorGlow');
  const nav = document.getElementById('mainNav');
  const heroSection = document.getElementById('hero');
  const heroStartBtn = document.getElementById('heroStartBtn');
  const heroLearnBtn = document.getElementById('heroLearnBtn');
  const workspaceSection = document.getElementById('workspace');
  const workspaceCard = document.getElementById('workspaceCard');
  const ideaInput = document.getElementById('ideaInput');
  const charCounter = document.getElementById('charCounter');
  const suggestionChips = document.getElementById('suggestionChips');
  const generateBtn = document.getElementById('generateBtn');
  const generateBtnText = document.getElementById('generateBtnText');
  const resultWrapper = document.getElementById('resultWrapper');
  const emptyState = document.getElementById('emptyState');
  const loadingState = document.getElementById('loadingState');
  const loadingMessage = document.getElementById('loadingMessage');
  const progressBarFill = document.getElementById('progressBarFill');
  const errorState = document.getElementById('errorState');
  const errorMessage = document.getElementById('errorMessage');
  const errorRetryBtn = document.getElementById('errorRetryBtn');
  const productCardContainer = document.getElementById('productCardContainer');
  const confettiCanvas = document.getElementById('confettiCanvas');
  const apiStatusPill = document.getElementById('apiStatusPill');

  // Modal Elements
  const settingsBtn = document.getElementById('settingsBtn');
  const settingsModal = document.getElementById('settingsModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const navStatusBadge = document.getElementById('navStatusBadge');
  const modalServerStatus = document.getElementById('modalServerStatus');
  const testKeyBtn = document.getElementById('testKeyBtn');
  const msgBox = document.getElementById('modalMessage');
  const toastContainer = document.getElementById('toastContainer');

  // State Management
  let serverConfigured = false;
  let generatedData = null;
  let isGenerating = false;
  let favorites = JSON.parse(localStorage.getItem('startup_favorites') || '[]');

  // Suggestion ideas list
  const sampleSuggestions = [
    'AI Study Assistant',
    'Pet Health Tracker',
    'Smart Water Bottle',
    'Voice Controlled Kitchen',
    'Personal Finance AI',
    'Travel Planner Agent'
  ];

  /* --------------------------------------------------------------------------
     1. STAGGERED PAGE ENTRY
     -------------------------------------------------------------------------- */
  setTimeout(() => {
    // Nav slides down
    nav.style.opacity = '1';
    nav.style.transform = 'translateX(-50%) translateY(0)';
  }, 100);

  setTimeout(() => {
    // Hero fades up
    heroSection.classList.add('visible');
  }, 300);

  /* --------------------------------------------------------------------------
     2. SCROLL REVEAL (INTERSECTION OBSERVER)
     -------------------------------------------------------------------------- */
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // Trigger only once
      }
    });
  }, observerOptions);

  // Observe other sections
  document.querySelectorAll('.section:not(#hero)').forEach(sec => {
    revealObserver.observe(sec);
  });

  /* --------------------------------------------------------------------------
     3. CURSOR GLOW EFFECT (SLOW INTERPOLATION)
     -------------------------------------------------------------------------- */
  let mouseX = 0, mouseY = 0;
  let glowX = 0, glowY = 0;
  let isMouseMoving = false;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    if (!isMouseMoving) {
      isMouseMoving = true;
      cursorGlow.style.opacity = '1';
    }
  });

  document.addEventListener('mouseleave', () => {
    cursorGlow.style.opacity = '0';
    isMouseMoving = false;
  });

  // Interpolation loop for buttery cursor tracking
  function animateCursorGlow() {
    glowX += (mouseX - glowX) * 0.08;
    glowY += (mouseY - glowY) * 0.08;

    cursorGlow.style.left = `${glowX}px`;
    cursorGlow.style.top = `${glowY}px`;

    requestAnimationFrame(animateCursorGlow);
  }
  animateCursorGlow();

  /* --------------------------------------------------------------------------
     4. SMART SUGGESTIONS & INPUT LOGIC
     -------------------------------------------------------------------------- */
  // Render Suggestions
  function loadSuggestions() {
    suggestionChips.innerHTML = '';
    sampleSuggestions.forEach(text => {
      const chip = document.createElement('button');
      chip.className = 'suggestion-chip';
      chip.textContent = text;
      chip.addEventListener('click', () => {
        ideaInput.value = text;
        updateTextarea();
        ideaInput.focus();
      });
      suggestionChips.appendChild(chip);
    });
  }
  loadSuggestions();

  // Character Counter & Expansion
  function updateTextarea() {
    const len = ideaInput.value.length;
    charCounter.textContent = `${len} / 300`;
    
    if (len > 0) {
      charCounter.style.color = 'var(--text-secondary)';
    } else {
      charCounter.style.color = 'var(--text-muted)';
    }
  }

  ideaInput.addEventListener('input', updateTextarea);

  /* --------------------------------------------------------------------------
     5. SERVER CONFIGURATION & MODAL MANAGEMENT
     -------------------------------------------------------------------------- */
  async function checkServerStatus() {
    try {
      const response = await fetch('/api/status');
      const data = await response.json();
      
      const dot = navStatusBadge.querySelector('.badge-dot');
      const text = navStatusBadge.querySelector('.badge-text');
      
      const modalDot = modalServerStatus.querySelector('.badge-dot');
      const modalText = modalServerStatus.querySelector('.badge-text');
      
      const pillIndicator = apiStatusPill.querySelector('.status-indicator');
      const pillText = apiStatusPill.querySelector('.status-text');

      if (response.ok && data.success) {
        serverConfigured = data.configured;
        if (serverConfigured) {
          // Navbar Status
          navStatusBadge.className = 'nav-status-badge connected';
          text.textContent = 'Gemini Connected';
          
          // Modal Status
          modalServerStatus.className = 'nav-status-badge connected';
          modalText.textContent = 'Active & Configured';
          
          // Workspace Pill Status
          pillIndicator.className = 'status-indicator live';
          pillText.textContent = 'Gemini Live Mode';
        } else {
          // Navbar Status
          navStatusBadge.className = 'nav-status-badge missing';
          text.textContent = 'API Key Missing';
          
          // Modal Status
          modalServerStatus.className = 'nav-status-badge missing';
          modalText.textContent = 'Unconfigured (.env)';
          
          // Workspace Pill Status
          pillIndicator.className = 'status-indicator demo';
          pillText.textContent = 'Demo Mode (Key Inactive)';
        }
      } else {
        throw new Error();
      }
    } catch (err) {
      navStatusBadge.className = 'nav-status-badge missing';
      navStatusBadge.querySelector('.badge-text').textContent = 'Server Offline';
      
      modalServerStatus.className = 'nav-status-badge missing';
      modalServerStatus.querySelector('.badge-text').textContent = 'Server Offline';
      
      apiStatusPill.querySelector('.status-indicator').className = 'status-indicator demo';
      apiStatusPill.querySelector('.status-text').textContent = 'Demo Mode';
      serverConfigured = false;
    }
    refreshIcons();
  }

  function showModalMessage(text, type) {
    msgBox.className = `modal-message-box ${type}`;
    let icon = 'info';
    if (type === 'error') icon = 'triangle-alert';
    if (type === 'success') icon = 'check';

    msgBox.innerHTML = `<i data-lucide="${icon}"></i><span>${text}</span>`;
    msgBox.classList.remove('hidden');
    refreshIcons();
  }

  // Test server-side connection to Gemini API
  async function testServerConnection() {
    const spinner = document.getElementById('testSpinnerIcon');
    testKeyBtn.disabled = true;
    spinner.classList.add('spin-anim');
    showModalMessage('Testing connection from backend server...', 'info');

    // Temporarily update navbar to testing state
    navStatusBadge.className = 'nav-status-badge testing';
    navStatusBadge.querySelector('.badge-text').textContent = 'Testing Connection...';

    try {
      const response = await fetch('/api/test-connection', { method: 'POST' });
      const result = await response.json();

      if (response.ok && result.success) {
        showModalMessage('✅ Connection Verified! Backend key is active and functional.', 'success');
        triggerConfetti(confettiCanvas);
        showToast('Connection verified successfully!', 'success');
      } else {
        const errorMsg = result.message || 'Verification failed.';
        showModalMessage(`❌ Verification Failed: ${errorMsg}`, 'error');
      }
    } catch (err) {
      showModalMessage('❌ Network Error: Could not reach the server API.', 'error');
    } finally {
      testKeyBtn.disabled = false;
      spinner.classList.remove('spin-anim');
      await checkServerStatus();
    }
  }

  function openModal() {
    settingsModal.classList.remove('hidden');
    document.body.classList.add('modal-open');
    checkServerStatus();
  }

  function closeModal() {
    settingsModal.classList.add('hidden');
    document.body.classList.remove('modal-open');
    msgBox.classList.add('hidden');
  }

  // Event Listeners for settings
  settingsBtn.addEventListener('click', openModal);
  apiStatusPill.addEventListener('click', openModal);
  navStatusBadge.addEventListener('click', openModal);
  modalCloseBtn.addEventListener('click', closeModal);
  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) closeModal();
  });

  testKeyBtn.addEventListener('click', testServerConnection);

  // Keyboard dismiss
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !settingsModal.classList.contains('hidden')) {
      closeModal();
    }
  });

  /* --------------------------------------------------------------------------
     6. MAGNETIC GENERATE BUTTON
     -------------------------------------------------------------------------- */
  generateBtn.addEventListener('mousemove', (e) => {
    const rect = generateBtn.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Core pull vectors: 15px max pull
    const pullX = (x - rect.width / 2) * 0.15;
    const pullY = (y - rect.height / 2) * 0.25;
    
    generateBtn.style.transform = `translate(${pullX}px, ${pullY}px) scale(1.02)`;
    const glow = generateBtn.querySelector('.btn-glow-layer');
    if (glow) {
      glow.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255, 255, 255, 0.2) 0%, transparent 60%)`;
    }
  });

  generateBtn.addEventListener('mouseleave', () => {
    generateBtn.style.transform = 'translate(0px, 0px) scale(1)';
    const glow = generateBtn.querySelector('.btn-glow-layer');
    if (glow) {
      glow.style.background = 'none';
    }
  });

  /* --------------------------------------------------------------------------
     7. GENERATION ORCHESTRATION & LOADING SEQUENCE
     -------------------------------------------------------------------------- */
  const loadingSteps = [
    { text: 'Analyzing idea...', duration: 600 },
    { text: 'Understanding industry landscape...', duration: 600 },
    { text: 'Creating brand identity assets...', duration: 500 },
    { text: 'Writing premium tagline...', duration: 400 },
    { text: 'Crafting product details...', duration: 400 },
    { text: 'Optimizing startup card layout...', duration: 300 }
  ];

  async function handleGeneration() {
    const inputIdea = ideaInput.value.trim();
    if (!inputIdea) {
      showToast('Please write a startup idea first.', 'warning');
      return;
    }

    // If running in Demo Mode (API Key missing on server), show informative toast and proceed
    if (!serverConfigured) {
      showToast('Running in Demo Mode (Local Synthesis)', 'info');
    }

    isGenerating = true;
    generateBtn.disabled = true;
    generateBtnText.textContent = 'Generating Magic...';
    generateBtn.style.transform = 'scale(0.96)';

    // Transition panels
    emptyState.classList.add('hidden');
    errorState.classList.add('hidden');
    productCardContainer.classList.add('hidden');
    loadingState.classList.remove('hidden');

    // Run stepped progress bar & thinking notifications
    let currentStep = 0;
    let progress = 0;
    
    function nextProgressStep() {
      if (currentStep < loadingSteps.length && isGenerating) {
        const step = loadingSteps[currentStep];
        loadingMessage.textContent = step.text;
        
        // Linear progress increment
        const stepDuration = step.duration;
        const intervalTime = 50;
        const progressIncrement = (100 / loadingSteps.length) / (stepDuration / intervalTime);
        
        const timer = setInterval(() => {
          if (!isGenerating) {
            clearInterval(timer);
            return;
          }
          progress = Math.min(progress + progressIncrement, (currentStep + 1) * (100 / loadingSteps.length));
          progressBarFill.style.width = `${progress}%`;
        }, intervalTime);

        setTimeout(() => {
          clearInterval(timer);
          currentStep++;
          nextProgressStep();
        }, stepDuration);
      }
    }
    nextProgressStep();

    try {
      // POST request to full-stack Express API
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ idea: inputIdea })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to generate concept.');
      }

      generatedData = result.data;
      
      // Let progress bar fill up before rendering
      isGenerating = false;
      progressBarFill.style.width = '100%';
      
      setTimeout(() => {
        displayProductCard(generatedData);
        triggerConfetti(confettiCanvas);
        showToast('Premium product card successfully generated!', 'success');
        resetGenerateButton();
      }, 350);

    } catch (err) {
      isGenerating = false;
      console.error(err);
      errorMessage.textContent = err.message || 'We encountered an issue connecting to the server. Please check your console.';
      loadingState.classList.add('hidden');
      errorState.classList.remove('hidden');
      resetGenerateButton();
    }
  }

  function resetGenerateButton() {
    generateBtn.disabled = false;
    generateBtnText.textContent = 'Generate Product Card';
    generateBtn.style.transform = 'translate(0px, 0px) scale(1)';
  }

  /* --------------------------------------------------------------------------
     8. DISPLAY PRODUCT CARD (HTML RENDERER)
     -------------------------------------------------------------------------- */
  function displayProductCard(data) {
    loadingState.classList.add('hidden');
    productCardContainer.classList.remove('hidden');

    const isFav = favorites.includes(data.name);

    productCardContainer.innerHTML = `
      <div class="product-card glass-panel product-card-reveal-init" 
           id="cardElement" 
           style="--card-accent-color: ${data.color}; --card-glow: 0 0 50px ${data.color}25; --card-border-hover: ${data.color}40">
        
        <!-- Shine Reflection Element -->
        <div class="card-reflection"></div>

        <div class="card-top-row">
          <div class="card-emoji-box">
            <span class="emoji-floating">${data.emoji}</span>
          </div>
          <div class="card-actions-wrapper">
            <button class="action-btn-circle ${isFav ? 'favorite-active' : ''}" id="favCardBtn" title="${isFav ? 'Remove from Favorites' : 'Add to Favorites'}">
              <i data-lucide="heart"></i>
            </button>
            <button class="action-btn-circle" id="shareCardBtn" title="Share Startup Card">
              <i data-lucide="share-2"></i>
            </button>
            <button class="action-btn-circle" id="copyCardBtn" title="Copy Card Information">
              <i data-lucide="copy"></i>
            </button>
          </div>
        </div>

        <div class="card-details">
          <h2 class="product-name-large">${data.name}</h2>
          
          <div class="card-badges-row">
            <div class="card-badge">
              <span class="badge-color-dot"></span>
              <span>${data.industry}</span>
            </div>
            <div class="card-badge">
              <i data-lucide="palette"></i>
              <span>${data.color}</span>
            </div>
            <div class="card-badge">
              <i data-lucide="shield"></i>
              <span>Verified Idea</span>
            </div>
          </div>

          <p class="product-tagline-style">${data.tagline}</p>
          <p class="product-description-style">${data.description}</p>
        </div>

        <div class="card-divider-gradient"></div>

        <div class="card-extra-info">
          <div class="card-extra-row">
            <div class="info-column">
              <span class="info-label">Core Capabilities</span>
              <div class="features-list">
                ${data.features.map(f => `
                  <div class="feature-item">
                    <i data-lucide="check" class="feature-check-icon"></i>
                    <span>${f}</span>
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="info-column">
              <span class="info-label">Key Value Projections</span>
              <div class="stats-grid">
                ${data.stats.map(s => `
                  <div class="stat-box">
                    <span class="stat-value">${s.value}</span>
                    <span class="stat-label">${s.label}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="info-column">
            <span class="info-label">Optimized For</span>
            <span class="target-audience-box">${data.targetUser}</span>
          </div>
        </div>

        <div class="card-footer-branding">
          <div class="gemini-badge-glow">
            <span class="gemini-badge-icon">✨</span>
            <span>Generated via Google Gemini</span>
          </div>
        </div>

      </div>
    `;

    refreshIcons();

    // Trigger reveal transition
    const cardEl = document.getElementById('cardElement');
    setTimeout(() => {
      cardEl.classList.add('product-card-reveal-active');
    }, 50);

    // Apply interactive features (tilt, actions, sweep reflections)
    setupCardInteractions(cardEl, data);
  }

  /* --------------------------------------------------------------------------
     9. CARD MICRO-INTERACTIONS (3D TILT, COPY, FAVORITE)
     -------------------------------------------------------------------------- */
  function setupCardInteractions(card, data) {
    // 3D Tilt Effect
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const width = rect.width;
      const height = rect.height;
      
      const rotateY = ((x - width / 2) / (width / 2)) * 4;
      const rotateX = -((y - height / 2) / (height / 2)) * 4;
      
      card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
      
      const reflection = card.querySelector('.card-reflection');
      if (reflection) {
        const percX = (x / width) * 100;
        const percY = (y / height) * 100;
        reflection.style.background = `radial-gradient(circle at ${percX}% ${percY}%, rgba(255, 255, 255, 0.08) 0%, transparent 60%)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
      const reflection = card.querySelector('.card-reflection');
      if (reflection) {
        reflection.style.background = 'none';
      }
    });

    // Periodic sweep shine reflex loop (every 12 seconds)
    let shineTimer = setInterval(() => {
      if (!document.getElementById('cardElement')) {
        clearInterval(shineTimer);
        return;
      }
      card.classList.add('animate-shine');
      setTimeout(() => {
        card.classList.remove('animate-shine');
      }, 1600);
    }, 12000);

    // Copy to Clipboard
    const copyBtn = document.getElementById('copyCardBtn');
    copyBtn.addEventListener('click', () => {
      const markdown = `
# ${data.emoji} ${data.name}
**${data.tagline}**
_${data.industry} | Brand Accent: ${data.color}_

## Description
${data.description}

## Core Features
${data.features.map(f => `- ${f}`).join('\n')}

## Metrics
${data.stats.map(s => `- ${s.label}: ${s.value}`).join('\n')}

## Target Audience
${data.targetUser}

_Generated via Gemini AI Product Card Generator_
      `.trim();

      navigator.clipboard.writeText(markdown).then(() => {
        copyBtn.innerHTML = '<i data-lucide="check" class="accent-purple"></i>';
        refreshIcons();
        showToast('Startup specifications copied as Markdown!', 'success');
        
        setTimeout(() => {
          copyBtn.innerHTML = '<i data-lucide="copy"></i>';
          refreshIcons();
        }, 2000);
      }).catch(err => {
        console.error('Copy failed:', err);
        showToast('Copy failed. Please copy manually.', 'danger');
      });
    });

    // Favorite button logic
    const favBtn = document.getElementById('favCardBtn');
    favBtn.addEventListener('click', () => {
      const idx = favorites.indexOf(data.name);
      if (idx > -1) {
        favorites.splice(idx, 1);
        favBtn.classList.remove('favorite-active');
        favBtn.title = 'Add to Favorites';
        showToast('Removed from favorites.', 'info');
      } else {
        favorites.push(data.name);
        favBtn.classList.add('favorite-active');
        favBtn.title = 'Remove from Favorites';
        showToast('Saved concept to favorites!', 'success');
      }
      localStorage.setItem('startup_favorites', JSON.stringify(favorites));
    });

    // Share Concept
    const shareBtn = document.getElementById('shareCardBtn');
    shareBtn.addEventListener('click', () => {
      if (navigator.share) {
        navigator.share({
          title: `${data.name} — ${data.tagline}`,
          text: `Check out my startup concept generated by Gemini: ${data.description}`,
          url: window.location.href
        }).catch(err => console.log('Share canceled/failed', err));
      } else {
        // Fallback: Copy link
        navigator.clipboard.writeText(window.location.href).then(() => {
          showToast('App link copied to share with others!', 'info');
        });
      }
    });
  }

  /* --------------------------------------------------------------------------
     10. TOAST NOTIFICATIONS SYSTEM
     -------------------------------------------------------------------------- */
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    
    // Choose icon
    let iconName = 'check';
    if (type === 'danger') iconName = 'triangle-alert';
    if (type === 'info') iconName = 'external-link';
    if (type === 'warning') iconName = 'triangle-alert';

    toast.innerHTML = `
      <i data-lucide="${iconName}" class="toast-icon"></i>
      <span>${message}</span>
    `;

    toastContainer.appendChild(toast);
    refreshIcons();

    // Trigger animation
    setTimeout(() => {
      toast.classList.add('toast-reveal');
    }, 50);

    // Dismiss timer
    setTimeout(() => {
      toast.classList.remove('toast-reveal');
      setTimeout(() => {
        toast.remove();
      }, 400);
    }, 3000);
  }

  // Event listener hookups for generation
  generateBtn.addEventListener('click', handleGeneration);
  errorRetryBtn.addEventListener('click', handleGeneration);

  heroStartBtn.addEventListener('click', () => {
    workspaceSection.scrollIntoView({ behavior: 'smooth' });
  });

  heroLearnBtn.addEventListener('click', () => {
    document.getElementById('features').scrollIntoView({ behavior: 'smooth' });
  });

  // Initial State Setup
  checkServerStatus();
});
