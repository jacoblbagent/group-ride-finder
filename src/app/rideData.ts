

export interface RouteEntry {
  name: string;
  system: string;
  coords: [number, number];
  region: 'Charlotte Metro' | 'Pisgah / Dupont' | 'Piedmont / Other';
}

const routeSystems: RouteEntry[] = [
  // ── Charlotte Metro ──
  { name: 'Backyard Trails',                     system: 'Park Road Park',                    coords: [35.1300, -80.8500], region: 'Charlotte Metro' },
  { name: 'Park Road Park Loop',                 system: 'Park Road Park',                    coords: [35.1402, -80.8560], region: 'Charlotte Metro' },
  { name: 'Renaissance Park Loop',               system: 'Renaissance Park',                  coords: [35.1900, -80.8739], region: 'Charlotte Metro' },
  { name: 'Rocky Branch Greenway',               system: 'Rocky Branch Park',                 coords: [35.1859, -80.8288], region: 'Charlotte Metro' },
  { name: 'Colonel Beatty Loop',                 system: 'Colonel Beatty Park',               coords: [35.1196, -80.7230], region: 'Charlotte Metro' },
  { name: 'Sherman Branch Ride',                 system: 'Sherman Branch Nature Preserve',     coords: [35.0979, -80.7081], region: 'Charlotte Metro' },
  { name: 'McAlpine Creek Ride',                 system: 'McAlpine Creek Park',               coords: [35.1497, -80.7382], region: 'Charlotte Metro' },
  { name: 'Anne Springs Greenway Loop',          system: 'Anne Springs Close',                coords: [35.0218, -80.8728], region: 'Charlotte Metro' },
  { name: 'USNWC XC Loop',                       system: 'USNWC',                             coords: [35.2561, -80.9819], region: 'Charlotte Metro' },
  { name: 'Airline Bike Park Trails',            system: 'Airline Bike Park',                 coords: [35.2350, -81.0100], region: 'Charlotte Metro' },
  { name: 'Ballantyne District Ride',            system: 'Ballantyne District Park',           coords: [35.0450, -80.8500], region: 'Charlotte Metro' },
  { name: 'Southview Park Ride',                 system: 'Southview Park',                    coords: [35.1620, -80.8900], region: 'Charlotte Metro' },
  { name: 'North Mecklenburg Ride',              system: 'North Mecklenburg Park',            coords: [35.4059, -80.8426], region: 'Charlotte Metro' },
  { name: 'Mountain Island Park Ride',           system: 'Mountain Island Park',              coords: [35.3230, -80.9892], region: 'Charlotte Metro' },
  { name: 'Fisher Farm Park Ride',               system: 'Fisher Farm Park',                  coords: [35.4245, -80.8322], region: 'Charlotte Metro' },
  { name: 'Cedar Valley Bike Park',              system: 'Cedar Valley Bike Park',            coords: [35.4503, -80.8135], region: 'Charlotte Metro' },
  { name: 'Lake Norman Loop',                    system: 'Lake Norman State Park',            coords: [35.5063, -80.9462], region: 'Charlotte Metro' },
  { name: 'George Poston Park Ride',             system: 'George Poston Park',                coords: [35.2801, -81.0962], region: 'Charlotte Metro' },
  { name: 'Church Street Park',                  system: 'Matthews Trail Network',            coords: [35.1168, -80.7237], region: 'Charlotte Metro' },
  { name: 'Four Mile Creek Greenway',            system: 'Matthews Trail Network',            coords: [35.1073, -80.7302], region: 'Charlotte Metro' },

  // ── Pisgah / Dupont ──
  { name: 'Bennett Gap Trail',                   system: 'Pisgah National Forest',            coords: [35.2803, -82.7704], region: 'Pisgah / Dupont' },
  { name: 'Farlow Gap',                          system: 'Pisgah National Forest',            coords: [35.2439, -82.7856], region: 'Pisgah / Dupont' },
  { name: 'Trace Ridge',                         system: 'Pisgah National Forest',            coords: [35.2588, -82.7401], region: 'Pisgah / Dupont' },
  { name: 'Clawhammer Trail',                    system: 'Pisgah National Forest',            coords: [35.2222, -82.6988], region: 'Pisgah / Dupont' },
  { name: 'Kitsuma Trail',                       system: 'Pisgah National Forest',            coords: [35.5722, -82.3114], region: 'Pisgah / Dupont' },
  { name: 'Black Mountain Trail',                system: 'Pisgah National Forest',            coords: [35.6128, -82.3216], region: 'Pisgah / Dupont' },
  { name: 'Cat Gap Loop',                        system: 'Pisgah National Forest',            coords: [35.1538, -82.7432], region: 'Pisgah / Dupont' },
  { name: 'John Rock Trail',                     system: 'Pisgah National Forest',            coords: [35.2785, -82.7956], region: 'Pisgah / Dupont' },
  { name: 'Ridgeline Trail',                     system: 'Dupont State Forest',               coords: [35.1958, -82.6278], region: 'Pisgah / Dupont' },
  { name: 'Corn Mill Shoals',                    system: 'Dupont State Forest',               coords: [35.2103, -82.6012], region: 'Pisgah / Dupont' },
  { name: 'Little River Trail',                  system: 'Dupont State Forest',               coords: [35.1784, -82.6078], region: 'Pisgah / Dupont' },
  { name: 'Kanuga Trail',                        system: 'Dupont State Forest',               coords: [35.1698, -82.6374], region: 'Pisgah / Dupont' },
  { name: 'Hickory Mountain Loop',               system: 'Dupont State Forest',               coords: [35.2046, -82.6140], region: 'Pisgah / Dupont' },

  // ── Piedmont / Other ──
  { name: 'Uwharrie Trail Ride',                 system: 'Uwharrie National Forest',          coords: [35.3869, -79.9904], region: 'Piedmont / Other' },
  { name: 'Crowders Mountain Ride',              system: 'Crowders Mountain State Park',      coords: [35.2181, -81.2917], region: 'Piedmont / Other' },
  { name: 'Kings Mountain Ride',                 system: 'Kings Mountain State Park',         coords: [35.1206, -81.3389], region: 'Piedmont / Other' },
  { name: 'Foothills Trail Segment',             system: 'Sumter National Forest',            coords: [35.0788, -82.7265], region: 'Piedmont / Other' },
  { name: 'Stumphouse Tunnel Ride',              system: 'Stumphouse Mountain',               coords: [34.7889, -83.0281], region: 'Piedmont / Other' },
  { name: 'Cane Creek Ride',                     system: 'Cane Creek Park',                   coords: [34.9334, -80.6579], region: 'Charlotte Metro' },
  { name: 'Hornets Nest Ride',                   system: 'Hornets Nest Park',                 coords: [35.4201, -80.9018], region: 'Charlotte Metro' },
  { name: 'Lake Norman State Park Loop',         system: 'Lake Norman State Park',            coords: [35.5063, -80.9462], region: 'Charlotte Metro' },
];

export default routeSystems;

export const findRoute = (name: string): RouteEntry | undefined =>
  routeSystems.find((t) => t.name.toLowerCase() === name.toLowerCase());

export const searchRoutes = (query: string): RouteEntry[] => {
  const q = query.toLowerCase();
  return routeSystems.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.system.toLowerCase().includes(q) ||
      t.region.toLowerCase().includes(q)
  );
};

export const uniqueSystems = (): string[] =>
  [...new Set(routeSystems.map((t) => t.system))].sort();

export const uniqueRegions = (): string[] =>
  [...new Set(routeSystems.map((t) => t.region))];