import React, { useState, useEffect, useMemo, useRef } from 'react';
import { PageId } from '../types';
import { Breadcrumb } from '../components/Breadcrumb';
import { getCoreBreadcrumbs } from '../utils/breadcrumbs';
import { servicesData } from '../data/servicesData';
import { brandDirectory, getBrandDisplayName } from '../data/brandDirectory';
import { locationsData } from '../data/locationsData';
import {
  trackBookingFormStart,
  trackAppointmentStep,
  trackAppointmentCompleted,
  trackBookingSubmitError,
  trackWhatsAppClick,
  trackPhoneClick,
  BookingFlowMode,
} from '../utils/analytics';
import {
  Wrench,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Phone,
  User,
  MessageCircle,
  Sparkles,
  Award,
  FileText,
  Check,
  Car,
  HelpCircle,
  RefreshCw,
  Search,
  Building2,
  AlertTriangle
} from 'lucide-react';

interface BookingViewProps {
  onNavigate: (page: PageId, slug?: string) => void;
  initialServiceId?: string;
}

const POPULAR_BRANDS = [
  'BMW',
  'Mercedes-Benz',
  'Audi',
  'Porsche',
  'Toyota',
  'Honda',
  'Suzuki',
  'Hyundai',
  'Kia',
  'Changan',
  'Haval',
  'MG',
  'BYD',
  'Chery',
  'Isuzu',
  'FAW',
  'Daihatsu',
  'Nissan',
  'Mitsubishi',
  'Mazda',
  'Subaru',
  'Lexus',
  'Land Rover',
  'Range Rover',
  'Jeep',
  'Ford',
  'Chevrolet',
  'Volvo',
  'Other',
];

const HYBRID_SERVICE_IDS = new Set([
  'inspection-diagnostics',
  'maintenance-servicing',
  'car-ac-repair',
  'transmission-drivetrain',
  'cooling-fuel-exhaust',
  'engine-services',
]);

const BOOKING_CATEGORIES = [
  { id: 'all', label: 'All Services' },
  { id: 'protection', label: 'PPF' },
  { id: 'detailing', label: 'Detailing' },
  { id: 'engine', label: 'Engine & Cooling' },
  { id: 'diagnostics', label: 'Diagnostics' },
  { id: 'maintenance', label: 'Maintenance' },
  { id: 'suspension', label: 'Suspension & Brakes' },
  { id: 'transmission', label: 'Transmission' },
  { id: 'hybrid', label: 'Hybrid Tech' },
  { id: 'electrical', label: 'AC & Electrical' },
  { id: 'wrap', label: 'Vehicle Wrap' },
  { id: 'body', label: 'Body & Paint' },
  { id: 'modification', label: 'Body Kits' },
];

const SYMPTOM_TAGS = [
  'Check Engine Light On',
  'Brake Squeal / Vibrations',
  'AC Not Cooling / Weak Airflow',
  'Paint Protection Film (PPF) Quote',
  'Ceramic Coating & Detailing',
  'Engine Oil & Preventive Check',
  'Suspension Thump / Knocking Noise',
  'Hybrid Battery Warning / P0A80',
  'Transmission Jerk / Delay',
  'Computerized Wheel Alignment',
  'Computer Diagnostic Health Scan',
];

const TIME_SLOTS = [
  '10:00 AM - 11:30 AM (Morning Slot)',
  '11:30 AM - 01:00 PM (Morning Slot)',
  '02:00 PM - 03:30 PM (Afternoon Slot)',
  '03:30 PM - 05:00 PM (Afternoon Slot)',
  '05:00 PM - 06:30 PM (Evening Slot)',
  '06:30 PM - 08:00 PM (Evening Slot)',
  '08:00 PM - 09:30 PM (Night Express)',
];

const APPOINTMENT_FAQS = [
  {
    q: 'Do I need an appointment, or can I walk in directly?',
    a: 'While walk-in customers are warmly welcome at our Islamabad Flagship Hub, booking your service appointment online guarantees a reserved repair bay, dedicated technician slot, and minimal waiting time upon arrival.',
  },
  {
    q: 'Which branch is the active workshop location for service appointments?',
    a: 'All service appointments, PPF installations, and mechanical overhauls are handled at the HyperTune Garage - Islamabad Flagship Hub (Shop 1-G, Ground Floor, Central Ave, O-9 Block E Police Foundation, Islamabad, 44000, Pakistan). Our new Rawalpindi Hub is currently under development and opening soon.',
  },
  {
    q: 'Will I be informed of costs before any work begins?',
    a: 'Yes. We provide transparent itemized pricing. Following our computerized scan and physical inspection, our team shares a detailed estimate for your approval via WhatsApp before any repairs or parts replacements commence.',
  },
  {
    q: 'What warranty is provided on parts and repair labor?',
    a: 'Applicable workmanship or parts warranty terms depend on the selected repair service, component tier, or protective product line and are confirmed in writing on your itemized estimate and invoice before work begins.',
  },
  {
    q: 'What payment methods do you accept at the workshop?',
    a: 'We accept Cash, Direct Bank Online Transfers (1Link / Raast), all major Debit & Credit Cards (Visa, Mastercard, PayPak), and corporate account billing.',
  },
];

const FRIDAY_MSG = 'Friday is closed. Please select another appointment date.';
const PAST_DATE_MSG = 'Past dates cannot be selected. Please choose today or a future date.';
const PAKISTAN_TIMEZONE = 'Asia/Karachi';

const getPakistanTodayYmd = (): string => {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: PAKISTAN_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback to fixed UTC+5 (Pakistan Standard Time)
  }
  return new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
};

const isValidYmd = (s: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return false;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
};

const getDefaultDate = () => {
  const todayYmd = getPakistanTodayYmd();
  const [y, m, d] = todayYmd.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d));
  if (utcDate.getUTCDay() === 5) {
    utcDate.setUTCDate(utcDate.getUTCDate() + 1);
  }
  return utcDate.toISOString().slice(0, 10);
};

const isFridayDate = (s: string) => {
  if (!isValidYmd(s)) return false;
  const [y, m, d] = s.trim().split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 5;
};

const isPastDate = (s: string) => isValidYmd(s) && s.trim() < getPakistanTodayYmd();
const validateScheduleDate = (d: string): string => {
  if (!d || !isValidYmd(d)) return d ? 'Please select a valid appointment date.' : 'Please select your preferred appointment date.';
  if (isPastDate(d)) return PAST_DATE_MSG;
  if (isFridayDate(d)) return FRIDAY_MSG;
  return '';
};
const DARK_B = 'bg-[#070c14] border border-slate-800';
const CARD_B = 'bg-[#0b121e] border border-slate-800';
const INP_CLS = `w-full ${DARK_B} rounded-xl p-3 text-sm text-white focus:border-cyan-500 focus:outline-none`;
const LBL_CLS = 'block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider';
const LBL_2 = 'block text-xs font-bold text-slate-200 uppercase tracking-wider';
const PRI_BTN = 'px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-sm flex items-center gap-2 shadow-xl shadow-cyan-500/25 active:scale-95 transition-all';
const BACK_BTN = 'px-6 py-3.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white font-bold text-sm flex items-center gap-2 transition-colors';
const STEP4_BTN = 'w-full sm:w-auto px-6 py-4 rounded-xl';
const H2_CLS = 'text-xl sm:text-2xl font-black text-white flex items-center gap-2';
const SUB_CLS = 'text-xs sm:text-sm text-slate-400';
const MAIN_BOX = 'bg-[#0b121e] border border-cyan-500/30 rounded-3xl shadow-2xl';
const PPF_LBL = 'block text-[11px] font-bold text-slate-300 mb-1 uppercase tracking-wider';
const TX3 = 'text-xs text-slate-300';
const TX4 = 'text-xs text-slate-400';
const SUB_INP = `w-full ${CARD_B} rounded-xl p-2.5 text-xs text-white focus:border-cyan-500 focus:outline-none`;
const OPT_BOX = 'p-4 rounded-2xl bg-[#070c14] border border-cyan-500/30';
const fmtBookingPrice = (s: { id: string; priceRange: string }) =>
  s.id === 'paint-protection-film-ppf' || s.id === 'maintenance-servicing'
    ? s.priceRange.replace(/\s*-\s*PKR\s*/i, '–')
    : s.priceRange;

export const validateMaintenanceInputs = (
  odometerRaw: string,
  oilPreferenceRaw: string,
  requirementsRaw: string,
  badOdometerInput = false
): { error: string; odometer?: number; oilPreference?: string; maintenanceRequirements?: string } => {
  const odo = odometerRaw.trim();
  const num = odo ? Number(odo) : undefined;
  if (badOdometerInput || (odo && (!/^\d+$/.test(odo) || !Number.isSafeInteger(num) || (num as number) > 2000000))) {
    return { error: 'Enter a valid whole-number odometer reading (0–2,000,000 km) or leave blank.' };
  }
  const oilPreference = oilPreferenceRaw.trim() || undefined;
  if (oilPreference && oilPreference.length > 100) {
    return { error: 'Preferred engine oil or specification must be 100 characters or fewer.' };
  }
  const maintenanceRequirements = requirementsRaw.trim() || undefined;
  if (maintenanceRequirements && maintenanceRequirements.length > 300) {
    return { error: 'Additional maintenance requirements must be 300 characters or fewer.' };
  }
  return { error: '', odometer: num, oilPreference, maintenanceRequirements };
};

export const BookingView: React.FC<BookingViewProps> = ({
  onNavigate,
  initialServiceId,
}) => {
  // Wizard steps: 1 = Vehicle & Service, 2 = Branch & Schedule, 3 = Customer Info & Review, 4 = Success
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form State
  const [make, setMake] = useState<string>('Toyota');
  const [customMake, setCustomMake] = useState<string>('');
  const [model, setModel] = useState<string>('');
  const [year, setYear] = useState<string>('2022');
  const [fuelType, setFuelType] = useState<string>('Petrol');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [serviceSearch, setServiceSearch] = useState<string>('');
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState<string>('all');
  const [symptoms, setSymptoms] = useState<string>('');
  const [ppfRequestMode, setPpfRequestMode] = useState<'appointment' | 'quote'>('appointment');
  const [ppfCoverageArea, setPpfCoverageArea] = useState<string>('');
  const [ppfPaintCondition, setPpfPaintCondition] = useState<string>('');
  const [maintenanceOdometer, setMaintenanceOdometer] = useState<string>('');
  const [maintenanceOdometerInvalid, setMaintenanceOdometerInvalid] = useState<boolean>(false);
  const [maintenanceOilPreference, setMaintenanceOilPreference] = useState<string>('');
  const [maintenanceRequirements, setMaintenanceRequirements] = useState<string>('');
  
  // Location & Schedule State - Default: 'islamabad-hub' (HyperTune Garage - Islamabad Flagship Hub)
  const [locationId, setLocationId] = useState<string>('islamabad-hub');
  const [minDate] = useState<string>(getDefaultDate);
  const [date, setDate] = useState<string>(minDate);
  const [time, setTime] = useState<string>(TIME_SLOTS[0]);

  // Customer State
  const [customerName, setCustomerName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [preferredContact, setPreferredContact] = useState<'whatsapp' | 'call'>('whatsapp');
  const [isUrgent, setIsUrgent] = useState<boolean>(false);
  const [needsTransport, setNeedsTransport] = useState<boolean>(false);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');
  const [bookingResult, setBookingResult] = useState<{
    ref: string;
    whatsappUrl: string;
    date: string;
    time: string;
    branch: string;
    services: string;
    vehicle: string;
  } | null>(null);

  // Funnel tracking deduplication refs (StrictMode-safe and reset on new booking start)
  const hasTrackedStartRef = useRef<boolean>(false);
  const trackedStepsRef = useRef<Set<number>>(new Set());

  const resolvedEntry = useMemo(() => {
    const raw = (initialServiceId || '').trim();
    let requestedBrandSlug = '';
    let requestedServiceSlug = '';

    if (raw.includes('|')) {
      for (const part of raw.split('|')) {
        if (part.startsWith('brand:')) requestedBrandSlug = part.slice('brand:'.length).trim();
        else if (part.startsWith('service:')) requestedServiceSlug = part.slice('service:'.length).trim();
      }
    } else if (raw.startsWith('brand:')) {
      requestedBrandSlug = raw.slice('brand:'.length).trim();
    } else if (raw) {
      requestedServiceSlug = raw;
    }

    const serviceMatch = requestedServiceSlug
      ? servicesData.find(
          (s) => s.id === requestedServiceSlug || s.slug === requestedServiceSlug
        )
      : undefined;

    const brandSlugCandidate = (requestedBrandSlug || (!serviceMatch ? requestedServiceSlug : '')).toLowerCase();
    const brandMatch = brandSlugCandidate
      ? brandDirectory.find((b) => b.slug === brandSlugCandidate || b.id === brandSlugCandidate)
      : undefined;

    const entrySource =
      brandMatch && serviceMatch
        ? 'brand_and_service_prefill'
        : serviceMatch
          ? 'service_prefill'
          : brandMatch
            ? 'brand_prefill'
            : 'direct';

    const serviceContext = serviceMatch
      ? serviceMatch.id
      : brandMatch
        ? 'inspection-diagnostics'
        : 'engine-services';

    return { serviceMatch, brandMatch, entrySource, serviceContext };
  }, [initialServiceId]);

  // Fire booking_form_start once per genuine booking flow at Step 1 (StrictMode-safe)
  useEffect(() => {
    if (currentStep === 1 && !hasTrackedStartRef.current) {
      hasTrackedStartRef.current = true;
      trackBookingFormStart(resolvedEntry.serviceContext, resolvedEntry.entrySource);
    }
  }, [currentStep, resolvedEntry.serviceContext, resolvedEntry.entrySource]);

  // Set initial service and/or brand make if passed from props or URL
  useEffect(() => {
    const { serviceMatch, brandMatch } = resolvedEntry;

    if (brandMatch) {
      const displayMake = getBrandDisplayName(brandMatch.name);
      if (POPULAR_BRANDS.includes(displayMake)) {
        setMake(displayMake);
      }
    }

    if (serviceMatch) {
      setSelectedServices((prev) => (prev.includes(serviceMatch.id) ? prev : [serviceMatch.id]));
    } else if (brandMatch) {
      setSelectedServices((prev) => (prev.length > 0 ? prev : ['inspection-diagnostics']));
    } else if (selectedServices.length === 0) {
      setSelectedServices(['engine-services']);
    }
  }, [resolvedEntry]);

  // Toggle service selection
  const toggleService = (id: string) => {
    setFormError('');
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  // Add symptom quick tag
  const handleAddSymptomTag = (tag: string) => {
    setSymptoms((prev) => {
      if (prev.includes(tag)) return prev;
      return prev ? `${prev}, ${tag}` : tag;
    });
  };

  // Filtered services
  const filteredServices = useMemo(() => {
    const q = serviceSearch.trim().toLowerCase();
    return servicesData.filter((s) => {
      const matchesSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.shortDesc.toLowerCase().includes(q) ||
        s.subServices.some((sub) => sub.toLowerCase().includes(q));

      const matchesCategory =
        serviceCategoryFilter === 'all' ||
        (serviceCategoryFilter === 'hybrid'
          ? HYBRID_SERVICE_IDS.has(s.id)
          : s.category === serviceCategoryFilter);

      return matchesSearch && matchesCategory;
    });
  }, [serviceSearch, serviceCategoryFilter]);

  // Selected services data objects
  const selectedServiceObjects = useMemo(() => {
    return servicesData.filter((s) => selectedServices.includes(s.id));
  }, [selectedServices]);

  const isPpfSelected = selectedServices.includes('paint-protection-film-ppf');
  const isMaintenanceSelected = selectedServices.includes('maintenance-servicing');
  const isQuoteOnlyFlow = isPpfSelected && ppfRequestMode === 'quote';
  const checkMaint = () =>
    isMaintenanceSelected
      ? validateMaintenanceInputs(
          maintenanceOdometer,
          maintenanceOilPreference,
          maintenanceRequirements,
          maintenanceOdometerInvalid
        )
      : { error: '' };

  // Form validation before proceeding to next step
  const handleNextStep = (stepNumber: number) => {
    setFormError('');
    const flowMode: BookingFlowMode = isQuoteOnlyFlow ? 'ppf_quote' : 'appointment';
    const safeServiceContext = selectedServiceObjects.map((s) => s.id).join(',') || 'none';

    if (stepNumber === 2) {
      if (selectedServices.length === 0) {
        setFormError('Please select at least one workshop service to continue.');
        trackBookingSubmitError({
          errorStage: 'validation',
          flowMode,
          serviceContext: safeServiceContext,
          stepNumber: 1,
        });
        return;
      }
      const maintErr = checkMaint().error;
      if (maintErr) {
        setFormError(maintErr);
        trackBookingSubmitError({
          errorStage: 'validation',
          flowMode,
          serviceContext: safeServiceContext,
          stepNumber: 1,
        });
        return;
      }
      if (!trackedStepsRef.current.has(2)) {
        trackedStepsRef.current.add(2);
        trackAppointmentStep(2, 'Branch & Schedule', {
          flow_mode: flowMode,
          service_context: safeServiceContext,
        });
      }
    }
    if (stepNumber === 3) {
      if (!isQuoteOnlyFlow) {
        const err = validateScheduleDate(date);
        if (err) {
          setFormError(err);
          trackBookingSubmitError({
            errorStage: 'validation',
            flowMode,
            serviceContext: safeServiceContext,
            stepNumber: 2,
          });
          return;
        }
      }
      if (!trackedStepsRef.current.has(3)) {
        trackedStepsRef.current.add(3);
        trackAppointmentStep(3, 'Customer Details & Review', {
          flow_mode: flowMode,
          service_context: safeServiceContext,
        });
      }
    }
    setCurrentStep(stepNumber);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  // Handle final submission
  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const flowMode: BookingFlowMode = isQuoteOnlyFlow ? 'ppf_quote' : 'appointment';
    const safeServiceContext = selectedServiceObjects.map((s) => s.id).join(',') || 'none';

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    if (cleanName.length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      trackBookingSubmitError({
        errorStage: 'validation',
        flowMode,
        serviceContext: safeServiceContext,
        stepNumber: 3,
      });
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      setFormError('Please enter a valid WhatsApp or phone number.');
      trackBookingSubmitError({
        errorStage: 'validation',
        flowMode,
        serviceContext: safeServiceContext,
        stepNumber: 3,
      });
      return;
    }
    if (!isQuoteOnlyFlow) {
      const err = validateScheduleDate(date);
      if (err) {
        setFormError(err);
        trackBookingSubmitError({
          errorStage: 'validation',
          flowMode,
          serviceContext: safeServiceContext,
          stepNumber: 3,
        });
        return;
      }
    }
    const maintCheck = checkMaint();
    if (maintCheck.error) {
      setFormError(maintCheck.error);
      trackBookingSubmitError({
        errorStage: 'validation',
        flowMode,
        serviceContext: safeServiceContext,
        stepNumber: 3,
      });
      return;
    }

    setIsSubmitting(true);

    const vehicleMakeName = make === 'Other' && customMake ? customMake : make;
    const safeVehicleMake = POPULAR_BRANDS.includes(make) ? make : 'Other';
    const vehicleFull = `${year} ${vehicleMakeName} ${model || ''} (${fuelType})`.trim();
    const matchedLoc = locationsData.find((l) => l.id === locationId);
    const branchName = matchedLoc ? matchedLoc.branchName : 'HyperTune Garage - Islamabad Flagship Hub';
    const selectedServiceTitles =
      selectedServiceObjects.map((s) => s.title).join(', ') || 'Diagnostic Evaluation';
    const hasMaintenanceDetails = Boolean(
      isMaintenanceSelected &&
        (maintCheck.odometer !== undefined || maintCheck.oilPreference || maintCheck.maintenanceRequirements)
    );

    const effectiveTime = isQuoteOnlyFlow ? '' : time;
    const isNightExpress = !isQuoteOnlyFlow && /\(\s*Night Express\s*\)/i.test(effectiveTime);
    const priority = isUrgent
      ? isNightExpress
        ? 'URGENT / EXPRESS'
        : 'URGENT'
      : isNightExpress
        ? 'EXPRESS'
        : 'STANDARD';

    const fullNotes = [
      isQuoteOnlyFlow ? 'Intent: Preliminary PPF Quote (Flexible Schedule)' : '',
      isPpfSelected && ppfCoverageArea.trim() ? `PPF Coverage: ${ppfCoverageArea.trim()}` : '',
      isPpfSelected && ppfPaintCondition ? `Paint Status: ${ppfPaintCondition}` : '',
      symptoms ? `Symptoms/Issues: ${symptoms}` : '',
      priority !== 'STANDARD' ? `${priority} PRIORITY` : '',
      `Preferred Contact: ${preferredContact.toUpperCase()}`,
    ]
      .filter(Boolean)
      .join(' | ');

    try {
      const res = await fetch('/api/booking/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          phone: cleanPhone,
          email: email.trim(),
          vehicleMake: vehicleMakeName,
          vehicleModel: model || 'Standard Spec',
          year,
          location: branchName,
          service: selectedServiceTitles,
          date: isQuoteOnlyFlow ? '' : date,
          time: effectiveTime,
          isUrgent,
          pickup: needsTransport,
          priority,
          notes: fullNotes,
          ...(isMaintenanceSelected && maintCheck.odometer !== undefined ? { odometer: maintCheck.odometer } : {}),
          ...(isMaintenanceSelected && maintCheck.oilPreference ? { oilPreference: maintCheck.oilPreference } : {}),
          ...(isMaintenanceSelected && maintCheck.maintenanceRequirements
            ? { maintenanceRequirements: maintCheck.maintenanceRequirements }
            : {}),
        }),
      });

      let data: any = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (res.ok && data?.success) {
        const resultPayload = {
          ref: data.bookingRef,
          whatsappUrl: data.whatsappUrl,
          date: isQuoteOnlyFlow ? 'Flexible (Quote First)' : date,
          time: isQuoteOnlyFlow ? 'Schedule after quote' : time,
          branch: branchName,
          services: selectedServiceTitles,
          vehicle: vehicleFull,
        };
        trackAppointmentCompleted({
          bookingReference: data.bookingRef,
          services: selectedServiceTitles,
          serviceContext: safeServiceContext,
          workshopBranch: branchName,
          flowMode,
          hasMaintenanceDetails,
          vehicleMake: safeVehicleMake,
        });
        setBookingResult(resultPayload);
        setCurrentStep(4);
        window.scrollTo({ top: 100, behavior: 'smooth' });
      } else {
        trackBookingSubmitError({
          errorStage: 'api',
          httpStatus: res.status,
          flowMode,
          serviceContext: safeServiceContext,
          stepNumber: 3,
        });
        setFormError(
          data?.error ||
            `We could not confirm your booking (status ${res.status}). Please verify your details or contact us at +92 333 0177717.`
        );
      }
    } catch {
      trackBookingSubmitError({
        errorStage: 'network',
        flowMode,
        serviceContext: safeServiceContext,
        stepNumber: 3,
      });
      setFormError(
        'Network error while submitting your booking. Your appointment was not confirmed — please try again or call/WhatsApp +92 333 0177717.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    hasTrackedStartRef.current = false;
    trackedStepsRef.current.clear();
    setFormError('');
    setCurrentStep(1);
    setBookingResult(null);
    setCustomerName('');
    setPhone('');
    setEmail('');
    setSymptoms('');
    setPpfRequestMode('appointment');
    setPpfCoverageArea('');
    setPpfPaintCondition('');
    setMaintenanceOdometer('');
    setMaintenanceOdometerInvalid(false);
    setMaintenanceOilPreference('');
    setMaintenanceRequirements('');
    setIsUrgent(false);
    setNeedsTransport(false);
  };

  const errorBanner = formError ? (
    <div role="alert" className="p-3.5 rounded-xl bg-red-950/50 border border-red-500/40 text-red-200 text-xs flex items-start gap-2.5">
      <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
      <span>{formError}</span>
    </div>
  ) : null;

  return (
    <div className="pt-28 sm:pt-32 md:pt-36 pb-20 space-y-12">
      {/* Top Breadcrumb & Page Header */}
      <section className="bg-gradient-to-b from-[#0a111c] to-[#070b12] border-b border-cyan-500/20 py-10 px-4">
        <div className="max-w-7xl mx-auto space-y-4">
          <Breadcrumb
            items={getCoreBreadcrumbs('/book-appointment/')}
            onNavigate={onNavigate}
          />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Online Workshop Reservation</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                Book Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500">Service Appointment</span>
              </h1>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Reserve your dedicated repair bay at our primary workshop: <strong>HyperTune Garage - Islamabad Flagship Hub</strong> (Block E Police Foundation). Reserved scheduling, clear diagnostic assessments, and itemized quotes before work starts. (Our Rawalpindi facility is currently under development).
              </p>
            </div>

            {/* Quick Emergency Assistance Hotline */}
            <div className="bg-[#0b1424] border border-cyan-500/30 p-5 rounded-2xl flex items-center gap-4 shrink-0 shadow-lg shadow-cyan-950/40">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0">
                <Phone className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Need Immediate Assistance?
                </span>
                <a
                  href="tel:+923330177717"
                  onClick={() => trackPhoneClick('booking_assistance_banner')}
                  className="text-lg font-black text-white hover:text-cyan-400 transition-colors block"
                >
                  +92 333 0177717
                </a>
              </div>
            </div>
          </div>

          {/* Value Assurance Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800/80 text-xs">
            {[
              [ShieldCheck, 'text-cyan-400', 'Itemized Written Estimates'],
              [CheckCircle2, 'text-emerald-400', 'Transparent Parts Options'],
              [Wrench, 'text-cyan-400', 'Express Diagnostic Bays'],
              [MessageCircle, 'text-emerald-400', 'WhatsApp Estimate & Updates'],
            ].map(([Icon, cls, label], i) => {
              const BadgeIcon = Icon as React.FC<{ className?: string }>;
              return (
                <div key={i} className="flex items-center gap-2 text-slate-300 bg-[#070d17] p-2.5 rounded-xl border border-slate-800">
                  <BadgeIcon className={`w-4 h-4 ${cls} shrink-0`} />
                  <span className="font-semibold">{label as string}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Booking Wizard Container */}
      <section className="max-w-7xl mx-auto px-4">
        {currentStep < 4 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Step-by-Step Interactive Form (8 Cols) */}
            <div className="lg:col-span-8 bg-[#0b121e] border border-cyan-500/20 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-8">
              
              {/* Step Navigation Progress Header */}
              <div className="grid grid-cols-3 gap-2 border-b border-slate-800 pb-6">
                {[
                  { num: 1, label: 'Vehicle & Service' },
                  { num: 2, label: 'Branch & Schedule' },
                  { num: 3, label: 'Contact & Review' },
                ].map((s) => (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => {
                      if (s.num < currentStep) setCurrentStep(s.num);
                    }}
                    className={`flex flex-col sm:flex-row items-center sm:items-center gap-2 p-3 rounded-2xl transition-all text-center sm:text-left ${
                      currentStep === s.num
                        ? 'bg-cyan-500/15 border border-cyan-500/40 text-white font-bold'
                        : currentStep > s.num
                        ? 'bg-slate-900/60 border border-slate-800 text-slate-300 hover:border-slate-700 cursor-pointer'
                        : 'bg-slate-950/40 border border-slate-900 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${
                        currentStep === s.num
                          ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                          : currentStep > s.num
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {currentStep > s.num ? <Check className="w-4 h-4 stroke-[3]" /> : s.num}
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-wider block text-slate-400 font-medium">
                        Step 0{s.num}
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold truncate block">
                        {s.label}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* STEP 1: VEHICLE & SERVICE SELECTION */}
              {currentStep === 1 && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="space-y-1">
                    <h2 className={H2_CLS}>
                      <Car className="w-6 h-6 text-cyan-400" />
                      <span>Step 1: Your Vehicle & Required Services</span>
                    </h2>
                    <p className={SUB_CLS}>
                      Select your car manufacturer, model, and the services you would like performed.
                    </p>
                  </div>

                  {/* Vehicle Make Selection */}
                  <div className="space-y-2.5">
                    <label className={LBL_2}>
                      Select Vehicle Manufacturer *
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                      {POPULAR_BRANDS.map((brand) => (
                        <button
                          key={brand}
                          type="button"
                          onClick={() => setMake(brand)}
                          className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                            make === brand
                              ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/25 font-extrabold scale-[1.02]'
                              : `${DARK_B} text-slate-300 hover:border-slate-700 hover:text-white`
                          }`}
                        >
                          {brand}
                        </button>
                      ))}
                    </div>

                    {make === 'Other' && (
                      <div className="pt-2">
                        <input
                          type="text"
                          value={customMake}
                          onChange={(e) => setCustomMake(e.target.value)}
                          placeholder="Type your car make (e.g. Haval, Chery, Peugeot, Lexus)"
                          className="w-full bg-[#070c14] border border-cyan-500/50 rounded-xl p-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        />
                      </div>
                    )}
                  </div>

                  {/* Vehicle Model & Year & Engine */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={LBL_CLS}>Model / Variant *</label>
                      <input type="text" value={model} onChange={(e) => setModel(e.target.value)} placeholder="e.g. Civic RS / Fortuner / 530i / Prius" className={INP_CLS} />
                    </div>
                    <div>
                      <label className={LBL_CLS}>Model Year</label>
                      <select value={year} onChange={(e) => setYear(e.target.value)} className={INP_CLS}>
                        {Array.from({ length: 25 }, (_, i) => 2026 - i).map((y) => (
                          <option key={y} value={y.toString()}>{y}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={LBL_CLS}>Engine / Powertrain</label>
                      <select value={fuelType} onChange={(e) => setFuelType(e.target.value)} className={INP_CLS}>
                        {[
                          ['Petrol', 'Petrol / Gasoline'],
                          ['Turbo Petrol', 'Turbocharged Petrol'],
                          ['Hybrid / HEV', 'Hybrid (HEV / PHEV)'],
                          ['Diesel', 'Diesel / Turbo Diesel'],
                          ['Electric (EV)', 'Full Electric (EV)'],
                        ].map(([v, l]) => (
                          <option key={v} value={v}>{l}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Service Selection Filter & List */}
                  <div className="space-y-3 pt-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label className={LBL_2}>
                        Select Services Required ({selectedServices.length} Selected) *
                      </label>
                      <div className="relative w-full sm:w-64">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          value={serviceSearch}
                          onChange={(e) => setServiceSearch(e.target.value)}
                          placeholder="Search service..."
                          className={`w-full ${DARK_B} rounded-xl pl-9 pr-3 py-1.5 text-xs text-white focus:border-cyan-500 focus:outline-none`}
                        />
                      </div>
                    </div>

                    {/* Category Filter Pills */}
                    <div className="flex flex-wrap items-center gap-1.5 pb-1 text-xs">
                      {BOOKING_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setServiceCategoryFilter(cat.id)}
                          className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors font-semibold ${
                            serviceCategoryFilter === cat.id
                              ? 'bg-cyan-500 text-slate-950 font-bold'
                              : `${DARK_B} text-slate-400 hover:text-white`
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    {/* Services Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
                      {filteredServices.map((s) => {
                        const isSelected = selectedServices.includes(s.id);
                        return (
                          <div
                            key={s.id}
                            onClick={() => toggleService(s.id)}
                            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-cyan-950/50 border-cyan-500 text-white shadow-md shadow-cyan-950/50'
                                : `${DARK_B} text-slate-300 hover:border-slate-700`
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-bold text-sm leading-tight text-white">
                                {s.title}
                              </h3>
                              <div
                                className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                                  isSelected
                                    ? 'bg-cyan-500 border-cyan-400 text-slate-950'
                                    : 'border-slate-700 bg-slate-900'
                                }`}
                              >
                                {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                              </div>
                            </div>
                            <p className={`${TX4} mt-1 line-clamp-2`}>
                              {s.shortDesc}
                            </p>
                            <div className="mt-2.5 flex items-center justify-between text-[11px] pt-2 border-t border-slate-800/60">
                              <span className="text-cyan-400 font-extrabold">
                                {fmtBookingPrice(s)}
                              </span>
                              <span className="text-slate-400">
                                Est: {s.estimatedTime}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {isPpfSelected && (
                    <div className={`${OPT_BOX} space-y-4`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                          Optional PPF Quote &amp; Paint Details
                        </span>
                        <div className="flex flex-wrap gap-1.5 text-[11px]">
                          {[
                            ['appointment', 'Book Workshop Slot'],
                            ['quote', 'Preliminary Quote First (Flexible Date)'],
                          ].map(([mode, lbl]) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => setPpfRequestMode(mode as 'appointment' | 'quote')}
                              className={`px-3 py-1 rounded-lg border font-bold transition-colors ${
                                ppfRequestMode === mode
                                  ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                                  : `${CARD_B} text-slate-300 hover:border-slate-700`
                              }`}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="ppf-coverage-area" className={PPF_LBL}>
                            Preferred Coverage Area / Panels (Optional)
                          </label>
                          <input
                            id="ppf-coverage-area"
                            type="text"
                            maxLength={140}
                            value={ppfCoverageArea}
                            onChange={(e) => setPpfCoverageArea(e.target.value)}
                            placeholder="e.g. partial-area, front-end, full-body, or selected panels"
                            className={SUB_INP}
                          />
                        </div>

                        <div>
                          <span className={PPF_LBL}>
                            Paint Condition (Optional)
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {['Factory Paint', 'Repainted Panels', 'Not Sure / Inspect'].map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setPpfPaintCondition((prev) => (prev === opt ? '' : opt))}
                                className={`px-2.5 py-2 rounded-xl border text-[11px] font-semibold transition-colors ${
                                  ppfPaintCondition === opt
                                    ? 'bg-cyan-950/70 border-cyan-500 text-cyan-300'
                                    : `${CARD_B} text-slate-300 hover:border-slate-700`
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Optional enquiry details only — exact coverage scope, film options and quote are confirmed after workshop inspection.
                      </p>
                    </div>
                  )}

                  {isMaintenanceSelected && (
                    <div className={`${OPT_BOX} space-y-3`}>
                      <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">
                        Optional Maintenance Details
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="maintenance-odometer" className={PPF_LBL}>
                            Current Odometer Reading (km) (Optional)
                          </label>
                          <input
                            id="maintenance-odometer"
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={2000000}
                            step={1}
                            value={maintenanceOdometer}
                            onChange={(e) => {
                              setFormError('');
                              setMaintenanceOdometerInvalid(Boolean(e.currentTarget.validity?.badInput));
                              setMaintenanceOdometer(e.target.value);
                            }}
                            placeholder="e.g. 65000"
                            className={SUB_INP}
                          />
                        </div>
                        <div>
                          <label htmlFor="maintenance-oil-preference" className={PPF_LBL}>
                            Preferred Engine Oil or Spec (Optional)
                          </label>
                          <input
                            id="maintenance-oil-preference"
                            type="text"
                            maxLength={100}
                            value={maintenanceOilPreference}
                            onChange={(e) => { setFormError(''); setMaintenanceOilPreference(e.target.value); }}
                            placeholder="e.g. 0W-20 / 5W-30 API SP (optional)"
                            className={SUB_INP}
                          />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="maintenance-requirements" className={PPF_LBL}>
                          Additional Maintenance Requirements (Optional)
                        </label>
                        <textarea
                          id="maintenance-requirements"
                          rows={2}
                          maxLength={300}
                          value={maintenanceRequirements}
                          onChange={(e) => { setFormError(''); setMaintenanceRequirements(e.target.value); }}
                          placeholder="e.g. air/cabin filter check or coolant check"
                          className={`${SUB_INP} resize-none`}
                        />
                      </div>
                      <p className="text-[11px] text-slate-400">
                        All optional — leave oil blank if unsure; market-available engine oil brands can be arranged on request subject to vehicle compatibility and supplier availability. Basic Maintenance starts from PKR 1,000; Oil Change &amp; Periodic Maintenance ranges PKR 6,000–18,000 (overall range PKR 1,000–20,000), depending on package, vehicle requirements, and confirmed scope.
                      </p>
                    </div>
                  )}

                  {/* Vehicle Symptoms / Notes */}
                  <div className="space-y-2 pt-2">
                    <label className={LBL_2}>
                      Specific Symptoms / Fault Codes / Requests (Optional)
                    </label>
                    
                    {/* Quick Symptom Tags */}
                    <div className="flex flex-wrap gap-1.5 pb-1">
                      {SYMPTOM_TAGS.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleAddSymptomTag(tag)}
                          className={`text-[11px] px-2.5 py-1 rounded-md ${DARK_B} text-slate-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors`}
                        >
                          + {tag}
                        </button>
                      ))}
                    </div>

                    <textarea
                      rows={3}
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                      placeholder="Describe any unusual noises, dashboard warning lights, vibration under braking, or specific maintenance requests..."
                      className={`${INP_CLS} resize-none`}
                    />
                  </div>

                  {errorBanner}

                  {/* Step 1 Actions */}
                  <div className="pt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleNextStep(2)}
                      className={PRI_BTN}
                    >
                      <span>Proceed to Branch & Schedule</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: BRANCH & SCHEDULE */}
              {currentStep === 2 && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-[11px] font-bold uppercase">
                      <Building2 className="w-3 h-3" />
                      <span>Default: HyperTune Garage - Islamabad Flagship Hub</span>
                    </div>
                    <h2 className={`${H2_CLS} pt-1`}>
                      <MapPin className="w-6 h-6 text-cyan-400" />
                      <span>Step 2: Workshop Location & Preferred Time Slot</span>
                    </h2>
                    <p className={SUB_CLS}>
                      All active appointments are scheduled at our Islamabad Flagship Hub. (Rawalpindi Hub is opening soon).
                    </p>
                  </div>

                  {/* Branch Selector Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {locationsData.map((loc) => {
                      const isSelected = locationId === loc.id;
                      const isDefaultHub = loc.isOperational;
                      
                      if (!loc.isOperational) {
                        return (
                          <div
                            key={loc.id}
                            className="p-5 rounded-2xl border border-amber-500/30 bg-[#070c14]/80 text-slate-400 space-y-3 relative overflow-hidden"
                          >
                            <div className="inline-flex items-center gap-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-black uppercase px-2 py-0.5 rounded-md">
                              ✦ Opening Soon • Under Development
                            </div>

                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2 font-black text-sm sm:text-base text-slate-300 leading-tight">
                                <MapPin className="w-5 h-5 shrink-0 text-amber-400" />
                                <span>{loc.branchName}</span>
                              </div>
                              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 shrink-0">
                                {loc.city}
                              </span>
                            </div>

                            <p className="text-xs text-amber-200/90 italic leading-relaxed bg-amber-500/10 p-3 rounded-xl border border-amber-500/20">
                              &ldquo;{loc.statusNotice}&rdquo;
                            </p>

                            <p className="text-[11px] text-slate-400">
                              Appointments are currently serviced at our Islamabad Flagship Hub.
                            </p>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={loc.id}
                          onClick={() => setLocationId(loc.id)}
                          className={`p-5 rounded-2xl border cursor-pointer transition-all space-y-3 relative overflow-hidden ${
                            isSelected
                              ? 'bg-cyan-950/50 border-cyan-500 text-white shadow-xl shadow-cyan-950/50 ring-2 ring-cyan-400/80'
                              : `${DARK_B} text-slate-300 hover:border-slate-700`
                          }`}
                        >
                          {isDefaultHub && (
                            <div className="inline-flex items-center gap-1 bg-cyan-500 text-slate-950 text-[10px] font-black uppercase px-2 py-0.5 rounded-md mb-1">
                              ★ Active Flagship Hub
                            </div>
                          )}

                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 font-black text-sm sm:text-base leading-tight">
                              <MapPin className={`w-5 h-5 shrink-0 ${isSelected ? 'text-cyan-400' : 'text-slate-400'}`} />
                              <span>{loc.branchName}</span>
                            </div>
                            <span
                              className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                                isSelected
                                  ? 'bg-cyan-500 text-slate-950'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {loc.city}
                            </span>
                          </div>

                          {loc.address && (
                            <p className={`${TX4} leading-relaxed`}>
                              {loc.address}
                            </p>
                          )}

                          <div className={`space-y-1 ${TX3} pt-2 border-t border-slate-800/80`}>
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-cyan-400" />
                              <span>Sat - Thu: 10:00 AM - 10:00 PM (Fri Off)</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5 text-cyan-400" />
                              <span>Direct: {loc.phone}</span>
                            </div>
                          </div>

                          {loc.workshopSpecs && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {loc.workshopSpecs.slice(0, 3).map((spec, i) => (
                                <span
                                  key={i}
                                  className="text-[10px] bg-slate-900/90 text-cyan-300 border border-cyan-500/20 px-2 py-0.5 rounded-md"
                                >
                                  ✓ {spec}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Date & Time Slot Selector */}
                  {isQuoteOnlyFlow ? (
                    <div className="p-4 rounded-2xl bg-[#070c14] border border-cyan-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">
                          Preliminary Quote Mode — Flexible Schedule
                        </span>
                        <p className={TX3}>
                          No fixed workshop date is required yet. Our Islamabad team will review your PPF enquiry and confirm timing after sharing an estimate.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPpfRequestMode('appointment')}
                        className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white shrink-0 transition-colors"
                      >
                        Pick Specific Date Instead
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div>
                        <label className={`${LBL_2} mb-1.5 flex items-center gap-1.5`}>
                          <Calendar className="w-4 h-4 text-cyan-400" />
                          <span>Preferred Appointment Date *</span>
                        </label>
                        <input
                          type="date"
                          min={minDate}
                          value={date}
                          onChange={(e) => {
                            const v = e.target.value;
                            if (!v) {
                              setFormError('');
                              setDate('');
                              return;
                            }
                            const err = validateScheduleDate(v);
                            if (err) {
                              setFormError(err);
                              return;
                            }
                            setFormError('');
                            setDate(v);
                          }}
                          className={INP_CLS}
                        />
                        <p className={`text-[11px] mt-1 ${formError === FRIDAY_MSG ? 'text-red-400 font-semibold' : 'text-amber-400'}`}>
                          {formError === FRIDAY_MSG ? FRIDAY_MSG : 'Note: Fridays are weekly maintenance off days.'}
                        </p>
                      </div>

                      <div>
                        <label className={`${LBL_2} mb-1.5 flex items-center gap-1.5`}>
                          <Clock className="w-4 h-4 text-cyan-400" />
                          <span>Preferred Time Slot *</span>
                        </label>
                        <select
                          value={time}
                          onChange={(e) => setTime(e.target.value)}
                          className={INP_CLS}
                        >
                          {TIME_SLOTS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Direct workshop bay & priority slot reserved for your vehicle.
                        </p>
                      </div>
                    </div>
                  )}

                  {errorBanner}

                  {/* Step 2 Navigation Actions */}
                  <div className="pt-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setFormError('');
                        setCurrentStep(1);
                      }}
                      className={BACK_BTN}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Vehicle</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNextStep(3)}
                      className={PRI_BTN}
                    >
                      <span>Proceed to Customer Details</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: CUSTOMER DETAILS & FINAL REVIEW */}
              {currentStep === 3 && (
                <form onSubmit={handleSubmitBooking} className="space-y-6 animate-in fade-in duration-300">
                  <div className="space-y-1">
                    <h2 className={H2_CLS}>
                      <User className="w-6 h-6 text-cyan-400" />
                      <span>Step 3: Contact Information & Final Confirmation</span>
                    </h2>
                    <p className={SUB_CLS}>
                      We will send your digital booking voucher and appointment reminder directly to your phone.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={LBL_CLS}>Full Name *</label>
                      <input type="text" required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="e.g. Usman Malik" className={INP_CLS} />
                    </div>
                    <div>
                      <label className={LBL_CLS}>WhatsApp / Phone Number *</label>
                      <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 0333 0177717 / +92 300 1234567" className={INP_CLS} />
                    </div>
                    <div>
                      <label className={LBL_CLS}>Email Address (Optional)</label>
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="e.g. usman@example.com" className={INP_CLS} />
                    </div>
                    <div>
                      <label className={LBL_CLS}>Preferred Contact Mode</label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          ['whatsapp', 'WhatsApp', MessageCircle, 'bg-emerald-600/20 border-emerald-500 text-emerald-400 font-extrabold'],
                          ['call', 'Phone Call', Phone, 'bg-cyan-600/20 border-cyan-500 text-cyan-400 font-extrabold'],
                        ].map(([mode, lbl, IconComp, activeCls]) => {
                          const Icon = IconComp as React.FC<{ className?: string }>;
                          return (
                            <button
                              key={mode as string}
                              type="button"
                              onClick={() => setPreferredContact(mode as 'whatsapp' | 'call')}
                              className={`py-3 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                                preferredContact === mode ? activeCls : `${DARK_B} text-slate-400`
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              <span>{lbl as string}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Urgent & Transport Assistance Checkboxes */}
                  <div className="space-y-3">
                    {[
                      ['booking-urgent', isUrgent, setIsUrgent, 'Mark as Urgent / Same-Day Express Service?', 'For critical breakdowns, overheating, or emergency diagnostic scans.'],
                      ['booking-transport', needsTransport, setNeedsTransport, 'Request Vehicle Transport Assistance? (Subject to confirmation)', 'Workshop vehicle transport assistance is available subject to confirmation of applicable arrangements upon booking.'],
                    ].map(([id, checked, setter, title, desc]) => (
                      <div key={id as string} className={`p-4 ${DARK_B} rounded-2xl flex items-center justify-between gap-4`}>
                        <label htmlFor={id as string} className="text-xs space-y-0.5 cursor-pointer">
                          <span className="font-bold text-white block">{title as string}</span>
                          <span className="text-slate-400">{desc as string}</span>
                        </label>
                        <input
                          id={id as string}
                          type="checkbox"
                          checked={checked as boolean}
                          onChange={(e) => (setter as (v: boolean) => void)(e.target.checked)}
                          className="w-5 h-5 accent-cyan-500 rounded cursor-pointer shrink-0"
                        />
                      </div>
                    ))}
                  </div>

                  {errorBanner}

                  {/* Step 3 Navigation Actions */}
                  <div className="pt-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setFormError('');
                        setCurrentStep(2);
                      }}
                      className={BACK_BTN}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Schedule</span>
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-9 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-sm flex items-center gap-2 shadow-2xl shadow-cyan-500/40 active:scale-95 transition-all disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center gap-2">
                          <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                          <span>Reserving Your Slot...</span>
                        </div>
                      ) : (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-slate-950" />
                          <span>Confirm & Book Appointment</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Right: Real-Time Sticky Order Summary Sidebar (4 Cols) */}
            <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className={`${MAIN_BOX} p-6 space-y-6`}>
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold">
                      <FileText className="w-4 h-4" />
                    </div>
                    <h3 className="font-black text-base text-white">Booking Summary</h3>
                  </div>
                  <span className="text-[11px] font-bold text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-2 py-0.5 rounded-full">
                    {locationId === 'islamabad-hub' ? 'Islamabad Flagship Hub' : 'Rawalpindi Hub'}
                  </span>
                </div>

                {/* Summary Items */}
                <div className="space-y-3.5 text-xs">
                  {/* Vehicle */}
                  <div className="space-y-1">
                    <span className="text-slate-400 block font-semibold">Selected Vehicle</span>
                    <div className={`font-extrabold text-white ${DARK_B} p-2.5 rounded-xl flex items-center justify-between`}>
                      <span>{year} {make === 'Other' && customMake ? customMake : make} {model || 'Vehicle'}</span>
                      <span className="text-cyan-400 text-[11px] font-bold">{fuelType}</span>
                    </div>
                  </div>

                  {/* Selected Services */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-semibold">Services ({selectedServiceObjects.length})</span>
                      <span className="text-[11px] text-cyan-400 font-bold">Estimated Cost</span>
                    </div>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {selectedServiceObjects.length === 0 ? (
                        <div className={`text-slate-500 italic p-2 ${DARK_B} rounded-xl`}>
                          No service selected yet.
                        </div>
                      ) : (
                        selectedServiceObjects.map((s) => (
                          <div
                            key={s.id}
                            className={`${DARK_B} p-2.5 rounded-xl flex items-start justify-between gap-2`}
                          >
                            <div>
                              <span className="font-bold text-white block leading-tight">{s.title}</span>
                              <span className="text-[10px] text-slate-400">Est: {s.estimatedTime}</span>
                            </div>
                            <span className="text-cyan-400 font-bold shrink-0 text-right">{fmtBookingPrice(s)}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Location & Time */}
                  <div className="space-y-1 pt-1 border-t border-slate-800/80">
                    <span className="text-slate-400 block font-semibold">Appointment Schedule</span>
                    <div className={`${DARK_B} p-2.5 rounded-xl space-y-1 text-slate-300`}>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span className="font-bold text-white">
                          {locationsData.find(l => l.id === locationId)?.branchName || 'HyperTune Garage - Islamabad Flagship Hub'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-cyan-400 font-semibold">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span>{isQuoteOnlyFlow ? 'Flexible (Preliminary Quote First)' : `${date} (${time.split(' ')[0]} ${time.split(' ')[1]})`}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* HyperTune Guarantees */}
                <div className="p-3.5 bg-gradient-to-r from-cyan-950/40 to-blue-950/40 border border-cyan-500/20 rounded-2xl space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-black text-cyan-400">
                    <Award className="w-4 h-4" />
                    <span>HyperTune Service Promise</span>
                  </div>
                  <ul className="space-y-1 text-slate-300 text-[11px]">
                    <li>• Upfront assessment before repairs start</li>
                    <li>• Zero hidden charges with prior price approval</li>
                    <li>• Service-specific terms confirmed on invoice</li>
                  </ul>
                </div>

                {/* Quick Call or WhatsApp Direct */}
                <div className="pt-1 flex flex-col gap-2">
                  <a
                    href="https://wa.me/923330177717?text=Hi%20HyperTune%20Garage%2C%20I%20have%20a%20question%20before%20booking%20my%20service%20appointment."
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackWhatsAppClick(
                        'booking_sidebar',
                        selectedServiceObjects.map((s) => s.title).join(', ') || undefined
                      )
                    }
                    className="w-full py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Chat on WhatsApp Directly</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* STEP 4: SUCCESS CONFIRMATION STATE */
          <div className={`max-w-3xl mx-auto ${MAIN_BOX} p-8 md:p-12 text-center space-y-8 animate-in zoom-in-95 duration-300`}>
            <div className="w-20 h-20 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 flex items-center justify-center mx-auto shadow-xl shadow-cyan-500/20">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <div className="space-y-2">
              <span className="text-cyan-400 font-extrabold text-xs uppercase tracking-widest block">
                Appointment Reserved Successfully
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white">
                Booking Confirmed!
              </h2>
              <p className="text-slate-300 text-sm max-w-md mx-auto">
                Thank you, <strong>{customerName}</strong>. Your workshop service slot has been logged into our workshop scheduling queue.
              </p>
            </div>

            {/* Reference Box */}
            {bookingResult && (
              <div className="p-4 bg-[#070c14] border border-cyan-500/40 rounded-2xl max-w-md mx-auto space-y-1">
                <span className="text-xs text-slate-400 font-semibold">Your Official Booking Reference</span>
                <div className="text-2xl sm:text-3xl font-black text-cyan-400 tracking-wider">
                  {bookingResult.ref}
                </div>
              </div>
            )}

            {/* Booking Summary Table */}
            {bookingResult && (
              <div className={`${DARK_B} p-6 rounded-2xl max-w-xl mx-auto text-xs text-left text-slate-300 space-y-3`}>
                {[
                  ['Customer:', `${customerName} (${phone})`, 'text-white'],
                  ['Vehicle:', bookingResult.vehicle, 'text-white'],
                  ['Workshop Location:', bookingResult.branch, 'text-white'],
                  ['Scheduled Date & Time:', `${bookingResult.date} • ${bookingResult.time}`, 'text-cyan-400'],
                  ['Services:', bookingResult.services, 'text-white text-right max-w-xs'],
                ].map(([k, v, cls], i) => (
                  <div key={k} className={`flex justify-between${i < 4 ? ' border-b border-slate-800 pb-2.5' : ''}`}>
                    <span className="text-slate-400">{k}</span>
                    <span className={`font-bold ${cls}`}>{v}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Primary Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              {bookingResult && (
                <a
                  href={bookingResult.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick('booking_confirmation_step', bookingResult.services)}
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-emerald-600/30 transition-all active:scale-95"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Send Confirmation via WhatsApp</span>
                </a>
              )}
              <button
                type="button"
                onClick={handleResetForm}
                className={`${STEP4_BTN} bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm transition-colors`}
              >
                Book Another Appointment
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className={`${STEP4_BTN} bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 font-bold text-sm hover:bg-cyan-950 transition-colors`}
              >
                Back to Home Page
              </button>
            </div>
          </div>
        )}
      </section>

      {/* APPOINTMENT FAQS */}
      <section className="max-w-7xl mx-auto px-4 pt-10 border-t border-slate-800/80 space-y-8">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <span className="text-cyan-400 font-bold text-xs uppercase tracking-widest">
            Helpful Advice
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Appointment Frequently Asked Questions
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm">
            Everything you need to know about scheduling your car repair, detailing, or maintenance at HyperTune Garage.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto">
          {APPOINTMENT_FAQS.map((faq, idx) => (
            <div
              key={idx}
              className={`p-6 rounded-2xl ${CARD_B} space-y-2`}
            >
              <h3 className="font-bold text-sm sm:text-base text-white flex items-start gap-2">
                <HelpCircle className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <span>{faq.q}</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pl-7">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* WORKSHOP LOCATIONS STRIP */}
      <section className="max-w-7xl mx-auto px-4 pt-8">
        <div className="bg-gradient-to-r from-[#070e1a] via-[#0b1527] to-[#070e1a] border border-cyan-500/30 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-cyan-400 uppercase tracking-wider">
              <MapPin className="w-4 h-4" />
              <span>Workshop Facilities</span>
            </div>
            <h3 className={H2_CLS.replace('flex items-center gap-2', '')}>
              Visiting in Person? Here is Where to Find Us
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              <strong>Islamabad Flagship Hub:</strong> Shop 1-G, Ground Floor, Central Ave, O-9 Block E Police Foundation, Islamabad, 44000, Pakistan • <strong>Rawalpindi Hub:</strong> Opening soon — our new branch is currently under development.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {[
              ['btn', 'View Branch Maps & Hours', 'px-6 py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs sm:text-sm transition-all shadow-lg shadow-cyan-500/20 active:scale-95'],
              ['tel', 'Call +92 333 0177717', 'px-6 py-3.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold text-xs sm:text-sm hover:border-cyan-500/40 transition-colors'],
            ].map(([kind, label, cls]) =>
              kind === 'btn' ? (
                <button key={kind} onClick={() => onNavigate('locations')} className={cls}>{label}</button>
              ) : (
                <a key={kind} href="tel:+923330177717" onClick={() => trackPhoneClick('booking_locations_strip')} className={cls}>{label}</a>
              )
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
