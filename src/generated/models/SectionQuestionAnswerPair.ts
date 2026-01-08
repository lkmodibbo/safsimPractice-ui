/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type SectionQuestionAnswerPair = {
  answer?: string;
  answer_option_color?: string;
  is_visible_in_report?: boolean;
  is_visible_in_report_header?: boolean;
  question?: string;
  question_type?:
    | 'BOOK'
    | 'BOOK_RANGE'
    | 'CHECKLIST'
    | 'CHECK_BOX'
    | 'DROP_DOWN'
    | 'PERSONA'
    | 'TEXT';
};
