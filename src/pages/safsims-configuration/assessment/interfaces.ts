export type BreakdownProps = {
  assessment_breakdown_name: string;
  percentage: number;
  breakdown_order: number;
};
export type AssessmentProps = {
  assessment_name: string;
  percentage: number;
  assessment_order: number;
  assessment_type: string;
};

export interface AssessmentsBreakdownsI {
  assessment: AssessmentProps;
  breakdowns: BreakdownProps[];
}
export interface AssessmentTemplateDataI {
  assessment_format_name: string;
  assessment: AssessmentProps[];
}
