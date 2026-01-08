import { Box, Button, Checkbox, Grid, Input, Select, Text } from '@flexisaf/flexibull2';
import { QuillEditor } from 'components/Editor/QuilEditor';
import { Theme } from 'config/theme';
import {
  BookResponse,
  ProjectionConfigDto,
  QuestionAnswerRequestPair,
  StudentProjectionAssessmentResponse,
} from 'generated';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import { SelectOptionType } from 'utils/types';

export type SaveStudentAssessmentType = {
  questionAnswerPair: QuestionAnswerRequestPair[];
  weekly_assessment_id: string;
  general_comments: string;
  pages: number;
  lines: number;
  revision: boolean;
};

type AssessmentSheetProps = {
  studentAssessment: StudentProjectionAssessmentResponse;
  form: any;
  onSave: (payload: SaveStudentAssessmentType) => any;
  loadingSave: boolean;
  position: number;
  pageOptions: SelectOptionType[];
  lineOptions: SelectOptionType[];
  dateValue: string;
  books: BookResponse[];
  projectionConfig: ProjectionConfigDto;
  personaList: SelectOptionType[];
  deleteAssessment: () => void;
};

const AssessmentSheet = ({
  studentAssessment,
  form,
  onSave,
  loadingSave,
  position,
  pageOptions,
  lineOptions,
  dateValue,
  books,
  projectionConfig,
  personaList,
  deleteAssessment,
}: AssessmentSheetProps) => {
  const {
    getFieldProps,
    getFieldError,
    validateFields,
    setFieldsValue,
    resetFields,
    resetField,
    getFieldValue,
  } = form;

  const isTrackingProgress = projectionConfig?.track_progress && position === 0;

  const [isRevisionAssessment, setIsRevisionAssessment] = useState(
    studentAssessment?.revision ? true : false,
  );

  useEffect(() => {
    resetFields();
    if (isRevisionAssessment !== studentAssessment?.revision) {
      setIsRevisionAssessment(studentAssessment?.revision ? true : false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentAssessment]);

  const onSubmit = () => {
    validateFields(async (error, values) => {
      if (!error) {
        const data = {
          questionAnswerPair: [] as QuestionAnswerRequestPair[],
          weekly_assessment_id: studentAssessment?.weekly_assessment?.id as string,
          general_comments: '',
          pages: isTrackingProgress ? values?.pages?.value : studentAssessment?.pages || 0,
          lines: isTrackingProgress ? values?.lines?.value : studentAssessment?.lines || 0,
          revision: isRevisionAssessment,
        };

        studentAssessment?.question_answer_pairs?.forEach((item) => {
          let text_area_value = '';
          let check_box_selected = false;
          let drop_down_option_id = '';
          const check_list_option_ids: string[] = [];

          const isCheckBoxType =
            item?.question?.weekly_assessment_answer_option_type === 'CHECK_BOX';
          const isBookType = item?.question?.weekly_assessment_answer_option_type === 'BOOK';
          const isBookRangeType =
            item?.question?.weekly_assessment_answer_option_type === 'BOOK_RANGE';
          const isPersona = item?.question?.weekly_assessment_answer_option_type === 'PERSONA';

          if (isCheckBoxType) {
            check_box_selected = values[`${item?.question?.id}`] ? true : false;
          }

          if (item?.question?.weekly_assessment_answer_option_type === 'TEXT') {
            text_area_value = values[`${item?.question?.id}`];
          }
          if (item?.question?.weekly_assessment_answer_option_type === 'DROP_DOWN') {
            drop_down_option_id = values[`${item?.question?.id}`]
              ? values[`${item?.question?.id}`]?.value
              : '';
          }

          if (item?.question?.weekly_assessment_answer_option_type === 'CHECKLIST') {
            item?.question?.weekly_assessment_answer_options?.forEach((op) => {
              const checkListOptionValue = getFieldValue(`${op?.id}`);
              if (checkListOptionValue && op?.id) {
                check_list_option_ids.push(op?.id);
              }
            });
          }

          data.questionAnswerPair.push({
            check_box_selected: check_box_selected,
            drop_down_option_id: drop_down_option_id,
            text_area_value: text_area_value,
            check_list_option_ids: check_list_option_ids,
            question_comments: isCheckBoxType ? values[`${item?.question?.id}_comments`] : '',
            question_id: item?.question?.id as string,
            chapter_id:
              isBookType || isBookRangeType
                ? values[`chapter_${item?.question?.id}`]?.value
                : undefined,
            verse_number: isBookType ? values[`verse_${item?.question?.id}`]?.value : undefined,
            start_verse_number: isBookRangeType
              ? values[`start_verse_${item?.question?.id}`]?.value
              : undefined,
            stop_verse_number: isBookRangeType
              ? values[`stop_verse_${item?.question?.id}`]?.value
              : undefined,
            persona: isPersona ? values[`${item?.question?.id}`]?.value : undefined,
          });
        });

        onSave(data);
      }
    });
  };

  const modiQuestionList =
    studentAssessment?.question_answer_pairs
      ?.sort((a, b) => {
        if (
          (a?.question?.weekly_assessment_question_order || 0) >
          (b?.question?.weekly_assessment_question_order || 0)
        ) {
          return 1;
        } else {
          return -1;
        }
      })
      ?.filter((q) => !q?.question?.deleted) ?? [];

  return (
    <Box>
      <>
        <Grid default="max-content auto max-content">
          <Box />
          <Box />
          <Box display="inline-flex" style={{ alignItems: 'center' }}>
            <Box>
              <span
                onClick={() => deleteAssessment()}
                style={{ cursor: 'pointer', color: Theme.PrimaryRed }}
              >
                <i className="saf-trash" /> Delete
              </span>
            </Box>
            <Box margin="auto 0">
              <Button pale spaceLeft onClick={() => resetFields()}>
                Reset
              </Button>
            </Box>
            <Box pad="10px 0">
              <Button
                spaceLeft
                loading={loadingSave}
                disabled={loadingSave}
                onClick={() => onSubmit()}
              >
                Save entry
              </Button>
            </Box>
          </Box>
        </Grid>
        {isTrackingProgress ? (
          <Box pad="10px 0 ">
            <span
              onClick={() => setIsRevisionAssessment(!isRevisionAssessment)}
              style={{ cursor: 'pointer' }}
            >
              <Checkbox
                label={'This is a revision week record.'}
                size="15px"
                checked={isRevisionAssessment}
              />
            </span>
          </Box>
        ) : null}
        {isTrackingProgress && (
          <Box pad="10px 0">
            <Grid default="repeat(4, 1fr)" md="repeat(3, 1fr)" sm="repeat(2, 1fr)">
              <Select
                spaceLeft
                width="auto"
                label="Amount of Pages"
                placeholder="Select amount of pages"
                options={pageOptions}
                spaceRight
                error={getFieldError(`pages`) ? 'Pages is required' : null}
                {...getFieldProps(`pages`, {
                  rules: [{ required: true }],
                  initialValue:
                    studentAssessment?.pages || false
                      ? {
                          label: studentAssessment?.pages ?? 0,
                          value: studentAssessment?.pages ?? 0,
                        }
                      : { label: '0 Page', value: 0 },
                })}
              />

              <Select
                spaceLeft
                width="auto"
                label="Lines"
                placeholder="Select number of lines..."
                options={lineOptions}
                error={getFieldError(`lines`) ? 'Pages is required' : null}
                {...getFieldProps(`lines`, {
                  rules: [{ required: true }],
                  initialValue:
                    studentAssessment?.lines || false
                      ? {
                          label: studentAssessment?.lines ?? 0,
                          value: studentAssessment?.lines ?? 0,
                        }
                      : { label: '0 Line', value: 0 },
                })}
              />
            </Grid>
          </Box>
        )}
        {modiQuestionList?.map((item, item_index) => {
          let checkBoxProps = {};

          const isCheckBoxType =
            item?.question?.weekly_assessment_answer_option_type === 'CHECK_BOX';
          if (isCheckBoxType) {
            checkBoxProps = getFieldProps(`${item?.question?.id}`, {
              rules: [{ required: true }],
              initialValue: (item?.check_box_selected ? true : false) ?? null,
            });
            checkBoxProps['checked'] = getFieldValue(`${item?.question?.id}`);
          }

          const isBookType = item?.question?.weekly_assessment_answer_option_type === 'BOOK';
          const isBookRangeType =
            item?.question?.weekly_assessment_answer_option_type === 'BOOK_RANGE';
          const selectedChapter = getFieldValue(`chapter_${item?.question?.id}`);
          const chapterList =
            books
              ?.find((bk) => bk?.id === item?.question?.book_id)
              ?.chapters?.map((item) => ({
                label: item?.title,
                value: item?.id,
                extra: item,
              })) ?? [];

          return (
            <Box
              pad="50px 0 30px 0"
              style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
              key={`${item?.question?.id}_${dateValue}`}
            >
              <Grid
                default="minmax(auto, 500px) auto minmax(auto, 500px)"
                md="minmax(auto, 350px) auto minmax(auto, 350px)"
                sm="repeat(1, 1fr)"
              >
                {isCheckBoxType ? (
                  <Checkbox label={item?.question?.text} size="15px" {...checkBoxProps} />
                ) : null}

                {item?.question?.weekly_assessment_answer_option_type === 'DROP_DOWN' ? (
                  <Select
                    width={'auto'}
                    label={item?.question?.text}
                    placeholder="Select option..."
                    options={item?.question?.weekly_assessment_answer_options
                      ?.sort((a, b) => {
                        if (
                          (a?.weekly_assessment_answer_option_order || 0) >
                          (b?.weekly_assessment_answer_option_order || 0)
                        ) {
                          return 1;
                        } else {
                          return -1;
                        }
                      })
                      ?.map((op) => ({
                        label: op?.text,
                        value: op?.id,
                        extra: op,
                      }))}
                    error={getFieldError(`${item?.question?.id}`) ? 'Question is required' : null}
                    {...getFieldProps(`${item?.question?.id}`, {
                      rules: [{ required: true }],
                      initialValue: item?.dropdown_option?.id
                        ? {
                            label: item?.dropdown_option?.text,
                            value: item?.dropdown_option?.id,
                          }
                        : null,
                    })}
                  />
                ) : null}

                {item?.question?.weekly_assessment_answer_option_type === 'PERSONA' ? (
                  <Select
                    width={'auto'}
                    label={item?.question?.text}
                    placeholder="Select person..."
                    options={personaList}
                    error={getFieldError(`${item?.question?.id}`) ? 'Question is required' : null}
                    {...getFieldProps(`${item?.question?.id}`, {
                      rules: [{ required: true }],
                      initialValue: item?.persona
                        ? {
                            label: item?.persona,
                            value: item?.persona,
                          }
                        : null,
                    })}
                  />
                ) : null}

                {item?.question?.weekly_assessment_answer_option_type === 'CHECKLIST' ? (
                  <Box>
                    <Text block>{item?.question?.text}</Text>
                    {item?.question?.weekly_assessment_answer_options?.map((op) => {
                      let optionProps = {};
                      const initializeValueIndex =
                        item?.check_list_options?.findIndex((clo) => clo?.id === op?.id) ?? -1;
                      optionProps = getFieldProps(`${op?.id}`, {
                        rules: [{ required: true }],
                        initialValue: (initializeValueIndex > -1 ? true : false) ?? null,
                      });
                      optionProps['checked'] = getFieldValue(`${op?.id}`);

                      return (
                        <>
                          <Checkbox label={op?.text} size="15px" {...optionProps} />
                        </>
                      );
                    })}
                  </Box>
                ) : null}

                {item?.question?.weekly_assessment_answer_option_type === 'TEXT' ? (
                  <Box>
                    <Text block>{item?.question?.text}</Text>
                    <QuillEditor
                      modules={{ toolbar: false }}
                      placeholder="Enter answer..."
                      style={{ width: '100%' }}
                      {...getFieldProps(`${item?.question?.id}`, {
                        rules: [{}],
                        initialValue: item?.text_area_value ? item?.text_area_value : null,
                      })}
                    />
                  </Box>
                ) : null}

                {isBookType || isBookRangeType ? (
                  <Box>
                    <Box pad="0 0 20px 0">
                      <Text block>{item?.question?.text}</Text>
                    </Box>
                    <Grid default="repeat(2, 1fr)" md="repeat(2, 1fr)" sm="repeat(2, 1fr)">
                      <Box pad="10px 0">
                        <Select
                          block
                          width="auto"
                          label="Chapter"
                          placeholder="Select Chapter..."
                          options={chapterList}
                          error={
                            getFieldError(`chapter_${item?.question?.id}`)
                              ? 'Chapter is required'
                              : null
                          }
                          {...getFieldProps(`chapter_${item?.question?.id}`, {
                            rules: [{ required: true }],
                            initialValue: item?.chapter_id
                              ? chapterList?.find((cp) => cp?.value === item?.chapter_id)
                              : null,
                            onChange: () =>
                              resetFields([
                                `verse_${item?.question?.id}`,
                                `start_verse_${item?.question?.id}`,
                                `stop_verse_${item?.question?.id}`,
                              ]),
                          })}
                        />
                      </Box>

                      {isBookRangeType ? (
                        <div />
                      ) : (
                        <Box pad="10px 0">
                          <Select
                            block
                            width="auto"
                            label="Verse"
                            placeholder="Select Verse..."
                            options={Array.from(
                              { length: selectedChapter?.extra?.verse_count ?? 0 },
                              (_, verseIndex) => ({
                                label: verseIndex + 1,
                                value: verseIndex + 1,
                              }),
                            )}
                            error={
                              getFieldError(`verse_${item?.question?.id}`)
                                ? 'Verse is required'
                                : null
                            }
                            {...getFieldProps(`verse_${item?.question?.id}`, {
                              rules: [{ required: true }],
                              initialValue: item?.verse_number
                                ? {
                                    label: item?.verse_number,
                                    value: item?.verse_number,
                                  }
                                : null,
                            })}
                          />
                        </Box>
                      )}

                      {isBookRangeType && (
                        <>
                          <Box pad="10px 0">
                            <Select
                              block
                              width="auto"
                              label="Start Verse"
                              placeholder="Select Verse..."
                              options={Array.from(
                                { length: selectedChapter?.extra?.verse_count ?? 0 },
                                (_, verseIndex) => ({
                                  label: verseIndex + 1,
                                  value: verseIndex + 1,
                                }),
                              )}
                              error={
                                getFieldError(`start_verse_${item?.question?.id}`)
                                  ? 'Verse is required'
                                  : null
                              }
                              {...getFieldProps(`start_verse_${item?.question?.id}`, {
                                rules: [{ required: true }],
                                initialValue: item?.start_verse_number
                                  ? {
                                      label: item?.start_verse_number,
                                      value: item?.start_verse_number,
                                    }
                                  : null,
                              })}
                            />
                          </Box>
                          <Box pad="10px 0">
                            <Select
                              block
                              width="auto"
                              label="End Verse"
                              placeholder="Select Verse..."
                              options={Array.from(
                                { length: selectedChapter?.extra?.verse_count ?? 0 },
                                (_, verseIndex) => ({
                                  label: verseIndex + 1,
                                  value: verseIndex + 1,
                                }),
                              )}
                              error={
                                getFieldError(`stop_verse_${item?.question?.id}`)
                                  ? 'Verse is required'
                                  : null
                              }
                              {...getFieldProps(`stop_verse_${item?.question?.id}`, {
                                rules: [{ required: true }],
                                initialValue: item?.stop_verse_number
                                  ? {
                                      label: item?.stop_verse_number,
                                      value: item?.stop_verse_number,
                                    }
                                  : null,
                              })}
                            />
                          </Box>
                        </>
                      )}
                    </Grid>
                  </Box>
                ) : null}

                <Box />
                {isCheckBoxType ? (
                  <Input
                    placeholder="Enter comment"
                    style={{ width: '100%' }}
                    {...getFieldProps(`${item?.question?.id}_comments`, {
                      rules: [],
                      initialValue: item?.question_comments ? item?.question_comments : null,
                    })}
                  />
                ) : (
                  ''
                )}
              </Grid>
            </Box>
          );
        })}

        <Grid default="max-content auto max-content">
          <Box />
          <Box />
          <Box display="inline-flex" style={{ alignItems: 'center' }}>
            <Box>
              <span
                onClick={() => deleteAssessment()}
                style={{ cursor: 'pointer', color: Theme.PrimaryRed }}
              >
                <i className="saf-trash" /> Delete
              </span>
            </Box>
            <Box margin="auto 0">
              <Button pale spaceLeft onClick={() => resetFields()}>
                Reset
              </Button>
            </Box>
            <Box pad="10px 0">
              <Button
                spaceLeft
                loading={loadingSave}
                disabled={loadingSave}
                onClick={() => onSubmit()}
              >
                Save Entry
              </Button>
            </Box>
          </Box>
        </Grid>
      </>
    </Box>
  );
};

export default createForm()(AssessmentSheet);
