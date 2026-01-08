export interface IClassSetting {
  active_status: string;
  arms: any;
  assessments: any;
  class_order: number;
  date_created: Date;
  deleted: boolean;
  early_years: boolean;
  id: string;
  last_modified?: Date | null;
  name: string;
  short_name: string;
  score_entry_timeframes: any;
}

type active_status = 'ACTIVE' | 'INACTIVE';

export interface IClassArm {
  id: string;
  active_status: active_status;
  assigned: boolean;
  date_created: Date;
  deleted: boolean;
  name: string;
}

export interface IFormTeacher {
  full_name: string;
  id: string;
  profile_url: string;
  staff_id: string;
}

export interface ITermDefinitionItem {
  id: string;
  name: string;
  definition_order: number;
  term_definition: {
    definition_order: number;
    id: string;
    description: string;
  };
}

export interface IAllExistingTerm {
  current_term: boolean;
  end_date: Date;
  initialized: boolean;
  next_term_start_date: Date;
  start_date: Date;
  term_id: string;
  school_term_definition: ITermDefinitionItem;
  session: {
    id: string;
    name: string;
  };
}

export interface IClassInfo {
  arm: IClassArm;
  assistant_form_teacher: IFormTeacher;
  class_level: IClassSetting;
  main_form_teacher: IFormTeacher;
  term: IAllExistingTerm;
}

export interface StudentInfoType {
  studentId: string;
  armId: string;
  classLevelId: string;
}
