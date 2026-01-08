import {
  Box,
  Button,
  Checkbox,
  Grid,
  Loader,
  Select,
  Spacer,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import {
  AcademicProfileAssessmentRequest,
  AcademicProfileAssessmentResponse,
  AcademicProfileQuestionDto,
  AcademicProfileSectionDto,
  AcademicProfileTemplateDto,
} from 'generated';
import { ProfileImg } from 'pages/staff-management/styles';
import { createForm } from 'rc-form';
import { useCallback, useEffect, useState } from 'react';
import { useAcademicProfileAssessment } from './hooks/useAcademicProfileAssessment';

type StudentAssessmentProps = {
  student: {
    id: string | undefined;
    name: string;
    code: string | undefined;
    photo: string | undefined;
  };
  template: AcademicProfileTemplateDto;
  onNext: (id: string | undefined) => void;
  form: any;
};

const borderValue = `0.5px solid ${Theme.PrimaryBorderColor}`;

const StudentAssessment = ({ student, template, onNext, form }: StudentAssessmentProps) => {
  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const { loadingSave, loadingFetch, fetchStudentAssessment, postStudentAssessment } =
    useAcademicProfileAssessment();

  // ######   S T A R T  : S T U D E N T   A S S E S S M E N T    L O G I C
  const [assessment, setAssessment] = useState<AcademicProfileAssessmentResponse>({ sections: [] });

  const fetchExisitAssessment = useCallback(
    async (payload: { profileTemplateId: string; studentId: string }) => {
      const { success, response } = await fetchStudentAssessment(payload);
      if (success) {
        setAssessment(response);
      } else {
        setAssessment({ sections: [] });
      }
    },
    [fetchStudentAssessment],
  );

  useEffect(() => {
    if (student?.id && template?.id) {
      fetchExisitAssessment({ profileTemplateId: template?.id, studentId: student?.id });
      resetFields();
    }
  }, [fetchExisitAssessment, resetFields, student?.id, template?.id]);

  const handleAnswer = ({
    e,
    section,
    question,
  }: {
    e: any;
    section: AcademicProfileSectionDto;
    question: AcademicProfileQuestionDto;
  }) => {
    const newAssessment = { ...assessment };

    const newQuestionAndAnswer = {
      notes: '',
      question: question,
      selected_option: undefined,
      comments: '',
    };

    if (question?.question_type === 'NOTE') {
      e?.stopPropagation();
      newQuestionAndAnswer['notes'] = e?.target?.value ?? '';
    }
    if (question?.question_type === 'OPTIONS') {
      newQuestionAndAnswer['selected_option'] = e;
    }

    if (question?.question_type === 'OPTIONS_WITH_COMMENTS') {
      newQuestionAndAnswer['selected_option'] = e?.option;
      newQuestionAndAnswer['comments'] = e.comment ?? '';
    }

    const sectionIndex = (newAssessment?.sections || [])?.findIndex(
      (item) => item?.id === section?.id,
    );

    if (sectionIndex > -1) {
      if (!newAssessment?.sections || !newAssessment?.sections[sectionIndex]) {
        return; // Exit when sectionIndex is undefined
      }
      const assessmentSection = newAssessment?.sections[sectionIndex];

      const questionIndex = (assessmentSection?.question_answer_pairs || [])?.findIndex(
        (item) => item?.question?.id === question?.id,
      );

      if (questionIndex > -1) {
        if (
          !assessmentSection.question_answer_pairs ||
          !assessmentSection.question_answer_pairs[questionIndex]
        ) {
          return; // Exit when questionIndex is undefined
        }
        assessmentSection.question_answer_pairs[questionIndex] = newQuestionAndAnswer;
      } else {
        newAssessment.sections[sectionIndex].question_answer_pairs?.push(newQuestionAndAnswer);
      }
    } else {
      newAssessment?.sections?.push({
        id: section?.id,
        question_answer_pairs: [newQuestionAndAnswer],
        section_order: section?.section_order,
        title: section?.title,
      });
    }

    setAssessment(() => newAssessment);
  };
  // ######   E N D  : S T U D E N T   A S S E S S M E N T    L O G I C

  const onSubmit = () => {
    validateFields(async (err, values) => {
      if (!err) {
        if (template?.id && student?.id) {
          const payload: AcademicProfileAssessmentRequest = {
            profile_template_id: template?.id,
            question_notes: [],
            selected_options: [],
            student_id: student?.id,
          };

          assessment?.sections?.forEach((section) => {
            section?.question_answer_pairs?.forEach((item) => {
              if (item?.question?.id) {
                if (item?.question?.question_type === 'NOTE') {
                  payload?.question_notes?.push({
                    notes: item?.notes ?? '',
                    question_id: item?.question?.id,
                  });
                }

                if (
                  (item?.question?.question_type === 'OPTIONS' ||
                    item?.question?.question_type === 'OPTIONS_WITH_COMMENTS') &&
                  item?.selected_option?.id
                ) {
                  payload?.selected_options?.push({
                    option_id: item?.selected_option?.id,
                    question_id: item?.question?.id,
                    comments:
                      item?.question?.question_type === 'OPTIONS_WITH_COMMENTS'
                        ? item?.comments
                        : '',
                  });
                }
              }
            });
          });

          const { success } = await postStudentAssessment(payload);
          if (success) {
            onNext(student?.id);
          }
        }
      }
    });
  };

  return (
    <>
      <div className="gb_student">
        <ProfileImg
          src={student.photo}
          height="60px"
          width="60px"
          style={{ background: '#ececec' }}
        />
        <div>
          <Text bold block size="1.1em">
            {student.name}
          </Text>
          <Text size="0.8em">Performance Records</Text>
        </div>
        <div>
          <Button
            pale
            color="rgba(0, 0, 0, 0)"
            fontColor={Theme.PrimaryColor}
            onClick={() => onNext(student?.id)}
            iconRight={<i className="flexibull-right" />}
          >
            Next Student
          </Button>
        </div>
      </div>
      <div className="gb_grade">
        {loadingFetch ? (
          <Box display="flex" pad="20px">
            <Loader style={{ margin: 'auto' }} />
          </Box>
        ) : (
          <Box pad="10px">
            <Box style={{ border: borderValue, borderRadius: Theme.SecondaryRadius }}>
              <Box pad="10px 20px" style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                <Box>
                  <Text>Template Title</Text>
                  <br />
                  <Text bold>{template?.title}</Text>
                </Box>
                <Button pale style={{ marginLeft: 'auto' }}>
                  Cancel
                </Button>
                <Button progress={loadingSave} onClick={() => onSubmit()}>
                  Save record
                </Button>
              </Box>

              {template?.sections?.map((section, sectionIndex) => {
                const assSection = assessment?.sections?.find(
                  (item) => item?.section_order === section?.section_order,
                );
                return (
                  <Box key={sectionIndex}>
                    <Box pad="20px" style={{ background: `${Theme.PrimaryBorderColor}40` }}>
                      <Text>Section {sectionIndex + 1}</Text>
                      <br />
                      <Text bold>{section?.title}</Text>
                    </Box>
                    <Box pad="10px 20px">
                      {section?.questions?.map((question, questionIndex) => {
                        const assQuestionAndAnswer = assSection?.question_answer_pairs?.find(
                          (item) => item?.question?.id === question?.id,
                        );

                        if (
                          question?.question_type === 'NOTE' ||
                          question?.question_type === 'OPTIONS_WITH_COMMENTS'
                        ) {
                          return (
                            <Box key={`${sectionIndex}-${questionIndex}`} pad="15px 0">
                              <Text>{question?.text}</Text>
                              {question?.description && (
                                <>
                                  <br />
                                  <Text size="12px" color={Theme.PrimaryRed}>
                                    {question?.description}
                                  </Text>
                                </>
                              )}
                              <Spacer />
                              {question?.question_type === 'NOTE' ? (
                                <TextArea
                                  placeholder="Enter note here..."
                                  error={
                                    getFieldError(`${question?.id}`) ? 'Note is required' : null
                                  }
                                  {...getFieldProps(`${question?.id}`, {
                                    initialValue: assQuestionAndAnswer?.notes ?? '',
                                    onChange: (e) => handleAnswer({ e, section, question }),
                                    rules: [{ required: true }],
                                  })}
                                  value={assQuestionAndAnswer?.notes ?? ''}
                                  style={{ width: '100%' }}
                                />
                              ) : null}
                              {question?.question_type === 'OPTIONS_WITH_COMMENTS' ? (
                                <Box pad="10px 10px 10px 25px">
                                  {getFieldError(`${question?.id}`) ? (
                                    <Text color={Theme.PrimaryRed}>
                                      * You are required to select an option.
                                    </Text>
                                  ) : null}
                                  {question?.options?.map((option, optionIndex) => {
                                    const isActive =
                                      assQuestionAndAnswer?.selected_option?.id === option?.id;
                                    return (
                                      <Box
                                        key={`${sectionIndex}-${questionIndex}-${optionIndex}`}
                                        style={{
                                          border: `1px solid ${Theme.PrimaryBorderColor}40`,
                                          borderRadius: Theme.SecondaryRadius,
                                          borderColor: isActive
                                            ? `${Theme.PrimaryColor}40`
                                            : `${Theme.PrimaryBorderColor}40`,
                                          margin: '5px 0',
                                          background: `${Theme.PrimaryBorderColor}40`,
                                        }}
                                      >
                                        <Box pad="10px">
                                          <span
                                            onClick={() =>
                                              handleAnswer({
                                                e: {
                                                  option: option,
                                                  comment: assQuestionAndAnswer?.notes,
                                                },
                                                section,
                                                question,
                                              })
                                            }
                                          >
                                            <Checkbox
                                              label={
                                                <Box>
                                                  <Text bold block>
                                                    {option?.text}
                                                  </Text>
                                                  {option?.description && (
                                                    <Text block>{option?.description}</Text>
                                                  )}
                                                </Box>
                                              }
                                              checked={isActive}
                                              {...getFieldProps(`${question?.id}`, {
                                                initialValue:
                                                  assQuestionAndAnswer?.selected_option?.id ?? '',
                                                // onChange: () =>
                                                //   handleAnswer({
                                                //     e: {
                                                //       option: option,
                                                //       comment: assQuestionAndAnswer?.notes,
                                                //     },
                                                //     section,
                                                //     question,
                                                //   }),
                                                rules: [{ required: true }],
                                              })}
                                            />
                                          </span>
                                        </Box>

                                        {isActive && (
                                          <Box pad="5px">
                                            <TextArea
                                              placeholder="Enter comment..."
                                              onChange={(e) => {
                                                e?.stopPropagation();
                                                handleAnswer({
                                                  e: { option: option, comment: e?.target?.value },
                                                  section,
                                                  question,
                                                });
                                              }}
                                              value={isActive ? assQuestionAndAnswer?.comments : ''}
                                              style={{ width: '100%' }}
                                            />
                                          </Box>
                                        )}
                                      </Box>
                                    );
                                  })}
                                </Box>
                              ) : null}
                            </Box>
                          );
                        }

                        return (
                          <Grid
                            key={`${sectionIndex}-${questionIndex}`}
                            default="auto 170px"
                            md="auto 150px"
                            sm="repeat(2, 1fr)"
                            style={{ padding: '15px 0' }}
                          >
                            <Box display="flex" style={{ alignItems: 'center' }}>
                              <Box>
                                <Text block>{question?.text}</Text>
                                {question?.description && (
                                  <>
                                    <Text size="12px" color={Theme.PrimaryRed}>
                                      {question?.description}
                                    </Text>
                                  </>
                                )}
                              </Box>
                            </Box>

                            <Box display="flex" style={{ alignItems: 'center' }}>
                              {question?.question_type === 'DATA_SOURCE' && (
                                <Button
                                  block
                                  iconLeft={<i className="saf-3d-cube-scan" />}
                                  style={{ marginLeft: 'auto', width: '100%' }}
                                >
                                  {question?.data_source_type?.replace('_', ' ')}
                                </Button>
                              )}

                              {question?.question_type === 'OPTIONS' && (
                                <Select
                                  placeholder="Select option..."
                                  options={question?.options?.map((item) => ({
                                    label: item?.text,
                                    value: item?.id,
                                    extra: item,
                                  }))}
                                  error={
                                    getFieldError(`${question?.id}`) ? 'Question is required' : null
                                  }
                                  {...getFieldProps(`${question?.id}`, {
                                    initialValue: assQuestionAndAnswer?.selected_option?.id
                                      ? {
                                          label: assQuestionAndAnswer?.selected_option?.text,
                                          value: assQuestionAndAnswer?.selected_option?.id,
                                        }
                                      : null,
                                    onChange: (value) =>
                                      handleAnswer({
                                        e: value.extra,
                                        section,
                                        question,
                                      }),

                                    rules: [{ required: true }],
                                  })}
                                  value={
                                    assQuestionAndAnswer?.selected_option?.id
                                      ? {
                                          label: assQuestionAndAnswer?.selected_option?.text,
                                          value: assQuestionAndAnswer?.selected_option?.id,
                                        }
                                      : null
                                  }
                                  style={{
                                    width: '100%',
                                  }}
                                />
                              )}
                            </Box>
                          </Grid>
                        );
                      })}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}
      </div>
    </>
  );
};

export default createForm()(StudentAssessment);
