export function renderGuidePage() {
  return `
    <div class="view-enter">
      <section class="section-block" id="guide">
        <div class="container">
          <h1 class="section-heading"><span>Help &amp; Guide</span></h1>
          <p class="section-subtitle">
            Take a quick interactive walkthrough of V'Books, learn keyboard shortcuts, and explore global reading info.
          </p>

          <div class="guide-grid">
            <article class="info-card">
              <h3><i class="fas fa-route"></i> Interactive Spotlight Tour</h3>
              <p>
                Replay our guided step-by-step tour anytime to inspect navigation, search, book collections,
                arrivals, reader reviews, blogs, and the creator hover card.
              </p>
              <button type="button" class="btn spaced-top-md" id="guide-start-tour-btn">
                <i class="fas fa-play"></i> Start Spotlight Tour
              </button>
            </article>

            <article class="info-card">
              <h3><i class="fas fa-keyboard"></i> Keyboard Shortcuts</h3>
              <div class="shortcut-row">
                <span>Open Command Palette</span>
                <span><kbd>Ctrl</kbd> + <kbd>K</kbd></span>
              </div>
              <div class="shortcut-row">
                <span>Dismiss Modal or Tour</span>
                <span><kbd>Esc</kbd></span>
              </div>
              <div class="shortcut-row">
                <span>Focus Search Input</span>
                <span><kbd>/</kbd></span>
              </div>
            </article>

            <article class="info-card worldmap-card">
              <h3><i class="fas fa-globe-asia"></i> Global Reading Community</h3>
              <p>
                Built in Coimbatore, Tamil Nadu, India and enjoyed by readers browsing seamlessly across mobile,
                tablet, laptop, and desktop displays.
              </p>
              <img src="/assets/images/worldmap.png" alt="Global reader coverage map" loading="lazy" />
            </article>
          </div>
        </div>
      </section>
    </div>
  `;
}
