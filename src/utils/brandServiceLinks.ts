export function getBrandServiceSlug(serviceLabel: string): string | undefined {
  const l = serviceLabel.toLowerCase();
  if (l.startsWith('paint correction') || l.startsWith('ceramic coating')) {
    return 'car-detailing';
  }
  if (/\bppf\b|paint protection film/.test(l)) {
    return 'paint-protection-film-ppf';
  }
  if (/car ac|cabin ac|refrigerant|12v (auxiliary )?battery|auto-electrical wiring/.test(l)) {
    return 'car-ac-repair';
  }
  if (/brake|suspension|airmatic|pasm|air-spring|wheel alignment|death wobble|power steering|steering rack/.test(l)) {
    return 'brake-suspension-steering';
  }
  if (/periodic (oil|preventive)|tune-up|routine (mechanical|hybrid-model)/.test(l)) {
    return 'maintenance-servicing';
  }
  if (
    /transmission|gearbox|\bcvt\b|\bdsg\b|\bpdk\b|\bdct\b|\bags\b|dual-clutch|valve body|quattro awd|symmetrical awd|transfer case|differential|axle regearing/.test(
      l
    )
  ) {
    return 'transmission-drivetrain';
  }
  if (/coolant|cooling system radiator|fuel system|injector/.test(l)) {
    return 'cooling-fuel-exhaust';
  }
  if (
    /engine (overhaul|rebuild|rebuilding|maintenance|servicing|timing)|timing chain|turbocharger|valvetronic|carbon (cleaning|de-coking)|cylinder/.test(
      l
    )
  ) {
    return 'engine-services';
  }
  if (/computer(ized)? .*?(scan|diagnostic)|full-system .*?(scan|diagnostic)|general obd/.test(l)) {
    return 'inspection-diagnostics';
  }
  return undefined;
}

export const SERVICE_INLINE_LINKS: Record<string, [string, string][]> = {
  'paint-protection-film-ppf': [
    ['Car Detailing', 'car-detailing'],
    ['Vehicle Wrap', 'vehicle-wrap'],
  ],
  'maintenance-servicing': [['Inspection & Diagnostics', 'inspection-diagnostics']],
  'car-detailing': [['Body Repair & Paint', 'body-repair-paint']],
  'body-repair-paint': [
    ['Car Detailing', 'car-detailing'],
    ['PPF', 'paint-protection-film-ppf'],
  ],
};

export const PRIORITY_SERVICE_LINKS: [string, string][] = [
  ['Paint Protection Film (PPF)', 'paint-protection-film-ppf'],
  ['Tune-Up & Periodic Maintenance', 'maintenance-servicing'],
  ['Car Detailing & Ceramic Coating', 'car-detailing'],
  ['Computerized Diagnostics & Inspection', 'inspection-diagnostics'],
  ['Brake, Suspension & Wheel Alignment', 'brake-suspension-steering'],
  ['Body Repair & Paint', 'body-repair-paint'],
  ['Car AC & Electrical Repair', 'car-ac-repair'],
];
