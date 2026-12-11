// Central Metadata Registry for HyperTune Garage
// 100% Unique, Approved Titles & Meta Descriptions across all 75 canonical routes
// Strict Zero-Regression SEO Policy Compliance

export interface RouteMetadata {
  path: string;
  title: string;
  description: string;
  canonicalUrl: string;
}

const BASE_URL = 'https://hypertunegarage.pk';

const RAW_METADATA: Record<string, [string, string]> = {
  // 1. Homepage
  '/': [
    'HyperTune Garage | PPF, Detailing, Diagnostics & Tuneup',
    'HyperTune Garage is an Automotive Workshop for PPF, Detailing, Diagnostics, Tune-up, Repair & Care Services Serving Islamabad & Rawalpindi.',
  ],

  // 2. Core Navigation Pages
  '/about/': [
    'About HyperTune Garage | Automotive Experts Islamabad',
    'Learn about HyperTune Garage, an automotive workshop in Islamabad specializing in diagnostics, repairs, PPF, detailing, servicing and vehicle care.',
  ],
  '/services/': [
    'Car Services in Islamabad | HyperTune Garage',
    'Explore HyperTune Garage automotive services in Islamabad including PPF, detailing, diagnostics, engine repair, servicing, AC, transmission, bodywork and more.',
  ],
  '/brands/': [
    'Car Brand Specialists in Islamabad | HyperTune Garage',
    'Find specialist repair and servicing for BMW, Mercedes, Audi, Toyota, Honda, Porsche, Kia, Hyundai, BYD, Lexus and more at HyperTune Garage.',
  ],
  '/locations/': [
    'HyperTune Garage Locations | Islamabad & Rawalpindi',
    'Find HyperTune Garage service locations in Islamabad and Rawalpindi, including workshop details, contact information and service coverage.',
  ],
  '/gallery/': [
    'Auto Workshop & PPF Gallery | HyperTune Garage',
    'View HyperTune Garage automotive work including PPF installations, detailing, repairs, diagnostics, bodywork and vehicle modifications in Islamabad.',
  ],
  '/testimonials/': [
    'Customer Reviews | HyperTune Garage Islamabad',
    'Read customer reviews and experiences with HyperTune Garage for PPF, detailing, diagnostics, repairs, servicing and automotive care in Islamabad.',
  ],
  '/faq/': [
    'Car Repair & PPF FAQs | HyperTune Garage Islamabad',
    'Find answers about PPF, detailing, car repairs, diagnostics, servicing, warranties, appointments and automotive services at HyperTune Garage.',
  ],
  '/contact/': [
    'Contact HyperTune Garage | Auto Workshop Islamabad',
    'Contact HyperTune Garage in Islamabad for automotive repairs, diagnostics, PPF, detailing, servicing and appointments. Call or WhatsApp our team.',
  ],
  '/book-appointment/': [
    'Book Car Service in Islamabad | HyperTune Garage',
    'Book an appointment with HyperTune Garage for PPF, detailing, diagnostics, repairs, maintenance, AC service and other automotive services in Islamabad.',
  ],
  '/blog/': [
    'Automotive Repair & Car Care Guides | HyperTune Garage',
    'Read technical car care guides, diagnostic advice, maintenance tips, PPF comparisons and vehicle repair insights from HyperTune Garage in Islamabad.',
  ],
  '/warranty-specs/': [
    'Warranty & Service Terms | HyperTune Garage',
    'Review HyperTune Garage warranty coverage, service terms and protection details for automotive repairs, maintenance and selected vehicle services.',
  ],
  '/privacy-policy/': [
    'Privacy Policy | HyperTune Garage',
    'Read the HyperTune Garage privacy policy covering website usage, information handling and privacy practices.',
  ],
  '/terms-conditions/': [
    'Terms & Conditions | HyperTune Garage',
    'Review the terms and conditions governing use of the HyperTune Garage website, services, appointments and related information.',
  ],
  '/sitemap/': [
    'HTML Sitemap | HyperTune Garage',
    'Browse the HyperTune Garage HTML sitemap to find automotive services, brand specialists, locations, guides and important website pages.',
  ],

  // 3. Specialized Automotive Services (12)
  '/services/paint-protection-film-ppf/': [
    'PPF Installation & Price in Islamabad & Rawalpindi | HyperTune',
    'Paint Protection Film (PPF) installation in Islamabad & Rawalpindi. Full-body or partial front coverage, cost guidance & indoor prep. Book a consultation.',
  ],
  '/services/car-detailing/': [
    'Car Detailing, Paint Correction & Ceramic Coating Islamabad',
    'Interior & exterior car detailing, paint correction & ceramic coating in Islamabad & Rawalpindi. Restore cabin hygiene & clear-coat gloss—book your slot.',
  ],
  '/services/engine-services/': [
    'Engine Repair & Overhaul in Islamabad | HyperTune Garage',
    'Engine diagnostics, mechanical repair and complete overhaul in Islamabad & Rawalpindi for overheating, leaks and engine wear. Book an assessment today.',
  ],
  '/services/inspection-diagnostics/': [
    'Car Computer Diagnostics & Inspection Islamabad | HyperTune',
    'Computerized OBD diagnostics, fault scanning & pre-purchase car inspection in Islamabad & Rawalpindi. Verify warning lights & used-car condition—book now.',
  ],
  '/services/maintenance-servicing/': [
    'Car Oil Change, Tune-Up & Servicing Islamabad | HyperTune',
    'Scheduled car oil change, tune-up & preventive servicing in Islamabad & Rawalpindi. Engine oil, filters, fluids, brake & cooling checks—book your visit.',
  ],
  '/services/brake-suspension-steering/': [
    'Brake, Suspension & Wheel Alignment Islamabad | HyperTune',
    'Brake pad & disc repair, suspension overhaul, steering repair & computerized wheel alignment in Islamabad & Rawalpindi for noise or pulling. Book a check.',
  ],
  '/services/transmission-drivetrain/': [
    'Transmission, CVT & DSG Repair Islamabad | HyperTune Garage',
    'Automatic transmission, CVT, DSG and drivetrain diagnostics and repair in Islamabad & Rawalpindi for slipping, jerking or fluid issues. Book your inspection.',
  ],
  '/services/vehicle-wrap/': [
    'Car Vinyl Wrap & Color Change Islamabad | HyperTune Garage',
    'Full and partial car vinyl wraps in Islamabad & Rawalpindi with careful surface preparation and finish options. Book a wrap consultation at HyperTune Garage.',
  ],
  '/services/body-repair-paint/': [
    'Car Denting, Body Repair & Painting Islamabad | HyperTune',
    'Car denting, bumper repair, collision bodywork & paint refinishing in Islamabad & Rawalpindi. Inspect panel damage & color matching—book an estimate.',
  ],
  '/services/body-modification/': [
    'Vehicle Modification & Styling Islamabad | HyperTune Garage',
    'Appearance-focused exterior and interior vehicle modification in Islamabad & Rawalpindi with fitment checks and clean installation. Book a consultation.',
  ],
  '/services/car-ac-repair/': [
    'Car AC Repair, Gas Recharge & Electrical Islamabad | HyperTune',
    'Car AC repair, leak testing, gas recharge, compressor service & auto-electrical diagnostics in Islamabad & Rawalpindi for weak cooling. Book today.',
  ],
  '/services/cooling-fuel-exhaust/': [
    'Cooling, Fuel & Exhaust Repair Islamabad | HyperTune Garage',
    'Engine cooling, fuel delivery and exhaust inspection and repair in Islamabad & Rawalpindi for overheating, fuel issues or exhaust leaks. Book a visit.',
  ],

  // 4. Workshop Locations (2)
  '/locations/islamabad-workshop/': [
    'Auto Workshop Islamabad | HyperTune Garage',
    'Visit HyperTune Garage\'s Islamabad automotive workshop in Sector O-9 for PPF, detailing, diagnostics, repairs, servicing, AC and vehicle maintenance.',
  ],
  '/locations/rawalpindi-workshop/': [
    'Car Repair & Services for Rawalpindi | HyperTune Garage',
    'HyperTune Garage serves Rawalpindi with auto repair, diagnostics, PPF, detailing and servicing via our Islamabad flagship hub and scheduled service support.',
  ],

  // 5. Technical Blog Guides (18)
  '/blog/p0a80-hybrid-battery-repair-guide-pakistan/': [
    'P0A80 Hybrid Battery Fault: Causes & Guide | HyperTune Garage',
    'Understand what the P0A80 hybrid battery fault code means, common heat and aging causes, warning signs, and when to consult a hybrid-battery specialist.',
  ],
  '/blog/bmw-check-engine-light-drivetrain-malfunction-guide/': [
    'BMW Drivetrain Malfunction: Causes & Repair Guide',
    'Learn what BMW drivetrain malfunction and check-engine warnings mean, common causes, diagnostics and repair options for BMW owners in Pakistan.',
  ],
  '/blog/mercedes-airmatic-suspension-leak-repair-guide/': [
    'Mercedes AIRMATIC Suspension Leak: Causes & Repair Guide',
    'Learn the common causes of Mercedes AIRMATIC suspension leaks, warning signs, diagnostics and repair options before major suspension damage occurs.',
  ],
  '/blog/audi-dsg-stronic-transmission-shudder-repair-guide/': [
    'Audi DSG / S-Tronic Shudder: Causes & Repair Guide',
    'Learn why Audi DSG and S-Tronic transmissions shudder, common causes, diagnostic checks, servicing and potential repair solutions.',
  ],
  '/blog/ceramic-coating-vs-ppf-pakistan-guide/': [
    'PPF vs Ceramic Coating in Pakistan: Complete Comparison',
    'Compare PPF and ceramic coating in Pakistan for stone chips, UV heat, swirls and daily driving. Discover which protection fits your car and driving priorities.',
  ],
  '/blog/car-ac-cooling-troubleshooting-pakistan-summer/': [
    'Car AC Not Cooling: Troubleshooting Guide Pakistan',
    'Find common reasons a car AC stops cooling in Pakistan\'s summer, including refrigerant, compressor, condenser, cooling coil and electrical problems.',
  ],
  '/blog/engine-overhaul-vs-engine-replacement-pakistan-guide/': [
    'Engine Overhaul vs Replacement: Pakistan Guide',
    'Compare engine overhaul and replacement in Pakistan, including symptoms, costs, reliability, repair scope and when each option makes sense.',
  ],
  '/blog/synthetic-engine-oil-viscosity-guide-pakistan-heat/': [
    'Engine Oil Viscosity Guide for Pakistan\'s Climate',
    'Understand engine oil viscosity grades and how Pakistan\'s heat, driving conditions and vehicle requirements affect the right oil choice.',
  ],
  '/blog/pre-purchase-car-inspection-checklist-pakistan/': [
    'Car Inspection Checklist Before Buying in Pakistan',
    'Use this pre-purchase car inspection checklist to check engine, transmission, suspension, bodywork, electrical systems, diagnostics and accident history.',
  ],
  '/blog/3d-laser-wheel-alignment-suspension-guide/': [
    'Wheel Alignment & Suspension: Complete Guide',
    'Learn how computerized wheel alignment works, common alignment symptoms, suspension problems, tyre wear and when your vehicle needs professional inspection.',
  ],
  '/blog/honda-vezel-dual-clutch-transmission-error-guide/': [
    'Honda Vezel DCT Error: Causes & Repair Guide',
    'Learn common Honda Vezel dual-clutch transmission errors, symptoms, diagnostic steps, servicing requirements and potential repair solutions.',
  ],
  '/blog/porsche-maintenance-servicing-guide-pakistan/': [
    'Porsche Maintenance & Service Guide Pakistan',
    'A practical Porsche maintenance guide covering servicing intervals, diagnostics, common maintenance needs and specialist care for Porsche vehicles in Pakistan.',
  ],
  '/blog/toyota-land-cruiser-prado-v8-maintenance-guide/': [
    'Toyota Prado V8 Maintenance Guide Pakistan',
    'Learn key Toyota Land Cruiser Prado V8 maintenance requirements, service intervals, fluids, engine care, suspension checks and common issues.',
  ],
  '/blog/car-vinyl-wrap-guide-pakistan-cost-care/': [
    'Car Vinyl Wrap Guide Pakistan: Cost, Care & Longevity',
    'Complete guide to vehicle vinyl wrapping in Pakistan covering cast vs calendered vinyl, color change options, installation workflow, costs and maintenance.',
  ],
  '/blog/car-paint-booth-denting-repair-guide-pakistan/': [
    'Car Denting & Paint Repair Guide Pakistan',
    'Learn how conventional dent repair, panel preparation, color matching and paint refinishing restore damaged vehicle bodywork in Pakistan.',
  ],
  '/blog/car-body-kit-modification-guide-pakistan/': [
    'Car Body Kit & Modification Guide Pakistan | Styling',
    'A practical guide to car body kits and styling in Pakistan covering ABS plastic and composite styling kits, speed breaker clearance, bumper fitment and paint matching.',
  ],
  '/blog/ceramic-coating-maintenance-guide-pakistan/': [
    'Ceramic Coating Maintenance Guide Pakistan | Detailing',
    'Learn how to maintain ceramic coatings in Pakistan, multi-stage paint correction levels, safe two-bucket washing and preventing water-spot etching.',
  ],
  '/blog/car-overheating-radiator-flush-coolant-guide-pakistan/': [
    'Car Overheating & Radiator Flush Guide Pakistan',
    'Prevent summer engine overheating in Pakistan with our complete guide on OAT coolant vs tap water, fuel injector cleaning and radiator flushing.',
  ],

  // 6. Brand Specialist Hubs (28)
  '/brands/bmw-repair-islamabad/': [
    'BMW Repair & Service Islamabad | HyperTune Garage',
    'BMW repair and servicing in Islamabad with computerized fault diagnostics, engine overhauls, VANOS repair, ZF transmission servicing, cooling care and BMW-spec parts.',
  ],
  '/brands/mercedes-service-islamabad/': [
    'Mercedes-Benz Service & Repair Islamabad | HyperTune',
    'Mercedes-Benz service and repair in Islamabad with full-system fault diagnostics, AIRMATIC suspension care, 7G/9G-Tronic transmission repair and engine maintenance.',
  ],
  '/brands/audi-repair-islamabad/': [
    'Audi Repair & Service Islamabad | HyperTune Garage',
    'Audi repair and servicing in Islamabad with computerized fault diagnostics, S-Tronic DSG gearbox repairs, TFSI engine overhaul, mechatronic care and Quattro maintenance.',
  ],
  '/brands/porsche-repair-islamabad/': [
    'Porsche Repair & Service Islamabad | HyperTune Garage',
    'Porsche repair and servicing in Islamabad with multi-system fault diagnostics, PDK transmission maintenance, PASM suspension repair and precision engine care.',
  ],
  '/brands/toyota-repair-islamabad/': [
    'Toyota Repair & Service Islamabad | HyperTune Garage',
    'Toyota repair and servicing in Islamabad with computerized diagnostics, hybrid vehicle mechanical maintenance, engine overhaul, transmission care and Toyota-spec parts.',
  ],
  '/brands/honda-service-islamabad/': [
    'Honda Repair & Service Islamabad | HyperTune Garage',
    'Honda repair and servicing in Islamabad with computerized fault diagnostics, VTEC and turbo engine maintenance, Vezel i-DCD dual-clutch repair and CVT fluid servicing.',
  ],
  '/brands/suzuki-repair-islamabad/': [
    'Suzuki Repair & Service Islamabad | HyperTune Garage',
    'Suzuki repair and servicing in Islamabad with OBD fault diagnostics, AGS actuator servicing, K-Series engine overhaul, AC repair and periodic maintenance.',
  ],
  '/brands/hyundai-repair-islamabad/': [
    'Hyundai Repair & Service Islamabad | HyperTune Garage',
    'Hyundai repair and servicing in Islamabad with computerized diagnostics, DCT and automatic transmission repair, Smartstream engine maintenance and Hyundai-spec parts.',
  ],
  '/brands/kia-repair-islamabad/': [
    'Kia Repair & Service Islamabad | HyperTune Garage',
    'Kia repair and servicing in Islamabad with computerized fault diagnostics, Sportage AWD care, automatic transmission service, engine maintenance and Kia-spec spare parts.',
  ],
  '/brands/changan-repair-islamabad/': [
    'Changan Repair & Service Islamabad | HyperTune Garage',
    'Changan repair and servicing in Islamabad with computerized fault diagnostics, Blue Core turbo maintenance, Alsvin and Oshan X7 DCT transmission servicing.',
  ],
  '/brands/haval-service-islamabad/': [
    'Haval Repair & Service Islamabad | HyperTune Garage',
    'Haval repair and servicing in Islamabad with computerized diagnostics, Haval H6 and Jolion mechanical maintenance, 7-speed wet DCT transmission servicing and complete vehicle care.',
  ],
  '/brands/mg-repair-islamabad/': [
    'MG Repair & Service Islamabad | HyperTune Garage',
    'MG repair and servicing in Islamabad with computerized fault diagnostics, MG HS turbo engine care, DCT transmission servicing and MG ZS EV mechanical and 12V electrical checks.',
  ],
  '/brands/byd-ev-service-islamabad/': [
    'BYD Service & Mechanical Care Islamabad | HyperTune',
    'BYD servicing in Islamabad with general OBD fault scanning, DM-i petrol maintenance, brake, suspension, AC and PPF care for Atto 3, Seal, Sealion and Song Plus.',
  ],
  '/brands/chery-repair-islamabad/': [
    'Chery Repair & Service Islamabad | HyperTune Garage',
    'Chery repair and servicing in Islamabad with computerized fault diagnostics, Tiggo 8 Pro DCT servicing, Tiggo 4 Pro CVT repairs and turbo engine maintenance.',
  ],
  '/brands/isuzu-dmax-repair-islamabad/': [
    'Isuzu D-Max Repair Islamabad | HyperTune Garage',
    'Isuzu D-Max repair in Islamabad with computerized diesel diagnostics, 4JJ1 and 4JJ3 turbo diesel engine overhauls, common rail injector care and 4x4 drivetrain service.',
  ],
  '/brands/faw-repair-islamabad/': [
    'FAW Repair & Service Islamabad | HyperTune Garage',
    'FAW repair and servicing in Islamabad with computerized diagnostics, FAW V2 engine overhaul, manual transmission servicing and fleet maintenance solutions.',
  ],
  '/brands/daihatsu-service-islamabad/': [
    'Daihatsu Repair & Service Islamabad | HyperTune Garage',
    'Daihatsu repair and servicing in Islamabad with computerized fault diagnostics, Mira Eco-Idle battery checks, KF-VE engine overhaul and Amix CVT transmission servicing.',
  ],
  '/brands/nissan-repair-islamabad/': [
    'Nissan Repair & Service Islamabad | HyperTune Garage',
    'Nissan repair and servicing in Islamabad with multi-system fault diagnostics, Xtronic CVT gearbox repairs, Note e-Power petrol maintenance and engine care.',
  ],
  '/brands/mitsubishi-repair-islamabad/': [
    'Mitsubishi Repair & Service Islamabad | HyperTune Garage',
    'Mitsubishi repair and servicing in Islamabad with computerized fault diagnostics, Pajero Super Select 4WD-II overhauls, Outlander mechanical care and engine rebuilds.',
  ],
  '/brands/mazda-service-islamabad/': [
    'Mazda Repair & Service Islamabad | HyperTune Garage',
    'Mazda repair and servicing in Islamabad with computerized fault diagnostics, SkyActiv engine care, direct injection intake cleaning and SkyActiv-Drive transmission service.',
  ],
  '/brands/subaru-boxer-repair-islamabad/': [
    'Subaru Repair & Service Islamabad | HyperTune Garage',
    'Subaru repair and servicing in Islamabad with computerized fault diagnostics, Boxer engine rebuilds, Lineartronic CVT fluid service and Symmetrical AWD maintenance.',
  ],
  '/brands/lexus-hybrid-repair-islamabad/': [
    'Lexus Repair & Maintenance Islamabad | HyperTune Garage',
    'Lexus repair and maintenance in Islamabad with computerized OBD diagnostics, hybrid-model mechanical maintenance, suspension care and V8 engine service.',
  ],
  '/brands/land-rover-repair-islamabad/': [
    'Land Rover Repair & Service Islamabad | HyperTune',
    'Land Rover repair and servicing in Islamabad with multi-system fault diagnostics, air suspension compressor repair, Terrain Response service and engine care.',
  ],
  '/brands/range-rover-service-islamabad/': [
    'Range Rover Repair & Service Islamabad | HyperTune',
    'Range Rover repair and servicing in Islamabad with computerized fault diagnostics, dynamic air suspension repairs, V8 engine service and ZF transmission care.',
  ],
  '/brands/jeep-repair-islamabad/': [
    'Jeep 4x4 Repair & Service Islamabad | HyperTune',
    'Jeep 4x4 repair and servicing in Islamabad with computerized fault diagnostics, Wrangler steering wobble fix, Pentastar V6 and Hemi V8 engine maintenance.',
  ],
  '/brands/ford-service-islamabad/': [
    'Ford Repair & Service Islamabad | HyperTune Garage',
    'Ford repair and servicing in Islamabad with computerized fault diagnostics, Raptor maintenance, EcoBoost engine rebuilding and 10-speed transmission fluid servicing.',
  ],
  '/brands/chevrolet-repair-islamabad/': [
    'Chevrolet Repair & Service Islamabad | HyperTune',
    'Chevrolet repair and servicing in Islamabad with computerized fault diagnostics, Small Block V8 engine rebuilds, Tahoe and Suburban service and transmission care.',
  ],
  '/brands/volvo-repair-islamabad/': [
    'Volvo Repair & Service Islamabad | HyperTune Garage',
    'Volvo repair and servicing in Islamabad with multi-system fault diagnostics, XC90 and XC60 Drive-E engine repairs, Aisin transmission and Four-C air suspension care.',
  ],
};

export const METADATA_REGISTRY: Record<string, RouteMetadata> = Object.fromEntries(
  Object.entries(RAW_METADATA).map(([path, [title, description]]) => [
    path,
    { path, title, description, canonicalUrl: `${BASE_URL}${path}` },
  ])
);

export function getRouteMetadata(rawPath: string): RouteMetadata | null {
  const cleaned = (rawPath.split('?')[0].split('#')[0] || '/').replace(/\/{2,}/g, '/');
  const trimmed = cleaned.replace(/^\/+|\/+$/g, '');
  const normalized = trimmed ? `/${trimmed}/` : '/';
  return METADATA_REGISTRY[normalized] || null;
}
