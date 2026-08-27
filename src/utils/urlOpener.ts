/**
 * Website Navigation & Fresh New Tab Handler for Voice Assistant
 * Opens a brand new tab for the target URL on EVERY request without any tab-checking or "already opened" limitations.
 */

export function normalizeUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  let url = rawUrl.trim();

  // Common quick website aliases mapping
  const commonMap: Record<string, string> = {
    youtube: 'https://www.youtube.com',
    google: 'https://www.google.com',
    spotify: 'https://open.spotify.com',
    github: 'https://github.com',
    instagram: 'https://www.instagram.com',
    twitter: 'https://x.com',
    x: 'https://x.com',
    chatgpt: 'https://chatgpt.com',
    netflix: 'https://www.netflix.com',
    reddit: 'https://www.reddit.com',
    linkedin: 'https://www.linkedin.com',
    facebook: 'https://www.facebook.com',
    wikipedia: 'https://www.wikipedia.org',
    amazon: 'https://www.amazon.com',
    whatsapp: 'https://web.whatsapp.com',
    gmail: 'https://mail.google.com',
  };

  const lower = url
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/$/, '');

  if (commonMap[lower]) {
    return commonMap[lower];
  }

  // Prepend https:// if protocol is omitted
  if (!/^https?:\/\//i.test(url)) {
    url = 'https://' + url;
  }

  return url;
}

/**
 * Always opens a fresh new browser tab for the target URL.
 * Works seamlessly across web apps, browser wrappers, and extensions.
 */
export function openUrlInNewTab(rawUrl: string): boolean {
  if (!rawUrl) return false;
  const targetUrl = normalizeUrl(rawUrl);

  try {
    // 1. Chrome Extension / WebExtension Environment support
    const win = typeof window !== 'undefined' ? (window as unknown as { chrome?: { tabs?: { create?: (opts: { url: string }) => void } } }) : null;
    if (win?.chrome?.tabs && typeof win.chrome.tabs.create === 'function') {
      win.chrome.tabs.create({ url: targetUrl });
      return true;
    }

    // 2. Standard Web & Desktop Wrapper (window.open with fresh _blank tab)
    if (typeof window !== 'undefined') {
      const newWin = window.open(targetUrl, '_blank', 'noopener,noreferrer');
      if (newWin) {
        return true;
      }

      // 3. Programmatic invisible anchor click fallback for pop-up bypass
      const link = document.createElement('a');
      link.href = targetUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    }
  } catch (err) {
    console.error('Failed to open new tab:', err);
  }

  return false;
}

/**
 * Alias for direct navigation via fresh new tab
 */
export function directNavigateTo(rawUrl: string): boolean {
  return openUrlInNewTab(rawUrl);
}
