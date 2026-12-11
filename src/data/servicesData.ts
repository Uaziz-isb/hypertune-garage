import { ServiceItem } from '../types';
import { images, serviceImageVariants } from './images';
import { getRouteMetadata } from './metadataRegistry';

const PARTS_WARRANTY_BADGE =
  '12-Month Written Parts Warranty available on eligible replacement parts per invoice terms';
const PARTS_WARRANTY_ANSWER =
  "Eligible replacement parts may carry a written warranty of up to 12 months, subject to the individual manufacturer's or supplier's warranty terms, component eligibility and applicable conditions. Exact coverage is confirmed on the service estimate and final invoice. Labour, consumables and unrelated components are not automatically covered.";

const baseServicesData: ServiceItem[] = [
  {
    id: 'paint-protection-film-ppf',
    slug: 'paint-protection-film-ppf',
    title: 'Paint Protection Film (PPF)',
    shortDesc: 'Clear Paint Protection Film (PPF) installation in Islamabad & Rawalpindi for full-body or front-end coverage against stone chips and road debris.',
    fullDesc: 'HyperTune Garage installs clear Paint Protection Film (PPF) indoors at our Sector O-9 workshop in Islamabad, serving Islamabad and Rawalpindi drivers. Clear urethane PPF absorbs light stone chips, highway gravel, bug splatter, and everyday abrasion on Islamabad Expressway and M-2 Motorway commutes, though no film makes paint scratch-proof or stops heavy collision damage.\n\nChoose full-body coverage for uniform panel protection or partial front-end coverage targeting the bumper, bonnet, front fenders, and side mirrors. We inspect clear coat for prior chips or lifting paint first, compare physical PPF against ceramic coating and colour-change vinyl wrap, and confirm film specs, total cost, and written manufacturer warranty terms before work begins.',
    subServices: [
      'Full-Body Clear PPF',
      'Partial Front-End PPF',
      'Bonnet, Bumper & Mirror Film',
      'Prep & Edge Inspection',
    ],
    subServicePrices: [
      { name: 'PPF (Paint Protection Film)', price: 'PKR 10,000 to 250,000' }
    ],
    category: 'protection',
    icon: 'ShieldCheck',
    image: images.servicePpf,
    priceRange: 'PKR 10,000 - PKR 250,000',
    estimatedTime: '2 - 4 Days',
    isFeatured: true,
    relatedServiceSlugs: ['car-detailing', 'vehicle-wrap', 'body-repair-paint'],
    symptoms: [
      'Protecting new or freshly polished paint from Islamabad Expressway and M-2 gravel chips',
      'Shielding high-impact front bumpers, bonnets, fenders, mirrors, and door edges',
      'Comparing full-body coverage against targeted partial front-end film packages',
      'Preserving factory clear coat exposed to outdoor parking dust, tree sap, and bug etching',
    ],
    keyBenefits: [
      'Physical Impact Cushion: Absorbs light stone chips and road grit before clear coat chips',
      'Full or Partial Coverage: Protect every painted panel or target high-impact front zones',
      'Clean Prep & Edge Alignment: Wash, decontaminate, polish light haze, and finish edges indoors',
      'Single-Panel Serviceability: Replace scuffed film on one panel without repainting bodywork',
    ],
    whyChooseUs: [
      'Indoor installation bay in Sector O-9, Islamabad shielded from windblown roadside dust',
      'Pre-fitment paint inspection checks clear-coat health and flags chips or peeling first',
      'Clear comparison between physical PPF, Ceramic Coating, and colour-change Vehicle Wrap',
      'Coverage scope, film line, turnaround, and written warranty terms confirmed upfront',
    ],
    processSteps: [
      { title: 'Paint Audit & Consultation', desc: 'Inspect clear-coat health, review vehicle size and panel list, and confirm film line and cost.' },
      { title: 'Wash & Decontamination', desc: 'Remove road tar, iron fallout, and bonded grit so film adhesive bonds evenly.' },
      { title: 'Surface Polishing (As Needed)', desc: 'Polish light swirls or haze so defects are not sealed beneath clear film.' },
      { title: 'Indoor Fitment & Edge Work', desc: 'Apply panels indoors away from dust with tucked or neatly trimmed edges.' },
      { title: 'Inspection & Care Guide', desc: 'Inspect seams under workshop lighting and confirm curing window and wash care.' },
    ],
    faqs: [
      {
        question: 'What does Paint Protection Film (PPF) protect against—and what are its limits?',
        answer: 'PPF is a clear urethane barrier that absorbs light gravel chips, bug splatter, and minor scuffs. It lowers everyday wear on highway commutes, though it cannot make a car scratch-proof or prevent heavy dents.',
      },
      {
        question: 'Should I choose Full-Body PPF or Partial Front-End Coverage?',
        answer: 'Partial coverage protects the front bumper, bonnet, front fenders, and side mirrors where gravel hits hardest. Full-body PPF adds doors, quarter panels, and rear bumpers for tight twin-city parking and uniform gloss.',
      },
      {
        question: 'How does PPF differ from Ceramic Coating and Colour-Change Vehicle Wrap?',
        answer: 'PPF is a clear physical impact film. Ceramic coating is a liquid layer for gloss and easier washing without chip protection, while vinyl Vehicle Wrap changes exterior colour and style rather than shielding gravel.',
      },
      {
        question: 'What factors determine PPF installation cost in Islamabad & Rawalpindi?',
        answer: 'Cost within PKR 10,000 to 250,000 depends on vehicle size, full-body versus partial panel count, selected film line and warranty terms, and whether clear coat needs decontamination or polishing beforehand.',
      },
      {
        question: 'Can PPF be installed over stone-chipped or repainted panels?',
        answer: 'We inspect paint before booking. Existing chips remain visible under clear film, and freshly repainted panels must cure fully first so adhesive does not disturb weak clear coat during fitment or later removal.',
      },
      {
        question: 'What should I share when booking a PPF consultation at Sector O-9?',
        answer: 'Share your vehicle make, model, year, whether paint is factory or repainted, and whether you want partial front or full-body coverage. We inspect panels indoors and confirm film specs and 2 to 4 day scheduling.',
      },
      {
        question: 'How should I wash and maintain my car after PPF installation?',
        answer: 'Wait out the advised curing window before washing, then use pH-neutral shampoo with soft microfiber mitts. Never hold high-pressure washer nozzles directly against film seams or trimmed edges.',
      },
    ],
    headings: [
      'PPF Installation Pricing & Coverage Options',
      'When to Install Paint Protection Film (PPF)',
      'What Clear Paint Protection Film (PPF) Protects',
      'Why Book PPF at HyperTune Garage Islamabad',
      'Indoor PPF Prep & Installation Process',
      'Full-Body & Front-End PPF in Islamabad & Rawalpindi',
    ],
    seo: {
      seoTitle: '',
      metaDescription: '',
      h1Heading: 'Paint Protection Film (PPF) Installation & Cost in Islamabad & Rawalpindi',
      targetKeywords: [],
      keywordParagraph: 'Compare PPF coverage options, film lines, and installation pricing from PKR 10,000 to PKR 250,000 at our Sector O-9 workshop in Islamabad, serving Islamabad and Rawalpindi. Vehicle size, panel count, and pre-fitment paint prep determine final quotes.\n\nBook an indoor paint audit with your make, model, year, and coverage preference so we can check clear-coat condition, compare PPF with Car Detailing or Vehicle Wrap, and confirm turnaround before installation.',
    },
  },

  {
    id: 'car-detailing',
    slug: 'car-detailing',
    title: 'Car Detailing',
    shortDesc: 'Interior and exterior car detailing, machine polishing, paint correction, and ceramic coating in Islamabad & Rawalpindi.',
    fullDesc: 'HyperTune Garage performs interior and exterior car detailing, paint enhancement, paint correction, and ceramic coating at our Sector O-9 workshop in Islamabad for Islamabad and Rawalpindi drivers. Safe washing and chemical decontamination remove bonded road tar, iron fallout, and tree sap before machine polishing lifts light haze or reduces swirl marks.\n\nWe also deep-clean upholstery, carpets, headliners, vents, and leather trim, then apply ceramic coating when selected to improve UV defense and washing ease. Studio inspection clarifies where polishing helps clear coat versus where deep scratches, dents, or peeling paint require Body Repair & Paint.',
    subServices: [
      'Wash & Decontamination',
      'Paint Enhancement & Correction',
      'Ceramic Coating',
      'Interior Deep Cleaning',
    ],
    subServicePrices: [
      { name: 'Detailing (Interior & Exterior Ceramic)', price: 'PKR 10,000 to 45,000' }
    ],
    category: 'detailing',
    icon: 'Sparkles',
    image: images.serviceDetailing,
    priceRange: 'PKR 10,000 - PKR 45,000',
    estimatedTime: '1 - 2 Days',
    isFeatured: true,
    relatedServiceSlugs: ['paint-protection-film-ppf', 'vehicle-wrap', 'body-repair-paint'],
    symptoms: [
      'Swirl marks, wash marring, oxidation, and hazy clear coat visible in sunlight',
      'Soiled seats, stained carpets, dusty AC vents, or dull leather and dashboard trim',
      'Bonded road tar, tree sap, or hard-water spotting across paintwork and glass',
      'Choosing between interior/exterior detailing, paint correction, ceramic coating, or PPF',
    ],
    keyBenefits: [
      'Safe Wash & Decontamination: Strip tar, iron fallout, and grit before machine pads touch paint',
      'Enhancement or Correction: Match light gloss polishing or deeper swirl reduction to clear-coat depth',
      'Ceramic Coating Protection: Improve gloss, UV resistance, and faster release during routine washing',
      'Thorough Cabin Restoration: Deep-clean fabric or leather seats, carpets, vents, and interior panels',
    ],
    whyChooseUs: [
      'Dedicated Sector O-9 studio lighting exposes true swirls, water spots, and clear-coat limits',
      'Honest advice separating polishable defects from scratches needing Body Repair & Paint',
      'Transparent comparison between ceramic coating, traditional wax/sealants, and physical PPF',
      'Final price, coating selection, and turnaround confirmed before work begins',
    ],
    processSteps: [
      { title: 'Paint & Cabin Assessment', desc: 'Inspect upholstery stains and clear-coat defects under studio lighting to set scope.' },
      { title: 'Wash & Decontamination', desc: 'Clean wheels, arches, and panels, then remove tar, iron fallout, and bonded grit.' },
      { title: 'Polishing or Correction', desc: 'Machine-polish paint to lift haze or reduce deeper swirls based on clear-coat condition.' },
      { title: 'Interior Deep Cleaning', desc: 'Clean upholstery, carpets, vents, and dash, then condition leather and matte trim.' },
      { title: 'Coating & Care Guide', desc: 'Apply selected ceramic coating, cure indoors, and review safe wash practices.' },
    ],
    faqs: [
      {
        question: 'How do cleaning, decontamination, paint enhancement, and paint correction differ?',
        answer: 'Cleaning washes away loose dirt; decontamination removes bonded tar and fallout; paint enhancement uses light polishing to restore gloss; and paint correction uses multi-stage polishing to reduce deeper swirls and oxidation.',
      },
      {
        question: 'What does interior deep cleaning cover across fabric and leather cabins?',
        answer: 'We vacuum crevices, safely extract or clean stained upholstery and carpets, detail vents and switch trim, and clean and condition leather surfaces without leaving greasy residue.',
      },
      {
        question: 'When does paint correction help versus Body Repair & Paint?',
        answer: 'Paint correction polishes defects within the clear coat, such as swirl marks and oxidation. Deep scratches catching a fingernail, exposed metal, dents, or peeling clear coat require Body Repair & Paint instead.',
      },
      {
        question: 'What does ceramic coating do—and how does it compare with wax and PPF?',
        answer: 'Ceramic coating bonds to prepped clear coat to boost gloss, UV resistance, and wash ease for longer than wax or sealants. Unlike Paint Protection Film (PPF), it does not stop stone chips or make paint scratch-proof.',
      },
      {
        question: 'What affects car detailing and ceramic coating cost in Islamabad & Rawalpindi?',
        answer: 'Pricing from PKR 10,000 to 45,000 depends on vehicle size (hatchback, sedan, or SUV), cabin staining severity, paint defect depth requiring correction, and whether ceramic coating is added.',
      },
      {
        question: 'What should I mention when booking car detailing at HyperTune Garage?',
        answer: 'Share your vehicle model, paint condition (swirls, water spots, or repainted panels), cabin stain or odor concerns, and whether you prefer interior/exterior detailing, paint correction, or ceramic coating.',
      },
      {
        question: 'How should I care for detailed or ceramic-coated paint in twin-city conditions?',
        answer: 'Respect the advised curing window before washing, use pH-neutral shampoo and clean microfiber towels, dry Islamabad and Rawalpindi hard water quickly, and avoid dusty roadside wipe-downs.',
      },
    ],
    headings: [
      'Car Detailing & Ceramic Coating Cost',
      'When to Book Detailing, Correction or Ceramic Coating',
      'What Detailing, Paint Correction & Ceramic Deliver',
      'Why Book Car Detailing at HyperTune Garage',
      'Studio Detailing, Polishing & Coating Process',
      'Detailing & Ceramic Options in Islamabad & Rawalpindi',
    ],
    seo: {
      seoTitle: '',
      metaDescription: '',
      h1Heading: 'Car Detailing, Paint Correction & Ceramic Coating in Islamabad & Rawalpindi',
      targetKeywords: [],
      keywordParagraph: 'Choose interior/exterior detailing, paint correction, or ceramic coating (PKR 10,000 to PKR 45,000) at our Sector O-9 workshop in Islamabad, serving Islamabad and Rawalpindi. Final pricing depends on vehicle size, cabin cleaning effort, polishing depth, and coating selection.\n\nShare your vehicle model and paint or cabin goals when booking so we can inspect clear coat indoors, clarify whether defects suit correction or Body Repair & Paint, and schedule 1 to 2 day turnaround.',
    },
  },

  {
    id: 'engine-services',
    slug: 'engine-services',
    title: 'Engine Services & Overhaul',
    shortDesc: 'Engine diagnostics, mechanical repair, and complete engine overhauls in Islamabad & Rawalpindi for petrol, hybrid, diesel, and turbo engines.',
    fullDesc: 'Engine problems do not always require a full rebuild. At HyperTune Garage in Sector O-9, Islamabad, we distinguish fault diagnosis, targeted component repair, and complete engine overhaul across Islamabad and Rawalpindi. We inspect fault codes, oil and coolant condition, cylinder compression, and internal wear before recommending gasket, timing, or valve work—or a full engine overhaul when internal wear requires it. Cooling, lubrication, and vehicle-specific clearances are checked before handover.',
    subServices: [
      'Engine Diagnostics & Assessment',
      'Cylinder Head & Gasket Repair',
      'Timing Chain & Belt Service',
      'Targeted Mechanical Repair',
      'Complete Engine Overhaul',
    ],
    subServicePrices: [
      { name: 'Computerized Diagnostics Scan', price: 'PKR 1,500 to 2,500' },
      { name: 'Cylinder Head & Valve Repair', price: 'PKR 15,000 to 45,000' },
      { name: 'Complete Engine Overhaul', price: 'PKR 45,000 to 180,000' },
    ],
    category: 'engine',
    icon: 'Cpu',
    image: images.serviceEngine,
    priceRange: 'PKR 8,000 - PKR 180,000',
    estimatedTime: '1 - 5 Days',
    isFeatured: true,
    relatedServiceSlugs: ['cooling-fuel-exhaust', 'transmission-drivetrain', 'inspection-diagnostics'],
    symptoms: [
      'Knocking, metallic ticking, or unusual timing noise at idle or acceleration',
      'Engine overheating, recurring coolant loss, or milky oil residue',
      'Blue, white, or heavy dark exhaust smoke during startup or driving',
      'Noticeable power loss, rough idle, misfires, or rising oil consumption',
      'Active check-engine warning light requiring mechanical and sensor checks',
    ],
    keyBenefits: [
      'Clear Repair Scope: Distinguish minor seal, timing, or sensor repairs from a full overhaul',
      'Mechanical Assessment: Evaluate compression, leak-down, and internal wear before disassembly',
      'System-Wide Checks: Inspect cooling, lubrication, and related hoses during engine work',
      'Vehicle-Specific Parts: Source parts matched to your engine design and approved estimate',
      PARTS_WARRANTY_BADGE,
    ],
    whyChooseUs: [
      'Assessment-first workflow at our Sector O-9, Islamabad workshop serving Islamabad & Rawalpindi',
      'Clear explanation comparing targeted component repair versus complete engine overhaul',
      'Itemized estimate shared for customer approval before disassembly or added work',
      'Post-repair fluid, leak, temperature, and road checks before vehicle delivery',
    ],
    processSteps: [
      { title: 'Symptom & Fault Assessment', desc: 'Review driving symptoms, warning lights, oil condition, and service history.' },
      { title: 'Compression & System Testing', desc: 'Run compression, cooling, and leak checks to separate external faults from internal wear.' },
      { title: 'Repair vs Overhaul Estimate', desc: 'Present clear repair or overhaul options with itemized parts for your approval.' },
      { title: 'Engine Repair or Rebuild', desc: 'Complete targeted gasket, timing, or cylinder head work—or full overhaul to spec.' },
      { title: 'Post-Repair Verification', desc: 'Verify idle stability, oil and coolant levels, leaks, and road behavior before handover.' },
    ],
    faqs: [
      {
        question: 'How do I know if my engine needs targeted repair or a full overhaul?',
        answer: 'Not every engine fault needs a full overhaul. If compression and bearings remain sound, replacing a leaking gasket, timing kit, or external component resolves the issue. A full overhaul is recommended only when compression, piston rings, cylinder walls, or bearings show significant internal wear.',
      },
      {
        question: 'What inspection takes place before you recommend opening an engine?',
        answer: 'We start with fault-code scanning, fluid inspection, leak checks, and compression or leak-down assessment where appropriate. Reviewing mechanical test findings first helps avoid unnecessary teardown.',
      },
      {
        question: 'What is included in a complete engine overhaul versus cylinder head repair?',
        answer: 'Cylinder head repair focuses on head gaskets, valves, seals, and surface condition. A complete overhaul addresses the full engine assembly, including pistons, rings, bearings, timing components, gaskets, and related wear items confirmed on your estimate.',
      },
      {
        question: 'Why do cooling and lubrication issues lead to serious engine damage?',
        answer: 'Overheating warps cylinder heads and weakens head gaskets, while degraded or low engine oil accelerates bearing and timing wear. We inspect both systems during repair work to help protect the repaired engine.',
      },
      {
        question: 'What affects engine repair cost and estimated turnaround time?',
        answer: 'Cost and duration depend on engine layout (petrol, hybrid, turbo, or diesel), whether external repairs or full machining are needed, and parts availability for your specific vehicle.',
      },
      {
        question: 'What warranty applies to replacement engine parts?',
        answer: PARTS_WARRANTY_ANSWER,
      },
    ],
    seo: {
      seoTitle: '',
      metaDescription: '',
      h1Heading: 'Engine Repair & Overhaul Services in Islamabad & Rawalpindi',
      targetKeywords: [
        'Engine Repair Islamabad',
        'Engine Overhaul Rawalpindi',
        'Cylinder Head Repair',
        'Engine Diagnostics',
        'Timing Belt & Chain Service',
      ],
      keywordParagraph: 'Book engine diagnostics, cylinder head work, timing service, and complete engine overhauls at HyperTune Garage in Islamabad & Rawalpindi. We assess mechanical condition first and pair repairs smoothly with Cooling, Fuel & Exhaust or Maintenance & Servicing.',
    },
  },

  {
    id: 'inspection-diagnostics',
    slug: 'inspection-diagnostics',
    title: 'Inspection & Diagnostics',
    shortDesc: 'OBD computer scans, warning-light fault investigation, and pre-purchase vehicle inspections in Islamabad & Rawalpindi.',
    fullDesc: 'HyperTune Garage runs computerized car diagnostics, warning-light fault checks, and pre-purchase vehicle inspections at Sector O-9, Islamabad for owners and used-car buyers across Islamabad and Rawalpindi. OBD scanning retrieves stored fault codes and live sensor data across engine, transmission, ABS, and electrical modules, paired with physical undercarriage checks for fluid leaks, brakes, suspension wear, chassis rails, and paint-thickness readings.\n\nA fault code points technicians toward a system—it never proves a part has failed on its own. We verify wiring, mechanical behavior, and sensor signals before recommending repairs. Note that OBD scans and pre-purchase inspections exclude high-voltage hybrid/EV battery load testing and ADAS calibration.',
    subServices: [
      'OBD Computer Scanning',
      'Warning-Light Diagnosis',
      'Engine & Electrical Checks',
      'Physical & Undercarriage Inspection',
      'Pre-Purchase Assessment',
    ],
    subServicePrices: [
      { name: 'Car Diagnostics', price: 'PKR 1,500 to 2,500 per Diagnostics' },
      { name: 'Pre-Purchase Car Inspection', price: 'PKR 2,000 to 10,000' },
    ],
    category: 'diagnostics',
    icon: 'Search',
    image: images.serviceDiagnostics,
    priceRange: 'PKR 1,500 - PKR 10,000',
    estimatedTime: '1 - 3 Hours',
    isFeatured: true,
    relatedServiceSlugs: ['maintenance-servicing', 'brake-suspension-steering', 'car-ac-repair'],
    symptoms: [
      'Active check-engine, ABS, airbag, transmission, or charging warning lights',
      'Misfires, stalling, rough idle, poor acceleration, or recurring post-reset codes',
      'Inspecting a used car in Islamabad or Rawalpindi before finalizing a purchase',
      'Checking chassis condition, paint thickness, fluid leaks, and worn suspension joints',
    ],
    keyBenefits: [
      'OBD & Live Telemetry Scan: Read fault codes and live sensor behavior across core modules',
      'Root-Cause Verification: Test wiring and mechanical inputs instead of swapping parts blindly',
      'Physical Condition Audit: Check underbody leaks, chassis rails, brakes, suspension, and paint depth',
      'Pre-Purchase Buyer Clarity: Separate urgent safety or drivetrain defects from minor cosmetic wear',
      'Actionable Repair Priority: Know whether the car needs targeted repair or Maintenance & Servicing',
    ],
    whyChooseUs: [
      'Treats fault codes as diagnostic clues—never as automatic parts-replacement instructions',
      'Combines electronic OBD scanning with physical undercarriage checks at Sector O-9',
      'Clear pre-purchase boundaries—we state upfront what is and is not included',
      'Targeted testing when you provide make, model, warning lights, and symptom triggers',
    ],
    processSteps: [
      { title: 'Vehicle & Symptom Intake', desc: 'Log make, model, year, active warning lights, symptom triggers, and service history.' },
      { title: 'Electronic OBD Scan', desc: 'Scan engine, gearbox, ABS, and body modules for stored codes and live data.' },
      { title: 'Root-Cause Verification', desc: 'Check wiring, hoses, and live behavior so faulty parts are confirmed before quoting.' },
      { title: 'Physical & Pre-Purchase Check', desc: 'Inspect undercarriage leaks, suspension play, brakes, chassis rails, and paint depth.' },
      { title: 'Findings & Next Steps', desc: 'Review confirmed faults, scope limits, urgent repairs, or Maintenance & Servicing.' },
    ],
    faqs: [
      {
        question: 'Why does an OBD fault code guide inspection rather than proving a failed part?',
        answer: 'A fault code shows which circuit or value went out of range, not why it happened. For example, a sensor code can stem from a cracked vacuum hose, corroded connector, or exhaust leak rather than a bad sensor.',
      },
      {
        question: 'How do initial OBD scan fees differ from deeper diagnostic tracing or pre-purchase fees?',
        answer: 'Standard Car Diagnostics (PKR 1,500 to 2,500) covers OBD fault scanning and initial live-data checks. Pre-Purchase Car Inspection (PKR 2,000 to 10,000) scales by vehicle complexity, while deep intermittent electrical tracing is quoted separately.',
      },
      {
        question: 'What does electronic diagnostics check compared with physical undercarriage inspection?',
        answer: 'Electronic diagnostics reads control modules and live sensor telemetry, whereas physical inspection checks fluid seepage, suspension bushings, brakes, frame condition, and paint thickness that scanners cannot see.',
      },
      {
        question: 'What is excluded from OBD diagnostics and pre-purchase car inspections?',
        answer: 'Inspections exclude high-voltage hybrid/EV traction battery load testing, battery-pack SOH certification, high-voltage inverter repair, and ADAS radar or camera calibration. We also do not dismantle engines without owner consent.',
      },
      {
        question: 'What details should I provide when booking diagnostics or bringing a used car?',
        answer: 'Share the make, model, year, warning lights, when symptoms happen (cold start, idle, or highway), and prior repair work. For pre-purchase checks, confirm seller arrival time in Sector O-9 before booking.',
      },
      {
        question: 'Why do dashboard warning lights come back after someone clears the codes?',
        answer: 'Erasing codes only resets warning memory temporarily. Once the vehicle drives through a self-test cycle and sees the same underlying wiring, sensor, or mechanical fault, the warning light turns back on.',
      },
      {
        question: 'Should I book Inspection & Diagnostics or Maintenance & Servicing?',
        answer: 'Choose Inspection & Diagnostics for active warning lights, drivability faults, or pre-purchase evaluations. Choose Maintenance & Servicing when a healthy vehicle needs routine oil, filters, and preventive checks.',
      },
    ],
    headings: [
      'Diagnostics & Pre-Purchase Inspection Fees',
      'When to Book Fault Scanning or Vehicle Inspection',
      'What OBD Diagnostics & Physical Checks Cover',
      'Why Verify Faults & Used Cars at HyperTune',
      'Fault Scanning & Vehicle Inspection Workflow',
      'OBD Diagnostics & Car Checks in Islamabad & Rawalpindi',
    ],
    seo: {
      seoTitle: '',
      metaDescription: '',
      h1Heading: 'Computerized Car Diagnostics & Vehicle Inspection in Islamabad & Rawalpindi',
      targetKeywords: [],
      keywordParagraph: 'Book OBD car diagnostics (PKR 1,500 to PKR 2,500) or pre-purchase vehicle inspections (PKR 2,000 to PKR 10,000) at our Sector O-9 workshop in Islamabad, serving Islamabad and Rawalpindi. Final cost depends on vehicle complexity and whether intermittent electrical faults need deeper troubleshooting beyond an initial scan.\n\nShare your vehicle make, model, year, warning lights, and symptom conditions when booking so technicians can pair electronic scans with physical underbody and paint checks efficiently.',
    },
  },

  {
    id: 'maintenance-servicing',
    slug: 'maintenance-servicing',
    title: 'Maintenance & Servicing',
    shortDesc: 'Scheduled car oil changes, tune-ups, and preventive maintenance in Islamabad & Rawalpindi covering engine oil, oil, air, cabin, and fuel filters, spark plugs, fluids, brakes, tyres, and cooling.',
    fullDesc: 'Scheduled oil changes, tune-ups, and preventive maintenance protect engine wear and fuel efficiency against Islamabad and Rawalpindi summer heat, stop-and-go traffic, and airborne dust. At Sector O-9, Islamabad, HyperTune Garage services engine oil, oil, air, cabin, and fuel filters, spark plugs, and related maintenance items, alongside coolant, brake fluid, tyre, battery, belt, and hose checks. Actual items serviced depend on your selected package, vehicle requirements, workshop inspection, and confirmed estimate—not every listed item is automatically replaced on every visit.\n\nBecause oil specifications differ across petrol, hybrid, turbocharged, and diesel engines, we match fluids to your vehicle manufacturer requirements rather than using one generic grade. Market-available engine oil brands can be arranged on request, subject to vehicle compatibility, appropriate oil specification, and supplier availability confirmed before your appointment. Routine maintenance stays clearly separate from mechanical repairs and Inspection & Diagnostics.',
    subServices: [
      'Engine Oil & Filter Change',
      'Air, Cabin & Fuel Filter Service',
      'Spark Plugs & Related Tune-Up Items',
      'Fluid Checks & Top-Ups',
      'Brake, Tyre, Battery & Cooling Checks',
    ],
    subServicePrices: [
      { name: 'Basic Maintenance', price: 'Starts from PKR 1,000' },
      { name: 'Oil Change & Periodic Maintenance', price: 'PKR 6,000 to 18,000' },
      { name: 'Overall Preventive Car Maintenance', price: 'PKR 1,000 to 20,000' },
    ],
    category: 'maintenance',
    icon: 'Activity',
    image: images.serviceMaintenance,
    priceRange: 'PKR 1,000 - PKR 20,000',
    estimatedTime: '45 Mins - 2 Hours',
    isFeatured: true,
    relatedServiceSlugs: ['inspection-diagnostics', 'brake-suspension-steering', 'cooling-fuel-exhaust'],
    symptoms: [
      'Due for scheduled oil change, tune-up, spark plug, or filter service',
      'Active dashboard maintenance reminder or unknown service history on a used car',
      'Sluggish throttle response or restricted cabin AC airflow from dust-clogged filters',
      'Preventive check of fluids, brake pads, battery health, and cooling hoses',
    ],
    keyBenefits: [
      'Engine Oil & Compatibility: Match oil specifications to your vehicle; market-available brands arranged on request subject to compatibility and supplier availability',
      'Filters, Spark Plugs & Tune-Up Scope: Service oil, air, cabin, and fuel filters, spark plugs, and related items per your selected package and confirmed estimate',
      'Essential Fluid Audit: Inspect coolant, brake fluid, and washer levels for seepage or wear',
      'Safety & Wear Checklist: Check brake pad thickness, rotor surfaces, tyre tread, and pressures',
      'Cooling & Reminder Reset: Inspect radiator hoses, drive belts, battery state, and reset supported reminders',
    ],
    whyChooseUs: [
      'Follows manufacturer engine oil specifications across petrol, hybrid, turbo, and diesel vehicles, arranging market-available oil brands on request when compatible and available',
      'Includes spark plugs, fuel filters, and related maintenance items within package scope without unnecessary automatic replacements',
      'Clear pricing structure: Basic Maintenance starts from PKR 1,000, Oil Change & Periodic Maintenance runs PKR 6,000–18,000, and Overall Preventive Car Maintenance spans PKR 1,000–20,000',
      'Clear separation between scheduled maintenance, mechanical repairs, and Inspection & Diagnostics; extra findings are quoted before added work begins',
    ],
    processSteps: [
      { title: 'Vehicle & Oil Spec Check', desc: 'Log make, model, year, engine type, odometer reading, requested scope, and oil compatibility or brand availability.' },
      { title: 'Oil, Filter & Tune-Up Service', desc: 'Confirm package estimate and service engine oil, oil, air, cabin, and fuel filters, spark plugs, and related items as required.' },
      { title: 'Fluids, Battery & Cooling', desc: 'Check coolant, brake fluid, drive belts, cooling hoses, and battery health.' },
      { title: 'Brake & Tyre Inspection', desc: 'Check brake pad wear, disc condition, tyre tread, and underbody seepage.' },
      { title: 'Summary & Reminder Reset', desc: 'Reset supported reminders and confirm any wear items needing repair or diagnostics.' },
    ],
    faqs: [
      {
        question: 'What does a scheduled oil change, tune-up, and preventive visit include?',
        answer: 'Maintenance package scope covers engine oil, oil, air, cabin, and fuel filters, spark plugs, and related maintenance items, plus coolant, brake fluid, brake, tyre, battery, hose, and belt checks and supported reminder resets. Exact items serviced depend on your selected package, vehicle requirements, inspection findings, and confirmed estimate—not every item is automatically replaced on every visit.',
      },
      {
        question: 'Can you arrange a preferred engine oil brand, and how do you match oil specifications?',
        answer: 'Yes. Market-available engine oil brands can be arranged on request, subject to vehicle manufacturer requirements, appropriate oil specification, compatibility, and supplier availability. We confirm oil grade and brand availability before your appointment rather than using one universal viscosity for all petrol, hybrid, turbocharged, and diesel engines.',
      },
      {
        question: 'What does Basic Maintenance vs Oil Change & Periodic Maintenance cost (PKR 1,000 to PKR 20,000)?',
        answer: 'Basic Maintenance starts from PKR 1,000, Oil Change & Periodic Maintenance ranges from PKR 6,000 to PKR 18,000, and Overall Preventive Car Maintenance spans PKR 1,000 to PKR 20,000. Final pricing depends on the selected package, vehicle requirements, engine oil capacity and specification, and your confirmed service scope.',
      },
      {
        question: 'How does routine Maintenance & Servicing differ from Inspection & Diagnostics or repair?',
        answer: 'Maintenance handles preventive upkeep on a normally running car. Repair fixes worn parts, while Inspection & Diagnostics investigates active check-engine lights, misfires, or unknown faults before repairs.',
      },
      {
        question: 'What happens if worn brakes, spark plugs, or fluid leaks show up during routine servicing?',
        answer: 'Any worn components, cracked hoses, or leaks spotted during inspection are explained separately with an estimate—we never add unapproved repairs onto a routine booking.',
      },
      {
        question: 'What details should I share when booking car maintenance at Sector O-9?',
        answer: 'Provide your make, model, year, engine type (petrol, hybrid, turbo, or diesel), optional odometer reading, preferred engine oil or spec if known, and any filter, spark plug, or dashboard check requests.',
      },
      {
        question: 'Why do Islamabad and Rawalpindi traffic and dust demand regular preventive checks?',
        answer: 'Stop-and-go twin-city heat stresses oil and cooling systems, while fine construction and roadside dust clogs air and cabin filters faster—making timely oil, filter, ignition, fluid, and cooling checks essential.',
      },
    ],
    headings: [
      'Car Oil Change & Maintenance Pricing',
      'Signs Your Car Needs an Oil Change or Tune-Up',
      'What Car Tune-Up & Scheduled Maintenance Covers',
      'Why Drivers Trust HyperTune for Oil & Servicing',
      'Oil Change & Scheduled Service Workflow',
      'Preventive Maintenance in Islamabad & Rawalpindi',
    ],
    seo: {
      seoTitle: '',
      metaDescription: '',
      h1Heading: 'Car Oil Change, Tune-Up & Scheduled Maintenance in Islamabad & Rawalpindi',
      targetKeywords: [],
      keywordParagraph: 'Book Basic Maintenance (starts from PKR 1,000), Oil Change & Periodic Maintenance (PKR 6,000 to PKR 18,000), or Overall Preventive Car Maintenance (PKR 1,000 to PKR 20,000) at our Sector O-9 workshop in Islamabad, serving Islamabad and Rawalpindi. Maintenance scope includes engine oil, oil, air, cabin, and fuel filters, spark plugs, and related items as confirmed by your selected package, vehicle requirements, and estimate, with market-available oil brands arranged on request subject to compatibility and supplier availability.\n\nShare your make, model, year, engine type, optional odometer reading, and preferred oil or spec when booking, or pair your visit with Inspection & Diagnostics if warning lights are active.',
    },
  },

  {
    id: 'brake-suspension-steering',
    slug: 'brake-suspension-steering',
    title: 'Brake, Suspension & Steering',
    shortDesc: 'Brake pad and disc service, suspension overhaul, steering rack repair, and computerized wheel alignment in Islamabad & Rawalpindi.',
    fullDesc: 'Potholes, speed breakers, and highway mileage across Islamabad and Rawalpindi wear brake pads, rotors, shock absorbers, suspension bushings, and steering linkages. At Sector O-9, Islamabad, HyperTune Garage inspects pad thickness, discs, brake fluid, control arms, struts, air-suspension leaks, and steering racks before recommending targeted repairs.\n\nBecause computerized wheel alignment adjusts camber, caster, and toe angles back to specification, it cannot fix worn tie rods, ball joints, or bushings. We inspect mechanical play first, replace damaged hardware as approved, and complete computerized wheel alignment afterward.',
    subServices: [
      'Brake Pad, Disc & Fluid Service',
      'Suspension & Control Arm Repair',
      'Air Suspension Assessment & Repair',
      'Steering Rack & Tie Rod Service',
      'Computerized Wheel Alignment',
    ],
    subServicePrices: [
      { name: 'Brake Repair', price: 'PKR 1,000 to 5,000' },
      { name: 'Suspension Repair', price: 'PKR 4,000 to 50,000' },
      { name: 'Steering Repair', price: 'PKR 3,500 to 25,000' },
    ],
    category: 'suspension',
    icon: 'Disc',
    image: images.serviceSuspension,
    priceRange: 'PKR 1,000 - PKR 50,000',
    estimatedTime: '2 - 5 Hours',
    isFeatured: true,
    relatedServiceSlugs: ['inspection-diagnostics', 'maintenance-servicing', 'transmission-drivetrain'],
    symptoms: [
      'Brake squealing, grinding, pedal pulsation, or soft/delayed stopping response',
      'Clunking, knocking, or rattling over potholes and twin-city speed breakers',
      'Steering wheel vibration at highway speed or pulling to the left or right',
      'Excess steering play, stiff turning effort, or power-steering fluid leaks',
      'Uneven inner/outer tyre wear or drooping air-suspension corners after parking',
    ],
    keyBenefits: [
      'Complete Brake Audit: Measure pads, disc thickness, calipers, and hydraulic brake fluid health',
      'Undercarriage Joint Check: Inspect shocks, struts, mounts, ball joints, and control-arm bushings',
      'Steering & Rack Diagnostics: Check tie-rod ends, rack play, boots, and fluid seals',
      'Computerized Wheel Alignment: Reset camber, caster, and toe angles after linkage or strut repairs',
      PARTS_WARRANTY_BADGE,
    ],
    whyChooseUs: [
      'Checks worn undercarriage joints before recommending computerized wheel alignment',
      'Separates worn components from serviceable parts during Sector O-9 inspection',
      'Itemized estimate approved before replacing brake, suspension, or steering parts',
      'Post-repair alignment verification and brake/steering check before handover',
    ],
    processSteps: [
      { title: 'Brake & Undercarriage Audit', desc: 'Inspect pads, rotors, brake fluid, shocks, bushings, and suspension joints.' },
      { title: 'Steering & Alignment Check', desc: 'Check steering play, tie rods, rack seals, and tyre tread wear patterns.' },
      { title: 'Itemized Repair Plan', desc: 'Confirm worn parts, air-suspension or coil-spring scope, and pricing upfront.' },
      { title: 'Component & Brake Service', desc: 'Replace worn pads, discs, shocks, bushings, or steering parts as approved.' },
      { title: 'Computerized Alignment & Check', desc: 'Complete computerized wheel alignment and verify silent, straight tracking.' },
    ],
    faqs: [
      {
        question: 'When should I book a brake, suspension, or steering inspection?',
        answer: 'Book an inspection when you hear brake squealing or grinding, feel pedal or steering vibration, notice uneven tyre wear, hear knocks over speed breakers, or hit a severe pothole.',
      },
      {
        question: 'How does computerized wheel alignment differ from suspension and steering repair?',
        answer: 'Computerized wheel alignment resets camber, caster, and toe angles for straight tracking and even tyre wear. It cannot tighten worn bushings, ball joints, or loose tie rods—worn hardware must be repaired first.',
      },
      {
        question: 'When do brake discs and brake fluid need service alongside brake pads?',
        answer: 'We inspect rotor thickness, grooves, and heat cracks against minimum specs and check brake fluid for moisture contamination, helping preserve consistent hydraulic stopping power.',
      },
      {
        question: 'Why does a car pull to one side or vibrate on Islamabad and Rawalpindi highways?',
        answer: 'Highway pulling or vibration typically points to out-of-spec alignment angles, worn tie-rod ends or control-arm bushings, unbalanced tyres, or bent rims. We check suspension play and alignment together.',
      },
      {
        question: 'How do you inspect suspension knocks and sagging air suspension?',
        answer: 'Technicians inspect shocks, strut mounts, sway-bar links, bushings, and air-spring lines during undercarriage checks—alongside height-sensor fault scans where applicable—to pinpoint the source.',
      },
      {
        question: 'What affects brake, suspension, and steering repair cost (PKR 1,000 to PKR 50,000)?',
        answer: 'Estimates depend on which axle or corners need work (Brake PKR 1,000–5,000; Suspension PKR 4,000–50,000; Steering PKR 3,500–25,000), whether discs or bushings need replacement, coil versus air suspension, and vehicle make.',
      },
      {
        question: 'What warranty applies to replacement brake, suspension, and steering parts?',
        answer: PARTS_WARRANTY_ANSWER,
      },
    ],
    headings: [
      'Brake, Suspension & Steering Cost Breakdown',
      'Signs of Brake, Suspension or Steering Wear',
      'How Undercarriage Repairs & Alignment Help',
      'Why Book Brakes, Suspension & Alignment Here',
      'Brake, Suspension & Computerized Alignment Steps',
      'Undercarriage Repair & Alignment in Islamabad & Rawalpindi',
    ],
    seo: {
      seoTitle: '',
      metaDescription: '',
      h1Heading: 'Brake Repair, Suspension Service & Wheel Alignment in Islamabad & Rawalpindi',
      targetKeywords: [],
      keywordParagraph: 'Compare brake servicing (PKR 1,000–5,000), steering repair (PKR 3,500–25,000), and suspension work (PKR 4,000–50,000) with computerized wheel alignment at our Sector O-9 workshop in Islamabad, serving Islamabad and Rawalpindi. Final cost depends on affected corners, rotor wear, air-suspension setup, and vehicle parts.\n\nShare which speeds or road bumps trigger noise, vibration, pedal pulsation, or pulling when booking so technicians can inspect undercarriage joints before aligning wheels.',
    },
  },

  {
    id: 'transmission-drivetrain',
    slug: 'transmission-drivetrain',
    title: 'Transmission & Drivetrain',
    shortDesc: 'Diagnostics and repair for automatic, CVT, DSG/DCT transmissions, differentials, and drivetrains in Islamabad & Rawalpindi.',
    fullDesc: 'Automatic, Continuously Variable (CVT), Dual-Clutch (DSG/DCT), and manual drivetrains each use distinct hydraulic systems, clutch designs, and vehicle-specific fluids. At HyperTune Garage in Sector O-9, Islamabad, we never treat every gearbox with one generic fluid or repair procedure. We scan transmission control modules, assess fluid condition and leaks, inspect drivetrain mounts and differentials, and verify whether servicing, mechatronic repair, or mechanical overhaul is needed.',
    subServices: [
      'Automatic & CVT Diagnostics',
      'DSG & Dual-Clutch (DCT) Repair',
      'Vehicle-Specific Fluid Service',
      'Valve Body & Gearbox Repair',
      'Differential & Drivetrain Care',
    ],
    subServicePrices: [
      { name: 'Transmission Repair', price: 'PKR 8,000 to 85,000' },
    ],
    category: 'transmission',
    icon: 'Settings',
    image: images.serviceTransmission,
    priceRange: 'PKR 8,000 - PKR 85,000',
    estimatedTime: '1 - 4 Days',
    isFeatured: true,
    relatedServiceSlugs: ['inspection-diagnostics', 'brake-suspension-steering', 'engine-services'],
    symptoms: [
      'Delayed engagement when shifting between Park, Reverse, and Drive',
      'Gear slipping, sudden RPM flares without acceleration, or loss of drive',
      'Harsh shifts, low-speed juddering, or shuddering in stop-and-go traffic',
      'Transmission warning light or overheating alert on the instrument cluster',
      'Whining, clunking, driveline vibration, or fluid leaks under the vehicle',
    ],
    keyBenefits: [
      'Diagnostic Assessment First: Scan TCU fault codes and inspect fluid before recommending repairs',
      'System-Specific Care: Separate procedures for torque-converter automatics, CVTs, and DSG/DCTs',
      'Correct Fluid Matching: Use transmission fluids matched strictly to manufacturer specifications',
      'Drivetrain Coverage: Inspect differentials, transfer cases, shafts, and gearbox mounts',
      PARTS_WARRANTY_BADGE,
    ],
    whyChooseUs: [
      'Serving Islamabad & Rawalpindi drivers with gearbox diagnostics before parts teardown',
      'Clear explanation comparing fluid service, mechatronic repair, and full rebuilds',
      'Written estimate and customer approval prior to transmission removal or repair',
      'Post-repair adaptation checks and road testing under operating load',
    ],
    processSteps: [
      { title: 'Symptom & Drive Intake', desc: 'Log shifting complaints, cold-versus-warm behavior, warning messages, and service history.' },
      { title: 'TCU Scan & Fluid Check', desc: 'Read transmission fault codes, live pressure/temperature data, and fluid condition.' },
      { title: 'Drivetrain & Leak Inspection', desc: 'Inspect gearbox seals, cooler lines, mounts, differentials, and transfer case components.' },
      { title: 'Targeted Service or Rebuild', desc: 'Perform vehicle-specific fluid service, valve-body/mechatronic work, or clutch rebuild as approved.' },
      { title: 'Adaptation & Road Check', desc: 'Run supported electronic adaptations and verify shift behavior during road testing.' },
    ],
    faqs: [
      {
        question: 'What symptoms show a transmission or drivetrain needs diagnostic inspection?',
        answer: 'Delayed gear engagement, slipping RPMs, harsh shifts, low-speed shudder, warning lights, whining noises, or fluid leaks all warrant early diagnostic inspection before minor faults worsen internal wear.',
      },
      {
        question: 'Do automatic, CVT, and DSG/DCT transmissions use the same fluid and service procedure?',
        answer: 'No. Conventional automatics, belt/chain CVTs, and dry or wet dual-clutch (DSG/DCT) units require completely different fluid chemistries, fill levels, temperature procedures, and service intervals matched to the vehicle.',
      },
      {
        question: 'When is a transmission fluid service enough versus mechanical or mechatronic repair?',
        answer: 'If degraded fluid causes mild shift hesitation without worn clutches or hydraulic failures, a proper fluid and filter service may help. Slipping gears, actuator faults, or solenoid damage require mechanical or mechatronic repair.',
      },
      {
        question: 'Why do dual-clutch (DSG/DCT) transmissions shudder in twin-city traffic?',
        answer: 'Stop-and-go heat in Islamabad and Rawalpindi accelerates clutch wear, actuator fluid degradation, and mechatronic pressure drop. We scan clutch engagement data and inspect actuator/mechatronic components first.',
      },
      {
        question: 'What factors affect transmission repair cost and turnaround time?',
        answer: 'Pricing and timeframe depend on gearbox type, whether the fault is external, fluid-related, electronic, or internal, and component availability for your make and model.',
      },
      {
        question: 'What warranty applies to replacement transmission parts?',
        answer: PARTS_WARRANTY_ANSWER,
      },
    ],
    seo: {
      seoTitle: '',
      metaDescription: '',
      h1Heading: 'Automatic Transmission, CVT, DSG & Drivetrain Repair in Islamabad & Rawalpindi',
      targetKeywords: [
        'Transmission Repair Islamabad',
        'CVT Gearbox Service Rawalpindi',
        'DSG & DCT Repair',
        'Automatic Transmission Diagnostics',
        'Drivetrain & Differential Service',
      ],
      keywordParagraph: 'Diagnose gear slipping, harsh shifts, CVT hesitation, and DSG shudder at HyperTune Garage in Islamabad & Rawalpindi. We inspect transmission fluid and control modules first and coordinate with Inspection & Diagnostics and Engine Services.',
    },
  },

  {
    id: 'vehicle-wrap',
    slug: 'vehicle-wrap',
    title: 'Vehicle Wrap',
    shortDesc: 'Full and partial car vinyl wraps in Islamabad & Rawalpindi with surface preparation, finish options, and neat edge finishing.',
    fullDesc: 'At HyperTune Garage in Sector O-9, Islamabad, car vinyl wrapping changes exterior appearance across full panels, roofs, trims, and chrome-delete accents without repainting. Vinyl wrap is an aesthetic film—distinct from Paint Protection Film (PPF), which targets stone-chip impact, and Ceramic Coating, which focuses on liquid gloss and washing ease. Because wrap adhesion and future removal depend heavily on existing clear-coat health, we inspect paint condition first and review aftercare before booking.',
    subServices: [
      'Full Color-Change Vinyl Wrap',
      'Partial Roof & Accent Wraps',
      'Chrome-Delete Trim Styling',
      'Matte, Satin & Gloss Finishes',
    ],
    subServicePrices: [
      { name: 'Body Wrap (Vehicle Wrapping)', price: 'PKR 1,000 to 250,000' }
    ],
    category: 'wrap',
    icon: 'Shield',
    image: images.serviceWrap,
    priceRange: 'PKR 1,000 - PKR 250,000',
    estimatedTime: '2 - 4 Days',
    isFeatured: true,
    relatedServiceSlugs: ['paint-protection-film-ppf', 'car-detailing', 'body-repair-paint'],
    symptoms: [
      'Wanting a full color change or matte, satin, or gloss finish without repainting',
      'Updating roof contrast, hood accents, or weathered exterior chrome trim',
      'Comparing appearance-focused vinyl wrap against clear PPF or ceramic coating',
      'Checking whether existing paint and clear coat are sound enough for wrapping',
    ],
    keyBenefits: [
      'Full or Partial Styling: Wrap the whole exterior or target roofs, mirrors, and chrome trim',
      'Paint Suitability Audit: Assess clear coat, repairs, and panel condition prior to application',
      'Clean Prep & Edge Work: Wash, decontaminate, apply panel by panel, and finish seams neatly',
      'Clear Service Distinction: Honest comparison between vinyl wrap, PPF, and ceramic coating',
    ],
    whyChooseUs: [
      'Indoor wrapping workspace in Sector O-9, Islamabad serving Islamabad & Rawalpindi owners',
      'Honest evaluation of paint suitability—we flag peeling or weak paint before wrapping',
      'Clear explanation of finish choices, panel scope, and removal considerations',
      'Written scope, material selection, and pricing confirmed before installation',
    ],
    processSteps: [
      { title: 'Paint & Wrap Consultation', desc: 'Inspect existing paint condition, confirm finish selection, and agree full or partial scope.' },
      { title: 'Wash & Surface Prep', desc: 'Clean panels thoroughly, remove bonded contamination, and prep trim and edges.' },
      { title: 'Panel-by-Panel Application', desc: 'Apply selected vinyl film smoothly across panels without trapped air or distortion.' },
      { title: 'Edge & Seam Finishing', desc: 'Trim and finish panel edges, recesses, and reinstalled trim neatly.' },
      { title: 'Final Audit & Aftercare', desc: 'Inspect seams under workshop lighting and review gentle washing and shade care.' },
    ],
    faqs: [
      {
        question: 'How does a car vinyl wrap differ from Paint Protection Film (PPF) and ceramic coating?',
        answer: 'Vinyl wrap changes exterior color and finish (gloss, satin, matte, or accent trim). PPF is a clear protective film built to cushion light stone chips, while ceramic coating is a liquid layer for gloss and easier washing.',
      },
      {
        question: 'Can any vehicle paint be wrapped, or does paint condition matter?',
        answer: 'Paint condition matters. Sound factory clear coat wraps well, whereas peeling clear coat, rust, heavy rock chips, or freshly cured repaint work can fail to hold vinyl evenly or lift during removal.',
      },
      {
        question: 'Can a vinyl wrap be removed later without affecting the paint underneath?',
        answer: 'When applied over healthy factory paint and removed carefully, vinyl usually peels off cleanly. However, aged film, sun exposure, or underlying repainted/weak clear coat can increase the risk of paint or adhesive lift.',
      },
      {
        question: 'Should I choose a full color-change wrap or partial roof and chrome-delete wraps?',
        answer: 'Full wraps transform the entire car color, while partial wraps target roofs, mirrors, or window chrome for lower cost and faster turnaround. We inspect your car and review options in person.',
      },
      {
        question: 'How should I clean and care for a vinyl-wrapped vehicle?',
        answer: 'Hand-wash with pH-neutral car shampoo and soft microfiber mitts, dry water spots promptly, and keep high-pressure washer nozzles away from film edges and seams.',
      },
      {
        question: 'What factors affect vinyl wrap pricing and completion time?',
        answer: 'Total cost and turnaround depend on vehicle size, body-line complexity, full versus partial coverage, chosen finish material, and any surface preparation needed beforehand.',
      },
    ],
    seo: {
      seoTitle: '',
      metaDescription: '',
      h1Heading: 'Car Vinyl Wrap & Color Change Studio in Islamabad & Rawalpindi',
      targetKeywords: [
        'Car Vinyl Wrap Islamabad',
        'Vehicle Wrap Rawalpindi',
        'Color Change Car Wrap',
        'Matte & Satin Wrap',
        'Chrome Delete Styling',
      ],
      keywordParagraph: 'Customize your vehicle exterior with full or partial car vinyl wraps at HyperTune Garage in Islamabad & Rawalpindi. Compare appearance-focused vinyl wraps with Paint Protection Film (PPF), Car Detailing, or Body Repair & Paint before booking.',
    },
  },

  {
    id: 'body-repair-paint',
    slug: 'body-repair-paint',
    title: 'Body Repair & Paint',
    shortDesc: 'Exterior dent repair, collision bodywork, panel preparation, and paint refinishing in Islamabad & Rawalpindi.',
    fullDesc: 'HyperTune Garage repairs dented panels, cracked or scuffed bumpers, deep scratches, and collision bodywork at our Sector O-9 workshop in Islamabad for Islamabad and Rawalpindi drivers. Technicians assess metal creases, bumper mounting clips, panel gaps, and surface rust before straightening sheet metal, applying primer, block-sanding panels level, and refinishing.\n\nBecause photos hide body-line stretch, broken inner bumper tabs, and paint fade, an in-person workshop inspection is required before a final quote. We reference factory paint codes, account for sun fade and metallic or pearl orientation, and discuss adjacent-panel blending openly before work begins.',
    subServices: [
      'Collision Denting & Panel Repair',
      'Exterior Dent & Bumper Repair',
      'Panel Prep & Rust Treatment',
      'Paint Matching & Refinishing',
      'Post-Paint Finish Polishing',
    ],
    subServicePrices: [
      { name: 'Body Repair & Paint', price: 'PKR 5,000 to 100,000' }
    ],
    category: 'body',
    icon: 'Palette',
    image: images.servicePaint,
    priceRange: 'PKR 5,000 - PKR 100,000',
    estimatedTime: '2 - 5 Days',
    isFeatured: true,
    relatedServiceSlugs: ['car-detailing', 'paint-protection-film-ppf', 'vehicle-wrap'],
    symptoms: [
      'Dented doors, creased fenders, or misaligned collision body panels',
      'Scuffed, cracked, or sagging front and rear bumpers with loose brackets',
      'Deep scratches, stone gouges, or bare sheet metal exposed to rust',
      'Sun-faded, oxidized, or peeling clear coat needing panel refinishing',
    ],
    keyBenefits: [
      'In-Person Panel Audit: Inspect dent depth, bumper tabs, and hidden damage before quoting',
      'Rust & Surface Prep: Clean surface rust down to sound metal, prime, and block-sand panels smooth',
      'Factory-Code Refinishing: Match paint codes and blend adjacent zones for even metallic or pearl tone',
      'Alignment & Finish Check: Verify panel gaps, bumper fitment, and gloss under workshop lighting',
    ],
    whyChooseUs: [
      'Sector O-9 workshop inspection prevents surprise add-ons mid-repair',
      'Honest advice on repairing original metal/bumpers versus panel replacement',
      'Careful surface preparation and primer leveling before basecoat and clear coat',
      'Seamless follow-up options for cured paint with Car Detailing or clear PPF',
    ],
    processSteps: [
      { title: 'In-Person Damage Inspection', desc: 'Check panel creases, bumper clips, hidden rust, and paint fade to confirm scope.' },
      { title: 'Quote & Blending Approval', desc: 'Agree panel count, repair vs replacement, blending needs, and turnaround.' },
      { title: 'Denting & Surface Prep', desc: 'Reshape sheet metal or bumper mounting points, treat rust, prime, and block-sand.' },
      { title: 'Color Match & Refinishing', desc: 'Mix matched color code, spray basecoat and clear coat, and blend adjacent panels if needed.' },
      { title: 'Curing & Finish Check', desc: 'Inspect cured gloss, color tone, and panel alignment before handing over care steps.' },
    ],
    faqs: [
      {
        question: 'Why is an in-person inspection required before a final body repair and paint quote?',
        answer: 'Photos rarely show stretched sheet metal along sharp body lines, broken inner bumper clips, sensor brackets, or hidden rust under loose paint. Checking the car at Sector O-9 lets us confirm an accurate estimate first.',
      },
      {
        question: 'When can dented panels or cracked bumpers be repaired instead of replaced?',
        answer: 'Moderate dents, creases without torn metal, and repairable bumper scuffs or tab cracks can often be reshaped and refinished. Severely crushed panels, crumpled impact zones, or shattered bumpers require replacement.',
      },
      {
        question: 'How do you treat surface rust and prepare panels before painting?',
        answer: 'We strip failing clear coat, clean surface rust down to sound metal, reshape dents, apply protective primer, and block-sand filler smooth so topcoat adheres evenly without early bubbling.',
      },
      {
        question: 'How does paint matching handle sun fade, metallic, and pearl finishes?',
        answer: 'We mix from the vehicle paint code and test-check against existing paintwork. Because Islamabad sun and age shift clear coat over time, blending into adjacent panels may be recommended on metallic or pearl colors.',
      },
      {
        question: 'What determines body repair and paint cost (PKR 5,000 to PKR 100,000) and turnaround?',
        answer: 'Cost and 2 to 5 day turnaround depend on damaged panel count, dent complexity, bumper bracket or sensor reassembly, solid versus metallic/pearl paint, rust treatment, and curing time.',
      },
      {
        question: 'When should I book Body Repair & Paint vs Car Detailing or Vehicle Wrap?',
        answer: 'Book Body Repair & Paint for dents, bare-metal scratches, or peeling clear coat—detailing polishes only sound clear coat, and vinyl wrap needs stable paint underneath to adhere properly.',
      },
      {
        question: 'What details should I bring when booking bodywork—and how do I care for fresh paint?',
        answer: 'Share your vehicle make, model, year, paint color/code, and affected panels when booking. After delivery, let fresh clear coat cure fully before machine polishing or installing PPF.',
      },
    ],
    headings: [
      'Car Denting, Bodywork & Paint Pricing',
      'Bodywork, Dent & Paint Damage We Repair',
      'How Panel Prep & Color Matching Restore Finish',
      'Why Trust HyperTune for Denting & Painting',
      'Denting, Surface Prep & Paint Refinishing Steps',
      'Collision Bodywork & Paint in Islamabad & Rawalpindi',
    ],
    seo: {
      seoTitle: '',
      metaDescription: '',
      h1Heading: 'Car Denting, Body Repair & Paint Refinishing in Islamabad & Rawalpindi',
      targetKeywords: [],
      keywordParagraph: 'Restore dented doors, bumper scuffs, rust spots, and faded panels (PKR 5,000 to PKR 100,000) at our Sector O-9 workshop in Islamabad, serving Islamabad and Rawalpindi. Final quotes require in-person inspection because panel count, body-line creases, bumper mounts, rust prep, and metallic or pearl blending drive labor.\n\nShare your vehicle model, color, and affected panels to book an inspection, and pair fully cured refinished panels with Car Detailing or PPF afterward.',
    },
  },

  {
    id: 'body-modification',
    slug: 'body-modification',
    title: 'Body Modification',
    shortDesc: 'Appearance-focused exterior and interior vehicle modification in Islamabad & Rawalpindi with fitment checks and clean installation.',
    fullDesc: 'HyperTune Garage handles appearance-focused exterior and interior vehicle modification at our Sector O-9 workshop for Islamabad and Rawalpindi owners. From front lips, side skirts, rear diffusers, spoilers, and grille updates to body-kit fitment and trim styling, every aftermarket part varies by vehicle trim and material. We assess compatibility, sensor clearance, and speed-breaker practicality first, test-fit before painting, and remind owners to verify local road-use and registration rules.',
    subServices: [
      'Exterior Body Kit Fitment',
      'Front Lips, Skirts & Diffusers',
      'Spoilers & Grille Upgrades',
      'Interior & Exterior Trim Styling',
      'Fitment & Paint Coordination',
    ],
    subServicePrices: [
      { name: 'Body Modification', price: 'PKR 5,000 to 300,000' }
    ],
    category: 'modification',
    icon: 'Wrench',
    image: images.serviceBodyMod,
    priceRange: 'PKR 5,000 - PKR 300,000',
    estimatedTime: '2 - 7 Days',
    isFeatured: true,
    relatedServiceSlugs: ['body-repair-paint', 'vehicle-wrap', 'inspection-diagnostics'],
    symptoms: [
      'Updating stock exterior appearance with body kits, lips, skirts, or diffusers',
      'Fitting a rear spoiler, replacement grille, or exterior/interior trim upgrade',
      'Resolving poor panel gaps or loose fitment on customer-supplied styling parts',
      'Checking parking-sensor clearance and ground height before mounting aero trim',
    ],
    keyBenefits: [
      'Fitment Assessment First: Test-fit aftermarket kits before drilling or painting panels',
      'Trim & Sensor Care: Check parking sensors, cameras, and mounting points during planning',
      'Coordinated Paint Finishing: Color-match paintable body-kit pieces prior to installation',
      'Practical Road Guidance: Review ground clearance for speed breakers and steep ramps',
    ],
    whyChooseUs: [
      'Vehicle-specific compatibility checks before installation at our Sector O-9, Islamabad hub',
      'Honest advice on part quality, panel gaps, ground clearance, and road-use rules',
      'Written estimate covering fitment, trimming, paint prep, and mounting scope',
      'Post-installation fastening, alignment, and sensor check prior to handover',
    ],
    processSteps: [
      { title: 'Compatibility & Clearance Review', desc: 'Inspect vehicle trim, aftermarket part quality, sensor locations, and ground clearance.' },
      { title: 'Dry Test-Fitment Check', desc: 'Mock-fit body-kit components against factory panels to check gaps and brackets.' },
      { title: 'Trimming & Surface Prep', desc: 'Adjust mounting edges where needed and prepare paintable surfaces cleanly.' },
      { title: 'Paint & Secure Mounting', desc: 'Color-match paintable parts if required and mount using appropriate fasteners.' },
      { title: 'Sensor & Finish Inspection', desc: 'Check panel alignment, fastener security, and parking-sensor operation on delivery.' },
    ],
    faqs: [
      {
        question: 'What exterior and interior vehicle modifications do you handle?',
        answer: 'We focus on visual and styling upgrades such as body kits, front lips, side skirts, rear diffusers, spoilers, grille swaps, and interior or exterior trim enhancements—planned around your specific vehicle model.',
      },
      {
        question: 'Do aftermarket body kits fit every vehicle trim without adjustments?',
        answer: 'No. Aftermarket fiberglass, ABS, and composite parts vary in molding accuracy and trim compatibility (such as facelift bumpers or sensor cutouts). We test-fit parts first before painting or permanent mounting.',
      },
      {
        question: 'How do speed breakers and ground clearance affect front lips and body kits?',
        answer: 'Low front splitters and side skirts reduce approach clearance over steep ramps and Islamabad/Rawalpindi speed breakers. We discuss clearance trade-offs before installation so you can choose a practical profile.',
      },
      {
        question: 'Are all vehicle modifications street-legal in Islamabad and Rawalpindi?',
        answer: 'Not every modification is permitted for public road use. Exterior width changes, lighting alterations, or color changes may be subject to local traffic and excise/registration rules, which owners should verify beforehand.',
      },
      {
        question: 'Can body-kit pieces be painted to match my vehicle before installation?',
        answer: 'Yes. Unpainted ABS or fiberglass pieces can be prepped, primed, and painted to match your car color before final mounting, or finished in gloss black or trim accents as requested.',
      },
      {
        question: 'What factors affect vehicle modification cost and turnaround time?',
        answer: 'Cost and timeframe depend on part material, how much trimming or bracket work test-fitting reveals, whether painting is needed, and sensor or trim reassembly.',
      },
    ],
    seo: {
      seoTitle: '',
      metaDescription: '',
      h1Heading: 'Vehicle Modification & Custom Styling in Islamabad & Rawalpindi',
      targetKeywords: [
        'Vehicle Modification Islamabad',
        'Car Styling Rawalpindi',
        'Body Kit Fitment',
        'Spoilers & Diffusers',
        'Custom Car Trim Islamabad',
      ],
      keywordParagraph: 'Plan clean, well-fitted exterior and interior styling upgrades at HyperTune Garage in Islamabad & Rawalpindi. Coordinate body-kit fitment smoothly with Body Repair & Paint, Car Vinyl Wrap, or Inspection & Diagnostics.',
    },
  },

  {
    id: 'car-ac-repair',
    slug: 'car-ac-repair',
    title: 'AC Repair & Electrical Specialist',
    shortDesc: 'Car AC diagnostics, leak testing, compressor repair, charging-system checks, and wiring fault tracing in Islamabad & Rawalpindi.',
    fullDesc: 'Peak summer traffic in Islamabad and Rawalpindi quickly exposes AC refrigerant leaks, weak conventional compressors, restricted condensers, cooling-fan faults, and charging or battery-drain issues. At Sector O-9, Islamabad, HyperTune Garage performs AC system pressure and leak tests before recharging gas—because refilling a leaking circuit only loses cooling again.\n\nWe service conventional compressors, condensers, expansion valves, and dashboard cooling coils alongside alternator, starter, battery, and wiring fault tracing. Refrigerant and compressor oil specs are matched strictly to your under-hood label (excluding specialist HV electric/hybrid compressors).',
    subServices: [
      'AC Inspection & Leak Testing',
      'Vehicle-Specific Refrigerant Service',
      'Compressor, Condenser & Evaporator Repair',
      'Battery, Alternator & Starter Checks',
      'Electrical Fault Tracing & Wiring Repair',
      'Module & Climate-Control Diagnostics',
    ],
    subServicePrices: [
      { name: 'Standard AC Gas Recharge & Leak Audit', price: 'PKR 6,000 to 12,000' },
      { name: 'Conventional AC Compressor & Cooling Coil Service', price: 'PKR 18,000 to 45,000' },
      { name: 'Computerized Electrical Diagnostic & Wiring Trace', price: 'PKR 5,000 to 25,000' },
      { name: 'Alternator, Starter & Auto-Electrical Overhaul', price: 'PKR 15,000 to 65,000' }
    ],
    category: 'electrical',
    icon: 'Wind',
    image: images.serviceElectrical,
    priceRange: 'PKR 5,000 - PKR 65,000',
    estimatedTime: '2 - 8 Hours',
    isFeatured: true,
    relatedServiceSlugs: ['inspection-diagnostics', 'cooling-fuel-exhaust', 'maintenance-servicing'],
    symptoms: [
      'AC blowing warm in Islamabad traffic or cooling inconsistently at idle vs highway speeds',
      'Cooling fading shortly after an earlier AC gas recharge elsewhere',
      'Clicking, whining, or noisy AC compressor engagement and weak cabin airflow',
      'Overnight battery drain, slow cranking, or active alternator/battery warning lights',
      'Faulty radiator cooling fans, climate-control switches, power windows, or wiring shorts',
    ],
    keyBenefits: [
      'Leak Check Before Recharge: Inspect pressures, condensers, hoses, and coils before refilling gas',
      'Matched Refrigerant & Oil: Verify vehicle-specific AC gas and oil specs before servicing',
      'Conventional AC Hardware: Repair compressors, condensers, valves, and evaporator cooling coils',
      'Full Charging & Wiring Trace: Test battery load, alternator output, starter draw, and drains',
      PARTS_WARRANTY_BADGE,
    ],
    whyChooseUs: [
      'Tests AC cooling, radiator fans, and electrical supply together at Sector O-9, Islamabad',
      'Never refills refrigerant blindly when evaporator or condenser leaks need repair first',
      'Itemized quote approved before dashboard removal, compressor replacement, or wiring work',
      'Post-repair vent cooling check, pressure verification, and load-tested charging output',
    ],
    processSteps: [
      { title: 'Cooling & Electrical Intake', desc: 'Log idle vs highway cooling, prior gas refills, clutch noise, battery drain, and alerts.' },
      { title: 'Leak & Circuit Testing', desc: 'Check system pressures, condenser airflow, leaks, parasitic draw, and wiring faults.' },
      { title: 'Spec & Estimate Review', desc: 'Confirm vehicle refrigerant spec, dashboard or part access needs, and approved cost.' },
      { title: 'AC or Electrical Repair', desc: 'Repair leaks, replace conventional compressor/cooling coil, or fix alternator/wiring faults.' },
      { title: 'Cooling & Charging Check', desc: 'Verify steady vent cooling, leak-free lines, and stable voltage under electrical load.' },
    ],
    faqs: [
      {
        question: 'Why does my car AC cool weakly in traffic or warm up soon after a gas refill?',
        answer: 'Weak cooling at idle often involves condenser airflow, radiator fans, or compressor efficiency, while cooling that fades soon after a refill points to a refrigerant leak. Normal AC systems do not consume gas, so leaks must be fixed first.',
      },
      {
        question: 'Why must pressure and leak testing happen before an AC gas recharge?',
        answer: 'Adding gas into a leaking evaporator, condenser, hose, or compressor seal wastes refrigerant and risks moisture or compressor damage. Testing pressures and leaks first isolates what needs sealing or replacement.',
      },
      {
        question: 'Which AC systems do you repair, and what hybrid/EV exclusions apply?',
        answer: 'We service conventional belt-driven compressors, condensers, hoses, and dashboard cooling coils. We do NOT offer specialist high-voltage electric compressor repair or hybrid/EV high-voltage compressor servicing.',
      },
      {
        question: 'Do all cars use the same AC refrigerant and compressor oil?',
        answer: 'No. Refrigerant type and compressor lubricant depend on your vehicle manufacturer and under-hood label. We verify your exact specification before servicing so incompatible oils or gases are never mixed.',
      },
      {
        question: 'How are radiator fans, alternators, batteries, and overnight drains tested with AC issues?',
        answer: 'AC cooling relies directly on engine cooling fans and steady electrical voltage. We test battery health, alternator charging under AC load, fan relays, and sleep-mode current draw to locate drains or wiring faults.',
      },
      {
        question: 'What affects AC and auto-electrical cost (PKR 5,000 to PKR 65,000) and turnaround?',
        answer: 'Pricing spans leak audit & recharge (PKR 6,000–12,000), electrical tracing (PKR 5,000–25,000), conventional compressor/cooling-coil work (PKR 18,000–45,000), and alternator/electrical overhauls (PKR 15,000–65,000), depending on dashboard access and parts.',
      },
      {
        question: 'What warranty applies to replacement AC and auto-electrical parts?',
        answer: PARTS_WARRANTY_ANSWER,
      },
    ],
    headings: [
      'Car AC Recharge, Compressor & Electrical Pricing',
      'Signs Your Car AC or Electrical System Needs Work',
      'What Car AC & Auto-Electrical Service Covers',
      'Why Book Car AC & Electrical Repair at HyperTune',
      'Car AC Leak Test, Repair & Electrical Workflow',
      'Car AC & Auto-Electrical Care in Islamabad & Rawalpindi',
    ],
    seo: {
      seoTitle: '',
      metaDescription: '',
      h1Heading: 'Car AC Repair, Gas Recharge & Auto Electrical Service in Islamabad & Rawalpindi',
      targetKeywords: [],
      keywordParagraph: 'Review AC recharge & leak audits (PKR 6,000–12,000), conventional compressor or cooling-coil work (PKR 18,000–45,000), electrical diagnostics (PKR 5,000–25,000), and alternator/starter overhauls (PKR 15,000–65,000) at our Sector O-9 workshop in Islamabad, serving Islamabad and Rawalpindi.\n\nShare your vehicle model, whether cooling drops in traffic or after prior top-ups, and any charging or warning-light symptoms when booking so we can test pressures and circuits accurately.',
    },
  },

  {
    id: 'cooling-fuel-exhaust',
    slug: 'cooling-fuel-exhaust',
    title: 'Cooling System, Fuel Injection & Exhaust',
    shortDesc: 'Chemical radiator flushing, coolant leak checks, injector cleaning, catalytic converter cleaning, and exhaust repair in Islamabad & Rawalpindi.',
    fullDesc: 'Heavy traffic and hot summers in Islamabad and Rawalpindi quickly expose weak cooling components, fouled fuel injectors, and clogged catalytic converters. At HyperTune Garage in Sector O-9, Islamabad, we provide chemical radiator flushing, radiator and thermostat service, fuel injector cleaning, catalytic converter cleaning, and exhaust leak repairs to resolve overheating, poor drivability, and emissions warning faults. Every inspection and repair recommendation matches your specific vehicle setup before work proceeds.',
    subServices: [
      'Chemical Radiator Flushing & Leak Checks',
      'Thermostat, Fan & Water Pump Care',
      'Fuel Injector Cleaning & Delivery Checks',
      'Catalytic Converter Cleaning & Exhaust Repair',
      'O2 & Emissions Sensor Inspection',
    ],
    subServicePrices: [
      { name: 'Injector Cleaning & Chemical Radiator Flush', price: 'PKR 8,000 - 18,000' },
      { name: 'Water Pump, Thermostat & Cooling Overhaul', price: 'PKR 15,000 - 55,000' }
    ],
    category: 'engine',
    icon: 'Cpu',
    image: images.serviceCooling,
    priceRange: 'PKR 8,000 - PKR 55,000',
    estimatedTime: '2 - 6 Hours',
    isFeatured: false,
    relatedServiceSlugs: ['engine-services', 'car-ac-repair', 'maintenance-servicing'],
    symptoms: [
      'Temperature gauge rising in traffic, coolant boiling, or frequent coolant top-ups',
      'Visible coolant drips, swollen hoses, or cooling fans failing to engage',
      'Hard starting, hesitation under throttle, misfires, or sluggish fuel delivery',
      'Loud exhaust noise, underbody rattling, exhaust fumes, or sulfur odors',
      'Check-engine warnings linked to cooling performance, fuel trim, or O2/catalyst signals',
    ],
    keyBenefits: [
      'Chemical Radiator Flushing: Remove scale and rust buildup across radiators, hoses, and heater cores',
      'Fuel Injector Cleaning: Service clogged fuel injectors and test fuel pumps and filters together',
      'Catalytic Converter Cleaning: Clean restricted exhaust catalysts and inspect manifold/pipe leaks',
      'Vehicle-Specific Fluids: Use coolant types aligned with your engine manufacturer specs',
    ],
    whyChooseUs: [
      'Integrated cooling, fuel, and exhaust checks at our Sector O-9, Islamabad workshop',
      'Pinpoint root causes before replacing radiators, pumps, injectors, or converters',
      'Clear estimate and explanation before starting repairs or ordering parts',
      'Post-repair leak, temperature, and road checks before handover',
    ],
    processSteps: [
      { title: 'Symptom & System Intake', desc: 'Log overheating triggers, starting hesitation, exhaust noises, or warning lights.' },
      { title: 'Cooling & Leak Inspection', desc: 'Inspect radiator, hoses, reservoir cap, thermostat operation, and fan engagement.' },
      { title: 'Fuel & Exhaust Assessment', desc: 'Assess fuel delivery, injector flow behavior, catalytic converter restriction, and sensor readings.' },
      { title: 'Cleaning, Flush or Repair', desc: 'Perform chemical radiator flushing, injector cleaning, catalytic converter cleaning, or targeted component repair.' },
      { title: 'Temperature & Operation Check', desc: 'Bleed cooling circuits properly and verify operating temperature, leaks, and idle.' },
    ],
    faqs: [
      {
        question: 'What causes engine overheating or recurring coolant loss in Islamabad traffic?',
        answer: 'Common causes include leaking hoses or radiator seams, a failing radiator cap, stuck thermostat, weak water pump, clogged radiator core, or cooling fan faults. Inspecting the whole circuit prevents repeat overheating.',
      },
      {
        question: 'Why should proper automotive coolant be used instead of tap water?',
        answer: 'Plain tap water promotes rust, mineral scale inside radiator tubes, and earlier boiling under load. Using proper vehicle-compatible coolant protects cooling passages and pump components.',
      },
      {
        question: 'What symptoms suggest fuel pump, fuel filter, or injector issues?',
        answer: 'Long cranking, hesitation during acceleration, rough idling, stalling under load, or fuel-trim fault codes can point to fuel-delivery restrictions or fouled injectors that need inspection.',
      },
      {
        question: 'How do exhaust leaks or blocked catalytic converters affect a vehicle?',
        answer: 'Exhaust leaks create cabin noise, fumes, and false oxygen-sensor readings, while a restricted catalytic converter chokes exhaust flow, reduces power, and triggers catalyst warning codes.',
      },
      {
        question: 'When is cooling-system repair enough versus deeper engine repair?',
        answer: 'If overheating is caught before cylinder-head gasket damage occurs, fixing the radiator, thermostat, fan, or leak solves it. Persistent pressure or coolant mixing in oil needs engine-level assessment.',
      },
      {
        question: 'What affects the price and turnaround time for cooling, fuel, or exhaust work?',
        answer: 'Costs and duration depend on which component failed, accessibility on your engine layout, whether cleaning or part replacement is needed, and coolant bleeding verification.',
      },
    ],
    seo: {
      seoTitle: '',
      metaDescription: '',
      h1Heading: 'Cooling, Fuel & Exhaust System Repair in Islamabad & Rawalpindi',
      targetKeywords: [
        'Cooling System Repair Islamabad',
        'Radiator & Thermostat Service',
        'Fuel Injector & Pump Care',
        'Exhaust Repair Rawalpindi',
        'Overheating Diagnosis',
      ],
      keywordParagraph: 'Address engine overheating, coolant leaks, fuel-delivery hesitation, and exhaust faults at HyperTune Garage in Islamabad & Rawalpindi. Coordinate repairs seamlessly with Engine Services, Inspection & Diagnostics, or Maintenance & Servicing.',
    },
  }
];

export const servicesData: ServiceItem[] = baseServicesData.map((s) => {
  const variant = serviceImageVariants[s.image];
  const meta = getRouteMetadata(`/services/${s.slug}/`);
  return {
    ...s,
    imageSmall: variant?.small || s.image,
    imageSrcSet: variant?.srcSet,
    seo: {
      ...s.seo,
      seoTitle: meta ? meta.title : (s.seo?.seoTitle || `${s.title} in Islamabad & Rawalpindi | HyperTune Garage`),
      metaDescription: meta ? meta.description : (s.seo?.metaDescription || s.shortDesc),
      h1Heading: s.seo?.h1Heading || s.title,
    },
  };
});

/**
 * Exact service lookup helper that returns undefined if no valid match is found
 */
export function findServiceBySlug(slug?: string): ServiceItem | undefined {
  if (!slug) return undefined;
  const normalized = slug.toLowerCase().trim().replace(/^\/+|\/+$/g, '');
  if (!normalized) return undefined;

  // Direct slug or ID match (matches SSR routing parity)
  return servicesData.find((s) => s.slug === normalized || s.id === normalized);
}

