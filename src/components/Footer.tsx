import React, { useEffect } from 'react';
import { PageId } from '../types';
import { Logo } from './Logo';
import { GoogleBadgeIcon } from './GoogleReviewsWidget';
import { trackWhatsAppClick, trackPhoneClick } from '../utils/analytics';
import { servicesData } from '../data/servicesData';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  Award,
  ChevronRight,
  ExternalLink,
  MessageCircle,
  Facebook,
  Instagram,
  Youtube,
  Video,
  Wrench
} from 'lucide-react';

interface FooterProps {
  onNavigate: (page: PageId, slug?: string) => void;
  onOpenBooking: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenBooking }) => {
  useEffect(() => {
    const scriptSrc = 'https://images.dmca.com/Badges/DMCABadgeHelper.min.js';
    const existingScript = document.querySelector(`script[src="${scriptSrc}"]`);
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'dmca-badge-helper';
      script.src = scriptSrc;
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  return (
    <footer className="bg-[#05080e] text-slate-400 text-sm border-t border-cyan-500/20">
      {/* Upper CTA Banner */}
      <div className="bg-gradient-to-r from-[#09111e] via-[#0d1627] to-cyan-950/40 border-b border-cyan-500/20 py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 text-cyan-400 font-extrabold text-xs uppercase tracking-widest">
              <Award className="w-4 h-4 text-cyan-400" />
              <span>PERFORMANCE • PROTECTION • PERFECTION</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white">
              Ready to Experience Peak Automotive Performance?
            </h2>
            <p className="text-slate-400 text-sm w-[830px] max-w-full">
              Book diagnostics, PPF, detailing, or scheduled maintenance today. Part options, itemized estimates, and service-specific warranty terms are confirmed before work begins.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/book-appointment/"
              onClick={(e) => {
                e.preventDefault();
                onOpenBooking();
              }}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-sm shadow-lg shadow-cyan-500/30 transition-all active:scale-95 flex items-center gap-2"
            >
              <Wrench className="w-4 h-4 text-slate-950" />
              <span>Book Service Online</span>
            </a>
            <a
              href="https://wa.me/923330177717?text=Hi%20HyperTune%20Garage%2C%20I%20would%20like%20an%20instant%20repair%20quote."
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('footer_cta')}
              className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Estimate</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Col 1: Brand & Identity */}
        <div className="space-y-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            className="inline-block cursor-pointer"
            title="HyperTune Garage Home"
          >
            <Logo variant="dark" scale={1.05} />
          </a>
          <p className="text-slate-400 text-xs leading-relaxed max-w-sm text-justify">
            HyperTune Garage is an independent automotive workshop in Islamabad serving Toyota, Honda, Suzuki, Hyundai, Kia, Changan, Haval, MG, BYD, Lexus, and Land Rover vehicles. We provide Paint Protection Film (PPF), engine rebuilding, ceramic detailing, diagnostics, and scheduled maintenance.
          </p>
          <div className="flex items-center gap-2 text-xs text-slate-300 font-semibold bg-[#09101d] border border-cyan-500/20 p-3 rounded-xl max-w-sm">
            <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0" />
            <span className="leading-snug">
              Itemized Workshop Estimates
              <br />
              Service-Specific Written Terms
            </span>
          </div>
          <div className="pt-2 flex flex-col items-start gap-3 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <span className="text-slate-300">Customer Feedback:</span>
              <a
                href="/testimonials/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('testimonials');
                }}
                className="inline-flex items-center gap-2 text-xs font-extrabold text-white hover:text-cyan-400 transition-colors"
                aria-label="Google Reviews — Read Customer Testimonials"
              >
                <div className="inline-flex items-center gap-2 text-xs font-extrabold text-white hover:text-cyan-400 transition-colors">
                  <GoogleBadgeIcon className="w-5 h-5" />
                  <span>Google Reviews</span>
                </div>
              </a>
            </div>

            {/* Social Media Links aligned on left under Google Rating */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-300">Social Links:</span>
              <a
                href="https://www.tiktok.com/@hypertune.garage"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-black text-slate-200 hover:text-white border border-slate-700 hover:border-[#00F2FE] transition-all flex items-center gap-1 text-[11px] font-bold"
                title="TikTok"
                aria-label="TikTok"
              >
                <Video className="w-3.5 h-3.5 text-[#00F2FE]" />
                <span>TikTok</span>
              </a>
              <a
                href="https://www.youtube.com/@HyperTuneGarage"
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-[#FF0000] text-[#FF0000] hover:text-white border border-[#FF0000]/30 transition-all flex items-center justify-center"
                title="YouTube"
                aria-label="YouTube"
              >
                <Youtube className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61589327521589"
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-[#1877F2] text-[#1877F2] hover:text-white border border-[#1877F2]/30 transition-all flex items-center justify-center"
                title="Facebook"
                aria-label="Facebook"
              >
                <Facebook className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.instagram.com/hyper.tunegarage"
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-gradient-to-tr hover:from-[#f09433] hover:via-[#dc2743] hover:to-[#bc1888] text-[#E4405F] hover:text-white border border-[#E4405F]/30 hover:border-transparent transition-all flex items-center justify-center"
                title="Instagram"
                aria-label="Instagram"
              >
                <Instagram className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Col 2: Core Services */}
        <div className="space-y-3">
          <a
            href="/services/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('services');
            }}
            className="text-white font-bold text-sm uppercase tracking-wider text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1.5"
          >
            <span>Services Catalogue</span>
            <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
          </a>
          <ul className="space-y-2 text-xs">
            {servicesData.map((s) => (
              <li key={s.slug}>
                <a
                  href={`/services/${s.slug}/`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('service-detail', s.slug);
                  }}
                  className="hover:text-cyan-400 transition-colors flex items-center gap-1.5 text-left"
                >
                  <ChevronRight className="w-3 h-3 text-cyan-400 shrink-0" />
                  <span>{s.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 3: Site Map Navigation */}
        <div className="space-y-3">
          <a
            href="/sitemap/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('sitemap');
            }}
            className="text-white font-bold text-sm uppercase tracking-wider text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1.5"
          >
            <span>Site Map Navigation</span>
            <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
          </a>
          <ul className="space-y-2 text-xs">
            {[
              { label: 'Services Catalogue', page: 'services' as PageId, path: '/services/' },
              { label: 'Brand Specialists Directory', page: 'brands' as PageId, path: '/brands/' },
              { label: 'Workshop Locations', page: 'locations' as PageId, path: '/locations/' },
              { label: 'Work Gallery & Restorations', page: 'gallery' as PageId, path: '/gallery/' },
              { label: 'Customer Testimonials', page: 'testimonials' as PageId, path: '/testimonials/' },
              { label: 'Car Care Blog & Guides', page: 'blog' as PageId, path: '/blog/' },
              { label: 'Frequently Asked Questions (FAQ)', page: 'faq' as PageId, path: '/faq/' },
              { label: 'About HyperTune Garage', page: 'about' as PageId, path: '/about/' },
              { label: 'Contact Us', page: 'contact' as PageId, path: '/contact/' },
              { label: 'Book Service Appointment', page: 'booking' as PageId, path: '/book-appointment/' },
            ].map((link) => (
              <li key={link.page}>
                <a
                  href={link.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(link.page);
                  }}
                  className="hover:text-cyan-400 transition-colors flex items-center gap-1.5 text-left"
                >
                  <ChevronRight className="w-3 h-3 text-cyan-400 shrink-0" />
                  <span>{link.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 4: Location & Contact */}
        <div className="space-y-3">
          <a
            href="/locations/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('locations');
            }}
            className="text-white font-bold text-sm uppercase tracking-wider text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1.5"
          >
            <span>Workshop Locations</span>
            <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
          </a>
          <div className="space-y-4 text-xs">
            {/* Islamabad Flagship Hub */}
            <div className="space-y-2">
              <a
                href="/locations/islamabad-workshop/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('location-detail', 'islamabad-workshop');
                }}
                className="font-bold text-white hover:text-cyan-400 flex items-center gap-1.5 transition-colors text-left"
              >
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Islamabad Flagship Hub</span>
              </a>
              <p className="text-slate-300 leading-relaxed font-medium text-justify">
                <span className="text-slate-400 font-semibold">Address:</span> Shop 1-G, Ground Floor, Central Ave, O-9 Block E Police Foundation, Islamabad, 44000, Pakistan
              </p>
              <div className="pt-1 flex flex-col gap-1.5">
                <a
                  href="tel:+923330177717"
                  onClick={() => trackPhoneClick('footer_islamabad_hub')}
                  className="text-cyan-400 hover:text-cyan-300 font-bold inline-flex items-center gap-1.5 hover:underline"
                >
                  <Phone className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Contact: +92 333 0177717</span>
                </a>
                <a
                  href="mailto:info@hypertunegarage.pk"
                  className="text-slate-300 hover:text-cyan-400 font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Email: info@hypertunegarage.pk</span>
                </a>
                <div className="flex items-start gap-1.5 text-[11px] pt-0.5">
                  <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-slate-300">
                      <span className="text-slate-400 font-semibold">Timing:</span> Sat - Thu: 10:00 AM - 10:00 PM
                    </span>
                    <span className="text-amber-400 font-bold">Friday: CLOSED (Weekly Holiday)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Rawalpindi Hub */}
            <div className="pt-3 border-t border-slate-800 space-y-1">
              <a
                href="/locations/rawalpindi-workshop/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('location-detail', 'rawalpindi-workshop');
                }}
                className="font-bold text-white hover:text-cyan-400 flex items-center gap-1.5 transition-colors text-left"
              >
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Rawalpindi Hub</span>
                <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded font-semibold ml-1">
                  Coming Soon
                </span>
              </a>
              <p className="text-amber-200/80 leading-relaxed text-[11px] text-justify">
                Rawalpindi Hub — Coming Soon. Currently serving Rawalpindi customers through our Islamabad Flagship Hub. Transport assistance may be requested and is confirmed based on availability, timing and applicable arrangements.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar & Copyright */}
      <div className="bg-[#030509] border-t border-slate-900 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="space-y-1 text-center sm:text-left leading-relaxed">
            <p>Business operating this website: <strong className="text-slate-300 font-semibold">HyperTune Garage</strong> — an independently operated automotive workshop in Islamabad, Pakistan.</p>
            <p><a href="https://hypertunegarage.pk/" className="hover:text-cyan-400 no-underline transition-colors">Hypertunegarage.pk</a> | All Rights Reserved © 2027-28 | Developed by Umair Aziz – <a href="https://gridlockit.com/" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400 no-underline transition-colors">Gridlockit.com</a></p>
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-2">
            <a
              href="/sitemap/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('sitemap');
              }}
              className="hover:text-cyan-400 text-cyan-400 font-semibold transition-colors"
            >
              Site Map
            </a>
            <span>•</span>
            <a
              href="/privacy-policy/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('privacy');
              }}
              className="hover:text-slate-300 transition-colors"
            >
              Privacy Policy
            </a>
            <span>•</span>
            <a
              href="/terms-conditions/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('terms');
              }}
              className="hover:text-slate-300 transition-colors"
            >
              Terms & Conditions
            </a>
            <span>•</span>
            <a
              href="/warranty-specs/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('warranty');
              }}
              className="hover:text-slate-300 transition-colors"
            >
              Warranty &amp; Terms
            </a>
            <a
              href="//www.dmca.com/site-report/hypertunegarage.pk"
              title="DMCA.com Protection Status"
              target="_blank"
              rel="noopener noreferrer"
              className="dmca-badge inline-flex items-center shrink-0 hover:opacity-90 transition-opacity"
            >
              <img
                src="/images/dmca-protected.webp"
                alt="DMCA.com Protected – HyperTune Garage"
                width={150}
                height={30}
                loading="lazy"
                decoding="async"
                className="h-5 sm:h-6 w-auto block"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
