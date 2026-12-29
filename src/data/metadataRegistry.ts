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

const RAW_METADATA: Record<string, [string, string, (0 | 1)?]> = {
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
    'Car Services in Islamabad',
    'Explore HyperTune Garage automotive services in Islamabad including PPF, detailing, diagnostics, engine repair, servicing, AC, transmission, bodywork and more.',
    1,
  ],
  '/brands/': [
    'Car Brand Specialists in Islamabad',
    'Find specialist repair and servicing for BMW, Mercedes, Audi, Toyota, Honda, Porsche, Kia, Hyundai, BYD, Lexus and more at HyperTune Garage.',
    1,
  ],
  '/locations/': [
    'HyperTune Garage Locations | Islamabad & Rawalpindi',
    'Find HyperTune Garage service locations in Islamabad and Rawalpindi, including workshop details, contact information and service coverage.',
  ],
  '/gallery/': [
    'Automotive Workshop Videos & Projects',
    'Explore real PPF installations, car detailing, diagnostics, repairs and workshop projects at HyperTune Garage in Islamabad and Rawalpindi.',
    1,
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
    'Book Car Service in Islamabad',
    'Book an appointment with HyperTune Garage for PPF, detailing, diagnostics, repairs, maintenance, AC service and other automotive services in Islamabad.',
    1,
  ],
  '/blog/': [
    'Automotive Repair & Car Care Guides',
    'Read technical car care guides, diagnostic advice, maintenance tips, PPF comparisons and vehicle repair insights from HyperTune Garage in Islamabad.',
    1,
  ],
  '/warranty-specs/': [
    'Warranty & Service Terms',
    'Review HyperTune Garage warranty coverage, service terms and protection details for automotive repairs, maintenance and selected vehicle services.',
    1,
  ],
  '/privacy-policy/': [
    'Privacy Policy',
    'Read the HyperTune Garage privacy policy covering website usage, information handling and privacy practices.',
    1,
  ],
  '/terms-conditions/': [
    'Terms & Conditions',
    'Review the terms and conditions governing use of the HyperTune Garage website, services, appointments and related information.',
    1,
  ],
  '/sitemap/': [
    'HTML Sitemap',
    'Browse the HyperTune Garage HTML sitemap to find automotive services, brand specialists, locations, guides and important website pages.',
    1,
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
    'Engine Repair & Overhaul in Islamabad',
    'Engine diagnostics, mechanical repair and complete overhaul in Islamabad & Rawalpindi for overheating, leaks and engine wear. Book an assessment today.',
    1,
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
    'Transmission, CVT & DSG Repair Islamabad',
    'Automatic transmission, CVT, DSG and drivetrain diagnostics and repair in Islamabad & Rawalpindi for slipping, jerking or fluid issues. Book your inspection.',
    1,
  ],
  '/services/vehicle-wrap/': [
    'Car Vinyl Wrap & Color Change Islamabad',
    'Full and partial car vinyl wraps in Islamabad & Rawalpindi with careful surface preparation and finish options. Book a wrap consultation at HyperTune Garage.',
    1,
  ],
  '/services/body-repair-paint/': [
    'Car Denting, Body Repair & Painting Islamabad | HyperTune',
    'Car denting, bumper repair, collision bodywork & paint refinishing in Islamabad & Rawalpindi. Inspect panel damage & color matching—book an estimate.',
  ],
  '/services/body-modification/': [
    'Vehicle Modification & Styling Islamabad',
    'Appearance-focused exterior and interior vehicle modification in Islamabad & Rawalpindi with fitment checks and clean installation. Book a consultation.',
    1,
  ],
  '/services/car-ac-repair/': [
    'Car AC Repair, Gas Recharge & Electrical Islamabad | HyperTune',
    'Car AC repair, leak testing, gas recharge, compressor service & auto-electrical diagnostics in Islamabad & Rawalpindi for weak cooling. Book today.',
  ],
  '/services/cooling-fuel-exhaust/': [
    'Cooling, Fuel & Exhaust Repair Islamabad',
    'Engine cooling, fuel delivery and exhaust inspection and repair in Islamabad & Rawalpindi for overheating, fuel issues or exhaust leaks. Book a visit.',
    1,
  ],

  // 4. Workshop Locations (2)
  '/locations/islamabad-workshop/': [
    'Auto Workshop Islamabad',
    'Visit HyperTune Garage\'s Islamabad automotive workshop in Sector O-9 for PPF, detailing, diagnostics, repairs, servicing, AC and vehicle maintenance.',
    1,
  ],
  '/locations/rawalpindi-workshop/': [
    'Car Repair & Services for Rawalpindi',
    'HyperTune Garage serves Rawalpindi with auto repair, diagnostics, PPF, detailing and servicing via our Islamabad flagship hub and scheduled service support.',
    1,
  ],

  // 5. Technical Blog Guides (18)
  '/blog/p0a80-hybrid-battery-repair-guide-pakistan/': [
    'P0A80 Hybrid Battery Fault: Causes & Guide',
    'Understand what the P0A80 hybrid battery fault code means, common heat and aging causes, warning signs, and when to consult a hybrid-battery specialist.',
    1,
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
    'BMW Repair & Service Islamabad',
    'BMW repair and servicing in Islamabad with computerized fault diagnostics, engine overhauls, VANOS repair, ZF transmission servicing, cooling care and BMW-spec parts.',
    1,
  ],
  '/brands/mercedes-service-islamabad/': [
    'Mercedes-Benz Service & Repair Islamabad | HyperTune',
    'Mercedes-Benz service and repair in Islamabad with full-system fault diagnostics, AIRMATIC suspension care, 7G/9G-Tronic transmission repair and engine maintenance.',
  ],
  '/brands/audi-repair-islamabad/': [
    'Audi Repair & Service Islamabad',
    'Audi repair and servicing in Islamabad with computerized fault diagnostics, S-Tronic DSG gearbox repairs, TFSI engine overhaul, mechatronic care and Quattro maintenance.',
    1,
  ],
  '/brands/porsche-repair-islamabad/': [
    'Porsche Repair & Service Islamabad',
    'Porsche repair and servicing in Islamabad with multi-system fault diagnostics, PDK transmission maintenance, PASM suspension repair and precision engine care.',
    1,
  ],
  '/brands/toyota-repair-islamabad/': [
    'Toyota Repair & Service Islamabad',
    'Toyota repair and servicing in Islamabad with computerized diagnostics, hybrid vehicle mechanical maintenance, engine overhaul, transmission care and Toyota-spec parts.',
    1,
  ],
  '/brands/honda-service-islamabad/': [
    'Honda Repair & Service Islamabad',
    'Honda repair and servicing in Islamabad with computerized fault diagnostics, VTEC and turbo engine maintenance, Vezel i-DCD dual-clutch repair and CVT fluid servicing.',
    1,
  ],
  '/brands/suzuki-repair-islamabad/': [
    'Suzuki Repair & Service Islamabad',
    'Suzuki repair and servicing in Islamabad with OBD fault diagnostics, AGS actuator servicing, K-Series engine overhaul, AC repair and periodic maintenance.',
    1,
  ],
  '/brands/hyundai-repair-islamabad/': [
    'Hyundai Repair & Service Islamabad',
    'Hyundai repair and servicing in Islamabad with computerized diagnostics, DCT and automatic transmission repair, Smartstream engine maintenance and Hyundai-spec parts.',
    1,
  ],
  '/brands/kia-repair-islamabad/': [
    'Kia Repair & Service Islamabad',
    'Kia repair and servicing in Islamabad with computerized fault diagnostics, Sportage AWD care, automatic transmission service, engine maintenance and Kia-spec spare parts.',
    1,
  ],
  '/brands/changan-repair-islamabad/': [
    'Changan Repair & Service Islamabad',
    'Changan repair and servicing in Islamabad with computerized fault diagnostics, Blue Core turbo maintenance, Alsvin and Oshan X7 DCT transmission servicing.',
    1,
  ],
  '/brands/haval-service-islamabad/': [
    'Haval Repair & Service Islamabad',
    'Haval repair and servicing in Islamabad with computerized diagnostics, Haval H6 and Jolion mechanical maintenance, 7-speed wet DCT transmission servicing and complete vehicle care.',
    1,
  ],
  '/brands/mg-repair-islamabad/': [
    'MG Repair & Service Islamabad',
    'MG repair and servicing in Islamabad with computerized fault diagnostics, MG HS turbo engine care, DCT transmission servicing and MG ZS EV mechanical and 12V electrical checks.',
    1,
  ],
  '/brands/byd-ev-service-islamabad/': [
    'BYD Service & Mechanical Care Islamabad | HyperTune',
    'BYD servicing in Islamabad with general OBD fault scanning, DM-i petrol maintenance, brake, suspension, AC and PPF care for Atto 3, Seal, Sealion and Song Plus.',
  ],
  '/brands/chery-repair-islamabad/': [
    'Chery Repair & Service Islamabad',
    'Chery repair and servicing in Islamabad with computerized fault diagnostics, Tiggo 8 Pro DCT servicing, Tiggo 4 Pro CVT repairs and turbo engine maintenance.',
    1,
  ],
  '/brands/isuzu-dmax-repair-islamabad/': [
    'Isuzu D-Max Repair Islamabad',
    'Isuzu D-Max repair in Islamabad with computerized diesel diagnostics, 4JJ1 and 4JJ3 turbo diesel engine overhauls, common rail injector care and 4x4 drivetrain service.',
    1,
  ],
  '/brands/faw-repair-islamabad/': [
    'FAW Repair & Service Islamabad',
    'FAW repair and servicing in Islamabad with computerized diagnostics, FAW V2 engine overhaul, manual transmission servicing and fleet maintenance solutions.',
    1,
  ],
  '/brands/daihatsu-service-islamabad/': [
    'Daihatsu Repair & Service Islamabad',
    'Daihatsu repair and servicing in Islamabad with computerized fault diagnostics, Mira Eco-Idle battery checks, KF-VE engine overhaul and Amix CVT transmission servicing.',
    1,
  ],
  '/brands/nissan-repair-islamabad/': [
    'Nissan Repair & Service Islamabad',
    'Nissan repair and servicing in Islamabad with multi-system fault diagnostics, Xtronic CVT gearbox repairs, Note e-Power petrol maintenance and engine care.',
    1,
  ],
  '/brands/mitsubishi-repair-islamabad/': [
    'Mitsubishi Repair & Service Islamabad',
    'Mitsubishi repair and servicing in Islamabad with computerized fault diagnostics, Pajero Super Select 4WD-II overhauls, Outlander mechanical care and engine rebuilds.',
    1,
  ],
  '/brands/mazda-service-islamabad/': [
    'Mazda Repair & Service Islamabad',
    'Mazda repair and servicing in Islamabad with computerized fault diagnostics, SkyActiv engine care, direct injection intake cleaning and SkyActiv-Drive transmission service.',
    1,
  ],
  '/brands/subaru-boxer-repair-islamabad/': [
    'Subaru Repair & Service Islamabad',
    'Subaru repair and servicing in Islamabad with computerized fault diagnostics, Boxer engine rebuilds, Lineartronic CVT fluid service and Symmetrical AWD maintenance.',
    1,
  ],
  '/brands/lexus-hybrid-repair-islamabad/': [
    'Lexus Repair & Maintenance Islamabad',
    'Lexus repair and maintenance in Islamabad with computerized OBD diagnostics, hybrid-model mechanical maintenance, suspension care and V8 engine service.',
    1,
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
    'Ford Repair & Service Islamabad',
    'Ford repair and servicing in Islamabad with computerized fault diagnostics, Raptor maintenance, EcoBoost engine rebuilding and 10-speed transmission fluid servicing.',
    1,
  ],
  '/brands/chevrolet-repair-islamabad/': [
    'Chevrolet Repair & Service Islamabad | HyperTune',
    'Chevrolet repair and servicing in Islamabad with computerized fault diagnostics, Small Block V8 engine rebuilds, Tahoe and Suburban service and transmission care.',
  ],
  '/brands/volvo-repair-islamabad/': [
    'Volvo Repair & Service Islamabad',
    'Volvo repair and servicing in Islamabad with multi-system fault diagnostics, XC90 and XC60 Drive-E engine repairs, Aisin transmission and Four-C air suspension care.',
    1,
  ],
};

export const METADATA_REGISTRY: Record<string, RouteMetadata> = Object.fromEntries(
  Object.entries(RAW_METADATA).map(([path, [title, description, htg]]) => [
    path,
    { path, title: htg ? `${title} | HyperTune Garage` : title, description, canonicalUrl: `${BASE_URL}${path}` },
  ])
);

export function getRouteMetadata(rawPath: string): RouteMetadata | null {
  const cleaned = (rawPath.split('?')[0].split('#')[0] || '/').replace(/\/{2,}/g, '/');
  const trimmed = cleaned.replace(/^\/+|\/+$/g, '');
  const normalized = trimmed ? `/${trimmed}/` : '/';
  return METADATA_REGISTRY[normalized] || null;
}
