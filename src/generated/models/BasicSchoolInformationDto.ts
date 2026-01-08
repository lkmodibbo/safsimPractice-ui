/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { Country } from './Country';
import type { State } from './State';

export type BasicSchoolInformationDto = {
  acquisition_type?: 'ACADA_PLUS' | 'MADRASA' | 'PLG' | 'UBEC';
  address?: string;
  billing_cycle?: 'MONTHLY' | 'TERMLY';
  color?: string;
  country?: Country;
  currency?: 'AUD' | 'EUR' | 'GBP' | 'GHC' | 'KES' | 'NGN' | 'USD';
  email?: string;
  kyc_completed?: boolean;
  logo?: string;
  motto?: string;
  on_subscription_plan?: boolean;
  owner?: string;
  parent_one_on_one_chat_enabled?: boolean;
  phone_number?: string;
  principal_signature?: string;
  school_id?: string;
  school_name?: string;
  school_type?: 'PRIVATE' | 'PUBLIC';
  school_url?: string;
  score_entry_time_frame?: boolean;
  short_name?: string;
  state?: State;
  students_always_madrasa_exam_ready?: boolean;
  support_email?: string;
  support_phone_number?: string;
  uses_academic_profile?: boolean;
  uses_collaborator_role?: boolean;
  uses_evaluator_role?: boolean;
  uses_grading_evaluation?: boolean;
  uses_projection?: boolean;
  uses_scores?: boolean;
  uses_subject_grouping?: boolean;
  uses_subject_traits?: boolean;
  website?: string;
};
