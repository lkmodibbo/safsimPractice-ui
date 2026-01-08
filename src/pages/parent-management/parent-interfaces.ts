import { ICountry, ILga, IState } from 'pages/safsims-configuration/classArmProfile/interface';
import { SelectOptionType } from 'utils/types';

type active_status = 'ACTIVE' | 'INACTIVE';

export interface IOtherInfo {
  nok_address: string;
  nok_email: string;
  nok_first_name: string;
  nok_other_name: string;
  nok_phone: string;
  nok_relationship: string;
  nok_surname: string;
}

export interface IParentBio {
  gender: string;
  parent_id: string;
  other_names: string;
  first_name: string;
  surname: string;
  email: string;
  phone: string;
  image: string;
  occupation: string;
  country: {
    label: string;
    value: any;
    iso3: string;
  };
  state: SelectOptionType;
  city?: SelectOptionType;
  lga: SelectOptionType;
  postal_code?: string;
  home_address: string;
}

export interface IParentDto {
  parent_id: string;
  parent_ums_id: string;
  first_name: string;
  surname: string;
  other_names: string;
  gender: 'FEMALE' | 'MALE';
  email: string;
  phone: string;
  dob?: string;
  profile_pic: string;
  occupation: string;
  country: ICountry;
  state: IState | null;
  lga: ILga | null;
  home_address: string;
  linked_students: {
    relationship_type: string;
    student: ILinkedChild;
  }[];
  active_status: active_status;
  student_link?: {
    parent_id: string;
    relationship_type: string;
    student_id: string;
  }[];
}

export interface ILinkedChild {
  relationship_type?: string;
  country: ICountry;
  class_level_id?: string | null;
  class_level_name?: string | null;
  dob: string;
  email: string;
  first_name: string;
  gender: string;
  height?: string | null;
  home_address: string;
  lga: ILga | null;
  other_names: string | null;
  phone: string;
  state: IState | null;
  student_id: string;
  surname: string;
  weight?: string | null;
  profile_pic?: string;
  image?: string;
  id: string;
  active_status?: active_status;
  arm_name?: string | null;
  date_created?: string;
  deleted?: boolean;
  last_modified?: string | null;
  parents?: any;
}
