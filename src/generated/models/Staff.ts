/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { City } from './City';
import type { Country } from './Country';
import type { Lga } from './Lga';
import type { State } from './State';

export type Staff = {
  account_number?: string;
  active_status: 'ACTIVE' | 'INACTIVE';
  bank_name?: string;
  city?: City;
  country?: Country;
  custom_id?: string;
  date_created?: string;
  deleted: boolean;
  dob?: string;
  email: string;
  first_name: string;
  full_name?: string;
  full_name_starting_with_first_name?: string;
  gender: 'FEMALE' | 'MALE' | 'UNDEFINED';
  home_address?: string;
  id: string;
  last_modified?: string;
  lga?: Lga;
  marital_status?: 'MARRIED' | 'SINGLE';
  nhf_number?: string;
  nok_address?: string;
  nok_email?: string;
  nok_first_name?: string;
  nok_other_names?: string;
  nok_phone?: string;
  nok_relationship?: string;
  nok_surname?: string;
  other_names?: string;
  pfa_name?: string;
  pfa_number?: string;
  phone?: string;
  postal_code?: string;
  profile_pic?: string;
  signature?: string;
  staff_id: string;
  staff_type: 'ACADEMIC' | 'NON_ACADEMIC';
  state?: State;
  surname: string;
  user_id?: string;
  user_type?: 'PARENT' | 'STAFF' | 'STUDENT';
};
