import React from 'react';
import { PageId } from '../types';
import { locationsData } from '../data/locationsData';
import { toAbsoluteImageUrl } from '../utils/canonical';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumb } from '../components/Breadcrumb';
import { buildDetailBreadcrumbs, buildBreadcrumbListSchema } from '../utils/breadcrumbs';
import { buildAutoRepairSchema } from '../utils/serviceSchema';
import { PRIORITY_SERVICE_LINKS } from '../utils/brandServiceLinks';
import { NotFoundView } from './NotFoundView';
import { ArrowLeft, MapPin, Navigation, CheckCircle2, MessageCircle, Sparkles } from 'lucide-react';
import { GoogleMapEmbed } from '../components/GoogleMapEmbed';
import { trackWhatsAppClick, trackPhoneClick } from '../utils/analytics';

interface LocationDetailProps {
  slug?: string;
  onNavigate: (page: PageId, slug?: string) => void;
  onOpenBooking: () => void;
}

export const LocationDetailView: React.FC<LocationDetailProps> = ({ slug, onNavigate, onOpenBooking }) => {
  const loc = slug ? locationsData.find((l) => l.slug === slug || l.id === slug) : undefined;
  if (!loc) {
    return <NotFoundView onNavigate={onNavigate} />;
  }
  const locUrl = `https://hypertunegarage.pk/locations/${loc.slug}/`;
  const locTitle = loc.seo?.title || `${loc.branchName} | HyperTune Garage`;
  const locDesc =
    loc.seo?.description ||
    loc.statusNotice ||
    `${loc.branchName} - ${loc.address || 'Islamabad & Rawalpindi'}`;

  const primaryEntity = loc.isOperational
    ? buildAutoRepairSchema(loc.image)
    : {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'HyperTune Garage - Rawalpindi Hub (Coming Soon)',
        image: toAbsoluteImageUrl(loc.image),
        url: locUrl,
        description:
          loc.statusNotice ||
          'Rawalpindi Hub — Coming Soon. Currently serving Rawalpindi customers through our Islamabad Flagship Hub with workshop support confirmed on booking.',
        publisher: {
          '@type': 'AutoRepair',
          '@id': 'https://hypertunegarage.pk/#business',
          name: 'HyperTune Garage',
          url: 'https://hypertunegarage.pk/',
        },
        isPartOf: {
          '@type': 'AutoRepair',
          '@id': 'https://hypertunegarage.pk/#business',
          name: 'HyperTune Garage',
          url: 'https://hypertunegarage.pk/',
        },
      };

  const locationBreadcrumbs = buildDetailBreadcrumbs('locations', loc.branchName, loc.slug);
  const locationSchema = [
    primaryEntity,
    buildBreadcrumbListSchema(locationBreadcrumbs, 'https://hypertunegarage.pk', true)!,
  ];

  return (
    <div className="pt-28 sm:pt-32 md:pt-36 pb-16 space-y-12">
      <SEOHead
        title={locTitle}
        description={locDesc}
        canonicalUrl={locUrl}
        path={`/locations/${loc.slug}/`}
        ogImage={loc.image}
        ogImageAlt={`${loc.branchName} workshop bay`}
        schema={locationSchema}
      />
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-slate-800">
          <Breadcrumb items={locationBreadcrumbs} onNavigate={onNavigate} />

          <button
            onClick={() => onNavigate('locations')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0b121e] border border-slate-800 text-slate-300 hover:text-white font-bold text-xs"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span>Back to Locations</span>
          </button>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 bg-cyan-950/60 border border-cyan-500/30 px-3.5 py-1.5 rounded-full text-cyan-400 font-bold text-xs uppercase tracking-wider">
              <MapPin className="w-4 h-4 text-cyan-400" />
              <span>{loc.city} Hub</span>
            </div>
            {loc.isOperational ? (
              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold text-xs px-3 py-1 rounded-full flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Fully Operational
              </span>
            ) : (
              <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold text-xs px-3 py-1 rounded-full flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Opening Soon • Under Development
              </span>
            )}
          </div>

          <h1 className="text-3xl lg:text-4xl font-black text-white">
            {loc.branchName}
          </h1>

          {loc.isOperational ? (
            <>
              {loc.address && (
                <p className="text-slate-300 text-sm leading-relaxed font-medium">
                  {loc.address}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-[#0b121e] border border-slate-800 rounded-2xl space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase">Direct Hotline:</span>
                  <a
                    href={`tel:${loc.phone}`}
                    onClick={() => trackPhoneClick('location_detail_hotline')}
                    className="text-base font-black text-cyan-400 block hover:underline"
                  >
                    {loc.phone}
                  </a>
                </div>
                {loc.hours && (
                  <div className="p-4 bg-[#0b121e] border border-slate-800 rounded-2xl space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">Working Hours:</span>
                    <span className="text-xs font-bold text-white block">{loc.hours.weekdays}</span>
                    <span className="text-[11px] font-bold text-amber-400 block">Friday: {loc.hours.friday}</span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="p-5 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-200 text-sm leading-relaxed space-y-3">
              <p className="font-bold flex items-center gap-2 text-amber-300">
                <Sparkles className="w-4 h-4" />
                Upcoming Facility Announcement
              </p>
              <p>
                {loc.statusNotice || 'Opening soon — our new Rawalpindi Hub is currently under development. Stay tuned for the official opening announcement.'}
              </p>
              <p className="text-xs text-slate-300">
                Currently serving Rawalpindi customers through our Islamabad Flagship Hub across all sectors of Rawalpindi (Saddar, Cantt, Bahria Town, DHA, Chaklala, Westridge), with any pickup inquiries confirmed on booking.
              </p>
            </div>
          )}

          {loc.workshopSpecs && loc.workshopSpecs.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-white uppercase tracking-wider">
                {loc.isOperational ? 'Facility Specifications:' : 'Planned Specifications & Capabilities:'}
              </h3>
              <div className="space-y-2">
                {loc.workshopSpecs.map((spec, i) => (
                  <div key={i} className="p-3 bg-[#0b121e] border border-slate-800 rounded-xl text-xs text-slate-200 flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>{spec}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3 pt-1">
            <h3 className="font-bold text-sm text-white uppercase tracking-wider">
              {loc.isOperational
                ? 'Core Services Available at Sector O-9 Islamabad:'
                : 'Services Available via Our Islamabad Flagship Hub:'}
            </h3>
            {!loc.isOperational && (
              <p className="text-xs text-slate-300 leading-relaxed">
                All services for Rawalpindi drivers are currently performed at our operational{' '}
                <a
                  href="/locations/islamabad-workshop/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('location-detail', 'islamabad-workshop');
                  }}
                  className="text-cyan-400 hover:underline font-semibold"
                >
                  Islamabad Flagship Hub (Sector O-9)
                </a>{' '}
                while our Rawalpindi facility remains under development.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {PRIORITY_SERVICE_LINKS.map(([label, sSlug]) => (
                <a
                  key={sSlug}
                  href={`/services/${sSlug}/`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('service-detail', sSlug);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#0b121e] border border-slate-800 hover:border-cyan-500/40 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {loc.isOperational ? (
              <>
                {loc.googleMapsDirectionsUrl && (
                  <a
                    href={loc.googleMapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-sm flex items-center gap-2 shadow-lg shadow-cyan-500/30"
                  >
                    <Navigation className="w-4 h-4 text-slate-950" />
                    <span>Get Driving Directions</span>
                  </a>
                )}
                <button
                  onClick={onOpenBooking}
                  className="px-6 py-3.5 rounded-xl bg-[#0b121e] border border-slate-800 text-white font-extrabold text-sm hover:bg-slate-800"
                >
                  Book Service Here
                </button>
              </>
            ) : (
              <button
                onClick={onOpenBooking}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-sm flex items-center gap-2 shadow-lg shadow-cyan-500/30"
              >
                <span>Book Service at Islamabad Flagship Hub</span>
              </button>
            )}

            <a
              href={`https://wa.me/${loc.whatsapp || '923330177717'}?text=Hi%20HyperTune%20Garage%2C%20I%20have%20an%20inquiry%20regarding%20${encodeURIComponent(loc.branchName)}.`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('location_detail', loc.slug)}
              className="px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/20"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Inquiry</span>
            </a>
          </div>
        </div>

        {/* Right side: Map or Image */}
        <div className="lg:col-span-5">
          {loc.isOperational && loc.googleMapEmbedUrl ? (
            <GoogleMapEmbed
              title={loc.branchName}
              src={loc.googleMapEmbedUrl}
              containerHeight="h-96 lg:h-full min-h-[380px]"
              googleMapsUrl={loc.googleMapsDirectionsUrl}
              address={loc.address}
            />
          ) : (
            <div className="rounded-3xl overflow-hidden border border-slate-800 h-96 lg:h-full min-h-[380px] shadow-2xl relative bg-[#0b121e] flex flex-col justify-end p-8">
              <img
                src={loc.image}
                alt={`${loc.branchName} facility preview`}
                width={600}
                height={400}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b121e] via-[#0b121e]/70 to-transparent" />
              <div className="relative z-10 space-y-3">
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs px-3 py-1 rounded-full font-bold inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Under Construction
                </span>
                <h4 className="text-xl font-black text-white">{loc.branchName}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Our team is preparing indoor PPF studio bays, computerized wheel alignment bays, and diagnostic workstations for our upcoming Rawalpindi Hub.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
