
export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relation: string;
}

export interface Hospital {
  name: string;
  address: string;
  distance?: string;
  uri: string;
}

export interface AlertStatus {
  contactsNotified: boolean;
  hospitalsFound: Hospital[];
  locationSent: boolean;
  timestamp: string;
}

export enum AppState {
  IDLE = 'IDLE',
  EMERGENCY = 'EMERGENCY',
  SETUP = 'SETUP'
}
