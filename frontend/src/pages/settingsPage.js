import { escapeHtml } from '../utils/helpers.js';

export function renderSettingsPage({ theme, user, tourCompleted, bookmarkCount = 0 }) {
  return `
    <div class="view-enter">
      <section class="section-block" id="settings">
        <div class="container">
          <h1 class="section-heading"><span>Settings</span></h1>
          <p class="section-subtitle">
            Customize your reading theme, onboarding preferences, and local browser data.
          </p>

          <div class="settings-grid">
            <article class="info-card">
              <h3><i class="fas fa-sliders"></i> Reading Preferences</h3>
              <div class="setting-row">
                <div>
                  <strong>Appearance Theme</strong>
                  <span>Currently using ${escapeHtml(theme)} mode</span>
                </div>
                <button type="button" class="btn btn-outline btn-sm" id="settings-toggle-theme">
                  <i class="fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}"></i>
                  Switch to ${theme === 'dark' ? 'Light' : 'Dark'}
                </button>
              </div>
              <div class="setting-row">
                <div>
                  <strong>Spotlight Tour</strong>
                  <span>${tourCompleted ? 'Completed once (won’t auto-launch again)' : 'Ready for first-time visit on Home'}</span>
                </div>
                <button type="button" class="btn btn-sm" id="settings-replay-tour">
                  Replay Tour
                </button>
              </div>
            </article>

            <article class="info-card">
              <h3><i class="fas fa-user-shield"></i> Account &amp; Data</h3>
              <div class="setting-row">
                <div>
                  <strong>Session</strong>
                  <span>${user ? `Signed in as ${escapeHtml(user.email)}` : 'Browsing as guest'}</span>
                </div>
                ${
                  user
                    ? `<button type="button" class="btn btn-outline btn-sm" id="settings-sign-out">Sign Out</button>`
                    : `<button type="button" class="btn btn-outline btn-sm" id="settings-sign-in">Sign In</button>`
                }
              </div>
              <div class="setting-row">
                <div>
                  <strong>Reset Local Storage</strong>
                  <span>Clears saved cart, ${bookmarkCount} ${bookmarkCount === 1 ? 'bookmark' : 'bookmarks'}, and resets the tour flag</span>
                </div>
                <button type="button" class="btn btn-outline btn-sm" id="settings-reset-data">Reset Data</button>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  `;
}
