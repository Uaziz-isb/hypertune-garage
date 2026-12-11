import React from 'react';
import { PageId } from '../types';
import { findServiceBySlug, servicesData } from '../data/servicesData';
import { locationsData } from '../data/locationsData';
import { serviceGuideMap } from '../data/guideData';
import { images } from '../data/images';
import { SEOHead } from '../components/SEOHead';
import { buildServiceDetailSchemas } from '../utils/serviceSchema';
import { SERVICE_INLINE_LINKS } from '../utils/brandServiceLinks';
import { Breadcrumb } from '../components/Breadcrumb';
import { buildDetailBreadcrumbs } from '../utils/breadcrumbs';
import { FAQSection } from '../components/FAQSection';
import { NotFoundView } from './NotFoundView';
import { trackWhatsAppClick, trackPhoneClick } from '../utils/analytics';
import {
  Wrench,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  MessageCircle,
  ArrowRight,
  Tag,
  Award,
  MapPin,
  Clock,
  Phone
} from 'lucide-react';

interface ServiceDetailProps {
  slug?: string;
  onNavigate: (page: PageId, slug?: string) => void;
  onOpenBooking: (serviceId?: string) => void;
}

const VERIFIED_REPAIR_WARRANTY_SLUGS = new Set([
  'engine-services',
  'brake-suspension-steering',
  'transmission-drivetrain',
  'car-ac-repair',
]);

const DARK_CARD = 'bg-[#0b121e] border border-slate-800';
const CARD_CLS = `p-3.5 ${DARK_CARD} rounded-2xl`;
const PANEL_CLS = `${DARK_CARD} rounded-3xl p-6 md:p-8`;
const SUB_CLS = 'p-4 rounded-2xl bg-[#070c14] border border-slate-800';
const EYEBROW_CLS = 'text-cyan-400 font-bold text-xs uppercase tracking-widest';
const BODY_SM_CLS = 'text-xs sm:text-sm text-slate-300 leading-relaxed';
const CALLOUT_BOX = 'p-6 md:p-8 bg-[#070c14] border border-cyan-500/20 rounded-3xl';
const ICON_C = 'w-4 h-4 text-cyan-400 shrink-0';
const TX3 = 'text-xs text-slate-300';
const TX4 = 'text-xs text-slate-400';

export const ServiceDetailView: React.FC<ServiceDetailProps> = ({
  slug,
  onNavigate,
  onOpenBooking,
}) => {
  const service = findServiceBySlug(slug);
  if (!service) {
    return <NotFoundView onNavigate={onNavigate} />;
  }
  const hasVerifiedWarranty = VERIFIED_REPAIR_WARRANTY_SLUGS.has(service.slug);
  const isPpf = service.slug === 'paint-protection-film-ppf';
  const isMaint = service.slug === 'maintenance-servicing';
  const maintHeroAlt =
    'HyperTune Garage indoor workshop in Islamabad with a vehicle on a two-post lift beside a wheel alignment bay';
  const fmtPrice = (v: string) =>
    isPpf || isMaint ? v.replace(/\s*(?:-|to)\s*(?:PKR\s*)?/i, '–') : v;
  const h = service.headings;

  // Filter 3 related services for internal linking (allow targeted service-level overrides)
  const relatedServices = service.relatedServiceSlugs?.length
    ? service.relatedServiceSlugs
        .map((relSlug) => servicesData.find((s) => s.slug === relSlug))
        .filter((s): s is NonNullable<typeof s> => Boolean(s))
    : servicesData
        .filter((s) => s.id !== service.id)
        .slice(0, 3);

  // Generate JSON-LD Schema (AutoRepair + Service with image + BreadcrumbList)
  const serviceUrl = `https://hypertunegarage.pk/services/${service.slug}/`;
  const customSchema = buildServiceDetailSchemas(service);

  return (
    <div className="pt-32 md:pt-36 pb-16 space-y-12">
      {/* SEO Head component */}
      <SEOHead
        title={service.seo.seoTitle}
        description={service.seo.metaDescription}
        canonicalUrl={serviceUrl}
        path={`/services/${service.slug}/`}
        ogImage={service.image}
        ogImageAlt={isMaint ? maintHeroAlt : `${service.title} service at HyperTune Garage Islamabad`}
        schema={customSchema}
      />

      {/* Breadcrumb Navigation */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-slate-800">
          <Breadcrumb
            items={buildDetailBreadcrumbs('services', service.title, service.slug)}
            onNavigate={onNavigate}
          />

          <button
            onClick={() => onNavigate('services')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl ${DARK_CARD} text-slate-300 hover:text-white font-bold text-xs transition-colors`}
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span>View All Services</span>
          </button>
        </div>
      </div>

      {/* Hero Header Section */}
      <section className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 bg-cyan-950/60 border border-cyan-500/30 px-3.5 py-1.5 rounded-full text-cyan-400 font-bold text-xs uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>
              {hasVerifiedWarranty
                ? 'HyperTune Garage • Parts Warranty Available • Islamabad & Rawalpindi'
                : 'HyperTune Garage • Islamabad & Rawalpindi'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
            {service.seo.h1Heading || service.title}
          </h1>

          <div className="p-4 bg-cyan-950/20 border border-cyan-500/20 rounded-2xl">
            <p className="text-cyan-200 text-sm font-semibold leading-relaxed text-justify">
              {service.shortDesc}
            </p>
          </div>

          <div className="space-y-3">
            {service.fullDesc.split('\n\n').map((para, idx) => (
              <p key={idx} className="text-slate-300 text-sm leading-relaxed text-justify">
                {para}
              </p>
            ))}
          </div>

          {/* Sub-services & Price Table */}
          <div className="space-y-3 bg-[#0b121e] border border-cyan-500/30 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-cyan-400" />
                <span>{h?.[0] || 'Service & Sub-Service Price Breakdown:'}</span>
              </h2>
              <span className="text-[10px] text-slate-400 font-semibold shrink-0">Estimated Price (PKR)</span>
            </div>
            <div className="divide-y divide-slate-800/80">
              {service.subServicePrices ? (
                service.subServicePrices.map((sub, idx) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between text-xs gap-3">
                    <div className="flex items-center gap-2 text-slate-200 font-semibold">
                      <CheckCircle2 className={ICON_C} />
                      <span>{sub.name}</span>
                    </div>
                    <span className="font-extrabold text-cyan-400 bg-cyan-950/70 border border-cyan-500/30 px-3 py-1 rounded-lg text-xs shrink-0">
                      {fmtPrice(sub.price)}
                    </span>
                  </div>
                ))
              ) : (
                service.subServices.map((sub, idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between text-xs gap-3">
                    <div className="flex items-center gap-2 text-slate-200 font-semibold">
                      <CheckCircle2 className={ICON_C} />
                      <span>{sub}</span>
                    </div>
                    <span className="font-extrabold text-cyan-400">{fmtPrice(service.priceRange)}</span>
                  </div>
                ))
              )}
            </div>
            {isPpf && (
              <p className="text-[11px] text-slate-400 pt-1">
                Indicative range only — final estimate depends on vehicle size, selected coverage and pre-fitment paint inspection.
              </p>
            )}
            {isMaint && (
              <p className="text-[11px] text-slate-400 pt-1">
                Final pricing depends on the selected package, vehicle requirements, and confirmed service scope.
              </p>
            )}
          </div>

          {/* Quick Specs Cards */}
          {(() => {
            const SPEC_L = 'text-[11px] text-slate-400 block font-semibold';
            const SPEC_V = 'text-sm font-black';
            return (
              <div className={`grid grid-cols-2 ${hasVerifiedWarranty ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-3 pt-2`}>
                <div className={CARD_CLS}>
                  <span className={SPEC_L}>{isPpf ? 'Indicative Price Range' : isMaint ? 'Overall Preventive Car Maintenance' : 'Estimated Investment'}</span>
                  <strong className={`${SPEC_V} text-cyan-400`}>{fmtPrice(service.priceRange)}</strong>
                </div>
                <div className={CARD_CLS}>
                  <span className={SPEC_L}>Estimated Turnaround</span>
                  <strong className={`${SPEC_V} text-white`}>{service.estimatedTime}</strong>
                </div>
                {hasVerifiedWarranty && (
                  <div className={`${CARD_CLS} col-span-2 sm:col-span-1`}>
                    <span className={SPEC_L}>Parts Warranty</span>
                    <strong className={`${SPEC_V} text-cyan-400`}>Up to 12 Months</strong>
                  </div>
                )}
              </div>
            );
          })()}

          {hasVerifiedWarranty && (
            <div className="p-4 bg-[#0b121e] border border-cyan-500/30 rounded-2xl space-y-1.5">
              <h3 className="text-xs font-extrabold text-cyan-400 uppercase tracking-wider">
                12-Month Written Parts Warranty
              </h3>
              <p className={`${TX3} leading-relaxed`}>
                Eligible replacement parts may carry a written warranty of up to 12 months, subject to the individual manufacturer&apos;s or supplier&apos;s warranty terms, component eligibility and applicable conditions. Exact coverage is confirmed on the service estimate and final invoice. Labour, consumables and unrelated components are not automatically covered.
              </p>
            </div>
          )}

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-4">
            <button
              onClick={() => onOpenBooking(service.id)}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-sm shadow-xl shadow-cyan-500/30 flex items-center gap-2 active:scale-95 transition-all"
            >
              <Wrench className="w-5 h-5 text-slate-950" />
              <span>Book Appointment For This Service</span>
            </button>
            <a
              href={`https://wa.me/923330177717?text=${encodeURIComponent(
                isPpf
                  ? 'Hi HyperTune Garage, I would like to enquire about Paint Protection Film (PPF).\n\nOptional details:\n- Vehicle Make & Model:\n- Vehicle Year:\n- Coverage Area / Panels:\n- Paint Status (Factory / Repainted Panels):\n- Request (Preliminary Quote or Appointment):'
                  : isMaint
                    ? 'Hi HyperTune Garage, I would like to enquire about a Car Oil Change / Scheduled Maintenance.\n\nOptional details:\n- Make & Model:\n- Model Year:\n- Engine Type (Petrol / Hybrid / Turbo / Diesel):\n- Current Odometer (km):\n- Preferred Engine Oil / Spec (if known):\n- Requested Scope (Oil & Filter Change / Preventive Maintenance):\n- Last Service Timing or Dashboard Warnings:'
                    : `Hi HyperTune Garage, I want to inquire about ${service.title} (${service.subServices.join(', ')}).`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('service_detail', service.id)}
              className="px-6 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm flex items-center gap-2 active:scale-95 transition-all shadow-lg shadow-emerald-600/20"
            >
              <MessageCircle className="w-5 h-5" />
              <span>WhatsApp Inquire</span>
            </a>
          </div>
        </div>

        {/* Hero Image */}
        <div className="lg:col-span-5 relative self-start lg:sticky lg:top-36">
          <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-cyan-500/30 shadow-2xl shadow-cyan-500/10 group">
            <img
              src={service.image}
              srcSet={service.imageSrcSet}
              sizes={service.imageSrcSet ? '(max-width: 1023px) 100vw, 520px' : undefined}
              alt={isMaint ? maintHeroAlt : `${service.title} - HyperTune Garage Islamabad & Rawalpindi`}
              width={640}
              height={430}
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const img = e.currentTarget as HTMLImageElement;
                img.srcset = '';
                img.src = images.islamabadPpfStudio;
              }}
              className="w-full h-[290px] sm:h-[380px] md:h-[430px] object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
          </div>
        </div>
      </section>

      {/* Symptoms / Diagnostic Flags */}
      <section className="max-w-7xl mx-auto px-4">
        <div className={`${PANEL_CLS} space-y-6`}>
          <div className={`flex items-center gap-2 ${EYEBROW_CLS}`}>
            <AlertTriangle className="w-4 h-4 text-cyan-400" />
            <span>Symptoms & Diagnostic Flags</span>
          </div>
          <h2 className="text-2xl font-black text-white">
            {h?.[1] || `When Does Your Vehicle Need ${service.title}?`}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {service.symptoms.map((symptom, idx) => (
              <div
                key={idx}
                className={`${SUB_CLS} text-xs font-bold text-slate-200 flex items-start gap-3`}
              >
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-extrabold">
                  !
                </span>
                <span>{symptom}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Engineering Benefits & Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Key Engineering Benefits */}
        <div className={`lg:col-span-6 ${PANEL_CLS} space-y-6`}>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <span>{h?.[2] || 'Key Engineering Benefits'}</span>
          </h2>
          <ul className="space-y-3">
            {service.keyBenefits.map((benefit, i) => (
              <li key={i} className={`flex items-start gap-3 ${TX3}`}>
                <CheckCircle2 className={`${ICON_C} mt-0.5`} />
                <span className="font-semibold">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Why Choose HyperTune Garage */}
        <div className={`lg:col-span-6 ${PANEL_CLS} space-y-6`}>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-cyan-400" />
            <span>{h?.[3] || 'Why Choose HyperTune Garage'}</span>
          </h2>
          <ul className="space-y-3">
            {service.whyChooseUs.map((reason, i) => (
              <li key={i} className={`flex items-start gap-3 ${TX3}`}>
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 font-extrabold flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                  ✓
                </span>
                <span className="font-semibold">{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Process & Workflow Section */}
      <section className="max-w-7xl mx-auto px-4">
        <div className={`${PANEL_CLS} space-y-6`}>
          <div className={`flex items-center gap-2 ${EYEBROW_CLS}`}>
            <Wrench className="w-4 h-4 text-cyan-400" />
            <span>Service Workflow</span>
          </div>
          <h2 className="text-2xl font-black text-white">
            {h?.[4] || `Repair & Execution Process for ${service.title}`}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {service.processSteps.map((step, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl bg-[#070c14] border border-slate-800 space-y-3 relative group hover:border-cyan-500/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="w-8 h-8 rounded-xl bg-cyan-500 text-slate-950 font-black flex items-center justify-center text-sm shadow-md shadow-cyan-500/20">
                    {i + 1}
                  </span>
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase">
                    Step 0{i + 1}
                  </span>
                </div>
                <h3 className="font-bold text-sm text-white group-hover:text-cyan-400 transition-colors">
                  {step.title}
                </h3>
                <p className={`${TX4} leading-relaxed text-justify`}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer-Facing Service Overview (Priority Pages) / Legacy Target Keywords (Other Pages) */}
      {h?.[5] ? (
        service.seo.keywordParagraph ? (
          <section className="max-w-7xl mx-auto px-4">
            <div className={`${CALLOUT_BOX} space-y-3 shadow-xl`}>
              <h2 className="text-xl font-black text-white">
                {h[5]}
              </h2>
              {service.seo.keywordParagraph.split('\n\n').map((para, idx) => {
                const pairs = SERVICE_INLINE_LINKS[service.slug];
                if (!pairs) {
                  return (
                    <p key={idx} className="text-slate-200 text-xs sm:text-sm leading-relaxed text-justify">
                      {para}
                    </p>
                  );
                }
                const nodes: React.ReactNode[] = [];
                let rest = para;
                for (const [label, targetSlug] of pairs) {
                  const pos = rest.indexOf(label);
                  if (pos !== -1) {
                    if (pos > 0) nodes.push(rest.slice(0, pos));
                    nodes.push(
                      <a
                        key={`${idx}-${targetSlug}`}
                        href={`/services/${targetSlug}/`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate('service-detail', targetSlug);
                        }}
                        className="text-cyan-400 hover:underline font-semibold"
                      >
                        {label}
                      </a>
                    );
                    rest = rest.slice(pos + label.length);
                  }
                }
                if (rest) nodes.push(rest);
                return (
                  <p key={idx} className="text-slate-200 text-xs sm:text-sm leading-relaxed text-justify">
                    {nodes}
                  </p>
                );
              })}
            </div>
          </section>
        ) : null
      ) : (
        <section className="max-w-7xl mx-auto px-4">
          <div className={`${CALLOUT_BOX} space-y-4 shadow-xl`}>
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider">
              <Tag className="w-4 h-4 text-cyan-400" />
              <span>Target Keywords & SEO Coverage (Islamabad & Rawalpindi)</span>
            </div>

            {service.seo.keywordParagraph && (
              <div className={`${DARK_CARD} p-5 rounded-2xl space-y-2`}>
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">SEO Overview & Key Services Paragraph</h3>
                <p className="text-slate-200 text-xs sm:text-sm leading-relaxed text-justify">
                  {service.seo.keywordParagraph}
                </p>
              </div>
            )}

            <div className="space-y-2 pt-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Primary Indexed Keywords:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {service.seo.targetKeywords.map((keyword, idx) => (
                  <span
                    key={idx}
                    className={`px-2.5 py-1 rounded-lg ${DARK_CARD} text-[11px] font-semibold text-slate-400 hover:text-cyan-400 transition-colors`}
                  >
                    #{keyword}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* PPF Coverage Enquiry & Islamabad Workshop Access (PPF Route Only) */}
      {isPpf && (
        <section className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className={`lg:col-span-7 ${PANEL_CLS} space-y-5`}>
            <div className="space-y-2">
              <span className={`${EYEBROW_CLS} block`}>Coverage Enquiry Guide</span>
              <h2 className="text-2xl font-black text-white">PPF Coverage Enquiry Options</h2>
              <p className={BODY_SM_CLS}>
                Enquire about the protection scope that matches your vehicle and driving routes. Final panel scope, film specifications and pricing are confirmed after paint inspection—these options are enquiry topics rather than fixed packages.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                ['Partial-Area Protection', 'Enquire about high-wear zones or targeted entry and splash areas based on daily routes.'],
                ['Front-End Protection', 'Enquire about front bumper, bonnet, front fenders and side mirrors exposed to highway gravel.'],
                ['Full-Body Protection', 'Enquire about full exterior painted panel protection for uniform gloss and tight urban parking.'],
                ['Selected-Panel Protection', 'Enquire about protecting individual panels or replacing film on a single scuffed section.'],
              ].map(([t, d]) => (
                <div key={t} className={`${SUB_CLS} space-y-1.5`}>
                  <h3 className="text-sm font-bold text-white">{t}</h3>
                  <p className={`${TX4} leading-relaxed`}>{d}</p>
                </div>
              ))}
            </div>
          </div>

          <div className={`lg:col-span-5 ${PANEL_CLS} border-cyan-500/20 space-y-4`}>
            <span className={`${EYEBROW_CLS} block`}>Operational Workshop</span>
            <h2 className="text-2xl font-black text-white">Islamabad PPF Workshop &amp; Rawalpindi Access</h2>
            <p className={BODY_SM_CLS}>
              Physical PPF preparation and installation take place indoors at our Islamabad workshop. We serve Rawalpindi drivers from Sector O-9 while our planned Rawalpindi Hub remains <strong className="text-amber-300">Opening Soon</strong>.
            </p>
            <div className={`space-y-2.5 ${TX3} ${SUB_CLS}`}>
              <div className="flex items-start gap-2"><MapPin className={`${ICON_C} mt-0.5`} /><span>Shop 1-G, Ground Floor, Central Avenue, Sector O-9 Block E Police Foundation, Islamabad 44000</span></div>
              <div className="flex items-center gap-2"><Clock className={ICON_C} /><span>Saturday–Thursday, 10:00 AM–10:00 PM (Friday closed)</span></div>
              <div className="flex items-center gap-2"><Phone className={ICON_C} /><a href="tel:+923330177717" onClick={() => trackPhoneClick('service_detail_ppf_workshop')} className="text-cyan-400 font-bold hover:underline">+92 333 0177717</a></div>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-bold pt-1">
              <a href="/locations/islamabad-workshop/" onClick={(e) => { e.preventDefault(); onNavigate('location-detail', 'islamabad-workshop'); }} className="text-cyan-400 hover:underline">Islamabad Hub Details &rarr;</a>
              <a href="/locations/rawalpindi-workshop/" onClick={(e) => { e.preventDefault(); onNavigate('location-detail', 'rawalpindi-workshop'); }} className="text-slate-300 hover:text-cyan-400 hover:underline">Rawalpindi Service Info &rarr;</a>
            </div>
          </div>
        </section>
      )}

      {/* Compact Verified Workshop Access (Maintenance Route Only) */}
      {isMaint && (() => {
        const isb = locationsData.find((l) => l.slug === 'islamabad-workshop');
        const rwp = locationsData.find((l) => l.slug === 'rawalpindi-workshop');
        if (!isb) return null;
        return (
          <section className="max-w-7xl mx-auto px-4">
            <div className={`${PANEL_CLS} border-cyan-500/20 space-y-4`}>
              <span className={`${EYEBROW_CLS} block`}>Operational Workshop</span>
              <h2 className="text-2xl font-black text-white">
                Islamabad Maintenance Workshop &amp; Rawalpindi Access
              </h2>
              <p className={BODY_SM_CLS}>
                Scheduled oil changes and preventive maintenance take place indoors at our Islamabad workshop. We serve Rawalpindi drivers from Sector O-9 while our planned {rwp?.branchName || 'Rawalpindi Hub'} remains{' '}
                <strong className="text-amber-300">Opening Soon</strong>.
              </p>
              <div className={`grid grid-cols-1 md:grid-cols-3 gap-3 ${TX3} ${SUB_CLS}`}>
                <div className="flex items-start gap-2">
                  <MapPin className={`${ICON_C} mt-0.5`} />
                  <span>{isb.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className={ICON_C} />
                  <span>{isb.hours?.weekdays || '10:00 AM - 10:00 PM (Sat - Thu)'} &bull; Fri: {isb.hours?.friday || 'CLOSED'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className={ICON_C} />
                  <a
                    href={`tel:${(isb.phone || '+923330177717').replace(/\s+/g, '')}`}
                    onClick={() => trackPhoneClick('service_detail_maintenance_workshop')}
                    className="text-cyan-400 font-bold hover:underline"
                  >
                    {isb.phone}
                  </a>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 text-xs font-bold pt-1">
                <a
                  href="/locations/islamabad-workshop/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('location-detail', 'islamabad-workshop');
                  }}
                  className="text-cyan-400 hover:underline"
                >
                  Islamabad Hub Details &rarr;
                </a>
                <a
                  href="/locations/rawalpindi-workshop/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('location-detail', 'rawalpindi-workshop');
                  }}
                  className="text-slate-300 hover:text-cyan-400 hover:underline"
                >
                  Rawalpindi Hub (Opening Soon) &rarr;
                </a>
              </div>
            </div>
          </section>
        );
      })()}

      {/* FAQs Section */}
      {service.faqs.length > 0 && (
        <FAQSection
          title={`${service.title} FAQs`}
          subtitle="Expert Answers & Procedures"
          contextName={service.title}
          faqs={service.faqs}
          pageType="service"
          onNavigate={onNavigate}
          onOpenBooking={() => onOpenBooking(service.id)}
          centralFaqAnchorText="Browse all HyperTune Garage FAQs"
        />
      )}

      {/* Dedicated Service Technical Guide */}
      {(() => {
        const guide = serviceGuideMap[service.slug];
        if (!guide) return null;

        return (
          <section className="max-w-7xl mx-auto px-4">
            <div className="bg-[#070c14] border border-cyan-500/30 rounded-3xl p-6 sm:p-8 space-y-3 shadow-xl">
              <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-widest block">
                Featured Workshop Technical Guide
              </span>
              <h2 className="text-lg sm:text-xl font-black text-white">
                {guide.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
                {guide.desc}
              </p>
              <div className="pt-2">
                <a
                  href={`/blog/${guide.slug}/`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('blog-post', guide.slug);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/30 font-bold text-xs transition-colors"
                >
                  <span>{guide.buttonText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Internal Links to Related Services */}
      <section className="max-w-7xl mx-auto px-4 space-y-6 pt-4 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <span className={EYEBROW_CLS}>
              Explore More
            </span>
            <h2 className="text-xl font-black text-white">Related Automotive Services</h2>
          </div>
          <button
            onClick={() => onNavigate('services')}
            className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
          >
            <span>View All Services</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {relatedServices.map((rel) => (
            <div
              key={rel.id}
              onClick={() => onNavigate('service-detail', rel.slug)}
              className={`p-5 rounded-2xl ${DARK_CARD} hover:border-cyan-500/40 transition-all cursor-pointer group space-y-3`}
            >
              <div className="h-40 rounded-xl overflow-hidden relative">
                <img
                  src={rel.image}
                  alt={`${rel.title} - HyperTune Garage`}
                  width={360}
                  height={160}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = images.islamabadPpfStudio;
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b121e] via-transparent to-transparent" />
              </div>
              <h3 className="font-bold text-sm text-white group-hover:text-cyan-400 transition-colors">
                {rel.title}
              </h3>
              <p className={`${TX4} line-clamp-2 text-justify`}>{rel.shortDesc}</p>
              <a
                href={`/services/${rel.slug}/`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onNavigate('service-detail', rel.slug);
                }}
                className="pt-2 flex items-center justify-between text-xs font-bold text-cyan-400"
              >
                <span>Learn More</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </a>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
