import React from 'react';
import { PageId } from '../types';
import { Breadcrumb } from '../components/Breadcrumb';
import { getCoreBreadcrumbs } from '../utils/breadcrumbs';
import { ShieldCheck, Lock, FileText, CheckCircle2, PhoneCall, ArrowRight, Eye, Database, Bell } from 'lucide-react';
import { trackWhatsAppClick } from '../utils/analytics';

interface PrivacyViewProps {
  onNavigate: (page: PageId) => void;
  onOpenBooking: () => void;
}

export const PrivacyView: React.FC<PrivacyViewProps> = ({ onNavigate, onOpenBooking }) => {
  return (
    <div className="pt-28 sm:pt-32 md:pt-36 pb-20 max-w-5xl mx-auto px-4 space-y-12">
      <Breadcrumb items={getCoreBreadcrumbs('/privacy-policy/')} onNavigate={onNavigate} />

      {/* Header Banner */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 font-extrabold text-xs uppercase tracking-widest">
          <Lock className="w-3.5 h-3.5" />
          <span>Data Security & Protection Standards</span>
        </div>
        <h1 className="text-3xl md:text-[48px] md:leading-[48px] font-black text-white">
          Privacy Policy
        </h1>
        <p className="text-slate-400 text-sm max-w-2xl mx-auto">
          At <span className="text-cyan-400 font-bold">HyperTune Garage</span>, we prioritize client confidentiality, vehicle data security, and total operational transparency at our Islamabad Flagship Hub serving Islamabad and Rawalpindi.
        </p>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-3 p-2 bg-[#0a101d] border border-slate-800 rounded-2xl">
        {[
          ['privacy', 'Privacy Policy', Lock],
          ['terms', 'Terms & Conditions', FileText],
          ['warranty', 'Warranty Specs', ShieldCheck],
        ].map(([id, label, IconComp]) => {
          const Icon = IconComp as React.FC<{ className?: string }>;
          return (
            <button
              key={id as string}
              onClick={() => onNavigate(id as PageId)}
              className={`px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 ${
                id === 'privacy'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold shadow-lg shadow-cyan-500/20'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 font-bold transition-all border border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label as string}</span>
            </button>
          );
        })}
      </div>

      {/* Main Content Body */}
      <div className="bg-[#070c14] border border-slate-800/80 rounded-3xl p-6 md:p-10 text-slate-300 space-y-8 shadow-xl">
        {/* Effective Date & Notice */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-cyan-950/30 border border-cyan-500/20 text-xs">
          <div>
            <span className="text-white font-bold block">Document Reference: HPG-PRIV-2025</span>
            <span className="text-slate-400">Effective Date: January 1, 2025 • Last Updated: December 21, 2026 • Applies to HyperTune Garage Islamabad Flagship Hub (serving Islamabad &amp; Rawalpindi)</span>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-extrabold text-[11px]">
            ● Active Policy
          </span>
        </div>

        {/* Section 1 */}
        <section className="space-y-4">
          <div className="flex items-center gap-3 text-cyan-400">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center font-bold text-sm">
              1
            </div>
            <h2 className="text-xl font-extrabold text-white">Information We Collect</h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed pl-11">
            HyperTune Garage collects essential operational details to manage your vehicle maintenance lifecycle, generate diagnostic reports, and maintain applicable invoice and parts warranty records.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-11 text-xs">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-white font-bold">
                <Database className="w-4 h-4 text-cyan-400" />
                <span>Vehicle Identification Data</span>
              </div>
              <p className="text-slate-400 leading-normal">
                Make, model, year, VIN number, license plate, mileage, and engine code for accurate part matching and workshop service records.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-white font-bold">
                <Bell className="w-4 h-4 text-cyan-400" />
                <span>Customer Contact Information</span>
              </div>
              <p className="text-slate-400 leading-normal">
                Name, mobile phone number, WhatsApp contact, and email address used strictly for job card updates, inspection updates, and invoicing.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2 */}
        <section className="space-y-4 border-t border-slate-800/80 pt-8">
          <div className="flex items-center gap-3 text-cyan-400">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center font-bold text-sm">
              2
            </div>
            <h2 className="text-xl font-extrabold text-white">Inspection Photos, Diagnostic Logs &amp; Media</h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed pl-11">
            As part of our standard operating procedure, workshop technicians may capture inspection photos and diagnostic records of worn components, fluid condition, suspension parts, and OBD-II scanner readings.
          </p>
          <ul className="space-y-2.5 pl-11 text-xs text-slate-400">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>Inspection updates and photos are shared directly with you over WhatsApp for transparent job estimates.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>Before-and-after work photos may be archived internally for quality assurance and warranty claim verification.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>Public promotional usage of vehicle footage (such as PPF transformations or precision engine rebuilds) is restricted to anonymized vehicle views with license plates digitally blurred upon request.</span>
            </li>
          </ul>
        </section>

        {/* Section 3 */}
        <section className="space-y-4 border-t border-slate-800/80 pt-8">
          <div className="flex items-center gap-3 text-cyan-400">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center font-bold text-sm">
              3
            </div>
            <h2 className="text-xl font-extrabold text-white">Data Confidentiality & Zero Third-Party Selling</h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed pl-11">
            We operate with strict privacy boundaries. HyperTune Garage <strong className="text-white">never sells, rents, or trades</strong> your personal information, phone number, or vehicle history to third-party telemarketers, insurance brokers, or advertisement networks.
          </p>
          <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/30 text-xs text-slate-300 pl-11 flex items-start gap-3">
            <Eye className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <p>
              Your contact details are strictly accessed by authorized workshop technical staff and management to send job status updates, invoice receipts, and scheduled maintenance reminders.
            </p>
          </div>
        </section>

        {/* Section 4 — Google Business Profile Data */}
        <section id="google-business-profile-data" className="space-y-4 border-t border-slate-800/80 pt-8">
          <div className="flex items-center gap-3 text-cyan-400">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center font-bold text-sm">
              4
            </div>
            <h2 className="text-xl font-extrabold text-white">Google Business Profile Data</h2>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed pl-11">
            HyperTune Garage is planning a first-party integration with the Google Business Profile APIs to display authentic Google reviews on{' '}
            <a href="https://hypertunegarage.pk/" className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2">
              hypertunegarage.pk
            </a>
            . This integration is currently planned and not yet active. When enabled, the practices below govern how HyperTune Garage authorizes, accesses, stores, and displays Google Business Profile data.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-11 text-xs">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-white font-bold">
                <Lock className="w-4 h-4 text-cyan-400 shrink-0" />
                <h3>Google Account Authorization</h3>
              </div>
              <p className="text-slate-400 leading-relaxed">
                HyperTune Garage uses Google OAuth 2.0 authorization to connect only its own authorized Google Business Profile account. We do not ask website visitors to sign in with Google or grant access to their personal Google accounts.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-white font-bold">
                <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                <h3>OAuth Scope Requested</h3>
              </div>
              <p className="text-slate-400 leading-relaxed">
                The planned integration requests the{' '}
                <code className="text-cyan-300 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 break-all">
                  https://www.googleapis.com/auth/business.manage
                </code>{' '}
                scope to access authorized Business Profile account, location, and review information.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-white font-bold">
                <Database className="w-4 h-4 text-cyan-400 shrink-0" />
                <h3>Information Accessed</h3>
              </div>
              <p className="text-slate-400 leading-relaxed">
                The integration reads Business Profile account and location details, customer review text, reviewer display names where provided by Google, star ratings, review dates, and owner replies where available.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-white font-bold">
                <Eye className="w-4 h-4 text-cyan-400 shrink-0" />
                <h3>Purpose of Use</h3>
              </div>
              <p className="text-slate-400 leading-relaxed">
                We retrieve authentic customer reviews from HyperTune Garage&rsquo;s Google Business Profile solely to display genuine customer feedback and clear Google attribution on our website.
              </p>
            </div>
          </div>

          <ul className="space-y-3 pl-11 text-xs text-slate-300 leading-relaxed">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Storage and security:</strong> The planned integration will store OAuth refresh tokens only on the server in encrypted form. HyperTune Garage will never expose OAuth tokens, client secrets, or administrative credentials to website visitors.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Redis and review caching:</strong> A server-side Redis store will hold protected, temporary OAuth authorization state, deleted after the authorization flow expires or completes, and temporarily cache review data to improve website performance and reduce unnecessary API requests. We will document exact cache durations once the integration launches.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Service providers and data sharing:</strong> Infrastructure providers will process Google Business Profile data strictly to host, route, cache, and operate the website and integration. These planned providers include our web hosting platform (Vercel) and managed Redis database provider (Upstash). HyperTune Garage does not sell Google API data, share it with advertising networks or data brokers, or use it to train artificial intelligence or machine-learning models.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Retention and deletion:</strong> Final retention windows and automated deletion routines are not yet active because the integration is still planned. We will establish and document exact retention settings when we implement the feature. After disconnecting the integration or receiving a valid deletion request, we will stop syncing new data and remove stored encrypted tokens and cached review records through administrative deletion.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">User choices and revocation:</strong> The authorized Google account owner can revoke HyperTune Garage&rsquo;s OAuth access at any time in{' '}
                <a
                  href="https://myaccount.google.com/permissions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2"
                >
                  Google Account Permissions
                </a>
                . Reviewers can edit or delete their own reviews directly on Google Maps or Google Business Profile. We reflect updates or deletions when the cache refreshes or after manual removal upon request.
              </span>
            </li>
          </ul>

          <div className="pl-11">
            <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/30 text-xs text-slate-300 leading-relaxed space-y-1.5">
              <h3 className="text-white font-bold">Google API Services User Data Policy &amp; Limited Use</h3>
              <p>
                HyperTune Garage&rsquo;s use and transfer to any other app of information received from Google APIs will adhere to the{' '}
                <a
                  href="https://developers.google.com/terms/api-services-user-data-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2"
                >
                  Google API Services User Data Policy
                </a>
                , including the Limited Use requirements where applicable.
              </p>
            </div>
          </div>
        </section>

        {/* Section 5 */}
        <section className="space-y-4 border-t border-slate-800/80 pt-8">
          <div className="flex items-center gap-3 text-cyan-400">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center font-bold text-sm">
              5
            </div>
            <h2 className="text-xl font-extrabold text-white">Your Data Access Rights &amp; Contact</h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed pl-11">
            You control your customer profile. At any time, you may request a copy of your vehicle repair history log, update contact details, ask about Google review cache removal, or request removal of non-mandatory contact data.
          </p>
          <div className="pl-11 pt-2 flex flex-wrap items-center gap-5">
            <a
              href="https://wa.me/923330177717?text=Hi%20HyperTune%20Garage%2C%20I%20have%20a%20privacy%20or%20data%20request."
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('privacy_data_request')}
              className="inline-flex items-center gap-2 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <PhoneCall className="w-4 h-4 text-cyan-400" />
              <span>Contact via WhatsApp (+92 333 0177717)</span>
            </a>
            <a
              href="mailto:info@hypertunegarage.pk"
              className="inline-flex items-center gap-2 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>Email: info@hypertunegarage.pk</span>
            </a>
          </div>
        </section>
      </div>

      {/* CTA Box */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-[#0a1526] via-[#0e1e36] to-cyan-950/40 border border-cyan-500/30 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <h3 className="text-xl font-extrabold text-white">Have questions about workshop terms or warranty?</h3>
          <p className="text-slate-400 text-xs">Review our detailed Terms & Conditions or check our Warranty & Service Terms.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigate('terms')}
            className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-2 transition-all"
          >
            <span>Terms & Conditions</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigate('warranty')}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Warranty Specs</span>
          </button>
        </div>
      </div>
    </div>
  );
};
