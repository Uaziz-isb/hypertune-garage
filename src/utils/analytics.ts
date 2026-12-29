/**
 * Google Tag (gtag.js) & Google Analytics 4 (GA4) Tracking Utility
 * Measurement ID: G-PPQJEQSLVE
 * 
 * Supports:
 * - Dynamic SPA Page View Tracking on every navigation
 * - Core Web Vitals & Load Performance Monitoring
 * - Conversion & Business Event Tracking (Bookings, WhatsApp, Calls, Cost Estimator)
 */

export const GA_MEASUREMENT_ID =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GA_MEASUREMENT_ID) ||
  'G-PPQJEQSLVE';

declare global {
  interface Window {
    dataLayer?: any[];
    gtag?: (...args: any[]) => void;
    GA_MEASUREMENT_ID?: string;
    __htgGtagManaged?: boolean;
  }
}

const configuredMeasurementIds = new Set<string>(['G-PPQJEQSLVE']);
let lastTrackedPageKey: string | null = null;

/**
 * Sync GA measurement ID and ensure gtag queue exists without duplicating the index.html loader
 */
export const initGA = (measurementId: string = GA_MEASUREMENT_ID) => {
  if (typeof window === 'undefined') return;

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
  }

  window.GA_MEASUREMENT_ID = measurementId;

  if (!configuredMeasurementIds.has(measurementId)) {
    configuredMeasurementIds.add(measurementId);
    try {
      window.gtag('config', measurementId, {
        send_page_view: false,
        transport_type: 'beacon',
      });
    } catch {
      // Ignore gtag config failure
    }
  }

  if (window.__htgGtagManaged || document.getElementById('gtag-js')) {
    return;
  }

  // Fallback only if index.html inline loader is absent
  const scheduleLoad = () => {
    if (window.__htgGtagManaged || document.getElementById('gtag-js')) return;
    const script = document.createElement('script');
    script.id = 'gtag-js';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);

    try {
      window.gtag?.('js', new Date());
      window.gtag?.('config', measurementId, {
        send_page_view: false,
        transport_type: 'beacon',
      });
    } catch {
      // Ignore gtag initialization failure
    }
  };

  const win = window as any;
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(() => setTimeout(scheduleLoad, 6000), { timeout: 9000 });
  } else {
    window.addEventListener('load', () => setTimeout(scheduleLoad, 6000), { once: true });
  }
};

const pushToDataLayer = (payload: Record<string, any>) => {
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(payload);
  } catch {
    // Never let analytics failure interrupt user interactions
  }
};

/**
 * Track SPA Page Views once per route change
 */
export const trackPageView = (path: string, title?: string) => {
  if (typeof window === 'undefined') return;

  const currentTitle = title || document.title;
  const currentPath = path || window.location.pathname + window.location.search;
  if (lastTrackedPageKey === currentPath) {
    return;
  }
  lastTrackedPageKey = currentPath;

  const fullUrl = window.location.origin + currentPath;
  const payload = {
    page_title: currentTitle,
    page_location: fullUrl,
    page_path: currentPath,
    send_to: GA_MEASUREMENT_ID,
  };

  if (typeof window.gtag === 'function') {
    try {
      window.gtag('event', 'page_view', payload);
      return;
    } catch {
      // Fall back to dataLayer if gtag throws
    }
  }
  pushToDataLayer({ event: 'page_view', ...payload });
};

/**
 * Track Custom Google Analytics Event
 */
export const trackEvent = (
  eventName: string,
  eventParams: Record<string, any> = {}
) => {
  if (typeof window === 'undefined') return;

  const payload = {
    ...eventParams,
    send_to: GA_MEASUREMENT_ID,
  };

  if (typeof window.gtag === 'function') {
    try {
      window.gtag('event', eventName, payload);
      return;
    } catch {
      // Fall back to dataLayer if gtag throws
    }
  }
  pushToDataLayer({ event: eventName, ...payload });
};

export type BookingFlowMode = 'appointment' | 'ppf_quote';

export interface BookingLeadDetails {
  bookingReference: string;
  services: string;
  serviceContext: string;
  workshopBranch: string;
  flowMode: BookingFlowMode;
  hasMaintenanceDetails: boolean;
  vehicleMake: string;
}

export interface BookingSubmitErrorDetails {
  errorStage: 'validation' | 'api' | 'network';
  httpStatus?: number;
  flowMode: BookingFlowMode;
  serviceContext?: string;
  stepNumber?: number;
}

/**
 * Track Booking Form Start (Non-key funnel start event)
 */
export const trackBookingFormStart = (
  serviceContext?: string,
  entrySource?: string
) => {
  trackEvent('booking_form_start', {
    event_category: 'Booking',
    service_context: serviceContext || 'general',
    entry_source: entrySource || 'direct',
  });
};

/**
 * Track Appointment Wizard Progression (Non-key funnel step event, without PII/dates/vehicle free-text)
 */
export const trackAppointmentStep = (
  stepNumber: number,
  stepName: string,
  extra: Record<string, any> = {}
) => {
  trackEvent('booking_step_view', {
    event_category: 'Booking',
    step_number: stepNumber,
    step_name: stepName,
    ...extra,
  });
};

/**
 * Track API-Accepted Booking or Preliminary PPF Quote Request (without customer PII)
 * Note: Represents an API-accepted request, not a confirmed workshop bay appointment.
 */
export const trackAppointmentCompleted = ({
  bookingReference,
  services,
  serviceContext,
  workshopBranch,
  flowMode,
  hasMaintenanceDetails,
  vehicleMake,
}: BookingLeadDetails) => {
  trackEvent('generate_lead', {
    event_category: 'Booking',
    event_label: bookingReference,
    booking_reference: bookingReference,
    services,
    service_context: serviceContext || 'general',
    workshop_branch: workshopBranch,
    flow_mode: flowMode,
    has_maintenance_details: hasMaintenanceDetails,
    vehicle_make: vehicleMake,
  });
};

/**
 * Track Booking Validation, API, or Network Errors without exposing user inputs
 */
export const trackBookingSubmitError = ({
  errorStage,
  httpStatus,
  flowMode,
  serviceContext,
  stepNumber,
}: BookingSubmitErrorDetails) => {
  const params: Record<string, any> = {
    event_category: 'Booking',
    error_stage: errorStage,
    flow_mode: flowMode,
    service_context: serviceContext || 'general',
  };
  if (typeof httpStatus === 'number') {
    params.http_status = httpStatus;
  }
  if (typeof stepNumber === 'number') {
    params.step_number = stepNumber;
  }
  trackEvent('booking_submit_error', params);
};

/**
 * Track WhatsApp Contact Inquiries (Outbound link click only)
 */
export const trackWhatsAppClick = (source: string, service?: string) => {
  trackEvent('contact_whatsapp', {
    event_category: 'Engagement',
    click_source: source,
    service_context: service || 'general',
  });
};

/**
 * Track Phone Call Inquiries (Outbound tel: click only)
 */
export const trackPhoneClick = (source: string, phoneNumber: string = '+92 333 0177717') => {
  trackEvent('contact_phone', {
    event_category: 'Engagement',
    click_source: source,
    phone_number: phoneNumber,
  });
};

/**
 * Track Contact Form WhatsApp Message Preparation without PII or message contents
 */
export const trackContactFormPrepare = (source: string = 'contact_page') => {
  trackEvent('contact_form_prepare', {
    event_category: 'Engagement',
    form_location: source,
  });
};

export interface GalleryVideoEventParams {
  videoId: string;
  platform: string;
  category: string;
  location: 'homepage' | 'gallery_page';
  title: string;
}

const emitGalleryEvent = (name: string, p: GalleryVideoEventParams) =>
  trackEvent(name, {
    event_category: 'Video Gallery',
    video_id: p.videoId,
    video_platform: p.platform,
    video_category: p.category,
    gallery_location: p.location,
    video_title: p.title,
  });

export const trackGalleryVideoClick = (p: GalleryVideoEventParams) => emitGalleryEvent('gallery_video_click', p);
export const trackGalleryVideoPlay = (p: GalleryVideoEventParams) => emitGalleryEvent('gallery_video_play', p);
export const trackGalleryVideoError = (p: GalleryVideoEventParams) => emitGalleryEvent('gallery_video_error', p);

export const trackGallerySocialFollow = (platform: string, location: 'homepage' | 'gallery_page' = 'gallery_page') =>
  trackEvent('gallery_social_follow', {
    event_category: 'Video Gallery',
    video_platform: platform,
    gallery_location: location,
  });

/**
 * Track Web Vitals & Real-User Performance Metrics to GA
 */
export const trackPerformanceMetrics = () => {
  if (typeof window === 'undefined' || typeof window.performance === 'undefined') return;

  // Window load timings
  window.addEventListener('load', () => {
    setTimeout(() => {
      try {
        const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
        if (navEntries && navEntries.length > 0) {
          const nav = navEntries[0];
          const pageLoadTime = Math.round(nav.loadEventEnd - nav.startTime);
          const ttfb = Math.round(nav.responseStart - nav.requestStart);
          const domInteractive = Math.round(nav.domInteractive - nav.startTime);

          trackEvent('performance_timing', {
            event_category: 'Performance',
            page_load_time_ms: pageLoadTime,
            ttfb_ms: ttfb,
            dom_interactive_ms: domInteractive,
            non_interaction: true,
          });
        }

        // First Contentful Paint (FCP)
        const paintEntries = performance.getEntriesByType('paint');
        const fcp = paintEntries.find((entry) => entry.name === 'first-contentful-paint');
        if (fcp) {
          trackEvent('web_vital_fcp', {
            event_category: 'Web Vitals',
            value: Math.round(fcp.startTime),
            metric_name: 'FCP',
            non_interaction: true,
          });
        }
      } catch (err) {
        // Ignore performance tracking errors silently
      }
    }, 1000);
  });
};
