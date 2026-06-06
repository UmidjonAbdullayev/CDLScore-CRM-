export interface CrmCarrierProfileFields {
  location: string | null;
  power_units: string | null;
  company_driver_pay: string | null;
  owner_operator_percent: string | null;
  owner_operator_fees: string | null;
  hometime_policy: string | null;
  truck_fleet_details: string | null;
  experience_required: string | null;
  contract_type: string | null;
  log_modification: string | null;
  escrow_details: string | null;
  travel_lodging: string | null;
  lane_coverage: string | null;
  trailers: string | null;
  governed_speed: string | null;
  toll_programs: string | null;
  bonuses: string | null;
  passenger_policy: string | null;
  pet_policy: string | null;
  violations_policy: string | null;
  endorsements_required: string | null;
  updated_at?: string | null;
}

export interface CrmCarrierProfileBundle {
  company_id: string;
  name: string;
  mc_number: string;
  email: string;
  profile: CrmCarrierProfileFields;
}

export const CARRIER_PROFILE_SECTIONS: {
  title: string;
  icon: string;
  fields: { key: keyof CrmCarrierProfileFields; label: string; placeholder?: string }[];
}[] = [
  {
    title: 'Company basics',
    icon: 'ti-building',
    fields: [
      { key: 'location', label: 'Location / terminal', placeholder: 'City, state or region' },
      { key: 'power_units', label: 'Power units', placeholder: 'e.g. 45 trucks' },
      { key: 'experience_required', label: 'Experience required', placeholder: 'e.g. 2 years OTR' },
    ],
  },
  {
    title: 'Pay & contract',
    icon: 'ti-currency-dollar',
    fields: [
      { key: 'company_driver_pay', label: 'Company driver pay', placeholder: 'CPM, salary, per load…' },
      { key: 'owner_operator_percent', label: 'Owner-operator %', placeholder: 'e.g. 88% of load' },
      { key: 'owner_operator_fees', label: 'Owner-operator fees', placeholder: 'Dispatch, trailer, insurance…' },
      { key: 'contract_type', label: '1099 or W2', placeholder: 'W2, 1099, or both' },
      { key: 'escrow_details', label: 'Escrow details', placeholder: 'Amount, duration, release terms' },
    ],
  },
  {
    title: 'Operations',
    icon: 'ti-truck',
    fields: [
      { key: 'hometime_policy', label: 'Home time policy', placeholder: 'e.g. 2 days home every 14' },
      { key: 'truck_fleet_details', label: 'Truck models, years & miles', placeholder: 'Freightliner 2022, 450k mi…' },
      { key: 'trailers', label: 'Trailers', placeholder: 'Dry van, reefer, flatbed…' },
      { key: 'governed_speed', label: 'Governed speed limit', placeholder: 'e.g. 68 mph' },
      { key: 'lane_coverage', label: '48 states / dedicated lanes', placeholder: '48 states, regional, dedicated lanes…' },
      { key: 'log_modification', label: 'Log modification', placeholder: 'ELD type, exceptions…' },
    ],
  },
  {
    title: 'Travel & tolls',
    icon: 'ti-route',
    fields: [
      { key: 'travel_lodging', label: 'Transportation & lodging', placeholder: 'Provided, reimbursed, partial…' },
      { key: 'toll_programs', label: 'Fuel cards & tolls', placeholder: 'Fuel cards, BestPass, E-ZPass, PrePass…' },
    ],
  },
  {
    title: 'Bonuses & policies',
    icon: 'ti-gift',
    fields: [
      { key: 'bonuses', label: 'Bonuses', placeholder: 'Sign-on, safe driving, clean inspection, referral…' },
      { key: 'passenger_policy', label: 'Passenger policy', placeholder: 'Allowed / not allowed, conditions…' },
      { key: 'pet_policy', label: 'Pet policy', placeholder: 'Allowed / not allowed, deposit…' },
      { key: 'violations_policy', label: 'Violations allowed', placeholder: 'Types, max count, lookback years…' },
      { key: 'endorsements_required', label: 'Endorsements required', placeholder: 'Hazmat, tanker, doubles…' },
    ],
  },
];

export function emptyCarrierProfile(): CrmCarrierProfileFields {
  return {
    location: null,
    power_units: null,
    company_driver_pay: null,
    owner_operator_percent: null,
    owner_operator_fees: null,
    hometime_policy: null,
    truck_fleet_details: null,
    experience_required: null,
    contract_type: null,
    log_modification: null,
    escrow_details: null,
    travel_lodging: null,
    lane_coverage: null,
    trailers: null,
    governed_speed: null,
    toll_programs: null,
    bonuses: null,
    passenger_policy: null,
    pet_policy: null,
    violations_policy: null,
    endorsements_required: null,
  };
}
