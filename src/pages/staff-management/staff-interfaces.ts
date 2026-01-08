import { SelectOptionType } from 'utils/types';

export interface IOtherInfo {
  nok_address: string;
  nok_email: string;
  nok_first_name: string;
  nok_other_name: string;
  nok_phone: string;
  nok_relationship: string;
  nok_surname: string;
}

export interface IStaffBio {
  gender: string;
  staff_type: string;
  staff_id: string;
  other_names: string;
  first_name: string;
  surname: string;
  email: string;
  phone: string;
  image?: string;
  profile_pic: string;
  signature: string;
  dob: string;
  marital_status: {
    label: string;
    value: string;
  };
  city?: SelectOptionType;
  country: {
    label: string;
    value: string;
    iso3: string;
  } | null;
  state: SelectOptionType;
  lga: SelectOptionType;
  postal_code?: string;
  home_address: string;
}
