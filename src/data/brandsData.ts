import { BrandItem } from '../types';
import { images } from './images';
import { getRouteMetadata } from './metadataRegistry';

const baseBrandsData: BrandItem[] = [
  {
    id: 'bmw-specialist',
    slug: 'bmw-repair-islamabad',
    name: 'BMW Repair & Maintenance Specialist Islamabad',
    tagline: 'Computerized BMW Diagnostics, VANOS & Valvetronic Servicing, B48/B58 Engine Overhauls & ZF 8-Speed Fluid Service',
    logoBadge: 'BMW Specialist',
    heroImage: images.galleryBmwBrakes,
    overview: 'HyperTune Garage is an independent automotive workshop in Sector O-9, Islamabad serving Islamabad and Rawalpindi owners of BMW M-Power, xDrive, and core Series models (3 Series, 5 Series, 7 Series, X3, X5, X6, X7, M3, M5). Utilizing multi-brand computerized diagnostic scanners and compatible interfaces, our technicians perform targeted diagnostics, VANOS camshaft timing solenoid repairs, Valvetronic eccentric shaft servo motor service, cooling system thermostat replacements, oil leak repairs (valve cover, oil filter housing gasket), and ZF 8HP transmission servicing.',
    modelsCovered: [
      'BMW 3 Series (E46, E90, F30, G20 - 318i, 320i, 328i, 330e Hybrid, M340i)',
      'BMW 5 Series (E60, F10, G30 - 520i, 528i, 530e, 535i, 540i, M550i)',
      'BMW 7 Series (F01/F02, G11/G12 - 730Li, 740Li, 750Li, ActiveHybrid 7)',
      'BMW X-Series (X1, X3, X5 E70/F15/G05, X6, X7 xDrive)',
      'BMW M Performance (M2, M3, M4, M5, X5M with S55/S58/S63 V8 Biturbo)',
      'BMW 4 Series & 6 Series Gran Coupé',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & Live Telemetry Interface',
    commonIssuesAndFixes: [
      {
        issue: 'BMW "Drivetrain Malfunction - Drive Moderately" & Limp Mode',
        solution: 'Computerized fault code analysis, electronic wastegate solenoid actuator testing, high-pressure fuel pump (HPFP) pressure test, and ignition coil/spark plug replacement.',
      },
      {
        issue: 'Oil Filter Housing & Valve Cover Gasket Leaks (N20, B48, N55)',
        solution: 'Manufacturer-spec gasket replacement, PCV integrated valve cover renewal, and thorough engine bay degreasing.',
      },
      {
        issue: 'VANOS Camshaft Solenoid & Valvetronic Servo Motor Failure',
        solution: 'Replacement of VANOS solenoids with BMW-spec parts, eccentric shaft wear inspection, and Valvetronic motor replacement with supported diagnostic checks.',
      },
      {
        issue: 'ZF 8-Speed / 6-Speed Automatic Transmission Jerk & Sluggish Shifts',
        solution: 'Transmission fluid flush using ZF Lifeguard Fluid 8, pan filter replacement, and supported mechatronic adaptation checks.',
      },
    ],
    specializedServices: [
      'Computerized BMW Diagnostics & Fault-Code Scanning',
      'B38 / B48 / B58 / N20 / N55 / S58 Engine Rebuilding & Timing Service',
      'ZF 6HP & 8HP Transmission Fluid Flush & Mechatronic Repair',
      'Adaptive & Air Suspension Leak, Strut & Bushing Repair',
      'VANOS Camshaft Phasing & Valvetronic Eccentric Shaft Repair',
      'High-Pressure Fuel System (HPFP) & Injector Inspection',
      'TPU Paint Protection Film (PPF) for BMW M & X Series',
    ],
    pricingRange: 'PKR 6,000 - PKR 350,000 (Based on Model & Service)',
    faqs: [
      {
        question: 'How do you run BMW computerized diagnostics in Islamabad?',
        answer: 'We use multi-brand computerized diagnostic scanners and compatible interfaces for general OBD fault-code scanning, supported live sensor data where available, 12V electrical checks, and conventional mechanical servicing. On BMW hybrid and plug-in hybrid models (330e, 530e, ActiveHybrid 7), general OBD scanning is distinct from specialist hybrid high-voltage diagnostics: we do not offer high-voltage traction battery health testing or certification, battery-pack repair or rebuilding, module or cell replacement or balancing, or inverter and electric-drive repairs.',
      },
      {
        question: 'How often should the ZF 8HP transmission fluid be changed on a BMW?',
        answer: 'While sometimes marketed as lifetime fill, ZF recommends transmission fluid and integrated pan-filter replacement every 60,000 to 80,000 km to help prevent solenoid wear, shift flares, and shuddering.',
      },
      {
        question: 'Can you fix oil leaks on BMW N20, B48, and B58 engines in Islamabad?',
        answer: 'Yes. We repair oil filter housing gasket, valve cover, oil pan, and turbocharger oil feed line leaks using Victor Reinz, Elring, and BMW-spec seals.',
      },
      {
        question: 'How do you fix BMW Drivetrain Malfunction warnings and boost pressure faults?',
        answer: 'We run full-system diagnostic scans to read DME shadow codes, test boost pressure solenoids, inspect electronic wastegate actuators, check charge pipes for cracks, and evaluate high-pressure fuel pump pressures.',
      },
      {
        question: 'Can you service BMW adaptive and air suspension components?',
        answer: 'Yes. We replace worn shock absorbers, struts, and air-spring bellows, inspect air suspension leaks, scan height-sensor fault codes, and perform computerized wheel alignment (specialist Dynamic Drive active hydraulic roll-bar servicing and OEM ride-height calibration are not offered).',
      },
      {
        question: 'What warranty applies to replacement BMW parts in Pakistan?',
        answer: 'We source BMW-spec parts and Tier-1 European supplier components (Bosch, Lemförder, ZF, Mahle). For engine, brake/suspension/steering, transmission, and AC repairs, eligible replacement parts may carry a written warranty of up to 12 months, subject to manufacturer/supplier terms, eligibility and conditions, confirmed on the estimate and final invoice. Labour, consumables and unrelated parts are not automatically covered.',
      },
    ],
    seo: {
      title: 'BMW Repair & Maintenance Specialist Islamabad | HyperTune Garage',
      description: 'Independent BMW workshop in Islamabad & Rawalpindi. Computerized BMW diagnostics, 3 Series, 5 Series, 7 Series, X5, M Power engine overhauls & ZF transmission service.',
      keywords: ['bmw repair islamabad', 'bmw specialist rawalpindi', 'bmw diagnostics', 'bmw workshop police foundation', 'bmw transmission service', 'bmw oil leak repair'],
    },
  },
  {
    id: 'mercedes-specialist',
    slug: 'mercedes-service-islamabad',
    name: 'Mercedes-Benz Luxury & AMG Specialist Workshop Islamabad',
    tagline: 'Computerized Mercedes Diagnostics, 7G/9G-Tronic Gearbox Care, Airmatic Air Suspension & M274/M264 Engine Servicing',
    logoBadge: 'Mercedes-Benz Specialist',
    heroImage: images.galleryAmgDetailing,
    overview: 'HyperTune Garage is an independent workshop in Sector O-9, Islamabad serving Mercedes-Benz passenger, luxury limousine, and AMG performance vehicles across Islamabad and Rawalpindi. Equipped with multi-brand computerized diagnostic scanners and compatible interfaces, our experienced technicians deliver servicing for C-Class, E-Class, S-Class, CLA, GLA, GLC, GLE, GLS, and G-Wagon (G63 AMG)—from diagnosing Check Engine fault codes and repairing Airmatic air suspension leaks to 7G-Tronic and 9G-Tronic automatic transmission servicing, M274/M264 camshaft timing gear repairs, and Mercedes-spec 229.5 / 229.51 engine oil servicing.',
    modelsCovered: [
      'Mercedes-Benz C-Class (W203, W204, W205, W206 - C180, C200, C250, C300, C43 AMG)',
      'Mercedes-Benz E-Class (W211, W212, W213 - E200, E220d, E250, E300, E350e Hybrid, E63s)',
      'Mercedes-Benz S-Class (W221, W222, W223 - S350, S400 Hybrid, S500, S560, S580, Maybach)',
      'Mercedes-Benz SUV Family (GLA, GLB, GLC, GLE, GLS, ML350, GL500)',
      'Mercedes-AMG Performance Line (A45, C63s, E63s, G63 AMG 4.0L V8 Biturbo)',
      'Mercedes-Benz CLA & CLS 4-Door Coupé',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & Live Module Telemetry',
    commonIssuesAndFixes: [
      {
        issue: 'Mercedes-Benz Airmatic Air Suspension "Car Rising / Stop Vehicle Too Low" Error',
        solution: 'Pneumatic pressure leak testing, air suspension compressor inspection and replacement, air strut bellow replacement, height-sensor fault scanning, and computerized wheel alignment.',
      },
      {
        issue: 'M274 / M271 Camshaft Timing Adjuster Rattle on Cold Start',
        solution: 'Replacement of worn intake/exhaust camshaft sprockets, hydraulic timing chain tensioner renewal, and precision camshaft timing alignment.',
      },
      {
        issue: '7G-Tronic / 9G-Tronic Transmission Hesitation & Conductor Plate Fault',
        solution: 'Conductor plate speed sensor repair, valve body solenoid cleaning, Mercedes-spec ATF fluid flush, and supported transmission adaptation checks.',
      },
      {
        issue: 'Auxiliary Battery Malfunction Warning on Dashboard',
        solution: 'Auxiliary capacitor / AGM voltage regulator replacement, 12V battery and charging-system diagnostics, and general OBD fault scanning.',
      },
    ],
    specializedServices: [
      'Mercedes-Benz Computerized Diagnostics & Fault-Code Scanning',
      'M270 / M274 / M264 / M276 / M177 AMG V8 Biturbo Engine Overhaul',
      '7G-Tronic (722.9) & 9G-Tronic (725.0) Transmission Fluid Flush & Valve Body Repair',
      'Airmatic Air Suspension Leak & Strut Overhaul',
      'Mercedes Engine Fault Scanning & Auto-Electrical Wiring Diagnostics',
      'General OBD Scanning, ABS, Brake & Computerized Wheel Alignment',
      'Self-Healing TPU Paint Protection Film (PPF) for Mercedes G63 & S-Class',
    ],
    pricingRange: 'PKR 6,000 - PKR 380,000 (Based on Model & Service)',
    faqs: [
      {
        question: 'How do you run Mercedes-Benz computerized diagnostic scans in Islamabad?',
        answer: 'We use multi-brand computerized diagnostic scanners and compatible interfaces for general OBD fault-code scanning, module fault checks, and supported live telemetry across C, E, S, and G-Class vehicles.',
      },
      {
        question: 'How do you fix Mercedes Airmatic air suspension leaks and sagging?',
        answer: 'We pinpoint pneumatic leaks using pressure-decay checks and height-sensor fault scans, replace failing air bellows, inspect and service pneumatic valve blocks, and service air suspension compressors (specialist ABC and E-Active Body Control hydraulic systems are not serviced).',
      },
      {
        question: 'Can you service Mercedes-AMG G63, C63, and V8 Biturbo engines in Islamabad & Rawalpindi?',
        answer: 'Yes. Our experienced technicians service M177 / M178 4.0L V8 Biturbo and M157 5.5L AMG powerplants, handling intercooler auxiliary water pumps, turbo oil scavenge lines, and Brembo braking systems.',
      },
      {
        question: 'How do you resolve M274 / M271 camshaft adjuster phaser rattles on cold start?',
        answer: 'Cold start rattling on M271 and M274 4-cylinder engines indicates worn camshaft adjuster sprockets and stretched timing chains. We replace sprockets with upgraded hardened units, install new hydraulic chain tensioners, and verify mechanical timing alignment.',
      },
      {
        question: 'How often should Mercedes 7G-Tronic and 9G-Tronic transmission fluid be replaced?',
        answer: 'We recommend servicing Mercedes 7G-Tronic (Blue ATF 134 FE) and 9G-Tronic (ATF 9134) gearboxes every 60,000 km, including new integrated oil pans, pan filters, and torque converter drain plugs.',
      },
      {
        question: 'What maintenance and diagnostics do you offer for Mercedes EQ electric and plug-in hybrid models?',
        answer: 'For Mercedes EQ and plug-in hybrid models, we provide general OBD fault-code scanning, 12V auxiliary electrical checks, brake and suspension servicing, cabin AC repair, and detailing or PPF. High-voltage battery packs, battery cooling loops, electric drive units, and onboard AC/DC charging electronics require a qualified EV or hybrid specialist.',
      },
    ],
    seo: {
      title: 'Mercedes-Benz Repair & Service Specialist Islamabad | HyperTune Garage',
      description: 'Independent Mercedes-Benz workshop in Islamabad & Rawalpindi. Computerized Mercedes diagnostics, C-Class, E-Class, S-Class, G-Wagon, AMG repairs, Airmatic & 7G/9G transmission care.',
      keywords: ['mercedes repair islamabad', 'mercedes specialist rawalpindi', 'mercedes diagnostic', 'mercedes workshop police foundation', 'mercedes airmatic repair', 'mercedes amg service'],
    },
  },
  {
    id: 'audi-specialist',
    slug: 'audi-repair-islamabad',
    name: 'Audi & German VAG Specialist Workshop Islamabad',
    tagline: 'Computerized Audi Diagnostics, S-Tronic / DSG Dual-Clutch Repair, EA888 TFSI Carbon Cleaning & Quattro Servicing',
    logoBadge: 'Audi Specialist',
    heroImage: images.galleryAudiService,
    overview: 'HyperTune Garage is an independent specialist workshop in Sector O-9, Islamabad for Audi and Volkswagen Group (VAG) vehicles serving Islamabad and Rawalpindi. Equipped with multi-brand computerized diagnostic scanners and compatible VAG interfaces, our technicians service Audi A3, A4, A5, A6, A7, A8, Q2, Q3, Q5, Q7, Q8, TT, and RS models—handling TFSI intake carbon cleaning, oil consumption repairs, S-Tronic (DQ200, DQ250, DQ381, DQ500, DL501) mechatronic work, and Quattro differential servicing.',
    modelsCovered: [
      'Audi A3 & S3 (1.4L TFSI, 1.8L TFSI, 2.0L TFSI S-Tronic)',
      'Audi A4 & S4 (B7, B8, B9 - 1.8T, 2.0 TFSI, 3.0T V6 Supercharged / Turbo)',
      'Audi A5 & S5 Sportback / Coupé',
      'Audi A6 & A7 (C6, C7, C8 - 2.0 TFSI, 3.0 TFSI V6 Quattro)',
      'Audi A8 & A8L Flagship Sedan (Matrix LED, Quattro)',
      'Audi Q-Series (Q2, Q3, Q5, Q7 3.0T / TDI, Q8 Coupé SUV)',
      'Audi RS Performance (RS3, RS5, RS6 Avant, RS7, Audi R8 V10)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & VAG Module Interface',
    commonIssuesAndFixes: [
      {
        issue: 'Audi S-Tronic / DSG Transmission "Gearbox Malfunction: You Can Continue Driving"',
        solution: 'Mechatronic electronic circuit board repair, dual-clutch pack replacement, supported adaptation checks, and DSG fluid flush.',
      },
      {
        issue: 'EA888 1.8L / 2.0L TFSI High Engine Oil Consumption & Timing Chain Stretch',
        solution: 'Installation of updated piston ring assemblies, revised PCV oil separator, timing chain and hydraulic tensioner replacement with mechanical timing verification.',
      },
      {
        issue: 'Intake Valve Carbon Fouling Causing Cold-Start Misfires (P0300)',
        solution: 'Intake valve carbon cleaning, direct-injection fuel injector cleaning, and throttle body cleaning.',
      },
      {
        issue: 'Quattro Haldex / Torsen All-Wheel Drive Binding Noise & Shudder',
        solution: 'Quattro differential and Haldex AWD coupling fluid flush with Audi-spec gear lubricants and clutch pump filter cleaning.',
      },
    ],
    specializedServices: [
      'Computerized Audi Diagnostics & Guided Fault Finding',
      'EA888 Gen 2 / Gen 3 / Gen 4 TFSI Engine Rebuilding & Oil Consumption Repair',
      'S-Tronic & DSG (DQ200 / DQ250 / DQ381 / DL501) Mechatronic Unit Overhaul',
      'Intake Valve Direct-Injection Carbon Cleaning',
      'Adaptive Air Suspension Compressor & Strut Leak Repair',
      'Quattro AWD Differential & Transfer Case Servicing',
      'TPU Paint Protection Film (PPF) for Audi A5, A7 & Q8',
    ],
    pricingRange: 'PKR 5,000 - PKR 360,000 (Based on Model & Service)',
    faqs: [
      {
        question: 'How do you run computerized Audi diagnostic checks in Islamabad?',
        answer: 'We use multi-brand computerized diagnostic scanners and compatible VAG interfaces for fault-code scanning, supported transmission adaptation checks, and live sensor telemetry.',
      },
      {
        question: 'How do you fix DSG / S-Tronic gearbox shudder and mechatronic faults on Audi cars?',
        answer: 'We repair internal mechatronic solenoid assemblies, replace worn dual clutch packs, flush dual-circuit hydraulic transmission fluids, and run supported clutch adaptation checks.',
      },
      {
        question: 'Why do Audi TFSI engines consume oil and how does HyperTune fix it?',
        answer: 'Excessive oil consumption in 1.8 and 2.0 TFSI engines is typically caused by clogged oil scraper piston rings or failing crankcase breather PCV valves. We replace PCV assemblies and, if needed, install updated pistons and oil control rings.',
      },
      {
        question: 'How do you fix carbon buildup on 2.0 TFSI and 3.0 TFSI direct injection intake valves?',
        answer: 'Because direct-injected engines do not wash intake valves with gasoline, carbon builds up and causes misfires. We perform thorough intake valve carbon cleaning and service fuel injectors to restore smooth airflow and idling.',
      },
      {
        question: 'Can you service Audi Quattro differentials and electronic sports differentials?',
        answer: 'Yes. We change center Torsen differential fluids, crown-gear differential oils, and service Haldex / Ultra clutch packs with Audi-spec lubricants and filter screens.',
      },
      {
        question: 'What warranty applies to Audi replacement transmission and engine parts?',
        answer: 'Eligible replacement parts may carry a written warranty of up to 12 months, subject to manufacturer/supplier terms, eligibility and conditions, confirmed on the estimate and final invoice. Labour, consumables and unrelated parts are not automatically covered.',
      },
    ],
    seo: {
      title: 'Audi Repair & Maintenance Specialist Islamabad | HyperTune Garage',
      description: 'Independent Audi workshop in Islamabad & Rawalpindi. Computerized Audi diagnostics, A3, A4, A6, A7, Q7, S-Tronic DSG transmission repair, TFSI engine overhaul & Quattro service.',
      keywords: ['audi repair islamabad', 'audi specialist rawalpindi', 'audi diagnostic', 'audi dsg repair', 'audi stronic workshop', 'audi tfsi carbon cleaning'],
    },
  },
  {
    id: 'porsche-specialist',
    slug: 'porsche-repair-islamabad',
    name: 'Porsche High-Performance Engineering Specialist Islamabad',
    tagline: 'Computerized Porsche Diagnostics, PDK Dual-Clutch Gearbox Care, PASM Air Suspension & 911 / Cayenne Care',
    logoBadge: 'Porsche Specialist',
    heroImage: images.galleryPorscheGt3,
    overview: 'HyperTune Garage is an independent workshop in Sector O-9, Islamabad serving Porsche owners across Islamabad and Rawalpindi. Equipped with multi-brand computerized diagnostic scanners and engine machining tools, our technicians service Porsche 911 (996, 997, 991, 992), 718 Boxster & Cayman, Cayenne (9PA, 92A, 9YA), Panamera, Macan, and Taycan EV models—including PDK dual-clutch fluid services, PASM air-suspension leak and strut repair, cooling pipe repairs, and brake maintenance. For Taycan EV and E-Hybrid models, we limit support to general OBD fault-code scanning, conventional mechanical services, brakes, suspension, chassis care, and PPF; we do not offer high-voltage battery testing or repair, inverter and electric-drive servicing, or specialist high-voltage EV powertrain work.',
    modelsCovered: [
      'Porsche 911 (997, 991, 992 - Carrera, Carrera S, 4S, Turbo, Turbo S, GT3)',
      'Porsche 718 Cayman & Boxster (2.0T, 2.5T, GTS 4.0)',
      'Porsche Cayenne (958, 9YA - 3.0 V6, 3.6 V6, 4.8 V8, 4.0TT V8, E-Hybrid)',
      'Porsche Panamera (Panamera 4, 4S, GTS, Turbo, Turbo S E-Hybrid)',
      'Porsche Macan (Macan 2.0T, Macan S 3.0T, Macan GTS, Turbo)',
      'Porsche Taycan 100% Electric (4S, Turbo, Turbo S)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & Live Sensor Telemetry',
    commonIssuesAndFixes: [
      {
        issue: 'Porsche PDK Transmission "Transmission Emergency Run" Warning',
        solution: 'PDK dual-chamber fluid flush (gear & clutch oil), distance sensor / temperature sensor telemetry check, and supported PDK adaptation checks.',
      },
      {
        issue: 'Cayenne / Panamera V8 Coolant Valley Pipe Leak & Engine Overheating',
        solution: 'Replacement of plastic valley coolant pipes with upgraded aluminum lines, thermostat housing renewal, and vacuum bleed with Porsche-spec coolant.',
      },
      {
        issue: 'PASM (Porsche Active Suspension Management) Chassis System Fault',
        solution: 'PASM valve solenoid testing, air spring strut bladder leak detection, height sensor replacement, height-sensor fault scanning, and computerized wheel alignment.',
      },
      {
        issue: 'Porsche Direct-Injection (DFI) Spark Plug & Ignition Coil Breakdown',
        solution: 'Installation of Bosch/Beru DFI spark plugs, heat shield inspection, and ignition coil pack replacement.',
      },
    ],
    specializedServices: [
      'Computerized Porsche Diagnostics & Live Sensor Telemetry',
      'PDK (Porsche Doppelkupplung) 7-Speed & 8-Speed Fluid Servicing',
      'Flat-6 (3.0T, 3.8L, 4.0L) & V6 / V8 Twin-Turbo Engine Rebuilding',
      'PASM Air Suspension Leak, Strut & Bushing Repair',
      'Multi-Piston Caliper & Brake Rotor Overhaul',
      'Chassis Fault Scanning, Undercarriage & Brake Fluid Checks',
      'TPU Paint Protection Film (PPF) for Porsche 911, GT3, Cayman & Cayenne',
    ],
    pricingRange: 'PKR 10,000 - PKR 500,000 (Based on Model & Service)',
    faqs: [
      {
        question: 'How do you perform Porsche computerized diagnostics in Islamabad?',
        answer: 'We use multi-brand computerized diagnostic scanners and compatible interfaces to inspect DME, PDK, PASM, PDCC, and PTV control modules.',
      },
      {
        question: 'How do you service Porsche PDK transmissions in Pakistan?',
        answer: 'We perform clutch fluid and gear oil services on 7-speed and 8-speed PDK transmissions using Porsche-spec fluids, replacing pan-filters and running supported adaptation checks.',
      },
      {
        question: 'Can you install Paint Protection Film (PPF) on Porsche sports cars and GT3s?',
        answer: 'Yes. We use computerized CAD pattern-cutting for 911, 718 Cayman/Boxster, Taycan, and Macan/Cayenne models, finishing edges neatly around body panels.',
      },
      {
        question: 'How do you maintain Cayenne and Macan air suspension and transfer case systems?',
        answer: 'We service Cayenne and Macan multi-plate clutch transfer cases to help eliminate low-speed binding shudder, and diagnose Porsche Active Suspension Management (PASM) air struts and pneumatic lines.',
      },
      {
        question: 'Can you upgrade Cayenne and Panamera plastic coolant valley pipes?',
        answer: 'Yes. On Cayenne and Panamera V6 and V8 platforms, we replace brittle plastic coolant valley lines with upgraded aluminum pipes, pressure-test expansion tanks, and vacuum-bleed with Porsche-spec coolant.',
      },
      {
        question: 'What engine oil and service intervals are recommended for Porsche flat-6 and V8 engines?',
        answer: 'We use Porsche A40 and C40 specification fully synthetic motor oils with vehicle-matched filter elements, typically serviced every 7,500 to 10,000 km.',
      },
    ],
    seo: {
      title: 'Porsche Repair & High-Performance Specialist Islamabad | HyperTune Garage',
      description: 'Independent Porsche workshop in Islamabad & Rawalpindi. Computerized Porsche diagnostics, 911, Cayenne, Panamera, Macan & Cayman service, PDK transmission fluid flush & PASM repair.',
      keywords: ['porsche repair islamabad', 'porsche specialist rawalpindi', 'porsche diagnostic', 'porsche 911 service', 'porsche cayenne maintenance', 'porsche pdk transmission repair'],
    },
  },
  {
    id: 'toyota-specialist',
    slug: 'toyota-repair-islamabad',
    name: 'Toyota Repair & Maintenance Specialist Islamabad',
    tagline: 'Computerized Toyota Diagnostics, Hybrid-Model Mechanical Maintenance, Land Cruiser V8 & CVT Servicing',
    logoBadge: 'Toyota Specialist',
    heroImage: images.brandToyotaService,
    overview: 'HyperTune Garage is an independent workshop in Sector O-9, Islamabad serving Toyota passenger, hybrid, and 4x4 vehicle owners across Islamabad and Rawalpindi. Equipped with multi-brand computerized diagnostic scanners and experienced technicians, we service Yaris, Corolla, Fortuner, Hilux Revo/Rocco, Prado, and Land Cruiser LC200/LC300 models—handling general OBD fault-code scanning for hybrid warnings, 1VD-FTV V8 and 1GD-FTV diesel repairs, common rail fuel system servicing, and Toyota Super Long Life Coolant flushes.',
    modelsCovered: [
      'Toyota Corolla (Gli, Altis 1.6, Grande 1.8, Cross Hybrid)',
      'Toyota Yaris (1.3L & 1.5L ATIV X CVT)',
      'Toyota Fortuner (2.7L Petrol, 2.8L 1GD-FTV Sigma 4 Diesel, Legender)',
      'Toyota Hilux (Revo, Rocco, GR-Sport 1GD-FTV)',
      'Toyota Land Cruiser (LC70, LC100, LC200 V8 1VD-FTV, LC300 V35A 3.5TT)',
      'Toyota Prado (1KZ, 1KD, 2TR, 1GD-FTV TX / TZ-G)',
      'Toyota Prius & Aqua Hybrid (NHW20, ZVW30, ZVW50, NHP10)',
      'Toyota Camry Hybrid & Crown Hybrid (2.5L THS-II Dynamic Force)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & OBD Fault-Code Scanning',
    commonIssuesAndFixes: [
      {
        issue: 'Check Hybrid System Warning & P0A80 Error Code',
        solution: 'General OBD fault-code scanning, 12V auxiliary battery check, and engine/cooling diagnostics; high-voltage battery pack inspection, module replacement, or balancing requires a qualified hybrid-battery specialist.',
      },
      {
        issue: 'Land Cruiser 1VD-FTV / Hilux Revo Black Smoke & Turbo Boost Drop',
        solution: 'Common-rail injector cleaning and fuel-delivery checks, boost-hose and turbo mechanical inspection, and emissions-sensor diagnostics.',
      },
      {
        issue: 'Corolla / Yaris CVT Transmission Drone & Acceleration Jerk',
        solution: 'CVT fluid flush using Toyota-spec CVT Fluid FE/TC, pan cleaning, strainer replacement, and supported adaptation checks.',
      },
      {
        issue: 'Prado / Land Cruiser Suspension Knock, Sway & Steering Drift',
        solution: 'Undercarriage suspension, sway-bar bushing and air-suspension leak inspection, general OBD fault scanning, and computerized wheel alignment.',
      },
    ],
    specializedServices: [
      'Computerized Toyota Health Scans & Live Sensor Telemetry',
      'General OBD Hybrid Warning Scans & Routine Mechanical Care',
      '1GD / 2GD / 1VD Diesel Common Rail Injector & Fuel Pump Servicing',
      'Toyota Super CVT-i & 6-Speed / 8-Speed / 10-Speed Automatic Transmission Flush',
      'Brake Pad, Disc & Brake Fluid Service & ABS Warning-Light Diagnostics',
      'Air Suspension Assessment, Coil & Shock Repair & Wheel Alignment',
      'TPU Paint Protection Film (PPF) for Fortuner, Revo & Land Cruiser',
    ],
    pricingRange: 'PKR 3,500 - PKR 180,000 (Based on Model & Service)',
    faqs: [
      {
        question: 'Do you use Toyota-spec parts and fluids?',
        answer: 'Yes. We source Toyota-spec replacement parts and manufacturer-recommended fluids, including synthetic engine oils (0W-20, 5W-30), Super Long Life Coolant, and CVT-FE fluids.',
      },
      {
        question: 'Do you repair P0A80 Hybrid Battery packs on Prius, Aqua, and Cross?',
        answer: 'No. HyperTune Garage does not offer hybrid battery repair, pack rebuilding, module replacement, cell balancing, or cooling blower fan cleaning. We perform general OBD fault-code scanning, 12V battery checks, and routine mechanical, cooling, brake, and engine maintenance on Toyota hybrids, while physical high-voltage battery work requires a qualified hybrid-battery specialist.',
      },
      {
        question: 'Can you service Toyota Fortuner Sigma 4 and Land Cruiser LC200 / LC300 in Islamabad?',
        answer: 'Yes. We service Toyota SUVs and 4x4s, offering 1GD-FTV and 1VD-FTV turbo diesel mechanical servicing, suspension and air-suspension repair, common-rail injector cleaning and fuel-delivery checks, and 4WD transfer case maintenance.',
      },
      {
        question: 'How often should Toyota Super Long Life Coolant and CVT-FE fluid be changed?',
        answer: 'CVT fluid is commonly serviced around every 40,000 km in Pakistan’s hot climate, and long-life coolant checked and flushed per schedule to help prevent aluminum head corrosion and water pump wear.',
      },
      {
        question: 'Can you repair KD and GD series common rail diesel injector knocking on Hilux and Fortuner?',
        answer: 'Yes. We perform computerized OBD and fuel-delivery checks, inspect common-rail injectors, and clean or replace worn mechanical injector assemblies as confirmed on your estimate.',
      },
      {
        question: 'Do you perform 4WD transfer case actuator and differential servicing for Land Cruisers?',
        answer: 'Yes. We repair stuck electronic 4WD high/low actuator motors, replace leaking axle pinion seals, and flush front and rear differentials with Toyota-spec 75W-85 GL-5 synthetic gear oil.',
      },
    ],
    seo: {
      title: 'Toyota Repair & Maintenance Specialist Islamabad | HyperTune Garage',
      description: 'Independent Toyota workshop in Islamabad & Rawalpindi. Computerized Toyota diagnostics, hybrid-model mechanical maintenance, Land Cruiser V8, Fortuner, Revo & Corolla servicing.',
      keywords: ['toyota repair islamabad', 'toyota specialist rawalpindi', 'toyota diagnostics', 'toyota hybrid-model maintenance', 'fortuner maintenance', 'land cruiser overhaul islamabad'],
    },
  },
  {
    id: 'honda-specialist',
    slug: 'honda-service-islamabad',
    name: 'Honda Turbo & Hybrid Specialist Workshop Islamabad',
    tagline: 'Computerized Honda Diagnostics, Civic 1.5 Turbo Care, Vezel i-DCD Dual-Clutch Repair & EPS Steering Rack Repair',
    logoBadge: 'Honda Specialist',
    heroImage: images.brandHondaService,
    overview: 'HyperTune Garage is an independent workshop in Sector O-9, Islamabad serving Honda vehicles across Islamabad and Rawalpindi. Equipped with multi-brand computerized diagnostic scanners, our technicians troubleshoot Civic Turbo (Gen 10 & Gen 11), Vezel Hybrid i-DCD dual-clutch transmissions, City, Accord, and CR-V—handling intake valve carbon cleaning, Vezel dual-clutch actuator fluid bleeding, and electronic power steering (EPS) rack repairs.',
    modelsCovered: [
      'Honda Civic (Reborn, Rebirth, Turbo RS Gen 10 1.5T, Gen 11 1.5T Oriel/RS)',
      'Honda Vezel Hybrid (RU3 / RU4 1.5L i-DCD Dual-Clutch)',
      'Honda City (i-DSI, i-VTEC 1.3L/1.5L, GM6, GN2 Aspire)',
      'Honda HR-V (1.5L VTEC & VTEC Turbo)',
      'Honda BR-V (1.5L i-VTEC 7-Seater)',
      'Honda Accord (CL9, CU2, CR2, CV1 1.5T Turbo / 2.0 Hybrid)',
      'Honda CR-V (2.0L, 2.4L & 1.5T AWD)',
      'Honda Fit / Grace Hybrid (GP5, GM4 Sport Hybrid i-DCD)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & Live Telemetry Interface',
    commonIssuesAndFixes: [
      {
        issue: 'Honda Vezel Transmission Warning & "Transmission Temperature High"',
        solution: 'i-DCD slave cylinder actuator clutch fluid flush with DOT 4, hydraulic release bleeding, and supported clutch adaptation checks.',
      },
      {
        issue: 'Civic 1.5L VTEC Turbo Engine Judder & Cold Start Misfires',
        solution: 'Intake valve carbon cleaning to remove deposits from intake valves, direct-injection fuel injector cleaning, and spark plug refresh.',
      },
      {
        issue: 'Honda Civic / City Steering Rack Noise & EPS Warning Light',
        solution: 'Electronic Power Steering (EPS) rack inspection, fault-code scanning, bushing replacement, and rack backlash adjustment.',
      },
      {
        issue: 'Honda CVT Acceleration Whine & Delayed Reverse Engagement',
        solution: 'Complete CVT flush using Honda HCF-2 fluid, internal pan filter renewal, and supported CVT adaptation checks.',
      },
    ],
    specializedServices: [
      'Computerized Honda Diagnostics & Fault-Code Scanning',
      'Honda Vezel i-DCD Dual-Clutch Actuator & Fluid Servicing',
      'Civic Turbo Direct Injection Intake Valve Carbon De-coking',
      'Honda CVT Transmission Fluid Flush with HCF-2 / CVTF',
      'Electronic Power Steering (EPS) Rack & Column Repair',
      'Honda Earth Dreams Engine Timing Chain & Valve Clearance Adjustment',
      'TPU Paint Protection Film (PPF) for Civic RS & Vezel',
    ],
    pricingRange: 'PKR 3,500 - PKR 160,000',
    faqs: [
      {
        question: 'Can you fix the Vezel dual-clutch transmission warning in Islamabad?',
        answer: 'Yes. We service Honda i-DCD dual-clutch gearboxes (Vezel, Grace, Fit, Shuttle)—flushing actuator clutch fluid (DOT 4), bleeding the hydraulic release system, and running supported clutch adaptation checks.',
      },
      {
        question: 'Why does my Honda Civic 1.5 Turbo hesitate during boost or throw knock sensor codes?',
        answer: 'Civic Turbo hesitation in Pakistan is frequently caused by carbon deposits on direct injectors, fuel octane knock retard, or leaking charge/blow-off piping. We test live fuel-trim data, clean GDI injectors, and pressure-test intercooler piping for boost leaks.',
      },
      {
        question: 'Do you use Honda HCF-2 transmission fluid for CVTs?',
        answer: 'Yes. Using the wrong fluid in a Honda CVT risks premature belt and pulley wear. We use Honda HCF-2 (or Ultra ATF-DW1 for conventional automatics) with fresh internal filters.',
      },
      {
        question: 'How do you resolve steering rack clicking and EPS motor noise on Civic X and XI?',
        answer: 'Steering clunks on Civic X/XI often stem from worn steering rack guide sliders or EPS motor dampeners. We overhaul the steering rack with replacement guide bushings and lubricate the EPS worm gear to eliminate rattles.',
      },
      {
        question: 'How often should valve clearances and spark plugs be tuned on Honda i-VTEC engines?',
        answer: 'Mechanical valve clearances on applicable i-VTEC engines are commonly inspected around every 40,000 km, while iridium spark plugs are inspected and replaced every 60,000 to 80,000 km.',
      },
      {
        question: 'What maintenance and diagnostics do you provide for Honda e:HEV hybrid models?',
        answer: 'For Honda e:HEV models, we perform general OBD fault-code scanning, 12V battery checks, conventional petrol-engine maintenance, and brake, suspension, and AC servicing. High-voltage Intelligent Power Unit (IPU) lithium battery pack testing, repair, and electric-motor inverter cooling-loop servicing are not offered and require a qualified hybrid specialist.',
      },
    ],
    seo: {
      title: 'Honda Turbo & Hybrid Specialist Workshop Islamabad | HyperTune Garage',
      description: 'Independent Honda workshop in Islamabad & Rawalpindi. Computerized Honda diagnostics, Civic 1.5 Turbo care, Vezel i-DCD dual-clutch repairs, CVT fluid flush, and EPS steering rack repair.',
      keywords: ['honda repair islamabad', 'civic turbo specialist rawalpindi', 'vezel hybrid dual clutch fix', 'honda diagnostic', 'honda city maintenance', 'honda vezel transmission repair'],
    },
  },
  {
    id: 'suzuki-specialist',
    slug: 'suzuki-repair-islamabad',
    name: 'Suzuki Repair & Servicing Specialist Islamabad',
    tagline: 'Computerized Suzuki Diagnostics, AGS Actuator & Clutch Servicing, K-Series Engine Rebuild & Suspension Overhaul',
    logoBadge: 'Suzuki Specialist',
    heroImage: images.brandSuzukiService,
    overview: 'HyperTune Garage is an independent workshop in Sector O-9, Islamabad servicing domestic Suzuki and imported Japanese kei cars across Islamabad and Rawalpindi. Utilizing multi-brand computerized diagnostic scanners, our technicians troubleshoot Alto (660cc & AGS), Cultus AGS, Swift (1.3L & 1.2L Boosterjet), Wagon R, Jimny 4x4, and imported Japanese models (Hustler, Spacia, Every)—handling AGS clutch actuator servicing, K-Series engine repairs, AC servicing, and suspension work.',
    modelsCovered: [
      'Suzuki Alto (660cc Japanese, 660cc PKDM VXR/VXL/AGS)',
      'Suzuki Cultus (VXL & AGS 1.0L K10B)',
      'Suzuki Swift (1.3L M13A, 1.2L DualJet K12M, 1.0L/1.4L Boosterjet Turbo)',
      'Suzuki Wagon R (1.0L K10B PKDM & JDM Stingray Turbo Hybrid)',
      'Suzuki Jimny / Sierra (660cc Turbo & 1.5L K15B 4x4)',
      'Suzuki Every & Bolan (DA64V, DA17V JDM Van & PKDM)',
      'Suzuki Hustler, Spacia & Lapin (JDM Mild Hybrid S-ENE Charge)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & OBD-II CAN Interface',
    commonIssuesAndFixes: [
      {
        issue: 'Suzuki AGS Gear Transmission Warning & Jerky Gear Changes (Alto / Cultus)',
        solution: 'Automated Manual Transmission (AGS) hydraulic pump test, actuator solenoid cleaning, clutch pack inspection, and supported AGS adaptation.',
      },
      {
        issue: 'K-Series Engine Idle Vibration, Hunting & Low Fuel Economy',
        solution: 'Fuel injector cleaning and testing, electronic throttle body carbon decoking, valve tappet adjustment, and spark plug replacement.',
      },
      {
        issue: 'Suspension Knocking & Steering Rattle on Broken Islamabad / Pindi Roads',
        solution: 'Control arm bushing replacement, ball joint renewal, strut mounting replacement, and computerized wheel alignment.',
      },
      {
        issue: 'Weak AC Cooling in 45°C Summer Heat',
        solution: 'AC condenser pressure washing, expansion valve replacement, compressor clutch gap adjustment, and R134a refrigerant recharge.',
      },
    ],
    specializedServices: [
      'Computerized Suzuki Health Scans & DTC Clearing',
      'AGS Auto Gear Shift Actuator Servicing & Clutch Pack Replacement',
      'Suzuki K-Series (K6A, R06A, K10B, K12M) Engine Overhauls',
      'Manual, Automatic & AGS Transmission Fluid Service',
      'Suspension, Steering Rack & Bushing Refresh',
      'Car AC Servicing & Refrigerant Leak Testing',
      'Paint Correction, Ceramic Coating & Front-End PPF for Suzuki Swift & Jimny',
    ],
    pricingRange: 'PKR 2,500 - PKR 75,000',
    faqs: [
      {
        question: 'Can you solve the jerky shifting on Suzuki Alto and Cultus AGS models?',
        answer: 'Yes. Suzuki Auto Gear Shift (AGS) jerkiness often comes from clutch wear, hydraulic pressure loss, or shifting actuator issues. We service AGS actuators, replace worn clutch components, and run supported transmission adaptation checks.',
      },
      {
        question: 'Do you service imported Japanese 660cc Suzuki Hustler, Spacia, and Every models?',
        answer: 'Yes. We service Japanese imported Kei cars, offering turbocharger inspections, conventional 12V battery and charging-system checks, CVT fluid replacements with Suzuki Green-2 oil, and general OBD scans (specialist lithium sub-battery testing or rebuilding is not offered).',
      },
      {
        question: 'How long does a routine Suzuki periodic maintenance oil service take?',
        answer: 'A routine maintenance service—including synthetic engine oil, oil filter, air filter inspection/replacement, and undercarriage suspension and brake checks—typically takes 45 minutes to 2 hours.',
      },
      {
        question: 'How do you repair Suzuki EPS electric power steering column vibration and rattle?',
        answer: 'Vibration and clattering on rough roads often trace back to worn rubber couplers inside the electric power steering column motor. We disassemble the column and install replacement couplers.',
      },
      {
        question: 'What coolant and engine oil viscosity is best for Suzuki K-Series engines in Pakistan?',
        answer: 'For Suzuki K10B, K10C, and K12M engines, we use 0W-20 or 5W-30 API SP fully synthetic engine oil matched to vehicle specs alongside long-life ethylene glycol coolant.',
      },
      {
        question: 'Can you resolve Suzuki catalytic converter choking and low mileage issues?',
        answer: 'Yes. Poor fuel quality and city traffic can foul catalytic converters. We inspect exhaust backpressure, perform catalytic converter cleaning where serviceable, and test oxygen sensor response.',
      },
    ],
    seo: {
      title: 'Suzuki Repair & Servicing Specialist Islamabad | HyperTune Garage',
      description: 'Independent Suzuki workshop in Islamabad & Rawalpindi. Computerized Suzuki diagnostics, Alto & Cultus AGS transmission servicing, Swift repairs, AC recharge & K-series engine rebuilds.',
      keywords: ['suzuki repair islamabad', 'suzuki specialist rawalpindi', 'alto ags service', 'cultus ags repair', 'suzuki swift maintenance', 'suzuki workshop police foundation'],
    },
  },
  {
    id: 'hyundai-specialist',
    slug: 'hyundai-repair-islamabad',
    name: 'Hyundai Specialist Repair & Service Center Islamabad',
    tagline: 'Computerized Hyundai Diagnostics, Tucson DCT Overhaul, Elantra & Santa Fe Servicing',
    logoBadge: 'Hyundai Specialist',
    heroImage: images.brandHyundaiService,
    overview: 'HyperTune Garage provides independent mechanical, electrical, and diagnostic servicing for the Hyundai lineup in Islamabad and Rawalpindi. Equipped with multi-brand computerized diagnostic scanners, our technicians service Elantra (1.6L/2.0L), Tucson (AWD/FWD), Sonata (2.0L/2.5L), Santa Fe Hybrid, Staria, and Porter H-100—including Dual-Clutch Transmission (DCT) shudder repairs, 8-speed automatic fluid flushes, and electronic parking brake (EPB) service-mode maintenance.',
    modelsCovered: [
      'Hyundai Tucson (2.0L MPI Petrol AWD/FWD & 1.6T DCT)',
      'Hyundai Elantra (1.6L GL & 2.0L GLS 6-Speed Auto)',
      'Hyundai Sonata (2.0L & 2.5L Smartstream Luxury Sedan)',
      'Hyundai Santa Fe (1.6L Turbo Hybrid AWD & 2.4L/3.5L Petrol)',
      'Hyundai Staria (3.5L V6 Petrol & 2.2L CRDi Diesel 11-Seater)',
      'Hyundai Ioniq Hybrid & Ioniq 5 Electric (Brakes, Suspension, AC, 12V & General OBD Scans)',
      'Hyundai Grand Starex & H-100 Porter Commercial Fleet',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & Compatible VCI Interface',
    commonIssuesAndFixes: [
      {
        issue: 'Hyundai Tucson / Sonata DCT Shudder & Low-Speed Gear Hesitation',
        solution: 'Dry dual-clutch clearance inspection, actuator motor servicing, and supported clutch adaptation checks.',
      },
      {
        issue: 'Elantra / Sonata Engine Knocking & Tappet Noise on Cold Start',
        solution: 'Hydraulic lash adjuster (HLA) inspection, oil gallery pressure test, and synthetic 5W-30/0W-20 oil service with spec filter.',
      },
      {
        issue: 'Electronic Parking Brake (EPB) / Auto-Hold Warning Light On',
        solution: 'EPB diagnostic fault scanning, service-mode rear brake caliper servicing, and ceramic brake pad renewal.',
      },
      {
        issue: 'AWD 4WD Lock Warning & Rear Differential Binding on Tucson',
        solution: 'Electromagnetic coupling solenoid testing, transfer case fluid replacement, and multi-plate clutch inspection.',
      },
    ],
    specializedServices: [
      'Computerized Hyundai Diagnostic Scans & Module Checks',
      'Tucson & Sonata Dual-Clutch (DCT) and 6/8-Speed Automatic Transmission Service',
      'Smartstream 2.0L / 2.5L & CRDi Turbo Diesel Engine Maintenance',
      'Hybrid-Model Mechanical Maintenance, Conventional Cooling & General OBD Scans',
      'Electronic Power Steering, Suspension & Computerized Wheel Alignment',
      'Brake Pad & Rotor Replacement, Brake Fluid & ABS Checks',
      'CAD Computer Pre-Cut Paint Protection Film (PPF) for Sonata & Tucson',
    ],
    pricingRange: 'PKR 4,000 - PKR 150,000',
    faqs: [
      {
        question: 'Do you have diagnostic tools for Hyundai Sonata, Tucson, and Elantra in Islamabad?',
        answer: 'Yes. We run multi-brand computerized diagnostic scanners capable of reading Smartstream engine control units, chassis warning codes, and electronic transmission modules (ADAS radar and camera calibration is not offered).',
      },
      {
        question: 'What maintenance do you offer for the Hyundai Santa Fe Hybrid and Tucson Hybrid in Islamabad?',
        answer: 'For Hyundai hybrid models, we handle conventional petrol-engine maintenance, conventional cooling-system care, brakes, suspension, 12V electrical checks, and general OBD fault-code scanning. High-voltage traction battery health testing, hybrid starter-generator (HSG) repair, and low-conductivity EV coolant or inverter cooling loops are not offered and require a qualified hybrid specialist.',
      },
      {
        question: 'What engine oil is recommended for Hyundai Elantra and Sonata in Pakistan?',
        answer: 'We use API SP / ILSAC GF-6 fully synthetic 5W-20 or 5W-30 engine oils formulated to protect against Low-Speed Pre-Ignition (LSPI) in Nu 2.0L and Theta II / Smartstream 2.5L engines.',
      },
      {
        question: 'How do you diagnose and prevent Theta II and Smartstream engine oil consumption?',
        answer: 'We inspect PCV oil separation, test cylinder compression, and service with high-shear synthetic lubricants.',
      },
      {
        question: 'Can you service Hyundai 7-speed and 8-speed dual-clutch transmissions (DCT)?',
        answer: 'Yes. We service dry and wet dual-clutch transmissions on Hyundai Tucson and Sonata, replacing clutch gear fluid, servicing clutch actuators, and running supported clutch adaptation checks.',
      },
      {
        question: 'How do you service Hyundai Tucson electronic AWD coupling units?',
        answer: 'We inspect the electronic AWD coupling on all-wheel-drive Tucsons, replace synthetic differential oil, and repair hydraulic pump seals to eliminate rear-axle binding noises.',
      },
    ],
    seo: {
      title: 'Hyundai Specialist Repair & Service Center Islamabad | HyperTune Garage',
      description: 'Independent Hyundai specialist workshop in Islamabad & Rawalpindi. Computerized Hyundai diagnostics, Tucson DCT service, Sonata repairs, Elantra maintenance & Santa Fe hybrid care.',
      keywords: ['hyundai repair islamabad', 'hyundai specialist rawalpindi', 'hyundai tucson service', 'hyundai sonata maintenance', 'hyundai elantra workshop', 'hyundai diagnostic'],
    },
  },
  {
    id: 'kia-specialist',
    slug: 'kia-repair-islamabad',
    name: 'Kia Specialist Workshop & Maintenance Islamabad',
    tagline: 'Computerized Kia Diagnostics, Sportage AWD Servicing, Sorento V6, Stinger & Carnival Care',
    logoBadge: 'Kia Specialist',
    heroImage: images.brandKiaService,
    overview: 'HyperTune Garage provides independent servicing and technical repairs for Kia vehicles across Islamabad and Rawalpindi from our Sector O-9 Islamabad workshop. Utilizing multi-brand computerized diagnostic scanners, our technicians service Sportage (Alpha, FWD, AWD), Sorento (2.4L & 3.5L V6), Grand Carnival (3.5L V6 & 2.2L Diesel), Stonic, Picanto, and Stinger GT—handling Sportage AWD coupling issues, 8-speed transmission servicing, sunroof track repairs, and brake work. For Sorento 1.6T Hybrid, Niro EV, and EV6 models, we limit support to general OBD fault-code scanning, 12V electrical checks, conventional mechanical services, brakes, suspension, alignment, and cabin AC care; we do not offer high-voltage traction battery testing or repair, electric-motor and inverter servicing, or specialist EV powertrain repairs.',
    modelsCovered: [
      'Kia Sportage (Alpha, FWD, AWD 2.0L Nu MPI & 1.6T)',
      'Kia Sorento (2.4L Theta-II & 3.5L Lambda-II V6 AWD)',
      'Kia Grand Carnival (3.5L V6 Petrol & 2.2L CRDi Diesel 11-Seater)',
      'Kia Stonic (1.4L MPI EX & EX+ 6-Speed Auto)',
      'Kia Picanto (1.0L MPI Manual & 4-Speed Auto)',
      'Kia EV6 & Niro EV (Brakes, Suspension, AC & General OBD Scans)',
      'Kia Stinger GT (3.3L Twin-Turbo V6 AWD)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & Compatible VCI Interface',
    commonIssuesAndFixes: [
      {
        issue: 'Sportage AWD Jerk / Binding During Tight Turning',
        solution: 'Rear electro-hydraulic AWD coupling oil replacement, differential fluid flush with 75W-90, and coupling unit mechanical/electrical fault checks.',
      },
      {
        issue: 'Kia Picanto Automatic Gearbox Late Shifting & High Fuel Burn',
        solution: 'ATF fluid flush, throttle body cleaning, general OBD fault scanning, and ignition coil resistance testing.',
      },
      {
        issue: 'Carnival / Sorento 3.5L V6 High-Temperature Coolant Leak',
        solution: 'Intake manifold removal, thermostat housing seal renewal, water pump replacement, and cooling system flush.',
      },
      {
        issue: 'Panoramic Sunroof Rattle, Sticking & Wind Noise on Sportage',
        solution: 'Track cleaning, synthetic lubrication, guide rail alignment, and sunroof switch/motor inspection.',
      },
    ],
    specializedServices: [
      'Computerized Kia Diagnostic Scans & DTC Troubleshooting',
      'Sportage & Sorento AWD Differential & 6/8-Speed Automatic Gearbox Service',
      'Lambda V6 3.5L & Theta 2.4L Engine Overhauls & Timing Chain Service',
      'Carnival 2.2L CRDi Diesel Injector Servicing & Serviceable DPF Cleaning',
      'Suspension Control Arm Bushings, Shock Absorber & Computerized Wheel Alignment',
      'Brake Pad & Rotor Replacement for Heavy SUVs',
      'TPU Paint Protection Film (PPF) for Sportage & Carnival',
    ],
    pricingRange: 'PKR 3,500 - PKR 150,000',
    faqs: [
      {
        question: 'Why does my Kia Sportage AWD shudder when making sharp turns in parking?',
        answer: 'This often points to the electro-hydraulic AWD rear differential coupling. We inspect the coupling clutch pack, flush the differential gear oil with manufacturer-spec synthetic lubricant, and service or replace worn coupling units.',
      },
      {
        question: 'Do you service the Kia Grand Carnival 3.3 / 3.5 V6 and 2.2 CRDi Diesel in Islamabad?',
        answer: 'Yes. We service Kia Grand Carnival models, handling diesel common-rail injectors, DPF cleaning, V6 timing chain replacements, water pumps, and rear AC lines.',
      },
      {
        question: 'Can I keep detailed service records for my Kia maintenance visits?',
        answer: 'Yes. We follow scheduled maintenance intervals, install manufacturer-spec filters and fluids, and provide itemized service invoices and inspection records.',
      },
      {
        question: 'How do you fix the steering wheel MDPS flexible coupler knocking noise on Kia Sportage?',
        answer: 'A clicking sound in the steering wheel over bumps is commonly caused by a worn Motor Driven Power Steering (MDPS) rubber coupler. We disassemble the steering column motor and install a replacement dampener.',
      },
      {
        question: 'How often should Kia 6-speed and 8-speed automatic transmission fluid be serviced?',
        answer: 'We recommend changing ATF (SP-IV / SP-IV-RR) around every 50,000 km in Pakistan to maintain smooth shifts and help protect torque converter lock-up clutches.',
      },
      {
        question: 'What maintenance and diagnostics do you offer for Kia Sorento V6, Hybrid, and EV models?',
        answer: 'We perform mechanical maintenance for Kia Sorento 2.4L and 3.5L Lambda V6 petrol engines. For Kia Sorento 1.6T Hybrid, Niro EV, and EV6 models, we limit support to general OBD fault-code scanning, 12V electrical checks, conventional mechanical services, brakes, suspension, alignment, and cabin AC care. We do not offer high-voltage traction battery testing or repair, electric-motor and inverter servicing, or specialist EV powertrain repairs.',
      },
    ],
    seo: {
      title: 'Kia Specialist Workshop & Maintenance Islamabad | HyperTune Garage',
      description: 'Independent Kia repair workshop in Islamabad & Rawalpindi. Computerized Kia diagnostics, Sportage AWD repairs, Sorento V6 service, Grand Carnival maintenance & Stonic servicing.',
      keywords: ['kia repair islamabad', 'kia specialist rawalpindi', 'kia sportage maintenance', 'kia sorento service', 'kia carnival workshop', 'kia diagnostic'],
    },
  },
  {
    id: 'changan-specialist',
    slug: 'changan-repair-islamabad',
    name: 'Changan Specialist Workshop Islamabad',
    tagline: 'Computerized Changan Diagnostics, Oshan X7 Blue Core Turbo, Alsvin DCT Servicing & Karvaan Fleet Care',
    logoBadge: 'Changan Specialist',
    heroImage: images.brandChanganService,
    overview: 'HyperTune Garage is an independent Changan repair and maintenance workshop in Sector O-9, Islamabad serving Islamabad and Rawalpindi. Equipped with Changan-compatible computerized diagnostic scanners, our technicians maintain Oshan X7 (FutureSense & Comfort 1.5T), Alsvin (1.3L & 1.5L Dual-Clutch), Karvaan, and Deepal EV/EREV models—covering Blue Core turbocharged engines, 7-speed wet dual-clutch transmissions (DCT), general OBD fault-code scanning, brakes, AC, and suspension care (high-voltage EV battery/inverter servicing and ADAS radar/camera calibration are not offered).',
    modelsCovered: [
      'Changan Oshan X7 (1.5L Blue Core Turbo 7-Speed Wet DCT FutureSense/Comfort)',
      'Changan Alsvin (1.37L Manual, 1.5L 5-Speed Dual-Clutch DCT Lumiere)',
      'Changan Karvaan & Karvaan Plus (1.0L C10 Engine Family Van)',
      'Changan Deepal S07 & L07 (EV & EREV Intelligent SUV/Sedan)',
      'Changan M9 Commercial Pick-up Truck',
      'Changan UNI-T & UNI-K (Imported Crossover SUV Series)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostic Scanners & CAN Telemetry Interfaces',
    commonIssuesAndFixes: [
      {
        issue: 'Changan Alsvin 5-Speed DCT Shifting Delay & Rattle in Stop-and-Go Traffic',
        solution: 'Wet/dry DCT valve-body cleaning, transmission fluid flush with approved low-viscosity DCT fluid, and supported clutch adaptation checks.',
      },
      {
        issue: 'Oshan X7 Blue Core 1.5T Engine Spark Knock & High Summer Coolant Temps',
        solution: 'Direct-injection high-pressure fuel pump diagnostics, intake manifold decoking, synthetic 0W-20/5W-30 oil service, and coolant flush.',
      },
      {
        issue: 'Changan Oshan X7 Chassis, Steering & Warning-Light Checks',
        solution: 'General OBD fault-code scanning, steering and suspension mechanical inspection, and computerized wheel alignment (ADAS radar and camera calibration is not offered).',
      },
      {
        issue: 'Changan Karvaan Rear Leaf Spring Squeak & Differential Drone',
        solution: 'Leaf spring bushing replacement, differential gear oil flush with 80W-90, and axle bearing inspection.',
      },
    ],
    specializedServices: [
      'Computerized Changan Diagnostics & General OBD Scans',
      'Oshan X7 & Alsvin Wet Dual-Clutch (DCT) Transmission Fluid Servicing',
      'Blue Core 1.5L Turbocharged Direct Injection Engine Maintenance',
      'Deepal EV Brakes, Suspension, 12V Checks & General OBD Scans',
      'Suspension, Steering Rack & Computerized Wheel Alignment',
      'Car AC Gas Recharge & Compressor Repair',
      'TPU Paint Protection Film (PPF) for Oshan X7 & Deepal S07',
    ],
    pricingRange: 'PKR 3,000 - PKR 135,000',
    faqs: [
      {
        question: 'Can you service Changan Oshan X7 7-speed Wet DCT transmission in Islamabad?',
        answer: 'Yes. We service the Changan Oshan X7 1.5T Blue Core with 7-speed wet dual-clutch transmission—flushing specialized wet DCT fluids, replacing filters, and performing supported clutch adaptation checks.',
      },
      {
        question: 'Do you source spare parts and filters for Changan Alsvin and Oshan X7?',
        answer: 'Yes. We source Changan-spec engine oil filters, air filters, cabin filters, spark plugs, brake pads, and suspension components for scheduled services and repairs.',
      },
      {
        question: 'What services do you provide for Changan Deepal S07 and L07 models?',
        answer: 'For Deepal S07 and L07 models, we provide general OBD fault-code scanning, 12V electrical checks, conventional brake and suspension servicing, computerized wheel alignment, cabin AC care, and PPF. High-voltage traction battery testing, inverter diagnostics, and electric-drive axle servicing are not offered.',
      },
      {
        question: 'How do you diagnose Blue Core turbocharger boost pressure and intercooler leaks?',
        answer: 'We run intake and boost pressure leak tests across the charge-pipe tract, test electronic wastegate solenoids, and inspect intercooler couplers for boost leaks on Alsvin and Oshan models.',
      },
      {
        question: 'Do you calibrate Changan ADAS radar or 360-degree camera systems?',
        answer: 'No. HyperTune Garage performs general OBD warning-code scanning, steering and suspension repairs, and computerized wheel alignment, which does not calibrate ADAS radar or camera sensors. Specialist ADAS calibration requires an equipped provider.',
      },
      {
        question: 'How often should the wet dual-clutch transmission fluid be changed on an Oshan X7?',
        answer: 'We recommend changing wet DCT oil around every 40,000 km to help prevent clutch debris from contaminating the hydraulic valve body in summer stop-and-go driving.',
      },
    ],
    seo: {
      title: 'Changan Specialist Workshop Islamabad | HyperTune Garage',
      description: 'Independent Changan workshop in Islamabad & Rawalpindi. Changan diagnostics, Oshan X7 Blue Core turbo service, Alsvin DCT transmission repairs & Karvaan maintenance.',
      keywords: ['changan repair islamabad', 'changan specialist rawalpindi', 'oshan x7 service', 'changan alsvin dct repair', 'changan deepal s07', 'changan workshop police foundation'],
    },
  },
  {
    id: 'haval-specialist',
    slug: 'haval-service-islamabad',
    name: 'Haval & Great Wall Motors Specialist Islamabad',
    tagline: 'GWM / Haval Diagnostics, H6 1.5T / 2.0T / HEV Hybrid Care & Jolion Dual-Clutch Servicing',
    logoBadge: 'Haval Specialist',
    heroImage: images.brandHavalService,
    overview: 'HyperTune Garage is an independent workshop in Sector O-9, Islamabad serving Haval and Great Wall Motors (GWM) SUV owners across Islamabad and Rawalpindi. Equipped with multi-brand computerized diagnostic scanners, our technicians perform mechanical, electrical, and routine maintenance services for Haval H6 (1.5T Petrol, 2.0T AWD, and 1.5T HEV Hybrid), Haval Jolion, GWM Tank 500, and Ora 03 EV—handling general OBD fault-code scanning, 7-speed wet DCT transmission servicing, computerized wheel alignment, and PPF installation.',
    modelsCovered: [
      'Haval H6 (1.5L Turbo Petrol, 2.0L Turbo AWD 7-Speed DCT)',
      'Haval H6 HEV (1.5L Turbo Hybrid Dedicated Hybrid Transmission DHT)',
      'Haval Jolion (1.5L Turbo Petrol & Jolion HEV Hybrid)',
      'GWM Tank 500 (3.0L Twin-Turbo V6 HEV Luxury Off-Roader)',
      'GWM Ora 03 / Good Cat (100% Electric EV)',
      'GWM Poer Pick-up Truck (2.0L Diesel / Petrol 4x4)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & OBD Telemetry Scanner',
    commonIssuesAndFixes: [
      {
        issue: 'Haval H6 HEV Warning Lights & Powertrain Drivability Codes',
        solution: 'General OBD fault-code scanning, petrol engine and fluid inspection, and 12V battery checks; high-voltage battery balancing, cooling-loop bleeding, or specialist DHT hybrid-drive repair requires a qualified hybrid specialist.',
      },
      {
        issue: 'Haval Jolion / H6 7-Speed Wet DCT Gear Shudder During City Traffic',
        solution: 'DCT fluid change with GWM-spec low-viscosity transmission oil and supported DCT clutch adaptation checks.',
      },
      {
        issue: 'Haval H6 Steering Pull, Sensor Warning Lights & Wheel Misalignment',
        solution: 'General OBD fault-code scanning, steering linkage and bushing inspection, and computerized four-wheel alignment (specialist ADAS radar and camera calibration is not offered).',
      },
      {
        issue: 'Brake Squeal & Heavy Dust on Haval H6 AWD Rotors',
        solution: 'Brake pad and rotor inspection and replacement, and caliper slider lubrication.',
      },
    ],
    specializedServices: [
      'Haval GWM Computer Scans & General OBD Telemetry',
      'H6 HEV Engine, Brake, Suspension & Routine Hybrid-Model Maintenance',
      '7-Speed Wet Dual-Clutch (DCT) Fluid Flush & Supported Adaptation Checks',
      '2.0L AWD Electronic Transfer Case & Differential Service',
      'Brake Overhauls & Computerized Wheel Alignment',
      'GWM Tank 500 Off-Road Suspension & 4x4 Maintenance',
      'TPU Paint Protection Film (PPF) for Haval H6 & Jolion',
    ],
    pricingRange: 'PKR 4,500 - PKR 165,000',
    faqs: [
      {
        question: 'Can you service Haval H6 1.5T and 2.0T 7-speed dual-clutch gearboxes in Islamabad?',
        answer: 'Yes. We service the Great Wall Motor (GWM) 7DCT wet dual-clutch transmission used in Haval H6 and Jolion, executing fluid exchanges and supported clutch adaptation checks.',
      },
      {
        question: 'Do you service Haval H6 HEV and Jolion Hybrid battery systems?',
        answer: 'No. HyperTune Garage does not inspect, test, repair, or service high-voltage hybrid battery packs, hybrid cooling loops, or DHT electric-drive units. On Haval H6 HEV and Jolion Hybrid models, we provide general OBD fault-code scanning, 12V auxiliary battery checks, petrol-engine maintenance, brake, suspension, and AC servicing, while high-voltage battery or hybrid-drive work requires a qualified specialist.',
      },
      {
        question: 'Can you scan Haval warning lights or perform ADAS radar and camera calibration?',
        answer: 'We perform general OBD fault-code scanning to read stored warning codes alongside steering, suspension, and computerized wheel alignment checks. HyperTune Garage does not perform ADAS radar, lane-camera, blind-spot, or 360-camera calibration, which requires specialist dealer or ADAS equipment.',
      },
      {
        question: 'How do you troubleshoot Haval infotainment screen freezing and instrument cluster lag?',
        answer: 'We run general OBD fault-code scans, check battery voltage and charging stability, and trace power and ground wiring faults; infotainment firmware updates require an authorized dealer or specialist.',
      },
      {
        question: 'What synthetic engine oil and maintenance schedule does HyperTune use for Haval engines?',
        answer: 'We use API SP / ACEA C2/C5 0W-20 and 5W-30 fully synthetic lubricants matched to GWM direct-injection turbo engines.',
      },
      {
        question: 'Do you source GWM Haval brake pads, air filters, and cooling components?',
        answer: 'Yes. We source Haval-spec consumables including brake pads, oil filters, spark plugs, and coolant hoses for scheduled servicing and repairs.',
      },
    ],
    seo: {
      title: 'Haval & Great Wall Motors Specialist Islamabad | HyperTune Garage',
      description: 'Independent Haval specialist workshop in Islamabad & Rawalpindi. Computerized Haval diagnostics, H6 & Jolion mechanical care, H6 2.0T AWD service, DCT maintenance & PPF film protection.',
      keywords: ['haval repair islamabad', 'haval specialist rawalpindi', 'haval h6 hev service', 'haval jolion maintenance', 'gwm workshop islamabad', 'haval ppf islamabad'],
    },
  },
  {
    id: 'mg-specialist',
    slug: 'mg-repair-islamabad',
    name: 'MG Mechanical & Diagnostic Specialist Workshop Islamabad',
    tagline: 'Computerized MG Diagnostics, MG HS 1.5T / Trophy, MG ZS EV & MG 4 / MG 5 Servicing',
    logoBadge: 'MG Specialist',
    heroImage: images.brandMgService,
    overview: 'HyperTune Garage is an independent MG (Morris Garages) repair and maintenance workshop in Sector O-9, Islamabad serving Islamabad and Rawalpindi. Equipped with multi-brand computerized diagnostic scanners, our technicians maintain MG HS (1.5T Turbo, 2.0T Trophy AWD, and PHEV Plug-in Hybrid), MG ZS, MG ZS EV, MG 4 Electric, and MG 5—handling dual-clutch transmission fluid servicing and supported checks, turbo wastegate checks, general OBD fault-code scanning, brakes, suspension, and routine vehicle care.',
    modelsCovered: [
      'MG HS (1.5L Turbo Petrol, 2.0L Turbo Trophy AWD)',
      'MG HS PHEV (Plug-in Hybrid 10-Speed EDU Transmission)',
      'MG ZS (1.5L VTi-Tech Petrol 4-Speed Auto / CVT)',
      'MG ZS EV (100% Electric SUV — Chassis, Brakes, AC & OBD Scans)',
      'MG 4 EV & MG 5 EV (Pure Electric Hatchback / Sedan)',
      'MG GT (1.5T Fastback Sedan with 7-Speed Wet DCT)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & OBD Fault-Code Scanning',
    commonIssuesAndFixes: [
      {
        issue: 'MG HS 7-Speed DCT Gearbox Clunking & Hesitation in 1st/2nd Gear',
        solution: 'Supported adaptation checks, DCT hydraulic fluid flush with low-friction oil, and road-load shift checks.',
      },
      {
        issue: 'MG HS 1.5T Turbo Boost Drop & Check Engine Light (P0299)',
        solution: 'Electronic turbo wastegate solenoid diagnosis, intercooler boost hose pressure leak test, and direct injector cleaning.',
      },
      {
        issue: 'MG ZS EV / HS PHEV Warning Lights & Drivetrain Alerts',
        solution: 'General OBD fault-code scanning, 12V auxiliary battery testing, and mechanical/cooling system checks; high-voltage battery isolation testing, inverter cooling flushes, or battery pack repair requires a qualified EV specialist.',
      },
      {
        issue: 'Electronic Power Steering Stiffness, Pulling & Warning Lights',
        solution: 'General OBD fault-code scanning, steering rack and tie-rod inspection, and computerized wheel alignment (ADAS front windscreen camera calibration is not offered).',
      },
    ],
    specializedServices: [
      'Computerized MG Health Scans & Live Sensor Telemetry',
      'MG HS 7-Speed Dual-Clutch (DCT) Fluid & Mechanical Service',
      'MG ZS EV & MG 4 Brakes, Suspension, AC & General OBD Scans',
      'MG HS PHEV Engine, Cooling, Brake & General OBD Maintenance',
      'Brake Pad & Disc Replacement & ABS Warning-Light Diagnostics',
      'Suspension Strut & Control Arm Bushing Overhaul',
      'TPU Paint Protection Film (PPF) for MG HS & MG GT',
    ],
    pricingRange: 'PKR 4,000 - PKR 160,000',
    faqs: [
      {
        question: 'How do you fix DCT transmission lag and jerky acceleration on MG HS in Islamabad?',
        answer: 'MG HS dual-clutch hesitation is addressed by inspecting clutch clearance values, flushing transmission/actuator fluid, and running supported adaptation checks.',
      },
      {
        question: 'Can you service MG ZS EV and MG4 electric vehicle high-voltage batteries?',
        answer: 'No. HyperTune Garage does not perform high-voltage EV battery diagnostics, state-of-health (SOH) testing, insulation resistance checks, or battery pack repair. For MG EV and PHEV owners, we provide general OBD fault-code scanning, 12V battery checks, brake, suspension, wheel alignment, AC, and PPF services, while high-voltage battery or electric-drive work requires a qualified EV specialist.',
      },
      {
        question: 'Why does the MG HS 1.5T engine run hot in summer and how do you resolve it?',
        answer: 'High under-hood temperatures can expose air pockets in the cooling circuit, thermostat issues, or weak radiator fans. We perform cooling circuit vacuum bleeding and radiator fan operation checks.',
      },
      {
        question: 'How do you repair MG electric tailgate actuator and panoramic sunroof squeaks?',
        answer: 'We clean and lubricate panoramic sunroof sliding tracks and replace failing electric tailgate spindle struts to restore smooth motorized operation.',
      },
      {
        question: 'How do you run computerized MG diagnostic scans?',
        answer: 'We use multi-brand computerized diagnostic scanners to read fault codes, run module tests, and perform supported adaptation checks across MG HS, ZS, and GT models.',
      },
      {
        question: 'Can you supply MG-spec spark plugs, ignition coils, and brake pads?',
        answer: 'Yes. We source MG-spec parts including iridium spark plugs, ignition coils, filters, and brake pads matched to your vehicle estimate.',
      },
    ],
    seo: {
      title: 'MG Repair & Service Islamabad | HyperTune Garage',
      description: 'Independent MG workshop in Islamabad & Rawalpindi. Computerized MG diagnostics, MG HS turbo care, MG ZS EV mechanical & 12V electrical checks, DCT servicing & PPF.',
      keywords: ['mg repair islamabad', 'mg specialist rawalpindi', 'mg hs service', 'mg zs ev maintenance', 'mg gt repair', 'mg diagnostic'],
    },
  },
  {
    id: 'byd-specialist',
    slug: 'byd-ev-service-islamabad',
    name: 'BYD Mechanical, Diagnostic & PPF Care Islamabad',
    tagline: 'Computerized OBD Diagnostics, Brakes, Suspension, AC & PPF Care for Atto 3, Seal, Sealion & Song Plus',
    logoBadge: 'BYD Specialist',
    heroImage: images.brandBydService,
    overview: 'HyperTune Garage is an independent automotive workshop in Sector O-9, Islamabad supporting BYD (Build Your Dreams) owners across Islamabad and Rawalpindi. Equipped with multi-brand computerized OBD diagnostic scanners, we assist BYD Atto 3, BYD Seal, BYD Sealion 6, BYD Dolphin, and BYD Song Plus DM-i owners with general OBD fault-code scanning, 12V electrical checks, DM-i petrol-engine maintenance, AC servicing, suspension, brakes, computerized wheel alignment, and detailing/PPF—while high-voltage Blade Battery testing, repair, and thermal-management work require a qualified EV specialist.',
    modelsCovered: [
      'BYD Atto 3 (e-Platform 3.0 Blade Battery Crossover)',
      'BYD Seal (CTB Technology Performance Sedan 530HP Dual Motor AWD)',
      'BYD Sealion 6 & Song Plus (DM-i Super Hybrid Crossover)',
      'BYD Dolphin & Seagull (Compact Urban EV Series)',
      'BYD Han EV & Tang EV (Flagship Luxury Sedan & SUV)',
      'BYD Shark PHEV Pick-up Truck (DMO Super Hybrid Off-Roader)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized OBD Diagnostics & Fault-Code Scanning',
    commonIssuesAndFixes: [
      {
        issue: 'BYD EV & DM-i Warning Lights or Stored Fault Codes',
        solution: 'General OBD fault-code scanning and 12V auxiliary battery testing; high-voltage Blade Battery SOH testing, cell balancing, thermal-management balancing, or BMS programming requires a qualified BYD EV specialist.',
      },
      {
        issue: 'BYD DM-i Petrol Range-Extender Engine Tune-Up & Radiator Cooling Checks',
        solution: '1.5L Xiaoyun petrol engine periodic oil, filter, and spark plug maintenance alongside conventional radiator cooling checks (high-voltage EV cooling loops are excluded).',
      },
      {
        issue: 'BYD Steering Pull, Uneven Tyre Wear & Driver-Assist Warning Lights',
        solution: 'General OBD fault-code scanning, suspension and steering inspection, and computerized wheel alignment (specialist DiPilot ADAS radar and 360-camera calibration is not offered).',
      },
      {
        issue: 'Brake Squeal, Pad Wear & Conventional Braking Vibration',
        solution: 'Conventional brake pad and disc inspection, pad and rotor replacement, and brake fluid service.',
      },
    ],
    specializedServices: [
      'Computerized BYD General OBD Fault-Code Scanning',
      '12V Auxiliary Battery, Alternator & Auto-Electrical Fault Tracing',
      'DM-i Petrol Engine Periodic Oil, Filter & Tune-Up Maintenance',
      'Cabin AC Compressor, Refrigerant Recharge & Brake Servicing',
      'Electronic Suspension, Subframe Bushings & Computerized Wheel Alignment',
      'CAD Computer Pre-Cut TPU Paint Protection Film (PPF) for BYD Seal & Atto 3',
    ],
    pricingRange: 'PKR 4,500 - PKR 175,000',
    faqs: [
      {
        question: 'Can HyperTune Garage service BYD Atto 3, Seal, and Dolphin in Islamabad & Rawalpindi?',
        answer: 'We provide general OBD fault-code scanning, 12V electrical checks, DM-i petrol engine oil and filter maintenance, cabin AC servicing, brake and suspension repairs, computerized wheel alignment, and CAD pre-cut PPF for BYD owners. We do not perform high-voltage Blade Battery testing, EV drivetrain repair, or thermal-management servicing.',
      },
      {
        question: 'Do you inspect, test, or repair BYD Blade Battery packs?',
        answer: 'No. HyperTune Garage does not inspect, load-test, balance, rebuild, or repair BYD Blade Battery packs or LFP high-voltage cells, and does not certify battery State-of-Health (SOH). General OBD scanning can read stored trouble codes, while physical high-voltage battery testing or repair requires a qualified EV specialist.',
      },
      {
        question: 'Can you service BYD high-voltage EV coolant, thermal-management loops, or reduction gear oil?',
        answer: 'No. High-voltage battery thermal-management systems, low-conductivity EV coolant loops, and electric reduction gearboxes are outside our workshop service scope and should be handled by a qualified EV specialist. We handle cabin AC refrigerant servicing, conventional DM-i petrol engine cooling checks, brakes, suspension, and alignment.',
      },
      {
        question: 'How do you handle high-voltage insulation warnings and charging port faults on BYD EVs?',
        answer: 'HyperTune Garage can run a general OBD fault-code scan to read stored alerts and check the 12V auxiliary system, but we do not perform high-voltage insulation resistance testing, HV cable repair, contactor work, or GB/T and CCS2 charging-port repairs; those require a qualified EV specialist.',
      },
      {
        question: 'Can you scan BYD driver-assistance warning lights or calibrate DiPilot radar and cameras?',
        answer: 'We perform general OBD fault-code scanning to read stored warning codes alongside bumper fitment checks, suspension repairs, and computerized wheel alignment. HyperTune Garage does not perform DiPilot radar, 360-camera, or emergency-braking calibration, which requires specialist ADAS calibration equipment.',
      },
      {
        question: 'Do you install Paint Protection Film (PPF) on BYD electric vehicles?',
        answer: 'Yes. We offer pre-cut computerized CAD TPU PPF coverage for BYD Atto 3, Seal, and Dolphin panels to help shield paint from highway stone chips.',
      },
    ],
    seo: {
      title: 'BYD Service & Mechanical Care Islamabad | HyperTune',
      description: 'Independent BYD automotive care in Islamabad & Rawalpindi. General OBD fault scanning, DM-i petrol maintenance, brakes, suspension, AC & PPF for BYD Seal, Atto 3, Sealion & Song Plus.',
      keywords: ['byd repair islamabad', 'byd specialist rawalpindi', 'byd seal service', 'byd atto 3 maintenance', 'byd obd diagnostics', 'byd workshop islamabad'],
    },
  },
  {
    id: 'chery-specialist',
    slug: 'chery-repair-islamabad',
    name: 'Chery Specialist Workshop & Turbo Care Islamabad',
    tagline: 'Computerized Chery Diagnostics, Tiggo 4 Pro, Tiggo 8 Pro 1.6T / PHEV & Omoda 5 Servicing',
    logoBadge: 'Chery Specialist',
    heroImage: images.brandCheryService,
    overview: 'HyperTune Garage provides independent maintenance and diagnostic services for Chery and Omoda vehicles in Sector O-9, Islamabad serving Islamabad and Rawalpindi. Equipped with Chery-compatible diagnostic tools, our mechanics service Tiggo 4 Pro (1.5L Turbo CVT), Tiggo 8 Pro (1.6L TGDI 7-Speed DCT & 2.0T AWD), Tiggo 8 Pro e+ PHEV, and Omoda 5—handling ACTECO TGDI intake carbon cleaning, dual-clutch transmission adaptations, and suspension repairs.',
    modelsCovered: [
      'Chery Tiggo 8 Pro (1.6L TGDI Direct Injection 7-Speed Wet DCT 7-Seater)',
      'Chery Tiggo 8 Pro Max (2.0L TGDI AWD 250HP Flagship)',
      'Chery Tiggo 8 Pro e+ (Plug-in Hybrid DHT Powertrain)',
      'Chery Tiggo 4 Pro (1.5L Turbo CVT Compact SUV)',
      'Chery Omoda 5 / Omoda E5 (1.5T Turbo & 100% Electric Crossover)',
      'Chery Arrizo 6 Pro & Arrizo 8 Luxury Sedans',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & Hybrid Telemetry Interface',
    commonIssuesAndFixes: [
      {
        issue: 'Tiggo 8 Pro 7-Speed Wet DCT Gear Hunting & Hesitation at Red Lights',
        solution: 'TCU software adaptation, wet dual-clutch solenoid pressure test, and synthetic DCT transmission fluid replacement.',
      },
      {
        issue: '1.6L / 2.0L TGDI ACTECO Engine Carbon Crust on Intake Valves',
        solution: 'Intake valve carbon cleaning, high-pressure direct fuel injector cleaning, and iridium spark plugs.',
      },
      {
        issue: 'Chery Tiggo 4 Pro CVT Acceleration Drone & Whining Noise',
        solution: 'CVT fluid flush with approved high-shear fluid, internal magnet pan clean, and transmission line pressure reset.',
      },
      {
        issue: 'Electronic Parking Brake (EPB) / Hill Hold System Warning Light',
        solution: 'Rear caliper EPB motor calibration, brake rotor skimming, and ABS sensor harness inspection.',
      },
    ],
    specializedServices: [
      'Chery Computer Scans & ACTECO Engine Sensor Diagnostics',
      'Tiggo 8 Pro 7-Speed Wet DCT & Tiggo 4 Pro CVT Fluid Service',
      'ACTECO Direct Injection Turbo Engine Maintenance & De-coking',
      'Tiggo 8 Pro e+ PHEV Dedicated Hybrid Transmission (DHT) Servicing',
      'Brake Disc Skimming, Brake Pads & Computerized Wheel Alignment',
      'Car AC Climate Control Compressor Overhaul & Leak Testing',
      'TPU Paint Protection Film (PPF) for Tiggo 8 Pro & Omoda 5',
    ],
    pricingRange: 'PKR 3,500 - PKR 150,000',
    faqs: [
      {
        question: 'Can you service Chery Tiggo 4 Pro and Tiggo 8 Pro in Islamabad?',
        answer: 'Yes. We provide maintenance and repair for Chery Tiggo 4 Pro and Tiggo 8 Pro, including 1.5T, 1.6T, and 2.0T TGDI engine diagnostics, dual-clutch transmission flushes, and suspension work.',
      },
      {
        question: 'How do you maintain the 1.6T and 2.0T TGDI engines on Chery Tiggo models?',
        answer: 'We use API SP full synthetic oils to protect against turbo coking and timing chain wear, inspect intercooler charge piping, and service high-pressure direct injectors.',
      },
      {
        question: 'How often should the 7-speed wet dual-clutch transmission fluid be changed on Chery?',
        answer: 'We recommend replacing wet DCT transmission fluid and internal filter elements around every 40,000 km to help maintain smooth shifting and reduce clutch shudder.',
      },
      {
        question: 'Can you diagnose Chery electronic parking brake and auto-hold glitches?',
        answer: 'Yes. We test electronic parking brake (EPB) actuator caliper motors, inspect wheel speed sensors, and calibrate auto-hold thresholds using computer diagnostics.',
      },
      {
        question: 'Do you source oil filters and lubricants for Chery vehicles?',
        answer: 'Yes. We source Chery-spec replacement filters, spark plugs, brake pads, and approved synthetic lubricants at our Islamabad workshop.',
      },
      {
        question: 'Can you service Chery Tiggo dual-zone automatic climate control systems?',
        answer: 'Yes. We service Tiggo HVAC systems, repairing blend door actuators, leak-testing condensers, and recharging measured R134a refrigerant.',
      },
    ],
    seo: {
      title: 'Chery Specialist Workshop & Turbo Care Islamabad | HyperTune Garage',
      description: 'Independent Chery specialist in Islamabad & Rawalpindi. Computerized Chery diagnostics, Tiggo 8 Pro 1.6T DCT service, Tiggo 4 Pro CVT repairs & Omoda 5 maintenance.',
      keywords: ['chery repair islamabad', 'chery specialist rawalpindi', 'tiggo 8 pro service', 'tiggo 4 pro maintenance', 'omoda 5 repair', 'chery workshop police foundation'],
    },
  },
  {
    id: 'isuzu-specialist',
    slug: 'isuzu-dmax-repair-islamabad',
    name: 'Isuzu D-Max & Commercial 4x4 Specialist Islamabad',
    tagline: 'Computerized Isuzu Diagnostics, D-Max 3.0L / 1.9L Ddi BluePower, V-Cross & NPR Fleet Care',
    logoBadge: 'Isuzu Specialist',
    heroImage: images.brandIsuzuService,
    overview: 'HyperTune Garage is an independent diesel and 4x4 workshop in Sector O-9, Islamabad serving Isuzu owners across Islamabad and Rawalpindi. Utilizing multi-brand computerized diagnostic scanners, our diesel mechanics service Isuzu D-Max (V-Cross 3.0L 4JJ1/4JJ3, Hi-Spark 2.5L, and 1.9L Ddi BluePower), Isuzu MU-X, and Isuzu N-Series/NPR commercial fleets—handling 4JJ1/4JJ3 common rail diesel servicing, turbocharger repairs, 4x4 transmission servicing, leaf spring suspension work, and PPF.',
    modelsCovered: [
      'Isuzu D-Max V-Cross (3.0L 4JJ1-TCX & 4JJ3-TCX 4x4 AT/MT)',
      'Isuzu D-Max Hi-Lander & Hi-Spark (2.5L 4JK1-TC & 1.9L RZ4E-TC BluePower)',
      'Isuzu MU-X 7-Seater 4x4 SUV',
      'Isuzu N-Series / NPR / NQR Commercial Trucks (4HG1, 4HK1 Diesel Engines)',
      'Isuzu Trooper & Bighorn 4x4 (Classic Series)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & Diesel Common Rail Testing',
    commonIssuesAndFixes: [
      {
        issue: '4JJ1 / 4JJ3 Engine Black Smoke & Loss of Boost on Highway Climb',
        solution: 'Variable geometry turbocharger (VGT) vane cleaning, mechanical actuator inspection, and common rail diesel injector servicing.',
      },
      {
        issue: 'D-Max 4x4 Electronic Shift-on-the-Fly Selector Flashing',
        solution: 'Transfer case shift actuator solenoid testing, wiring harness repair, and front differential vacuum actuator service.',
      },
      {
        issue: 'Heavy Leaf Spring Rattle & Rough Ride on Rawalpindi-Islamabad Terrain',
        solution: 'Shackle bushing replacement, greaseable shackle pins, and heavy-duty shock absorber replacement.',
      },
      {
        issue: 'Aisin 6-Speed Automatic Transmission Shudder Under Heavy Load',
        solution: 'Transmission fluid flush with Isuzu-spec ATF, valve body solenoid clean, and transmission pan filter renewal.',
      },
    ],
    specializedServices: [
      'Computerized Isuzu Fault Scans & Common-Rail Diagnostics',
      '4JJ1 / 4JJ3 / RZ4E Turbo Diesel Engine Overhauls to Manufacturer Tolerances',
      'Common Rail Injector & High-Pressure Fuel Pump Inspection & Servicing',
      'Aisin Automatic & 6-Speed Manual 4x4 Transmission & Transfer Case Service',
      'Off-Road Suspension, Leaf Springs & Computerized Wheel Alignment',
      'Brake Master Cylinder & Commercial Brake Drum / Disc Overhauls',
      'TPU Paint Protection Film (PPF) for Isuzu D-Max V-Cross',
    ],
    pricingRange: 'PKR 4,000 - PKR 220,000',
    faqs: [
      {
        question: 'Can you service Isuzu D-Max 3.0L and 1.9L BluePower turbo diesel engines in Islamabad?',
        answer: 'Yes. We service Isuzu 4JJ1, 4JJ3 3.0L, and RZ4E 1.9L D-Max diesel engines, handling common-rail injection pumps, turbochargers, and valve train repairs.',
      },
      {
        question: 'How do you clean choked Isuzu D-Max DPF filters and EGR valves?',
        answer: 'We inspect soot loading via computerized diagnostics and carefully clean carbon-choked EGR coolers and serviceable DPFs without damaging catalyst substrates (specialist forced DPF regeneration and ECU injector coding are not offered).',
      },
      {
        question: 'How do you service Isuzu 4x4 Terrain Command shift-on-the-fly transfer cases?',
        answer: 'We service electronic 4WD shift actuators, repair transfer case components, replace output shaft seals, and refill with synthetic gear lubricants.',
      },
      {
        question: 'How often should diesel fuel filters and water separators be replaced on D-Max?',
        answer: 'Given local diesel fuel quality, fuel filters and water separators should be drained at routine checks and replaced on schedule to help protect high-pressure fuel injectors.',
      },
      {
        question: 'Can you overhaul Isuzu heavy-duty leaf spring and independent front suspensions?',
        answer: 'Yes. We replace worn leaf spring bushings, shackle pins, front control arm ball joints, and shock absorbers.',
      },
      {
        question: 'What engine oil spec is required for Isuzu common-rail diesel engines in Pakistan?',
        answer: 'We use API CK-4 / CJ-4 15W-40 and 5W-40 heavy-duty synthetic diesel motor oils formulated to control soot dispersion and resist thermal oxidation.',
      },
    ],
    seo: {
      title: 'Isuzu D-Max & Commercial 4x4 Specialist Islamabad | HyperTune Garage',
      description: 'Independent Isuzu workshop in Islamabad & Rawalpindi. Computerized Isuzu diagnostics, D-Max V-Cross 3.0L turbo diesel repair, 4JJ1/4JJ3 engine rebuilds & 4x4 transmission servicing.',
      keywords: ['isuzu repair islamabad', 'isuzu dmax specialist rawalpindi', 'isuzu diagnostic', 'isuzu 4jj1 engine overhaul', 'isuzu dmax v-cross maintenance', 'isuzu workshop police foundation'],
    },
  },
  {
    id: 'faw-specialist',
    slug: 'faw-repair-islamabad',
    name: 'FAW Specialist Repair & Fleet Maintenance Islamabad',
    tagline: 'FAW Diagnostic System, V2 1.3L VCT-i, Carrier, X-PV & Commercial Truck Care',
    logoBadge: 'FAW Specialist',
    heroImage: images.brandFawService,
    overview: 'HyperTune Garage is an independent specialist workshop in Sector O-9, Islamabad for FAW passenger vehicles and light commercial fleets across Islamabad and Rawalpindi. Equipped with FAW computerized diagnostic scanners and experienced technicians, we service FAW V2 (1.3L VCT-i), FAW X-PV, FAW Carrier, and FAW commercial trucks—covering engine rebuilds, gearbox repairs, cooling system overhauls, and suspension work.',
    modelsCovered: [
      'FAW V2 (1.3L 16-Valve VCT-i Petrol Hatchback)',
      'FAW X-PV & X-PV Dual AC (1.0L Family Van)',
      'FAW Carrier 1.0L Mini Pick-up Truck',
      'FAW Sirius S80 (1.5L 7-Seater MPV)',
      'FAW J5P / J6 Heavy Prime Movers & Dump Trucks',
    ],
    diagnosticSoftware: 'FAW Diagnostic Scanner & OBD-II Multiplexer',
    commonIssuesAndFixes: [
      {
        issue: 'FAW V2 Engine Idle Hunting, RPM Fluctuations & Low Mileage',
        solution: 'Throttle body carbon clean, idle air control (IAC) valve testing, oxygen sensor diagnostic, and spark plug replacement.',
      },
      {
        issue: 'FAW X-PV / Carrier Overheating in Summer Traffic',
        solution: 'Radiator descaling and flushing, water pump replacement, electric cooling fan relay testing, and coolant flush.',
      },
      {
        issue: 'Gear Grinding & Hard Shifting into 1st / Reverse on FAW V2',
        solution: 'Clutch release bearing replacement, clutch pressure plate renewal, and transmission gear oil service.',
      },
      {
        issue: 'Front Suspension Squeaks & Steering Wobble on Islamabad Highway',
        solution: 'Control arm bushing renewal, tie rod end replacement, and computerized wheel alignment.',
      },
    ],
    specializedServices: [
      'FAW Computer Diagnostic Health Scans & Sensor Reset',
      'FAW V2 1.3L VCT-i Engine Overhauls & Servicing',
      'Manual Transmission Gearbox Rebuilding & Clutch Pack Replacement',
      'Cooling System Radiator Flush & Coolant Upgrade',
      'Suspension, Steering Rack & Bushing Refresh',
      'Car AC Repair & Refrigerant Recharge',
      'Commercial Fleet Periodic Preventive Maintenance',
    ],
    pricingRange: 'PKR 2,500 - PKR 65,000',
    faqs: [
      {
        question: 'Can you service FAW V2 1.3L engines and manual transmissions in Islamabad?',
        answer: 'Yes. We provide mechanical and electrical servicing for FAW V2 hatchbacks, including 1.3L 4-cylinder engine servicing, clutch plate replacement, and gearbox overhauls.',
      },
      {
        question: 'How do you fix FAW Carrier and X-PV commercial van overheating in summer?',
        answer: 'Summer overheating in under-seat engines is addressed by flushing mineral scale from the cooling system, replacing stuck thermostats, servicing radiators, and checking electric fan relays.',
      },
      {
        question: 'Where do you source FAW spare parts and suspension components?',
        answer: 'We source FAW-spec replacement parts including suspension tie rods, ball joints, brake rotors, brake master cylinders, and engine mountings.',
      },
      {
        question: 'How do you troubleshoot FAW electronic fuel injection and throttle body idling?',
        answer: 'We clean electronic throttle bodies, test manifold absolute pressure (MAP) sensors, and check idle air control operation to restore steady idling.',
      },
      {
        question: 'Can you repair FAW air conditioning compressor leaks and weak cooling?',
        answer: 'Yes. We test AC compressor pressures, inspect front and rear evaporator cooling coils for leaks, and recharge with measured R134a refrigerant.',
      },
      {
        question: 'What maintenance schedule does HyperTune recommend for FAW vehicles?',
        answer: 'We follow vehicle-specific intervals—typically oil and filter changes every 5,000 km, gear oil and brake fluid checks every 20,000 km, and regular suspension inspection.',
      },
    ],
    seo: {
      title: 'FAW Specialist Repair & Fleet Maintenance Islamabad | HyperTune Garage',
      description: 'Independent FAW workshop in Islamabad & Rawalpindi. FAW V2 1.3L repairs, X-PV cooling overhauls, Carrier fleet servicing & manual transmission rebuilds.',
      keywords: ['faw repair islamabad', 'faw v2 specialist rawalpindi', 'faw xpv service', 'faw carrier maintenance', 'faw workshop police foundation'],
    },
  },
  {
    id: 'daihatsu-specialist',
    slug: 'daihatsu-service-islamabad',
    name: 'Daihatsu Japanese Kei Car Specialist Islamabad',
    tagline: 'Multi-Brand Computerized Diagnostics, Mira, Move, Cast, Hijet, Coure & Terios 4x4 Care',
    logoBadge: 'Daihatsu Specialist',
    heroImage: images.brandDaihatsuService,
    overview: 'HyperTune Garage is an independent specialist workshop in Sector O-9, Islamabad for Daihatsu Japanese imported kei cars and domestic classics serving Islamabad and Rawalpindi. Equipped with computerized diagnostic scanners, our mechanics service Mira (ES & Custom), Move (Custom Turbo), Cast, Tanto, Hijet, Coure, and Terios 4x4—handling Eco-Idle start-stop battery glitches, CVT servicing, KF-VE/KF-DET engine rebuilds, and suspension work.',
    modelsCovered: [
      'Daihatsu Mira (ES, Custom, Gino, Cocoa 660cc KF-VE Engine)',
      'Daihatsu Move & Move Custom (660cc KF-DET Turbo & Eco-Idle)',
      'Daihatsu Cast (Style, Activa, Sport 660cc Turbo)',
      'Daihatsu Tanto & Tanto Custom (Slide Door Kei Van)',
      'Daihatsu Hijet (S321V / S331V Cargo Van & 4x4 Mini Truck)',
      'Daihatsu Coure (850cc Classic PKDM)',
      'Daihatsu Terios & Terios Kid (4x4 Mini SUV)',
      'Daihatsu Rocky & Taft (1.0L Turbo / 1.2L New Generation)',
    ],
    diagnosticSoftware: 'Computerized Multi-Brand Diagnostic Scanners & Global OBD-II CAN Interface',
    commonIssuesAndFixes: [
      {
        issue: 'Eco-Idle Flashing Orange & Stop-Start System Inoperative (Mira / Move)',
        solution: 'Eco-Idle secondary 12V EFB battery health check, charging-circuit inspection, and EFB battery replacement.',
      },
      {
        issue: 'CVT Transmission Drone, Whining & Hesitation on Incline',
        solution: 'CVT fluid flush with Daihatsu-spec Amix CVT Fluid-DC, pan magnet cleaning, strainer replacement, and supported CVT adaptation.',
      },
      {
        issue: 'KF-VE / KF-DET 660cc Engine Oil Burning & Rattle on Acceleration',
        solution: 'Piston ring cleaning, valve stem seal replacement, PCV valve renewal, and synthetic 0W-20/5W-30 oil service.',
      },
      {
        issue: 'Suspension Knocking & Strut Mount Squeaks on Rawalpindi Roads',
        solution: 'Front strut mount replacement, lower arm bush renewal, stabilizer bar link replacement, and computerized wheel alignment.',
      },
    ],
    specializedServices: [
      'Full-System Computerized Diagnostics & Eco-Idle Battery Checks',
      'KF-VE & KF-DET 660cc 3-Cylinder Engine Overhauls & Timing Chain Service',
      'Daihatsu Amix CVT Fluid Servicing & Supported CVT Checks',
      'Japanese Imported Car AC Overhaul & Cabin Cooling Service',
      'Suspension, Steering Rack & Bushing Overhaul',
      'Brake Pad & Disc Replacement & ABS Checks',
      'Ceramic Coating & Paint Protection Film (PPF) for Daihatsu Rocky & Mira',
    ],
    pricingRange: 'PKR 2,500 - PKR 75,000',
    faqs: [
      {
        question: 'Can you service Japanese imported Daihatsu Mira, Move, Cast, and Taft in Islamabad?',
        answer: 'Yes. We service imported Japanese 660cc Daihatsu models, handling KF-VE naturally aspirated and KF-DET turbocharged engines, Eco-Idle circuits, and CVTs.',
      },
      {
        question: 'How do you diagnose and repair Daihatsu KF engine oil consumption?',
        answer: 'Daihatsu 660cc engines can develop stuck piston oil control rings when run on mineral oils or extended intervals. We inspect cylinder compression, service piston rings and valve stem oil seals where required, and use 0W-20 API SP synthetic oils.',
      },
      {
        question: 'How often should CVT transmission fluid be replaced on Daihatsu 660cc cars?',
        answer: 'Because of small CVT fluid capacity and urban heat, we recommend servicing Daihatsu CVT fluid around every 25,000 to 30,000 km with Daihatsu-spec CVT Fluid-DC.',
      },
      {
        question: 'Does HyperTune Garage calibrate Daihatsu Smart Assist stereo forward-camera systems?',
        answer: 'No. We provide general OBD warning-code scanning, steering and suspension repairs, and computerized wheel alignment (which does not calibrate ADAS cameras). Specialist Smart Assist stereo forward-camera calibration is not offered.',
      },
      {
        question: 'How do you repair Daihatsu front lower control arm and engine mount vibrations?',
        answer: 'Excessive idle vibration is often caused by collapsed hydraulic right-hand engine mounts. We inspect and replace worn engine mounts and control arm bushings.',
      },
      {
        question: 'Do you stock Daihatsu spark plugs, air filters, and brake shoes?',
        answer: 'Yes. We source Daihatsu-spec filters, NGK iridium spark plugs, and brake friction components for routine service and repairs.',
      },
    ],
    seo: {
      title: 'Daihatsu Japanese Kei Car Specialist Islamabad | HyperTune Garage',
      description: 'Independent Daihatsu workshop in Islamabad & Rawalpindi. Computerized diagnostics, Mira Eco-Idle checks, Move Turbo repairs, CVT fluid flush & Hijet maintenance.',
      keywords: ['daihatsu repair islamabad', 'daihatsu specialist rawalpindi', 'mira eco idle fix', 'daihatsu move turbo maintenance', 'daihatsu cvt service', 'daihatsu workshop police foundation'],
    },
  },
  {
    id: 'nissan-specialist',
    slug: 'nissan-repair-islamabad',
    name: 'Nissan Specialist Workshop & Xtronic CVT Care Islamabad',
    tagline: 'Computerized Diagnostics, Xtronic CVT Overhaul, Note e-Power, X-Trail, Juke & Patrol V8',
    logoBadge: 'Nissan Specialist',
    heroImage: images.brandNissanService,
    overview: 'HyperTune Garage is an independent Nissan workshop in Sector O-9, Islamabad serving Islamabad and Rawalpindi. Equipped with computerized diagnostic software, our technicians service Nissan Note e-Power, X-Trail (T31/T32/T33 Hybrid), Dayz/Roox, Juke (1.6T Turbo), Sunny, Kicks, Navara, and Patrol Y62 V8—handling Xtronic CVT servicing, e-Power petrol range-extender engine maintenance and general OBD scans, V8 engine repairs, and direct injection carbon cleaning.',
    modelsCovered: [
      'Nissan Note e-Power (HE12 / E13 1.2L Range-Extender Series Hybrid)',
      'Nissan X-Trail (T31, T32, T33 e-Power Hybrid & 2.0L/2.5L AWD)',
      'Nissan Dayz & Roox (660cc BR06 / 3B20 Engine JDM Kei Car)',
      'Nissan Juke (1.5L HR15DE & 1.6L MR16DDT Turbo DIG-T)',
      'Nissan Sunny & Latio (1.3L, 1.5L & 1.6L Sedans)',
      'Nissan Patrol (Y61 TB48 & Y62 VK56VD 5.6L V8 Luxury 4x4)',
      'Nissan Navara & NP300 (2.3L / 2.5L YD25 Turbo Diesel 4x4)',
      'Nissan GT-R R35 (VR38DETT Performance Care & GR6 Gearbox)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics, CAN Bus Interfaces & OBD Fault-Code Scanning',
    commonIssuesAndFixes: [
      {
        issue: 'Nissan Xtronic CVT Judder, RPM Slipping & Overheating in Hot Weather',
        solution: 'CVT fluid flush using Nissan-spec NS-2 / NS-3 fluid, transmission oil cooler check, stepper motor inspection, and supported CVT adaptation checks.',
      },
      {
        issue: 'Nissan Note e-Power Warning Lights & Range-Extender Engine Servicing',
        solution: 'HR12DE petrol range-extender engine oil, filter, spark plug, and radiator checks, 12V auxiliary battery testing, and general OBD fault-code scanning; high-voltage battery or inverter repair requires a qualified hybrid specialist.',
      },
      {
        issue: 'MR16DDT / HR15DE Engine Carbon Clog on Valves & Cold Misfire',
        solution: 'Intake valve carbon cleaning, direct fuel injector cleaning, and iridium spark plug renewal.',
      },
      {
        issue: 'Patrol Y62 V8 Suspension Knock, Sway & Steering Drift',
        solution: 'Undercarriage suspension bushing, control-arm, and shock absorber inspection, general OBD fault scanning, and computerized wheel alignment (specialist HBMC hydraulic servicing is not offered).',
      },
    ],
    specializedServices: [
      'Full-System Computerized Diagnostics & Live Telemetry Logging',
      'Nissan Xtronic CVT Transmission Overhaul, Valve Body Repair & NS-3 Fluid Service',
      'Nissan Note & X-Trail e-Power Petrol Range-Extender & General OBD Care',
      'Patrol Y62 VK56 5.6L V8 Engine Servicing & Timing Chain Overhauls',
      'Electronic Power Steering, Suspension Bushings & Computerized Wheel Alignment',
      'Brake Pad & Rotor Replacement & ABS Fault Scanning',
      'TPU Paint Protection Film (PPF) for Nissan Patrol & Note e-Power',
    ],
    pricingRange: 'PKR 3,500 - PKR 250,000',
    faqs: [
      {
        question: 'How do you prevent and repair Nissan X-Trail, Juke, and Note CVT transmission shudder?',
        answer: 'Nissan Xtronic CVTs can suffer from valve body sticking or belt wear when fluid degrades. We replace internal paper and pan filters, flush Nissan-spec NS-3 fluid, and run supported CVT adaptation checks.',
      },
      {
        question: 'Do you service Nissan Note e-Power series hybrid generators and inverters in Islamabad?',
        answer: 'On Nissan e-Power models, HyperTune Garage services the HR12DE petrol range-extender engine, radiator cooling, brakes, suspension, 12V auxiliary battery, and general OBD fault-code scanning. We do not inspect, test, or repair high-voltage traction batteries, inverters, or inverter cooling circuits, which require a qualified hybrid specialist.',
      },
      {
        question: 'Do you offer computerized diagnostic scanning and active testing for Nissan vehicles?',
        answer: 'Yes. We use multi-brand computerized diagnostic software with compatible interfaces to read BCM fault codes, run supported CVT adaptation checks, and verify engine idle data.',
      },
      {
        question: 'How often should Nissan NS-2 / NS-3 CVT fluid be changed in Pakistan?',
        answer: 'In hot summer traffic, Nissan CVT fluid is typically serviced every 35,000 to 40,000 km to help prevent overheating limp mode and internal pulley wear.',
      },
      {
        question: 'Can you service Nissan Patrol Y61 and Y62 V8 4x4 drivetrains and suspension?',
        answer: 'Yes. We service Nissan Patrol VK56VD 5.6L V8 engines, conventional suspension bushings, shocks, and steering linkages, and 4WD transfer case and differential fluids. Specialist HBMC hydraulic pressure balancing and accumulator recharging are not offered.',
      },
      {
        question: 'How do you resolve Nissan rough idling, intake, and airflow sensor faults?',
        answer: 'We run computerized OBD and live sensor diagnostics, inspect intake vacuum leaks and mass airflow sensor signals, and clean throttle components and fuel injectors to address rough idling.',
      },
    ],
    seo: {
      title: 'Nissan Specialist Workshop & Xtronic CVT Care Islamabad | HyperTune Garage',
      description: 'Independent Nissan workshop in Islamabad & Rawalpindi. Computerized diagnostics, Note e-Power petrol maintenance & OBD scans, Xtronic CVT repairs, X-Trail & Patrol V8 maintenance.',
      keywords: ['nissan repair islamabad', 'nissan specialist rawalpindi', 'nissan cvt repair', 'nissan note epower service', 'nissan patrol v8 workshop', 'nissan diagnostics islamabad'],
    },
  },
  {
    id: 'mitsubishi-specialist',
    slug: 'mitsubishi-repair-islamabad',
    name: 'Mitsubishi 4x4 & JDM Specialist Islamabad',
    tagline: 'Computerized Diagnostics, Pajero V6 / Turbo Diesel, Outlander PHEV, Lancer & Ek Wagon Care',
    logoBadge: 'Mitsubishi Specialist',
    heroImage: images.brandMitsubishiService,
    overview: 'HyperTune Garage is an independent Mitsubishi workshop in Sector O-9, Islamabad serving Islamabad and Rawalpindi. Equipped with computerized diagnostic scanners, our technicians maintain Pajero (3.0L/3.5L/3.8L V6 & 3.2L 4M41 Di-D), Outlander PHEV (Plug-in Hybrid), Lancer (1.3L/1.6L & Evolution), Mirage, Ek Wagon/Ek Custom, and Triton/L200—covering Super Select 4WD-II repairs, Outlander mechanical maintenance and general OBD fault-code scanning, and GDI intake valve cleaning.',
    modelsCovered: [
      'Mitsubishi Pajero (V60, V70, V80, V90 - 3.0L, 3.5L, 3.8L V6 & 3.2L Di-D Diesel)',
      'Mitsubishi Outlander & Outlander PHEV (Plug-in Hybrid Twin-Motor 4WD)',
      'Mitsubishi Lancer & Lancer Evolution (CS3, CY4, Evo 7/8/9/10 4B11T)',
      'Mitsubishi Ek Wagon, Ek Custom & Ek Space (660cc 3B20 / BR06 Engine)',
      'Mitsubishi Mirage & Attrage (1.0L & 1.2L 3A92 Engine CVT)',
      'Mitsubishi Triton / L200 (2.4L MIVEC 4N15 Turbo Diesel 4x4)',
      'Mitsubishi Galant & Eclipse Cross (1.5T MIVEC Turbo)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostic Software & Compatible VCI Interface',
    commonIssuesAndFixes: [
      {
        issue: 'Pajero Super Select 4WD-II Center Diff Lock Indicator Flashing',
        solution: 'Vacuum actuator switch replacement, 4WD transfer case solenoid harness repair, and front axle freewheel actuator service.',
      },
      {
        issue: 'Outlander PHEV "EV System Service Required" Warning',
        solution: 'General OBD fault-code scanning and 12V auxiliary battery testing alongside conventional mechanical and brake checks; high-voltage drive battery or PHEV hybrid-drive repair requires a qualified specialist.',
      },
      {
        issue: '3.2L 4M41 Di-D Turbo Diesel Black Smoke & Hard Cold Starting',
        solution: 'Common rail injector servicing, glow plug circuit overhaul, and fuel suction control valve (SCV) renewal.',
      },
      {
        issue: 'Ek Wagon / Mirage CVT Acceleration Shudder & Drone',
        solution: 'Transmission fluid flush with Mitsubishi-spec DiaQueen CVT Fluid J4, pan magnet cleaning, and supported CVT adaptation checks.',
      },
    ],
    specializedServices: [
      'Full-System Computerized Scans & Live Sensor Telemetry',
      'Pajero Super Select 4WD-II Transfer Case, Differential & Transmission Overhauls',
      'Outlander & Outlander PHEV Engine, Drivetrain & General OBD Care',
      '4M41 / 4N15 Diesel & 6G72 / 6G74 / 6G75 V6 Engine Rebuilding',
      'Suspension Shocks, Control Arms & Computerized Wheel Alignment',
      'Brake Master Cylinder, Brake Pads & ABS System Bleeding',
      'TPU Paint Protection Film (PPF) for Mitsubishi Pajero & Outlander',
    ],
    pricingRange: 'PKR 3,500 - PKR 220,000',
    faqs: [
      {
        question: 'Can you service Mitsubishi Pajero 3.2 DiD diesel and 3.8 V6 gasoline engines?',
        answer: 'Yes. We provide overhauls and tuning for Mitsubishi Pajero 4M41 3.2L common-rail diesel and 6G75 3.8L MIVEC V6 engines, including timing guides and fuel pumps.',
      },
      {
        question: 'How do you maintain Mitsubishi Super Select 4WD-II transfer cases and center differentials?',
        answer: 'We diagnose flashing transfer case indicator lights, replace vacuum actuator switches on the front differential, and flush GL-5 transfer case and differential fluids.',
      },
      {
        question: 'Do you service imported Mitsubishi Ek Wagon and Outlander PHEV hybrid systems?',
        answer: 'We service Japanese Ek Wagon 660cc CVTs as well as Outlander PHEV petrol engines, brakes, suspension, AC systems, 12V checks, and general OBD fault-code scanning. HyperTune Garage does not inspect, test, balance, or repair high-voltage PHEV drive batteries, electric drive motors, or hybrid cooling loops, which require a qualified specialist.',
      },
      {
        question: 'How do you fix Mitsubishi INVECS-III CVT transmission slippage and fluid overheating?',
        answer: 'We replace clogged CVT oil cooler filters, flush Mitsubishi-spec DiaQueen CVTF-J4 fluid, and inspect torque converter lockup solenoids.',
      },
      {
        question: 'Can you overhaul Mitsubishi front torsion bar and multi-link coil suspensions?',
        answer: 'Yes. We replace worn upper and lower control arm ball joints, stabilizer bar links, and shock absorbers to restore smooth handling.',
      },
      {
        question: 'Do you source Mitsubishi timing belts, tensioners, and water pumps?',
        answer: 'Yes. Timing belt kits installed on Pajero and Lancer models use Mitsubishi-spec parts alongside Japanese GMB/Aisin water pumps.',
      },
    ],
    seo: {
      title: 'Mitsubishi 4x4 & JDM Specialist Islamabad | HyperTune Garage',
      description: 'Independent Mitsubishi workshop in Islamabad & Rawalpindi. Computerized diagnostics, Pajero Super Select 4x4 repairs, Outlander mechanical care & Lancer maintenance.',
      keywords: ['mitsubishi repair islamabad', 'mitsubishi specialist rawalpindi', 'pajero 4x4 repair', 'outlander phev maintenance', 'mitsubishi diagnostics islamabad', 'mitsubishi workshop police foundation'],
    },
  },
  {
    id: 'mazda-specialist',
    slug: 'mazda-service-islamabad',
    name: 'Mazda SkyActiv Specialist Workshop Islamabad',
    tagline: 'Computerized Diagnostics, SkyActiv-G / SkyActiv-D Engine Care, Mazda 3, Mazda 6, CX-3 & CX-5',
    logoBadge: 'Mazda Specialist',
    heroImage: images.brandMazdaService,
    overview: 'HyperTune Garage is an independent specialist workshop in Sector O-9, Islamabad for Mazda SkyActiv vehicles serving Islamabad and Rawalpindi. Equipped with computerized diagnostic interfaces, our technicians service Mazda 3 (Axela), Mazda 6 (Atenza), CX-3, CX-5, CX-9, Demio (Mazda 2), and MX-5 Miata—covering SkyActiv-G intake valve carbon cleaning, 6-speed SkyActiv-Drive automatic servicing, conventional 12V battery checks, and computerized wheel alignment.',
    modelsCovered: [
      'Mazda 3 / Axela (1.5L, 2.0L, 2.5L SkyActiv-G & SkyActiv-X)',
      'Mazda 6 / Atenza (2.0L & 2.5L SkyActiv-G Sedan / Estate)',
      'Mazda CX-3 & CX-30 (1.5L & 2.0L SkyActiv-G Crossover)',
      'Mazda CX-5 (2.0L, 2.5L & 2.5L Turbo AWD)',
      'Mazda CX-9 (2.5L SkyActiv-G Turbo 7-Seater Luxury SUV)',
      'Mazda Demio / Mazda 2 (1.3L & 1.5L SkyActiv-G / SkyActiv-D)',
      'Mazda MX-5 Miata & RX-8 (Rotary & SkyActiv Sports Performance)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostic System & Compatible VCI Interface',
    commonIssuesAndFixes: [
      {
        issue: 'SkyActiv-G High-Compression Intake Valve Carbon Build-up & Hesitation',
        solution: 'Intake valve carbon cleaning, direct-injection fuel injector servicing, and spark plug replacement.',
      },
      {
        issue: 'i-Stop Warning & 12V Charging System Checks',
        solution: 'Conventional 12V battery health testing, alternator output inspection, and general OBD fault-code scanning (specialist i-ELOOP capacitor or DC-DC converter repair is not offered).',
      },
      {
        issue: 'SkyActiv-Drive 6-Speed Automatic Transmission Harsh 2nd to 3rd Shift',
        solution: 'Transmission fluid flush with Mazda-spec FZ fluid, and supported transmission adaptation checks.',
      },
      {
        issue: 'Front Lower Control Arm Bushing Cracking & Highway Vibration',
        solution: 'Hydraulic control arm bushing replacement, ball joint renewal, and computerized wheel alignment.',
      },
    ],
    specializedServices: [
      'Full-System Computerized Scans & Live Sensor Diagnostics',
      'SkyActiv-G & SkyActiv-X Direct Injection Carbon De-coking',
      'SkyActiv-Drive 6-Speed Automatic Transmission Servicing with ATF-FZ Fluid',
      '12V Battery, Charging System & General OBD Diagnostics',
      'Suspension Refresh, Steering Rack & Computerized Wheel Alignment',
      'Brake Pad & Disc Replacement',
      'TPU Paint Protection Film (PPF) for Mazda 3, CX-5 & Soul Red Crystal',
    ],
    pricingRange: 'PKR 3,500 - PKR 160,000',
    faqs: [
      {
        question: 'Can you service Mazda SkyActiv-G and SkyActiv-D engines in Islamabad & Rawalpindi?',
        answer: 'Yes. We service SkyActiv-G gasoline (1.5L, 2.0L, 2.5L) and SkyActiv-D diesel engines across Mazda 3, Mazda 6, CX-3, CX-5, and CX-9 models.',
      },
      {
        question: 'How do you clean carbon buildup from Mazda direct-injection intake valves?',
        answer: 'Because SkyActiv-G engines use high-pressure direct injection, intake valves accumulate carbon over time. We perform specialized intake valve carbon cleaning to restore airflow and throttle response.',
      },
      {
        question: 'Do you service Mazda 6-speed SkyActiv-Drive automatic transmissions with ATF-FZ fluid?',
        answer: 'Yes. SkyActiv-Drive gearboxes require low-viscosity Mazda-spec ATF-FZ fluid. We perform fluid exchanges and filter replacements to help reduce shift shudder.',
      },
      {
        question: 'What battery and charging checks do you offer for Mazda i-Stop models?',
        answer: 'We perform conventional 12V battery health checks, alternator output testing, and general OBD fault-code scanning. Specialist i-ELOOP capacitor or DC-DC converter repair and proprietary battery-management counter resets are not offered.',
      },
      {
        question: 'Do you calibrate Mazda i-ActivSense ADAS radar cruise or front cameras?',
        answer: 'No. HyperTune Garage provides general OBD warning-code scanning, steering and suspension repairs, and computerized wheel alignment (which does not calibrate ADAS sensors). Specialist i-ActivSense radar and camera calibration is not offered.',
      },
      {
        question: 'Can you repair Mazda electric power steering motor and suspension clunks?',
        answer: 'Yes. We overhaul steering rack guide bushings and replace worn front lower control arm hydraulic bushings to eliminate clunking over bumps.',
      },
    ],
    seo: {
      title: 'Mazda SkyActiv Specialist Workshop Islamabad | HyperTune Garage',
      description: 'Independent Mazda specialist in Islamabad & Rawalpindi. Computerized diagnostics, SkyActiv-G intake carbon cleaning, CX-5 service, Mazda 3 repairs & ATF FZ fluid flush.',
      keywords: ['mazda repair islamabad', 'mazda specialist rawalpindi', 'mazda cx5 service', 'mazda 3 maintenance', 'skyactiv direct injection cleaning', 'mazda workshop police foundation'],
    },
  },
  {
    id: 'subaru-specialist',
    slug: 'subaru-boxer-repair-islamabad',
    name: 'Subaru Boxer & Symmetrical AWD Specialist Islamabad',
    tagline: 'Computerized Diagnostics, Boxer Engine Overhaul, Lineartronic CVT & WRX STI Care',
    logoBadge: 'Subaru Specialist',
    heroImage: images.brandSubaruService,
    overview: 'HyperTune Garage is an independent specialist workshop in Sector O-9, Islamabad for Subaru Boxer engines and Symmetrical All-Wheel Drive (AWD) vehicles serving Islamabad and Rawalpindi. Utilizing multi-brand computerized diagnostic software, our mechanics service Subaru Forester, Outback, XV / Crosstrek, Legacy, Impreza, WRX, and WRX STI—including Boxer head gasket repairs, Lineartronic CVT fluid servicing, and AWD differential care.',
    modelsCovered: [
      'Subaru Forester (SJ, SK - 2.0L, 2.5L FB20/FB25 & 2.0T FA20 DIT AWD)',
      'Subaru Outback & Legacy (2.5L FB25, 3.6L EZ36 Flat-6 & 2.4T FA24)',
      'Subaru XV / Crosstrek (2.0L FB20 Boxer e-Boxer Hybrid AWD)',
      'Subaru WRX & WRX STI (EJ20, EJ257, FA20F 2.0T/2.5T Turbo AWD)',
      'Subaru Impreza & Levorg (1.6T & 2.0T DIT Sport Tourer)',
      'Subaru BRZ (2.0L FA20 & 2.4L FA24 Boxer RWD Coupe)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostic Scanners & AWD Telemetry Software',
    commonIssuesAndFixes: [
      {
        issue: 'Boxer Engine Oil Leaks from Valve Covers & Cam Carrier Gaskets',
        solution: 'Engine reseal using multi-layer steel gaskets and sealant torqued to manufacturer Newton-meter specifications.',
      },
      {
        issue: 'Subaru Lineartronic CVT Chain Slip & High Temperature Warning Light',
        solution: 'CVT fluid flush with Subaru-spec High-Torque CVTF-II / Lineartronic II, valve-body inspection, and supported TCM adaptation.',
      },
      {
        issue: 'Symmetrical AWD Binding / Judder During Tight Low-Speed Turns',
        solution: 'Center differential transfer clutch fluid flush, front/rear differential oil replacement with 75W-90, and solenoid test.',
      },
      {
        issue: 'Chassis Warning Lights & Steering/Alignment Inspection',
        solution: 'General OBD warning-code scanning, steering and suspension inspection, and computerized wheel alignment (EyeSight stereo-camera calibration is not offered).',
      },
    ],
    specializedServices: [
      'Full-System General OBD Scans & Chassis Telemetry Checks',
      'Boxer 4-Cylinder & Flat-6 Engine Overhauls & Head Gasket Replacement',
      'Subaru Lineartronic CVT Fluid Flush with High-Torque CVTF',
      'Symmetrical AWD Center Transfer Clutch & Front/Rear Differential Service',
      'WRX & STI Turbocharger Repair & Intercooler Pipe Pressure Testing',
      'Brake Pad Fitment & Computerized Wheel Alignment',
      'TPU Paint Protection Film (PPF) for Subaru Forester & WRX',
    ],
    pricingRange: 'PKR 4,500 - PKR 240,000',
    faqs: [
      {
        question: 'Can you service Subaru Boxer engines (EJ20, FA20, FB20, FA24) in Islamabad?',
        answer: 'Yes. We service horizontally-opposed Subaru Boxer engines, providing spark plug replacements, valve cover gasket reseals, oil separator servicing, and internal rebuilds.',
      },
      {
        question: 'How do you resolve Subaru Boxer head gasket oil and coolant weeping?',
        answer: 'We remove the Boxer engine to install multi-layer steel (MLS) head gaskets, verify cylinder head flatness using workshop machining checks, and replace cylinder head fasteners as specified.',
      },
      {
        question: 'How do you service Subaru Symmetrical All-Wheel Drive (AWD) and Lineartronic CVTs?',
        answer: 'We service Subaru Lineartronic CVTs with Subaru-spec High Torque CVTF, inspect center differentials, and replace worn rear differential carrier bearings.',
      },
      {
        question: 'Can you inspect and replace Subaru timing belts, pulleys, and water pumps?',
        answer: 'Yes. We install Gates / Aisin timing belt component kits including hydraulic tensioners, idler pulleys, camshaft seals, and water pumps.',
      },
      {
        question: 'Does HyperTune Garage perform Subaru EyeSight stereo-camera calibration?',
        answer: 'No. We provide general OBD warning-code scanning, steering and suspension inspection, and computerized wheel alignment (which does not calibrate ADAS cameras). Specialist EyeSight stereo-camera calibration requires an equipped provider.',
      },
      {
        question: 'What oil viscosity and coolant specs are recommended for Subaru Boxer engines in Pakistan?',
        answer: 'We use 0W-20 or 5W-30 API SP synthetic oils matched to the engine code alongside Subaru-spec Super Coolant.',
      },
    ],
    seo: {
      title: 'Subaru Boxer & Symmetrical AWD Specialist Islamabad | HyperTune Garage',
      description: 'Independent Subaru workshop in Islamabad & Rawalpindi. Computerized diagnostics, Boxer engine rebuilds, Lineartronic CVT repairs, Forester & WRX STI maintenance.',
      keywords: ['subaru repair islamabad', 'subaru specialist rawalpindi', 'boxer engine overhaul', 'subaru lineartronic cvt service', 'forester maintenance', 'subaru diagnostic islamabad'],
    },
  },
  {
    id: 'lexus-specialist',
    slug: 'lexus-hybrid-repair-islamabad',
    name: 'Lexus Mechanical & Diagnostic Specialist Workshop Islamabad',
    tagline: 'Computerized Diagnostics, Hybrid-Model Mechanical Maintenance, LX600/LX570, RX & ES Care',
    logoBadge: 'Lexus Specialist',
    heroImage: images.brandLexusService,
    overview: 'HyperTune Garage is an independent workshop in Sector O-9, Islamabad for Lexus vehicles serving Islamabad and Rawalpindi. Utilizing multi-brand computerized diagnostics and experienced technicians, we service Lexus LX570, LX600 (3.5TT V6), RX450h / RX350, NX300h, ES300h / ES350, GX460, and LS500 / LS600h—covering general OBD fault-code scanning and hybrid-model mechanical maintenance, mechanical suspension and air-suspension repair, 12V electrical fault tracing, and detailing.',
    modelsCovered: [
      'Lexus LX Series (LX470, LX570 5.7L V8 3UR-FE, LX600 3.5L Twin-Turbo V35A, LX500d)',
      'Lexus RX Series (RX350, RX450h Hybrid, RX500h F-Sport Performance)',
      'Lexus NX Series (NX200t, NX300h Hybrid, NX350h Turbo)',
      'Lexus ES Series (ES250, ES300h Hybrid, ES350 3.5L V6 Sedan)',
      'Lexus GX Series (GX460 4.6L V8 & New GX550 Twin-Turbo)',
      'Lexus LS Series (LS460, LS500 Twin-Turbo & LS600h V8 Hybrid Flagship)',
      'Lexus IS & RC F-Sport (IS200t, IS300, IS350, RC-F 5.0L V8)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostic Software & OBD Fault-Code Scanning',
    commonIssuesAndFixes: [
      {
        issue: 'Lexus RX450h / ES300h "Check Hybrid System" & P0A80 Trouble Code',
        solution: 'General OBD fault-code scanning, 12V auxiliary battery testing, and petrol-engine/cooling checks; high-voltage battery module testing, replacement, balancing, or cooling blower work requires a qualified hybrid-battery specialist.',
      },
      {
        issue: 'LX570 / LX470 Suspension Harshness, Ride-Height Warning & Undercarriage Wear',
        solution: 'General OBD and height-sensor fault scanning, mechanical suspension bushing and shock inspection, and computerized wheel alignment (specialist AHC hydraulic flushing, accumulator testing, and step bleeding are not offered).',
      },
      {
        issue: 'LX600 / LS500 3.5L Twin-Turbo (V35A) Boost Pressure Solenoid Code',
        solution: 'General OBD fault scanning, intercooler boost-hose leak inspection, and fuel-delivery checks.',
      },
      {
        issue: 'Lexus Direct Shift 8-Speed / 10-Speed Automatic Gearbox Hesitation',
        solution: 'Transmission fluid flush with Lexus-spec ATF-WS, pan magnet cleaning, fine filter replacement, and supported transmission adaptation checks.',
      },
    ],
    specializedServices: [
      'Full-System Computer Health Scans & Live Sensor Telemetry',
      'General OBD Hybrid Warning Scans & Routine Hybrid-Model Maintenance',
      'Lexus LX570 / LX600 Mechanical Suspension Repair, Air-Suspension Leak Checks & Wheel Alignment',
      '3UR-FE 5.7L V8 & V35A 3.5L Twin-Turbo Engine Overhauls',
      '12V Battery, Charging System & Wiring Fault Tracing',
      'Brake Pad & Rotor Replacement',
      'TPU Paint Protection Film (PPF) & Ceramic Coating for Lexus LX & RX',
    ],
    pricingRange: 'PKR 5,000 - PKR 260,000',
    faqs: [
      {
        question: 'Can you service Lexus RX450h, ES300h, and NX300h hybrid systems in Islamabad?',
        answer: 'We handle routine petrol-engine maintenance, brake and suspension servicing, AC repair, 12V auxiliary battery checks, and general OBD fault-code scanning for Lexus RX450h, ES300h, and NX300h models. HyperTune Garage does not service high-voltage batteries, electric motor transaxles, or inverter cooling systems, which require a qualified hybrid specialist.',
      },
      {
        question: 'Do you inspect, test, or recondition Lexus high-voltage hybrid battery packs?',
        answer: 'No. HyperTune Garage does not perform module-by-module voltage/load testing, cell replacement, pack balancing, busbar cleaning, or battery cooling-fan servicing on Lexus hybrid battery packs. We provide general OBD fault-code scanning to read stored codes such as P0A80 alongside conventional mechanical maintenance, while physical battery-pack testing or repair requires a qualified hybrid-battery specialist.',
      },
      {
        question: 'Do you service Lexus LX570 / LX600 V8 and Twin-Turbo V6 engines and suspension?',
        answer: 'Yes. We service 3UR-FE 5.7L V8 and V35A-FTS 3.5L Twin-Turbo V6 engines alongside conventional suspension components, electronic height-sensor fault scans, and computerized wheel alignment. Specialist AHC hydraulic fluid flushing, accumulator pressure testing, step bleeding, and height calibration are not offered.',
      },
      {
        question: 'Do you diagnose 12V electrical drains or repair Mark Levinson DSP audio amplifiers?',
        answer: 'We perform 12V battery, alternator, parasitic-drain, and wiring fault tracing alongside general OBD fault-code scanning. HyperTune Garage does not perform Mark Levinson DSP amplifier or audio circuit-board repair, which requires a specialist automotive audio-electronics technician.',
      },
      {
        question: 'Do you use computerized diagnostic software with live data logging for Lexus vehicles?',
        answer: 'Yes. We connect multi-brand computerized diagnostic scanners with compatible interfaces to execute live data graphing, active tests, and electrical fault checks.',
      },
      {
        question: 'Can you apply Paint Protection Film (PPF) on Lexus spindle grilles and bodywork?',
        answer: 'Yes. We offer computer CAD pre-cut TPU PPF coverage for intricate Lexus spindle grilles, headlights, hoods, and door panels to guard against road chips.',
      },
    ],
    seo: {
      title: 'Lexus Repair & Maintenance Islamabad | HyperTune Garage',
      description: 'Independent Lexus workshop in Islamabad & Rawalpindi. Computerized OBD diagnostics, hybrid-model mechanical maintenance, LX570/LX600 V8 care & RX450h mechanical servicing.',
      keywords: ['lexus repair islamabad', 'lexus specialist rawalpindi', 'lexus lx570 maintenance', 'lexus hybrid-model maintenance', 'lexus suspension repair', 'lexus workshop police foundation'],
    },
  },
  {
    id: 'land-rover-specialist',
    slug: 'land-rover-repair-islamabad',
    name: 'Land Rover Specialist Workshop Islamabad',
    tagline: 'Computerized Diagnostics, Defender, Discovery, Air Suspension & Terrain Response Overhaul',
    logoBadge: 'Land Rover Specialist',
    heroImage: images.brandLandRoverService,
    overview: 'HyperTune Garage is an independent specialist workshop in Sector O-9, Islamabad for Land Rover vehicles serving Islamabad and Rawalpindi. Equipped with multi-brand computerized diagnostic software, our technicians service Defender (New Defender L663, Classic Td5/Puma), Discovery (3, 4, 5), and Freelander—handling Terrain Response 4x4 faults, air suspension valve block leaks, Ingenium 2.0T/3.0T timing chains, and ZF 8HP transmission servicing.',
    modelsCovered: [
      'Land Rover Defender (New L663 - P300, P400 MHEV, D250, D300, V8 5.0L Supercharged)',
      'Land Rover Defender Classic (90, 110, 130 - 300Tdi, Td5, 2.4/2.2 Puma TDCi)',
      'Land Rover Discovery 3 & 4 (2.7L TDV6, 3.0L SDV6, 4.4L/5.0L V8 Petrol)',
      'Land Rover Discovery 5 (3.0L Si6, SDV6 & 2.0L Ingenium)',
      'Land Rover Discovery Sport & Freelander 2 (2.0L Turbo & 2.2L SD4)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & Air Suspension Leak Testing',
    commonIssuesAndFixes: [
      {
        issue: 'Air Suspension Dropped to Bump Stops & "Suspension Fault" Alert',
        solution: 'Air compressor output check, valve block O-ring renewal, air strut bladder leak check, height-sensor fault scanning, and computerized wheel alignment.',
      },
      {
        issue: 'Land Rover Ingenium 2.0T / 3.0T Timing Chain Rattle & Stretch',
        solution: 'Installation of updated timing chains, guides, hydraulic tensioners, and VCT solenoid inspection with mechanical timing verification.',
      },
      {
        issue: 'Terrain Response System Inoperative & Dynamic Stability Light On',
        solution: 'Computerized live telemetry scan, transfer case control module (TCCM) diagnostic, rear differential motor service, and wheel speed sensor renewal.',
      },
      {
        issue: 'ZF 8-Speed Automatic Gearbox Judder & Leak from Plastic Pan',
        solution: 'ZF fluid drain, mechatronic sleeve seal inspection, integrated pan filter replacement, and supported transmission adaptation checks.',
      },
    ],
    specializedServices: [
      'Full-System Computerized Fault Scans & Live Telemetry',
      'Air Suspension Compressor Service, Valve Block & Strut Leak Repair',
      'Ingenium 2.0T / 3.0T & 3.0L TDV6 / SDV6 Timing Chain Overhauls',
      'Terrain Response 4x4 Electronic Transfer Case & Rear Diff Motor Repair',
      'ZF 6HP & 8HP Transmission Fluid Flush & Mechatronic Repair',
      'Brake Pad & Rotor Replacement & Computerized Wheel Alignment',
      'TPU Paint Protection Film (PPF) for New Defender 90 / 110',
    ],
    pricingRange: 'PKR 6,000 - PKR 320,000',
    faqs: [
      {
        question: 'Do you have computerized diagnostic scanners for Land Rover models in Islamabad?',
        answer: 'Yes. We use multi-brand computerized diagnostic scanners and compatible interfaces for general OBD fault-code scanning and supported live telemetry.',
      },
      {
        question: 'How do you service Land Rover Defender and Discovery Terrain Response air suspension?',
        answer: 'We test air suspension spring bellows, repair valve blocks, service air compressor dryers, scan height-sensor fault codes, and verify computerized wheel alignment.',
      },
      {
        question: 'How do you prevent Ingenium 2.0L diesel and petrol timing chain stretch and failure?',
        answer: 'We check timing chain phase correlation via diagnostics and replace worn timing chain assemblies with updated guides and tensioners.',
      },
      {
        question: 'Can you service Land Rover ZF 8HP and 9HP automatic transmissions and transfer cases?',
        answer: 'Yes. We perform transmission fluid flushes with ZF Lifeguard Fluid, install new pan-filters, and service electronic twin-speed transfer cases.',
      },
      {
        question: 'Can you inspect Land Rover chassis, steering, and stabilizer components?',
        answer: 'Yes. We replace worn stabilizer links, control-arm bushings, and conventional suspension components, and run computerized wheel alignment (specialist Dynamic Response active hydraulic roll-bar servicing is not offered).',
      },
      {
        question: 'What warranty applies to Land Rover replacement parts?',
        answer: 'We install Land Rover-spec or Tier-1 European supplier parts matched to your estimate. For engine, brake/suspension/steering, transmission, and AC repairs, eligible replacement parts may carry a written warranty of up to 12 months, subject to manufacturer/supplier terms, eligibility and conditions, confirmed on the estimate and final invoice. Labour, consumables and unrelated parts are not automatically covered.',
      },
    ],
    seo: {
      title: 'Land Rover Specialist Workshop Islamabad | HyperTune Garage',
      description: 'Independent Land Rover workshop in Islamabad & Rawalpindi. Computerized diagnostics, Defender L663 service, Discovery air suspension repair & Ingenium timing chains.',
      keywords: ['land rover repair islamabad', 'land rover specialist rawalpindi', 'defender l663 service', 'discovery air suspension fix', 'land rover diagnostics islamabad', 'land rover workshop police foundation'],
    },
  },
  {
    id: 'range-rover-specialist',
    slug: 'range-rover-service-islamabad',
    name: 'Range Rover Specialist Workshop Islamabad',
    tagline: 'Computerized Diagnostics, Vogue, Sport, Velar, Evoque & Air Suspension Care',
    logoBadge: 'Range Rover Specialist',
    heroImage: images.brandRangeRoverService,
    overview: 'HyperTune Garage is an independent repair and maintenance workshop in Sector O-9, Islamabad for Range Rover owners across Islamabad and Rawalpindi. Utilizing multi-brand computerized diagnostic platforms, we service Range Rover Vogue (L322, L405, L460), Range Rover Sport (L320, L494, L461), Range Rover Velar, and Range Rover Evoque—handling Dynamic Air Suspension sagging, Supercharged V8 cooling upgrades, ZF 8-speed gearbox repairs, and PPF. For Range Rover PHEV models (P400e, P440e, P510e), we limit support to mechanical maintenance, conventional cooling care, suspension, brakes, PPF, and general OBD fault-code scanning; we do not offer high-voltage PHEV battery testing or repair, inverter servicing, or specialist electric-drive work.',
    modelsCovered: [
      'Range Rover Vogue / Autobiography (L322, L405, L460 - 3.0L D/P, 4.4L SDV8, 5.0L V8 Supercharged, 4.4L Twin-Turbo V8)',
      'Range Rover Sport (L320, L494, L461 - HSE, Dynamic, SVR 575HP 5.0L Supercharged)',
      'Range Rover Velar (P250, P380 Supercharged, D200)',
      'Range Rover Evoque (L538, L551 - 2.0L Si4 & 2.0L D180/D200)',
      'Range Rover PHEV Plug-in Hybrid (P400e, P440e, P510e)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & Air Suspension Testing',
    commonIssuesAndFixes: [
      {
        issue: 'Dynamic Air Suspension Sagging Overnight & "Vehicle Raising Slowly"',
        solution: 'Air spring bladder leak detection, central valve block solenoid service, AMK air compressor servicing or replacement, height-sensor fault scanning, and computerized wheel alignment.',
      },
      {
        issue: '5.0L Supercharged V8 Coolant Pipe Leaks under Supercharger',
        solution: 'Supercharger removal, installation of upgraded aluminum crossover coolant pipes, thermostat housing replacement, and vacuum bleeding.',
      },
      {
        issue: 'Control Arm Bushing Wear & Chassis Clunking Over Bumps',
        solution: 'Undercarriage suspension bushing and ball-joint replacement, shock inspection, and computerized wheel alignment (specialist ARC hydraulic servicing is not offered).',
      },
      {
        issue: 'Deployable Side Steps Jammed or Clicking Noise',
        solution: 'Motor gear cleaning, linkage hinge lubrication, door-switch inspection, and wiring fault tracing.',
      },
    ],
    specializedServices: [
      'Full-System Computerized Fault Scans & Live Telemetry',
      'Range Rover Dynamic Air Suspension Leak & Strut Repair',
      '5.0L Supercharged V8 & 4.4L SDV8 / 3.0L TDV6 Engine Rebuilds',
      'ZF 8HP Automatic Transmission Fluid Flush & Mechatronic Repair',
      'Multi-Piston Brake Overhaul & Computerized Wheel Alignment',
      'Range Rover P400e / P510e Mechanical, Conventional Cooling & General OBD Care',
      'TPU Paint Protection Film (PPF) for Range Rover Vogue & Sport SVR',
    ],
    pricingRange: 'PKR 6,500 - PKR 350,000',
    faqs: [
      {
        question: 'How do you repair Range Rover Autobiography and Sport air suspension compressor and airbag leaks?',
        answer: 'We locate pneumatic leaks across air bellows, valve blocks, and air lines, replace failing air struts, service central pneumatic valve blocks, and service or replace AMK compressors.',
      },
      {
        question: 'Can you service Range Rover 5.0L Supercharged V8 and 3.0L Inline-6 Mild Hybrid engines?',
        answer: 'Yes. We service AJ133 5.0L Supercharged V8s (timing chains, supercharger isolator couplers, coolant crossover pipes) and 3.0L Ingenium MHEV turbocharged powertrains.',
      },
      {
        question: 'Do you use computerized diagnostic software for Range Rover vehicles in Islamabad?',
        answer: 'Yes. We use multi-brand computerized diagnostic platforms for fault-code scanning, supported live telemetry, and system diagnostics.',
      },
      {
        question: 'How do you resolve Range Rover dual touchscreen infotainment and digital cluster blackouts?',
        answer: 'We inspect InControl Touch Pro and Pivi Pro power feeds, verify optical bus continuity, and diagnose module or ground faults.',
      },
      {
        question: 'How often should Range Rover high-performance brake pads and rotors be inspected?',
        answer: 'Due to heavy SUV curb weight, front brake pads and rotors require regular inspection and typically need replacement every 25,000 to 35,000 km depending on driving style.',
      },
      {
        question: 'Do you offer vehicle transport assistance for Range Rover owners in Islamabad & Rawalpindi?',
        answer: 'Transport assistance may be requested and is confirmed based on availability, timing and applicable arrangements.',
      },
    ],
    seo: {
      title: 'Range Rover Specialist Workshop Islamabad | HyperTune Garage',
      description: 'Independent Range Rover workshop in Islamabad & Rawalpindi. Computerized diagnostics, Vogue & Sport air suspension repair, 5.0L V8 coolant upgrades & PPF.',
      keywords: ['range rover repair islamabad', 'range rover specialist rawalpindi', 'range rover vogue service', 'range rover sport svr maintenance', 'air suspension repair range rover', 'range rover diagnostics islamabad'],
    },
  },
  {
    id: 'jeep-specialist',
    slug: 'jeep-repair-islamabad',
    name: 'Jeep 4x4 & American SUV Specialist Islamabad',
    tagline: 'Computerized Diagnostics, Wrangler, Grand Cherokee, Hemi V8 & Quadra-Trac Servicing',
    logoBadge: 'Jeep Specialist',
    heroImage: images.brandJeepService,
    overview: 'HyperTune Garage is an independent specialist workshop in Sector O-9, Islamabad for Jeep 4x4 vehicles serving Islamabad and Rawalpindi. Equipped with multi-brand computerized diagnostic software, our technicians service Jeep Wrangler (TJ, JK, JL), Grand Cherokee (WK, WK2, WL), Gladiator, Cherokee, and Compass—including steering wobble repairs, axle rebuilding, Quadra-Lift air suspension checks, and 8-speed gearbox servicing.',
    modelsCovered: [
      'Jeep Wrangler (TJ, JK, JL - 3.6L Pentastar V6, 2.0L Turbo & 392 Hemi V8 Rubicon / Sahara)',
      'Jeep Grand Cherokee (WK2, WL - 3.6L Pentastar, 5.7L Hemi V8, 6.4L SRT-8 & 6.2L Trackhawk)',
      'Jeep Gladiator (JT - 3.6L Pentastar 4x4 Pick-up Truck)',
      'Jeep Cherokee & Compass (2.4L Tigershark & 2.0T MultiAir 4x4)',
      'Jeep Renegade (1.4T & 2.4L Trailhawk)',
      'Classic Jeep CJ-5, CJ-7 & Cherokee XJ 4.0L Straight-6',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostic Suite & Compatible Interfaces',
    commonIssuesAndFixes: [
      {
        issue: 'Jeep Wrangler "Death Wobble" Steering Vibration at Highway Speeds',
        solution: 'Track bar bushing replacement, drag link/tie rod end renewal, steering stabilizer upgrade, ball joint inspection, and computerized wheel alignment.',
      },
      {
        issue: 'Pentastar 3.6L V6 Oil Filter Housing Leak & Coolant Mix in Valley',
        solution: 'Replacement of brittle plastic oil cooler housing with upgraded aluminum unit, intake manifold gasket renewal, and cooling flush.',
      },
      {
        issue: 'Grand Cherokee Quadra-Lift Air Suspension Warning & Compressor Overheat',
        solution: 'Air-spring and line leak check, valve block inspection, air spring bladder renewal, and height-sensor fault scanning.',
      },
      {
        issue: 'Quadra-Trac II / Quadra-Drive II 4x4 Transfer Case Shudder',
        solution: 'Transfer case fluid flush with Mopar-spec lubricant, coupling test, and front/rear differential oil replacement with friction modifier.',
      },
    ],
    specializedServices: [
      'Full-System Computer Scans & Module Diagnostics',
      'Death Wobble Repair & Steering / Suspension Overhauls',
      'Pentastar 3.6L V6 & 5.7L Hemi V8 Engine Rebuilding & Oil Cooler Upgrades',
      'Dana 30, Dana 44 & Dana 60 Axle Regearing, Locker & Bearing Overhauls',
      'TorqueFlite 8-Speed (8HP70 / 850RE) Transmission Fluid Servicing',
      'Quadra-Lift Air-Spring & Compressor Inspection',
      'TPU Paint Protection Film (PPF) for Jeep Wrangler Rubicon',
    ],
    pricingRange: 'PKR 4,500 - PKR 250,000',
    faqs: [
      {
        question: 'Can you service Jeep Wrangler, Grand Cherokee, and Gladiator 4x4 systems in Islamabad?',
        answer: 'Yes. We provide maintenance, diagnostics, and repairs for Jeep Wrangler JL/JK, Grand Cherokee WK2/WL, and Gladiator models, including engines, transmissions, and 4x4 axles.',
      },
      {
        question: 'How do you diagnose and fix Jeep Grand Cherokee air suspension (Quadra-Lift) sagging?',
        answer: 'We leak-test air springs, service valve manifolds, inspect compressor operation, and check height-sensor fault codes (specialist closed-loop nitrogen Quadra-Lift recharging and OEM ride-height calibration are not offered).',
      },
      {
        question: 'How do you resolve Jeep Wrangler front solid axle death wobble vibration?',
        answer: 'We inspect track bar mounting brackets, replace worn drag links and tie rod ends, check ball joints and steering box play, and install heavy-duty steering stabilizers.',
      },
      {
        question: 'How do you service 3.6L Pentastar V6 rocker arm ticking and oil cooler housing leaks?',
        answer: 'Ticking on Pentastar engines is often caused by worn roller rocker needle bearings. We replace faulty rocker arms and camshafts as needed and install upgraded aluminum oil filter housings.',
      },
      {
        question: 'Can you rebuild Jeep Dana 44 heavy-duty differentials and electronic locker solenoids?',
        answer: 'Yes. We inspect ring-and-pinion backlash, replace worn carrier bearings, service Tru-Lok electronic locker solenoids, and refill with 75W-140 synthetic gear oil.',
      },
      {
        question: 'Do you install off-road suspension kits, winches, and aftermarket bumpers?',
        answer: 'Yes. We fit aftermarket suspension kits, recovery winches, steel bumpers, and snorkel intakes after compatibility and clearance checks.',
      },
    ],
    seo: {
      title: 'Jeep 4x4 & American SUV Specialist Islamabad | HyperTune Garage',
      description: 'Independent Jeep workshop in Islamabad & Rawalpindi. Computerized diagnostics, Wrangler death wobble fix, Pentastar 3.6L oil cooler upgrades & Grand Cherokee service.',
      keywords: ['jeep repair islamabad', 'jeep specialist rawalpindi', 'jeep wrangler death wobble fix', 'jeep grand cherokee maintenance', 'jeep diagnostic islamabad', 'jeep workshop police foundation'],
    },
  },
  {
    id: 'ford-specialist',
    slug: 'ford-service-islamabad',
    name: 'Ford Specialist Workshop Islamabad',
    tagline: 'Computerized Diagnostics, F-150 Raptor, Ranger, Everest, Mustang & EcoBoost Care',
    logoBadge: 'Ford Specialist',
    heroImage: images.brandFordService,
    overview: 'HyperTune Garage is an independent specialist workshop in Sector O-9, Islamabad for Ford vehicles serving Islamabad and Rawalpindi. Utilizing multi-brand computerized diagnostic interfaces, our technicians service Ford F-150 / F-150 Raptor, Ranger (T6 / T7 / T8 / Raptor 2.0L Bi-Turbo & 3.0L V6), Everest, Mustang (2.3L EcoBoost & 5.0L Coyote V8), Explorer, and EcoSport—handling EcoBoost carbon cleaning, 10-speed (10R80) transmission servicing, and shock absorber, bushing, and height-sensor checks (OEM Fox Live Valve software calibration excluded).',
    modelsCovered: [
      'Ford F-150 & F-150 Raptor (3.5L High-Output EcoBoost TT & 5.2L Supercharged V8 Raptor R)',
      'Ford Ranger & Ranger Raptor (2.2L TDCi, 3.2L 5-Cylinder, 2.0L Bi-Turbo & 3.0L V6 TT)',
      'Ford Everest / Endeavour (2.0L Bi-Turbo & 3.2L 4x4 7-Seater SUV)',
      'Ford Mustang (2.3L EcoBoost Turbo & 5.0L Coyote V8 GT / Mach 1)',
      'Ford Explorer (2.3L EcoBoost & 3.5L/3.0L Twin-Turbo AWD)',
      'Ford Taurus, Fusion & Edge Crossover Sedans',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostic System & Compatible Interface',
    commonIssuesAndFixes: [
      {
        issue: 'Ford 10-Speed Automatic (10R80) Harsh 3rd-to-4th Shift & Gear Hunting',
        solution: 'Transmission fluid flush with Motorcraft Mercon ULV, valve-body inspection, and supported transmission adaptation checks.',
      },
      {
        issue: 'EcoBoost 2.3L / 3.5L Engine Intake Valve Carbon Clog & Boost Surge',
        solution: 'Intake valve carbon cleaning, direct injector servicing, electronic blow-off valve inspection, and iridium spark plugs.',
      },
      {
        issue: 'Ranger Raptor / F-150 Electronic Damper & Shock Warning',
        solution: 'Electronic damper and height-sensor fault scanning, shock mounting inspection, and wiring checks.',
      },
      {
        issue: 'Ford 2.0L Bi-Turbo Diesel Camshaft Belt-in-Oil Degradation',
        solution: 'Wet timing belt inspection, oil pump strainer cleaning, updated belt replacement, and Motorcraft-spec low-SAPS oil service.',
      },
    ],
    specializedServices: [
      'Full-System Computerized Fault Scans & Live Telemetry',
      'EcoBoost 2.3L, 2.7L, 3.5L & Coyote 5.0L V8 Engine Rebuilding',
      '10-Speed (10R80) & 6-Speed (6R80) Automatic Transmission Servicing with Mercon ULV',
      'Ranger Raptor Suspension Inspection, Bushing Repair & Alignment',
      'Electronic 4x4 Transfer Case & Differential Fluid Servicing',
      'Performance Brake Overhaul & Computerized Wheel Alignment',
      'TPU Paint Protection Film (PPF) for Ford Mustang & Ranger Raptor',
    ],
    pricingRange: 'PKR 4,500 - PKR 260,000',
    faqs: [
      {
        question: 'Can you service Ford F-150 Raptor, Ranger, and Everest EcoBoost engines in Islamabad?',
        answer: 'Yes. We service 2.0L, 2.3L, 2.7L, and 3.5L Twin-Turbo EcoBoost engines, handling high-pressure fuel pumps, direct injectors, turbochargers, and cam phasers.',
      },
      {
        question: 'How do you prevent and fix Ford 10-speed (10R80) automatic transmission harsh shifting?',
        answer: '10R80 harsh shifts are addressed by flushing with Ford Motorcraft Mercon ULV fluid, inspecting valve body solenoids, and running supported transmission adaptation checks.',
      },
      {
        question: 'Do you use computerized diagnostic equipment for Ford vehicles?',
        answer: 'Yes. We utilize multi-brand computerized diagnostic software with compatible interfaces for general OBD fault-code scanning and supported live telemetry.',
      },
      {
        question: 'Can you service Ford EcoBoost twin-turbochargers, high-pressure fuel pumps, and direct injectors?',
        answer: 'Yes. We inspect twin-turbo wastegate play, service carbon-fouled direct injectors, and test rail pressure sensors.',
      },
      {
        question: 'How do you maintain Ford suspension shocks on Raptor models?',
        answer: 'We inspect shock absorbers for leaks, check seals and mounting hardware, and scan active damper fault codes (specialist OEM Fox Live Valve damper software calibration is not offered).',
      },
      {
        question: 'Do you source Ford Motorcraft synthetic fluids, filters, and brake components?',
        answer: 'Yes. We source Motorcraft-spec engine oils, Mercon transmission fluids, filters, and heavy-duty brake pads.',
      },
    ],
    seo: {
      title: 'Ford Specialist Workshop Islamabad | HyperTune Garage',
      description: 'Independent Ford workshop in Islamabad & Rawalpindi. Computerized diagnostics, Ranger Raptor maintenance, F-150 EcoBoost service, Mustang 5.0L V8 repairs & 10R80 transmission flush.',
      keywords: ['ford repair islamabad', 'ford specialist rawalpindi', 'ford ranger raptor service', 'ford mustang maintenance', 'ford diagnostic islamabad', 'ford workshop police foundation'],
    },
  },
  {
    id: 'chevrolet-specialist',
    slug: 'chevrolet-repair-islamabad',
    name: 'Chevrolet & GM Specialist Workshop Islamabad',
    tagline: 'Computerized Diagnostics, Tahoe, Suburban, Silverado, Corvette, Camaro & Joy / Optra Care',
    logoBadge: 'Chevrolet Specialist',
    heroImage: images.brandChevroletService,
    overview: 'HyperTune Garage is an independent specialist workshop in Sector O-9, Islamabad for Chevrolet and General Motors (GM) vehicles serving Islamabad and Rawalpindi. Equipped with multi-brand computerized diagnostic tools, our technicians service Tahoe, Suburban, Silverado, Corvette (C7 & C8), Camaro (SS & ZL1), Captiva, Optra, and Joy/Exclusive models—handling Small Block V8 lifter repairs, conventional suspension and damper leak inspection, and transmission servicing.',
    modelsCovered: [
      'Chevrolet Tahoe & Suburban (5.3L & 6.2L EcoTec3 V8 Luxury SUV)',
      'Chevrolet Silverado & Colorado (5.3L, 6.2L V8 & 2.8L Duramax Diesel 4x4)',
      'Chevrolet Corvette (C7 LT1/LT4 & C8 Mid-Engine LT2 6.2L V8 / Z06)',
      'Chevrolet Camaro (2.0L Turbo, 3.6L V6, 6.2L V8 SS & 6.2L Supercharged ZL1)',
      'Chevrolet Captiva & Trailblazer (1.5T Turbo & 2.8L Diesel SUV)',
      'Chevrolet Optra, Cruze & Aveo (1.6L & 1.8L E-TEC II / Ecotec)',
      'Chevrolet Joy / Exclusive (800cc & 1.0L Classic PKDM)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostic System & Compatible Interfaces',
    commonIssuesAndFixes: [
      {
        issue: '5.3L / 6.2L EcoTec3 V8 Active Fuel Management (AFM/DFM) Lifter Tick & Misfire',
        solution: 'AFM lifter inspection, replacement with updated lifters and guide trays, camshaft inspection, and post-repair OBD fault checks.',
      },
      {
        issue: 'GM 8-Speed / 10-Speed Transmission Shudder & Torque Converter Slip',
        solution: 'Transmission triple-flush with GM-spec Dexron HP/VI fluid, fluid condition checks, and supported transmission adaptation checks.',
      },
      {
        issue: 'Electronic Damper & Shock Absorber Leaks (MagneRide Hardware)',
        solution: 'Shock absorber leak inspection, height-sensor fault scanning, and damper harness repair.',
      },
      {
        issue: 'Chevrolet Captiva / Cruze Coolant Leak from Thermostat & Oil Cooler Housing',
        solution: 'Aluminum thermostat housing replacement, oil cooler heat exchanger reseal, and cooling circuit pressure test.',
      },
    ],
    specializedServices: [
      'Full-System Computer Diagnostic Health Scans',
      'Small Block V8 (5.3L, 6.2L LT1/LT2/LT4) Engine Overhauls & AFM Repairs',
      'GM 6-Speed, 8-Speed & 10-Speed Automatic Gearbox Servicing with Dexron HP/VI',
      'Shock Absorber Inspection, Damper Harness Repair & Wheel Alignment (OEM Calibration Excluded)',
      'Brake Pad & Rotor Replacement',
      'Car AC Climate Control Overhaul & R134a Gas Recharge',
      'TPU Paint Protection Film (PPF) for Corvette C8, Camaro & Tahoe',
    ],
    pricingRange: 'PKR 3,500 - PKR 260,000',
    faqs: [
      {
        question: 'Can you service Chevrolet Corvette, Camaro, Tahoe, and Suburban V8 engines in Islamabad?',
        answer: 'Yes. We service GM Small Block V8 powerplants (5.3L, 6.2L LT1, LT4, L86), handling mechanical maintenance, cooling systems, and drivelines.',
      },
      {
        question: 'How do you diagnose and repair GM Active Fuel Management (AFM / DFM) lifter failure?',
        answer: 'Misfires and lifter ticking on GM V8s often stem from collapsed AFM/DFM lifters. We replace faulty lifters, inspect camshaft lobes, and service VLOM oil manifolds.',
      },
      {
        question: 'Do you use computerized diagnostic software for Chevrolet and GM vehicles?',
        answer: 'Yes. We utilize multi-brand computerized diagnostic scanners with compatible interfaces to scan engine, body, suspension, and transmission modules.',
      },
      {
        question: 'Can you service GM 6-speed, 8-speed, and 10-speed automatic transmissions?',
        answer: 'Yes. We address 8L90 torque converter shudder via GM-spec Dexron HP/VI fluid exchanges and service 10L80 10-speed gearboxes.',
      },
      {
        question: 'How do you inspect Chevrolet Magnetic Ride Control (MagneRide) shock absorbers?',
        answer: 'We inspect shock absorbers for leaks, check damper coil resistance and wiring, and scan damper/height-sensor fault codes (specialist OEM MagneRide ride-height calibration is not offered).',
      },
      {
        question: 'Can you source ACDelco and GM-spec replacement parts in Pakistan?',
        answer: 'Yes. We source ACDelco and GM-spec filters, spark plugs, sensors, brake pads, and suspension components matched to your service estimate.',
      },
    ],
    seo: {
      title: 'Chevrolet & GM Specialist Workshop Islamabad | HyperTune Garage',
      description: 'Independent Chevrolet workshop in Islamabad & Rawalpindi. Computerized diagnostics, Tahoe & Suburban service, Corvette C8 maintenance, Camaro repairs & V8 AFM lifter fix.',
      keywords: ['chevrolet repair islamabad', 'chevrolet specialist rawalpindi', 'chevrolet tahoe service', 'corvette c8 maintenance', 'chevrolet diagnostic islamabad', 'chevrolet workshop police foundation'],
    },
  },
  {
    id: 'volvo-specialist',
    slug: 'volvo-repair-islamabad',
    name: 'Volvo Mechanical & Diagnostic Specialist Islamabad',
    tagline: 'Computerized Diagnostics, XC90, XC60, XC40 Recharge, T8 Twin-Engine & Drive-E Care',
    logoBadge: 'Volvo Specialist',
    heroImage: images.brandVolvoService,
    overview: 'HyperTune Garage is an independent specialist workshop in Sector O-9, Islamabad for Volvo vehicles serving Islamabad and Rawalpindi. Equipped with multi-brand computerized diagnostic interfaces, our technicians service Volvo XC90 (T6, T8 Twin-Engine Recharge, D5), XC60, XC40 / XC40 Recharge EV, S90, S60, and V90—including general OBD fault-code scanning and Drive-E mechanical maintenance on T8 Recharge models, Aisin 8-speed transmission servicing, Four-C air suspension repairs, and computerized wheel alignment.',
    modelsCovered: [
      'Volvo XC90 (T6 Supercharged+Turbo, T8 Twin-Engine Recharge PHEV, D5 AWD 7-Seater)',
      'Volvo XC60 (T5, T6, T8 Recharge Luxury Crossover)',
      'Volvo XC40 & XC40 Recharge (T4, T5 & 100% Pure Electric EV)',
      'Volvo S90 & S60 (T5, T6 & T8 Recharge Luxury Sedans)',
      'Volvo V90 & V60 Cross Country (All-Road Luxury Wagons)',
      'Volvo C40 Recharge (100% Electric Compact Crossover)',
    ],
    diagnosticSoftware: 'Multi-Brand Computerized Diagnostics & Compatible Interfaces',
    commonIssuesAndFixes: [
      {
        issue: 'Volvo XC90 / XC60 T8 Twin-Engine "Hybrid System Service Required" Warning',
        solution: 'General OBD fault-code scanning, 12V battery checks, and Drive-E petrol engine/cooling diagnostics; high-voltage battery testing, ERAD electric axle service, or hybrid cooling-loop flushing requires a qualified Volvo EV/hybrid specialist.',
      },
      {
        issue: 'Drive-E 2.0L Twin-Charged (Supercharger + Turbo) Boost Loss & Intake Leaks',
        solution: 'General OBD fault-code scanning, boost-hose and intake leak inspection, and mechanical Drive-E engine and cooling checks (supercharger magnetic-clutch gap adjustment and module configuration are not offered).',
      },
      {
        issue: 'Four-C Active Air Suspension Dropping Overnight on XC90',
        solution: 'Air compressor pressure output test, front/rear air spring bladder leak check, valve block reseal, and height-sensor fault scanning.',
      },
      {
        issue: 'Aisin 8-Speed Automatic Gearbox Hesitation & Harsh Downshift',
        solution: 'Transmission fluid flush with Volvo-spec AW-1 fluid, solenoid checks, and supported transmission adaptation.',
      },
    ],
    specializedServices: [
      'Full-System Computer Scans & Module Diagnostics',
      'XC90 & XC60 T8 Drive-E Petrol Engine, Brake, Air Suspension & OBD Care',
      'Drive-E 2.0L Twin-Charged (Supercharger + Turbo) Engine Rebuilding',
      'Four-C Active Air Suspension Compressor & Air-Spring Leak Repair',
      'Aisin 8-Speed Automatic Transmission Fluid Flush with AW-1 Fluid',
      'Brake Pad, Rotor & Fluid Service & Computerized Wheel Alignment',
      'TPU Paint Protection Film (PPF) for Volvo XC90 & XC60',
    ],
    pricingRange: 'PKR 6,000 - PKR 320,000',
    faqs: [
      {
        question: 'Do you use computerized diagnostic software for Volvo models in Islamabad?',
        answer: 'Yes. We use multi-brand computerized diagnostic platforms with compatible interfaces for fault isolation and system diagnostics.',
      },
      {
        question: 'Can you service Volvo Drive-E 2.0L Turbo and Twin-Engine T8 Plug-in Hybrid powertrains?',
        answer: 'We service turbocharged and supercharged Drive-E petrol engines, Aisin 8-speed transmissions, Four-C air suspension, brakes, 12V electrical systems, and general OBD fault-code scanning on T8 Recharge models. HyperTune Garage does not inspect, test, or repair high-voltage batteries, ERAD electric rear axles, or hybrid cooling systems, which require a qualified specialist.',
      },
      {
        question: 'How do you diagnose Volvo XC90 and XC60 air suspension compressor and valve block faults?',
        answer: 'We test air compressor duty cycle and pneumatic valve block seals using computerized diagnostics, replacing leaky air bellows and performing height-sensor fault scans.',
      },
      {
        question: 'Can you scan Volvo warning lights or calibrate IntelliSafe, City Safety, and Pilot Assist?',
        answer: 'We perform general OBD fault-code scanning to read stored warning codes alongside mechanical, brake, suspension, and computerized wheel alignment services. HyperTune Garage does not perform IntelliSafe, City Safety, or Pilot Assist radar and windscreen camera calibration, which requires specialist dealer or ADAS equipment.',
      },
      {
        question: 'How often should Volvo Aisin 8-speed automatic transmission fluid be serviced?',
        answer: 'We recommend flushing Volvo Aisin 8-speed transmissions around every 50,000 km with Volvo-spec ATF fluid to preserve shift quality.',
      },
      {
        question: 'Do you source Volvo-spec brake pads, pollen filters, and engine cooling pumps?',
        answer: 'Yes. We source Volvo-spec service kits, cabin pollen filters, brake pads, and engine cooling pumps.',
      },
    ],
    seo: {
      title: 'Volvo Repair & Service Islamabad | HyperTune Garage',
      description: 'Independent Volvo workshop in Islamabad & Rawalpindi. Computerized diagnostics, XC90 & XC60 Drive-E engine repairs, Aisin transmission & Four-C air suspension care.',
      keywords: ['volvo repair islamabad', 'volvo specialist rawalpindi', 'volvo xc90 service', 'volvo xc60 maintenance', 'volvo t8 service', 'volvo diagnostic islamabad'],
    },
  },
];

export const brandsData: BrandItem[] = baseBrandsData.map((b) => {
  const meta = getRouteMetadata(`/brands/${b.slug}/`);
  return {
    ...b,
    seo: {
      ...b.seo,
      title: meta ? meta.title : (b.seo?.title || `${b.name} | HyperTune Garage`),
      description: meta ? meta.description : (b.seo?.description || b.tagline),
    },
  };
});

export function getBrandBySlug(slug?: string): BrandItem | undefined {
  if (!slug) return undefined;
  const cleanSlug = slug.toLowerCase().replace(/^\/+|\/+$/g, '').trim();
  if (!cleanSlug) return undefined;

  return brandsData.find((b) => b.slug === cleanSlug || b.id === cleanSlug);
}

export function getBrandDisplayName(fullName: string): string {
  const twoWordMatch = fullName.match(/^(Land Rover|Range Rover)\b/i);
  if (twoWordMatch) return twoWordMatch[1];
  return fullName.trim().split(/\s+/)[0] || fullName;
}


