/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { BasicSchoolInformationDto } from './BasicSchoolInformationDto';
import type { Contact } from './Contact';
import type { UserRole } from './UserRole';

export type User = {
  basic_school_information_dto?: BasicSchoolInformationDto;
  blocked?: boolean;
  contacts?: Array<Contact>;
  created_at?: string;
  first_name?: string;
  id?: string;
  last_ip?: string;
  last_name?: string;
  organisation?: string;
  product?: string;
  roles?: Array<UserRole>;
  secret_change_on_login?: boolean;
  user_type?: Array<'PARENT' | 'STAFF' | 'STUDENT'>;
  username?: string;
  verified?: boolean;
};
