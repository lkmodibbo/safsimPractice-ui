import {
  Box,
  Button,
  Grid,
  Input,
  Loader,
  Notify,
  PageTitle,
  Select,
  Spacer,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import useStudentInfoByTermGet from 'general-hooks/useStudenInfoByTermGet';
import { MadrasaExamAttemptRequest } from 'generated';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { selectCurrentUser } from 'redux/users/selectors';
import { nameOrder } from 'utils/utils';
import useExaminationConfig from './hooks/useExaminationConfig';
import useExaminerAssessment from './hooks/useExaminerAssessment';

const borderValue = `0.5px solid ${Theme.PrimaryBorderColor}`;

const ExaminerAssessment = () => {
  const history = useNavigate();
  const currentUser = useSelector(selectCurrentUser);
  const currentTerm = useSelector(selectCurrentTerm);
  const { examId, studentId } = useParams();

  const { studentInfo } = useStudentInfoByTermGet({
    termId: currentTerm ?? '',
    studentId: studentId ?? '',
  });

  // ######   S T A R T  :  E X A M   C O N F I G   L O G I C
  const { fetchExamSubjectConfig, examConfig, loadingFetch } = useExaminationConfig();

  useEffect(() => {
    if (examId) {
      fetchExamSubjectConfig({ examId });
    }
  }, [fetchExamSubjectConfig, examId]);
  // ######   E N D  :  E X A M   C O N F I G   L O G I C

  const [answers, setAnswers] = useState<{ [key: string]: any }>({});
  const [comment, setComment] = useState<string>('');
  const [errorQuestions, setErrorQuestions] = useState<string[]>([]);

  // Handle answer change for input/select/textarea
  const handleAnswerChange = ({ questionId, value }: { questionId?: string; value: any }) => {
    if (questionId) {
      setAnswers((prev) => ({
        ...prev,
        [questionId]: value,
      }));
      setErrorQuestions((prev) => prev.filter((id) => id !== questionId));
    }
  };

  const { loadingSave, postExaminerAssessment } = useExaminerAssessment();

  const [submitAction, setSubmitAction] = useState<'FAIL' | 'PASS'>();
  const handleSubmit = async (action: 'FAIL' | 'PASS') => {
    if (!examId || !studentId || !examConfig) return;

    // Build question_answer_list and check for missing answers
    const question_answer_list: any[] = [];
    const missingQuestions: string[] = [];

    let questionOrder = 1;
    examConfig.sections?.forEach((section) => {
      section.questions?.forEach((question) => {
        if (question.id) {
          let answerValue = answers[question.id];

          if (question?.question_type === 'OPTIONS') {
            answerValue = answerValue?.label;
          }

          // Consider empty string, null, or undefined as missing
          if (
            answerValue === undefined ||
            answerValue === null ||
            (typeof answerValue === 'string' && answerValue.trim() === '')
          ) {
            missingQuestions.push(question.id);
          }

          question_answer_list.push({
            question: question?.text ?? '',
            answer: answerValue ?? '',
            question_order: questionOrder,
            section: section?.title ?? '',
          });

          questionOrder = questionOrder + 1;
        }
      });
    });

    if (missingQuestions.length > 0) {
      setErrorQuestions(missingQuestions);
      Notify('Please answer all questions', { status: 'info' });
      return;
    }

    const payload: MadrasaExamAttemptRequest = {
      exam_id: examId,
      comments: comment,
      student_id: studentId,
      examiner_id: currentUser?.id,
      attempt_passed: action === 'PASS',
      question_answer_list,
    };
    setSubmitAction(action);
    const { success } = await postExaminerAssessment(payload);
    setSubmitAction(undefined);
    if (success) {
      history(`/examiner`);
    }
  };

  return (
    <Box pad="20px 20px 40px">
      <PageTitle>
        <Text bold title="Class Arm Broadsheet" size={Theme.H6}>
          {`Examination Assessment`}
        </Text>
      </PageTitle>
      <Spacer space="20px" />
      <BreadCrumbs
        links={[{ path: `/examiner`, text: 'Back' }]}
        last={examConfig?.subject?.subject_name || ''}
      />
      <Spacer space="20px" />

      {loadingFetch ? (
        <Box pad="10px" display="flex">
          <Loader style={{ margin: 'auto' }} />
        </Box>
      ) : (
        <Box
          pad="16px 0"
          margin="0 auto"
          style={{
            maxWidth: '800px',
            fontFamily: 'sans-serif',
            color: '#333',
            boxShadow: '0 0 4px rgba(0,0,0,0.1)',
            borderRadius: '8px',
          }}
        >
          {/* Header */}
          <Box
            pad="16px 20px"
            style={{
              background: '#fff',
              marginBottom: '24px',
            }}
          >
            <Text bold>{studentInfo?.id && nameOrder({ data: studentInfo })}</Text>
            <Spacer space="8px" />
            <Text size="12px" margin="0 0 16px 0" color="#777">
              {studentInfo?.student_id} - {studentInfo?.class_level_name} {studentInfo?.arm_name}
            </Text>
          </Box>

          <Box
            pad="15px"
            style={{
              display: 'flex',
              gap: '8px',
              borderTop: borderValue,
              borderBottom: borderValue,
            }}
          >
            <Box>
              <Text size={'13px'} bold block>
                {examConfig?.subject?.subject_name}
              </Text>
              <Spacer space="8px" />
              <Text size="11px" color="#777">
                Title of the template and its session
              </Text>
            </Box>

            <Box style={{ display: 'flex', gap: '5px', marginLeft: 'auto', alignItems: 'center' }}>
              <Button
                color="#FFF"
                fontColor={Theme.PrimaryFontColor}
                onClick={() => history(`/examiner`)}
                style={{ border: borderValue }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => handleSubmit('FAIL')}
                color={Theme.PrimaryRed}
                progress={loadingSave && submitAction === 'FAIL'}
                disabled={loadingSave && submitAction !== 'FAIL'}
              >
                Fail
              </Button>
              <Button
                onClick={() => handleSubmit('PASS')}
                color={Theme.PrimaryGreen}
                progress={loadingSave && submitAction === 'PASS'}
                disabled={loadingSave && submitAction !== 'PASS'}
              >
                Pass
              </Button>
            </Box>
          </Box>

          <Box>
            {examConfig?.sections
              ?.sort((a, b) => (a?.section_order || 0) - (b?.section_order || 0))
              .map((section, sectionIndex) => {
                return (
                  <Box key={sectionIndex}>
                    <Box pad="15px" style={{ background: `#F5F5F7` }}>
                      <Text block size="11px" color="#999" style={{ textTransform: 'uppercase' }}>
                        Section {sectionIndex + 1}
                      </Text>
                      <Spacer space="8px" />
                      <Text size="14px" bold block>
                        {section?.title}
                      </Text>
                    </Box>

                    <Box pad="10px 0">
                      {section?.questions
                        ?.sort((a, b) => (a?.question_order || 0) - (b?.question_order || 0))
                        .map((question, questionIndex) => {
                          if (!question?.id) {
                            return;
                          }
                          const hasError = errorQuestions.includes(question.id);
                          if (question?.question_type === 'NOTE') {
                            return (
                              <Box pad="10px 15px" key={questionIndex}>
                                <Text block style={{ marginBottom: '10px' }}>
                                  {question?.text}
                                </Text>
                                <TextArea
                                  block
                                  placeholder="Enter answer"
                                  value={answers[question.id] ?? ''}
                                  onChange={(e: any) =>
                                    handleAnswerChange({
                                      questionId: question.id,
                                      value: e?.target?.value,
                                    })
                                  }
                                  error={hasError ? 'Answer required' : ''}
                                />
                              </Box>
                            );
                          }

                          return (
                            <Grid
                              key={questionIndex}
                              default="repeat(2, 1fr)"
                              desktop="repeat(2, 1fr)"
                              md="repeat(2, 1fr)"
                              sm="repeat(1, 1fr)"
                              gap="10px"
                              style={{ padding: '10px 15px', alignItems: 'center' }}
                            >
                              <Box pad="5px">
                                <Text>{question?.text}</Text>
                              </Box>

                              {question?.question_type === 'SINGLE_INPUT' && (
                                <Box pad="5px">
                                  <Input
                                    block
                                    placeholder="Enter answer"
                                    value={answers[question.id] ?? ''}
                                    onChange={(e: any) =>
                                      handleAnswerChange({
                                        questionId: question.id,
                                        value: e.target.value,
                                      })
                                    }
                                    error={hasError ? 'Answer required' : ''}
                                  />
                                </Box>
                              )}
                              {question?.question_type === 'OPTIONS' && (
                                <Box pad="5px">
                                  <Select
                                    block
                                    placeholder="Select answer..."
                                    value={answers[question.id] ?? undefined}
                                    onChange={(val: any) =>
                                      handleAnswerChange({
                                        questionId: question.id,
                                        value: val,
                                      })
                                    }
                                    options={
                                      question?.options
                                        ?.sort(
                                          (a, b) => (a?.option_order || 0) - (b?.option_order || 0),
                                        )
                                        ?.map((op) => ({
                                          label: op?.text,
                                          value: op?.id,
                                        })) ?? []
                                    }
                                    style={{
                                      width: '100%',
                                    }}
                                    error={hasError ? 'Answer required' : ''}
                                  />
                                </Box>
                              )}
                            </Grid>
                          );
                        })}
                    </Box>
                  </Box>
                );
              })}

            <Box>
              <Box pad="15px" style={{ background: `#F5F5F7` }}>
                <Text size="14px" bold block>
                  Comment
                </Text>
              </Box>
              <Spacer space="8px" />
              <Box pad="10px 15px">
                <TextArea
                  block
                  placeholder="Enter comment..."
                  value={comment}
                  onChange={(e: any) => setComment(e?.target?.value)}
                />
              </Box>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default ExaminerAssessment;
