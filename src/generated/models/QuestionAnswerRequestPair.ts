/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type QuestionAnswerRequestPair = {
  chapter_id?: string;
  check_box_selected?: boolean;
  check_list_option_ids?: Array<string>;
  drop_down_option_id?: string;
  persona?: string;
  question_comments?: string;
  question_id: string;
  start_verse_number?: number;
  stop_verse_number?: number;
  text_area_value?: string;
  verse_number?: number;
};
