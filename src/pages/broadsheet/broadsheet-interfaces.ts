interface GeneralResultType {
  end_of_term_comments: string | null;
  result: ResultType;
  result_approved: boolean;
  student: Record<string, string>;
}

export type BroadSheetTermType = {
  session: { id: string };
  term_type: string;
};

export type ResultType = {
  assessment_id: string | null;
  assessment_name: string;
  average_score: number;
  comments: string;
  final_average: number;
  grade: string;
  highest_score: number;
  lowest_score: number;
  out_of: number;
  percentage: number;
  position: number;
  score: number;
  status?: any;
};

export type ClassInformationType = {
  arm: string;
  arm_id: string | null;
  early_years: boolean;
  id: string;
  name: string;
  short_name: string;
  term: BroadSheetTermType | null;
};

export type CumulativeSubjectResultType = {
  abbreviation: string;
  result: ResultType;
  subject_comment: string;
  subject_id: string;
};

export interface SubjectOfferedType {
  abbreviation: string;
  alias: string;
  id?: string;
  subject_code: string;
  subject_name: string;
}
export interface SubjectResultType extends SubjectOfferedType {
  assessment_results: {
    assessment_breakdowns: any[];
    result: ResultType;
  }[];
  result: ResultType;
  subject_comment: string;
  subject_id: string;
}
export interface CumulativeStudentResultInterface extends GeneralResultType {
  subject_results: CumulativeSubjectResultType[];
}

export interface StudentResultInterface extends GeneralResultType {
  class_information: ClassInformationType;
  term: BroadSheetTermType;
  subject_results: SubjectResultType[];
}

export interface TermData {
  current_term: boolean;
  end_date: string;
  initialized: boolean;
  next_term_start_date: string;
  school_term_definition: Record<string, any>;
  session: { id: string; name: string };
  start_date: string;
  term_id: string;
}
