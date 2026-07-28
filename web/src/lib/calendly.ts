// CMS-configured CTA URL that opens the booking popup instead of navigating.
export const BOOKING_TRIGGER_PATH = '/book-demo';

export const CALENDLY_WIDGET_SCRIPT_SRC = 'https://assets.calendly.com/assets/external/widget.js';

declare global {
  interface Window {
    Calendly?: {
      initPopupWidget: (options: { url: string }) => void;
    };
  }
}

export function getCalendlyLink(): string {
  return process.env.NEXT_PUBLIC_CALENDLY_LINK ?? '';
}

export function isBookingTriggerUrl(url: string): boolean {
  return url.replace(/\/+$/, '') === BOOKING_TRIGGER_PATH;
}

export function openCalendlyPopup(): void {
  window.Calendly?.initPopupWidget({ url: getCalendlyLink() });
}
