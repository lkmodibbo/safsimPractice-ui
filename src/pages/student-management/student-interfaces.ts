import { ParentDto, StudentDto, StudentLiteDto } from 'generated';
import { SelectOptionType } from 'utils/types';

export type StudentBioType = {
  country: any;
  dob: string;
  email: string;
  first_name: string;
  gender: string;
  height?: string | null;
  home_address: string;
  lga: SelectOptionType;
  city?: SelectOptionType;
  other_names: string | null;
  phone: string;
  state: any;
  student_id: string;
  surname: string;
  weight?: string | null;
  profile_pic?: string;
  image?: string;
  id?: string;
  active_status?: string;
  arm_name?: string | null;
  arm_id?: string | null;
  class_level_id?: string | null;
  class_level_name?: string | null;
  date_created?: string;
  deleted?: boolean;
  last_modified?: string | null;
  parents?: any[];
  postal_code?: string;
};

export type StudentCurrentDocumentType = {
  aws_s3_key: string;
  document_name: string;
};

export type StudentReportDto = {
  class_name: string;
  students: StudentDto[];
};

export type StudentExcelReportType = {
  fileName: string;
  column: any[];
  students: StudentReportDto[];
  parents?: ParentDto[];
};

export type StudentExcelReportLmsType = {
  fileName: string;
  column: any[];
  students: StudentLiteDto[];
};
