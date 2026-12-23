/** Shares a link via the native share sheet, falling back to clipboard-copy
 * when the Web Share API isn't available (or the user cancels it). */
export async function shareLink(title: string, url: string, onCopied: () => void) {
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title, url });
      return;
    } catch {
      // user cancelled the native share sheet — fall through to clipboard
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    onCopied();
  } catch {
    // clipboard blocked — nothing more we can do silently
  }
}
