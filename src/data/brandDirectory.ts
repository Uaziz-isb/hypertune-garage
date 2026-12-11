export interface BrandDirectoryItem {
  id: string;
  slug: string;
  name: string;
  diagnosticSoftware: string;
}

const rawDirectory: readonly [string, string, string, string][] = [
  ['bmw-specialist', 'bmw-repair-islamabad', 'BMW Repair & Maintenance Specialist Islamabad', 'Multi-Brand Computerized Diagnostics & Live Telemetry Interface'],
  ['mercedes-specialist', 'mercedes-service-islamabad', 'Mercedes-Benz Luxury & AMG Specialist Workshop Islamabad', 'Multi-Brand Computerized Diagnostics & Live Module Telemetry'],
  ['audi-specialist', 'audi-repair-islamabad', 'Audi & German VAG Specialist Workshop Islamabad', 'Multi-Brand Computerized Diagnostics & VAG Module Interface'],
  ['porsche-specialist', 'porsche-repair-islamabad', 'Porsche High-Performance Engineering Specialist Islamabad', 'Multi-Brand Computerized Diagnostics & Live Sensor Telemetry'],
  ['toyota-specialist', 'toyota-repair-islamabad', 'Toyota Repair & Maintenance Specialist Islamabad', 'Multi-Brand Computerized Diagnostics & OBD Fault-Code Scanning'],
  ['honda-specialist', 'honda-service-islamabad', 'Honda Turbo & Hybrid Specialist Workshop Islamabad', 'Multi-Brand Computerized Diagnostics & Live Telemetry Interface'],
  ['suzuki-specialist', 'suzuki-repair-islamabad', 'Suzuki Repair & Servicing Specialist Islamabad', 'Multi-Brand Computerized Diagnostics & OBD-II CAN Interface'],
  ['hyundai-specialist', 'hyundai-repair-islamabad', 'Hyundai Specialist Repair & Service Center Islamabad', 'Multi-Brand Computerized Diagnostics & Compatible VCI Interface'],
  ['kia-specialist', 'kia-repair-islamabad', 'Kia Specialist Workshop & Maintenance Islamabad', 'Multi-Brand Computerized Diagnostics & Compatible VCI Interface'],
  ['changan-specialist', 'changan-repair-islamabad', 'Changan Specialist Workshop Islamabad', 'Multi-Brand Computerized Diagnostic Scanners & CAN Telemetry Interfaces'],
  ['haval-specialist', 'haval-service-islamabad', 'Haval & Great Wall Motors Specialist Islamabad', 'Multi-Brand Computerized Diagnostics & OBD Telemetry Scanner'],
  ['mg-specialist', 'mg-repair-islamabad', 'MG Mechanical & Diagnostic Specialist Workshop Islamabad', 'Multi-Brand Computerized Diagnostics & OBD Fault-Code Scanning'],
  ['byd-specialist', 'byd-ev-service-islamabad', 'BYD Mechanical, Diagnostic & PPF Care Islamabad', 'Multi-Brand Computerized OBD Diagnostics & Fault-Code Scanning'],
  ['chery-specialist', 'chery-repair-islamabad', 'Chery Specialist Workshop & Turbo Care Islamabad', 'Multi-Brand Computerized Diagnostics & Hybrid Telemetry Interface'],
  ['isuzu-specialist', 'isuzu-dmax-repair-islamabad', 'Isuzu D-Max & Commercial 4x4 Specialist Islamabad', 'Multi-Brand Computerized Diagnostics & Diesel Common Rail Testing'],
  ['faw-specialist', 'faw-repair-islamabad', 'FAW Specialist Repair & Fleet Maintenance Islamabad', 'FAW Diagnostic Scanner & OBD-II Multiplexer'],
  ['daihatsu-specialist', 'daihatsu-service-islamabad', 'Daihatsu Japanese Kei Car Specialist Islamabad', 'Computerized Multi-Brand Diagnostic Scanners & Global OBD-II CAN Interface'],
  ['nissan-specialist', 'nissan-repair-islamabad', 'Nissan Specialist Workshop & Xtronic CVT Care Islamabad', 'Multi-Brand Computerized Diagnostics, CAN Bus Interfaces & OBD Fault-Code Scanning'],
  ['mitsubishi-specialist', 'mitsubishi-repair-islamabad', 'Mitsubishi 4x4 & JDM Specialist Islamabad', 'Multi-Brand Computerized Diagnostic Software & Compatible VCI Interface'],
  ['mazda-specialist', 'mazda-service-islamabad', 'Mazda SkyActiv Specialist Workshop Islamabad', 'Multi-Brand Computerized Diagnostic System & Compatible VCI Interface'],
  ['subaru-specialist', 'subaru-boxer-repair-islamabad', 'Subaru Boxer & Symmetrical AWD Specialist Islamabad', 'Multi-Brand Computerized Diagnostic Scanners & AWD Telemetry Software'],
  ['lexus-specialist', 'lexus-hybrid-repair-islamabad', 'Lexus Mechanical & Diagnostic Specialist Workshop Islamabad', 'Multi-Brand Computerized Diagnostic Software & OBD Fault-Code Scanning'],
  ['land-rover-specialist', 'land-rover-repair-islamabad', 'Land Rover Specialist Workshop Islamabad', 'Multi-Brand Computerized Diagnostics & Air Suspension Leak Testing'],
  ['range-rover-specialist', 'range-rover-service-islamabad', 'Range Rover Specialist Workshop Islamabad', 'Multi-Brand Computerized Diagnostics & Air Suspension Testing'],
  ['jeep-specialist', 'jeep-repair-islamabad', 'Jeep 4x4 & American SUV Specialist Islamabad', 'Multi-Brand Computerized Diagnostic Suite & Compatible Interfaces'],
  ['ford-specialist', 'ford-service-islamabad', 'Ford Specialist Workshop Islamabad', 'Multi-Brand Computerized Diagnostic System & Compatible Interface'],
  ['chevrolet-specialist', 'chevrolet-repair-islamabad', 'Chevrolet & GM Specialist Workshop Islamabad', 'Multi-Brand Computerized Diagnostic System & Compatible Interfaces'],
  ['volvo-specialist', 'volvo-repair-islamabad', 'Volvo Mechanical & Diagnostic Specialist Islamabad', 'Multi-Brand Computerized Diagnostics & Compatible Interfaces'],
];

export const brandDirectory: BrandDirectoryItem[] = rawDirectory.map(
  ([id, slug, name, diagnosticSoftware]) => ({ id, slug, name, diagnosticSoftware })
);

export function getBrandDisplayName(fullName: string): string {
  const twoWordMatch = fullName.match(/^(Land Rover|Range Rover)\b/i);
  if (twoWordMatch) return twoWordMatch[1];
  return fullName.trim().split(/\s+/)[0] || fullName;
}
