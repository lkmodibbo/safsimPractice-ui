/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ResponseContact } from './ResponseContact';
import type { UmsRole } from './UmsRole';

export type UserResponse = {
  contacts?: Array<ResponseContact>;
  first_name?: string;
  id?: string;
  last_name?: string;
  other_name?: string;
  profile_pic?: string;
  roles?: Array<UmsRole>;
  secret?: string;
  staff_id?: string;
  status?: boolean;
  user_id?: string;
  username?: string;
};
