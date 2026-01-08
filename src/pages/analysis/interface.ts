import { ArmDto, ClassLevelDto, ClassLevelLiteDto, SubjectDto } from 'generated';

export type AnalysisProgressDto = {
  percent: number;
  color: string;
  label: string;
};

export type AttendanceStatusDto = {
  total: number;
  present: number;
  late: number;
  absent: number;
  not_taken: number;
};

type SchoolTermPerformanceDto = {
  arm: ArmDto;
  class_average: number;
  lowest_average: number;
  highest_average: number;
  total_students_in_class: number;
};

type PerformanceAnalysisDto = {
  subject: string;
  class_average: number;
  lowest_score: number;
  highest_score: number;
};

type SubjectPerformanceAnalysis = {
  arm: ArmDto;
  subjects_offered: SubjectDto[];
  performance_analysis: PerformanceAnalysisDto[];
};

export type SchoolPerformanceAnalysisDto = {
  class_level: ClassLevelDto;
  total_students: number;
  arms_in_class: ArmDto[];
  term_performances: SchoolTermPerformanceDto[];
};

export type SubjectBreakdownPerformanceAnalysisDto = {
  class_level: ClassLevelLiteDto;
  subject_performance_analysis: SubjectPerformanceAnalysis[];
};
