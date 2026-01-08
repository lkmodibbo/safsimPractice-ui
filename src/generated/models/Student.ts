/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { City } from './City';
import type { Country } from './Country';
import type { Lga } from './Lga';
import type { State } from './State';

export type Student = {
  active_status: 'ACTIVE' | 'INACTIVE';
  arm_id?: string;
  arm_name?: string;
  city?: City;
  class_level_id?: string;
  class_level_name?: string;
  country?: Country;
  custom_id?: string;
  date_created?: string;
  deleted: boolean;
  dob?: string;
  early_years?: boolean;
  email?: string;
  first_name: string;
  full_name?: string;
  full_name_starting_with_first_name?: string;
  gender: 'FEMALE' | 'MALE' | 'UNDEFINED';
  height?: string;
  home_address?: string;
  id: string;
  last_modified?: string;
  lga?: Lga;
  other_names?: string;
  phone?: string;
  postal_code?: string;
  profile_pic?: string;
  state?: State;
  student_id: string;
  surname: string;
  user_id?: string;
  user_type?: 'PARENT' | 'STAFF' | 'STUDENT';
  weight?: string;
};
