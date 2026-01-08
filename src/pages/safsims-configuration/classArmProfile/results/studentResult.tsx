import { Box, Button, Grid, Loader, Text } from '@flexisaf/flexibull2';
import { PrimaryTextArea } from 'components/Input/PrimaryTextArea';
import { TileTable } from 'components/StyledTable';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import { ProfileImg } from 'pages/staff-management/styles';
import { lighten } from 'polished';
import { createForm } from 'rc-form';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styled, { css } from 'styled-components';
import { getUrlParam } from 'utils/utils';
import { IClassInfo } from '../interface';
import useTermGradeFormatGet from './hooks/useTermGradeFormatGet';

import ButtonSmallIcon from 'assets/_button-small.svg';

import PosthogFeedbackWidget from 'components/posthogFeedbackWidget';
import { ResultGenerationConfigDto, UpdateSubjectCommentRequest } from 'generated';
import { selectClassInfo } from 'redux/configuration/selector';
import { handleFeedBackAction } from 'redux/parent/actions';
import { selectFeedbackModal } from 'redux/parent/selectors';
import { selectCurrentStaffSupervisor, selectCurrentUser } from 'redux/users/selectors';
import { CSAT_ID } from 'utils/constants';
import useAIComment from './hooks/useAIComment';
import useSubjectComment from './hooks/useSubejctComment';
import AIComments from './modals/AIcomment';

const Tile = styled.div`
  background-color: ${(props) => (props.approved ? '#FFF' : lighten(0.28, Theme.PrimaryGrey))};
  color: ${(props) => (props.approved ? Theme.PrimaryFontColor : Theme.PrimaryGrey)};
  border-radius: ${Theme.PrimaryRadius};
  font-size: 15px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  position: relative;
  height: 57px;

  ${(props) =>
    props.approved &&
    css`
      &::before {
        position: absolute;
        content: attr(data-text);
        left: 20%;
        transform: translateY(-50%);
        bottom: 65%;
        margin-bottom: 15px;
        padding: 5px 10px;
        border-radius: ${Theme.PrimaryRadius};
        color: rgba(255, 255, 255, 0.62);
        background-color: #7a8599;
        text-align: left;
        display: none;
        font-size: 10px;
        z-index: 2;
        min-width: 107px;
      }

      &:hover {
        &::before {
          display: block;
        }
      }
    `}

  &::after {
    background-color: ${(props) =>
      props.approved ? Theme.PrimaryGreen : lighten(0.2, Theme.PrimaryGrey)};
    position: absolute;
    content: '';
    height: 6px;
    width: 6px;
    top: 5px;
    right: 5px;
    border-radius: 50%;
  }
`;

interface IProps {
  form: any;
  student: any;
  isFetching: boolean;
  studentResults: any;
  studentComments: any;
  handleStudentCommentFormTeacher: (comments: any) => void;
  handleStudentCommentHeadTeacher: (comments: any) => void;
  headTeacher: boolean;
  formTeacherClasses: IClassInfo[];
  buttonLoading: boolean;
  loadingComments: boolean;
  next: () => void;
  feedbackToggle: boolean;
  handleFeedbackToggle: (data: boolean) => void;
  refetch: () => any;
  resultConfig: ResultGenerationConfigDto;
}

export enum RoleTypeEnum {
  CLASS_TEACHER = 'CLASS_TEACHER',
  HEAD_TEACHER = 'HEAD_TEACHER',
}

const StudentResult = (props: IProps) => {
  const dispatch = useDispatch();
  const {
    form,
    student,
    isFetching,
    studentResults,
    studentComments,
    handleStudentCommentFormTeacher,
    handleStudentCommentHeadTeacher,
    headTeacher,
    formTeacherClasses,
    buttonLoading,
    loadingComments,
    refetch,
    resultConfig,
  } = props;

  const isCumulative = resultConfig?.type === 'CUMULATIVE';
  const termResult = isCumulative
    ? studentResults?.result?.cumulative_result
    : studentResults?.term_result?.term_result;

  const classInfo = useSelector(selectClassInfo);
  const supervisorClasses = useSelector(selectCurrentStaffSupervisor);

  const [commentForm, setCommentForm] = useState({});
  const [editSubjectCommmentMode, setEditSubjectCommentMode] = useState(false);
  const [role, setRole] = useState<'CLASS_TEACHER' | 'HEAD_TEACHER'>();

  const { postSubjectComment, loadingSave } = useSubjectComment();
  const currentUser = useSelector(selectCurrentUser);

  const isClassSupervisor = !!supervisorClasses?.find(
    (item) => item?.class_level_id === classInfo?.class_level?.id,
  );

  const isClassFormTeacher = !!formTeacherClasses?.find(
    (item) => item?.class_level?.id === classInfo?.class_level?.id,
  );

  const [studentInfo, setStudentInfo] = useState(props.student);

  const { getFieldProps, getFieldError, validateFields, getFieldValue, setFieldsValue } = form;

  const [AImodal, setAImodal] = useState(false);
  const [AImodalTitle, setAImodalTitle] = useState<string>('');
  // To be used when api caters for tone selection
  // const [selectedTone, setSelectedTone] = useState<string>('Gentle');

  const { loadingComment, comment, generateComment, resetComment, correctGrammar } = useAIComment();

  const { gradeFormats } = useTermGradeFormatGet();
  const classLevelId = getUrlParam('level');
  const termId = getUrlParam('term');
  const levelGradeFormat = gradeFormats?.find((gradeFormat) =>
    gradeFormat?.class_levels?.find((item) => item.class_level_id === classLevelId),
  );

  const levelGradeFormatTeacherComment =
    levelGradeFormat?.grades?.find((grade) => grade?.letter_grade === termResult?.result?.grade)
      ?.teacher_auto_comment || '';

  const levelGradeFormatPrincipalComment =
    levelGradeFormat?.grades?.find((grade) => grade?.letter_grade === termResult?.result?.grade)
      ?.principal_auto_comment || '';

  //#########  S T A R T    :    H A N D L E    C O M M E N T S
  const saveGeneratedComment = (comment) => {
    if (AImodalTitle === 'Class Teacher') {
      setFieldsValue({ formTeacher: comment });
      //  setClassTeacherComment(comment);
      handleFormTeacherTextChange(comment);
    } else {
      setFieldsValue({ headTeacher: comment });
      // setPrincipalComment(comment);
      handleHeadTeacherTextChange(comment);
    }
    setAImodal(false);
    resetComment();
  };

  const generateAIComment = (role) => {
    const data = {
      termId,
      studentId: studentInfo?.id,
      role,
    };
    generateComment(data);
  };

  const handleAIModal = (staffTitle) => {
    let modalTitle = '';
    let role: RoleTypeEnum;

    switch (staffTitle) {
      case 'classTeacher':
        modalTitle = 'Class Teacher';
        role = RoleTypeEnum.CLASS_TEACHER;
        break;
      case 'headTeacher':
        modalTitle = 'Head Teacher';
        role = RoleTypeEnum.HEAD_TEACHER;
        break;
      default:
        return;
    }

    setAImodalTitle(modalTitle);
    setAImodal(true);
    setRole(role);
    generateAIComment(role);
  };

  const handleStudentComment = () => {
    validateFields((err, values) => {
      if (!err) {
        if (headTeacher) {
          handleStudentCommentHeadTeacher(values.headTeacher);
          handleStudentCommentFormTeacher(values.formTeacher);
        } else {
          handleStudentCommentFormTeacher(values.formTeacher);
        }
      }
    });
  };

  const subjectCommentCharLimit = 700;

  const handleSubjectComment = (e, subjectId) => {
    e?.stopPropagation();
    const newList = { ...commentForm };
    newList[subjectId] = e?.target?.value ?? '';

    const newCharCount = newList[subjectId]?.length;

    if (newCharCount <= subjectCommentCharLimit) {
      setCommentForm(newList);
    } else return;
  };

  const formTeacherComment = useMemo(
    () =>
      studentComments.find((item) => item.staff_comment_type === 'FORM_TEACHER_COMMENT')
        ?.comments ?? '',
    [studentComments],
  );

  const headTeacherComment = useMemo(
    () =>
      studentComments.find((item) => item.staff_comment_type === 'PRINCIPAL_COMMENT')?.comments ??
      '',
    [studentComments],
  );

  const [formTeacherText, setFormTeacherText] = useState(
    formTeacherComment || levelGradeFormatTeacherComment || '',
  );
  const [headTeacherText, setHeadTeacherText] = useState(
    headTeacherComment || levelGradeFormatPrincipalComment || '',
  );

  const handleFormTeacherTextChange = (e) => {
    // e?.stopPropagation();
    const newText = e?.target?.value || e;
    if (newText?.length <= charLimit) {
      setFormTeacherText(newText);
    } else return;
  };

  const handleHeadTeacherTextChange = (e) => {
    // e?.stopPropagation();
    const newText = e?.target?.value || e;
    if (newText?.length <= charLimit) {
      setHeadTeacherText(newText);
    } else return;
  };
  //######### E N D   :  H A N D L E    C O M M E N T S

  useEffect(() => {
    setStudentInfo(student);
    return () => {
      setStudentInfo(null);
    };
  }, [student]);

  const feedbackToggle = useSelector(selectFeedbackModal);
  const handleFeedbackToggle = useCallback(
    (bool) => dispatch(handleFeedBackAction(bool)),
    [dispatch],
  );

  const { onOpenFeedback, FeedbackModal } = PosthogFeedbackWidget({
    id: CSAT_ID,
    type: 'CSAT',
    question: 'How satisfied were you with your experience using SAFSIMS today?',
  });

  useEffect(() => {
    if (feedbackToggle) {
      onOpenFeedback();
      handleFeedbackToggle(false);
    }
  }, [feedbackToggle, onOpenFeedback, handleFeedbackToggle]);

  const resultList = useMemo(() => {
    const subjectResultList: any = [];
    const groupedSubjectId: any = [];

    if (!isCumulative) {
      const subjectResult = termResult?.subject_results ?? [];
      termResult?.subject_group_results?.forEach((sgr) => {
        const existList: any = [];
        const resultList: any[] = [];

        const groupList =
          termResult?.subject_groups?.find((item) => item?.id === sgr?.subject_group.id) ?? {};

        groupList?.subjects?.forEach((s) => {
          const resultIndex = subjectResult?.findIndex((sr) => sr?.subject_id === s?.id);
          if (resultIndex > -1) {
            existList.push(subjectResult[resultIndex]?.subject_id);
            resultList.push(subjectResult[resultIndex]);
          }
        });

        if (
          groupList?.subjects?.length !== 0 &&
          groupList?.subjects?.length === existList?.length
        ) {
          groupedSubjectId.push(...existList);
          subjectResultList.push({
            type: 'GROUP',
            resultList: resultList,
            ...sgr,
          });
        }
      });
    }

    return {
      groupedSubjectId,
      subjectResultList,
    };
  }, [isCumulative, termResult]);

  const { groupedSubjectId, subjectResultList } = resultList;

  //########    S T A R T :     H A N D L E   S U B J E C T   C O M M E N T
  const cancelSubjectCommentEdit = useCallback(() => {
    const newList = {};
    const subjectResult = termResult?.subject_results ?? [];
    subjectResult?.forEach((item) => {
      if (item?.subject_id) {
        newList[item?.subject_id] = item?.subject_comment;
      }
    });
    setCommentForm(newList);
    setEditSubjectCommentMode(false);
  }, [termResult?.subject_results]);

  const onSaveSubjectComment = async () => {
    const payload = {
      arm_id: termResult?.class_information?.arm_id,
      class_level_id: termResult?.class_information?.id,
      student_id: termResult?.student?.id,
      term_id: termId,
      staff_id: currentUser?.id,
      subjects_and_comments: Object.entries(commentForm)?.map((item) => ({
        subject_id: item[0],
        comment: item[1],
      })),
    } as UpdateSubjectCommentRequest;

    const { success } = await postSubjectComment(payload);
    if (success) {
      refetch();
    }
  };

  useEffect(() => {
    if (studentComments?.length > 0) {
      // Check if the result config comment exist.
      let principalComment =
        studentComments?.find(
          (item) =>
            item.staff_comment_type === 'PRINCIPAL_COMMENT' &&
            item?.result_generation_config?.id === resultConfig?.id,
        )?.comments ?? '';
      let formTeacherComment =
        studentComments?.find(
          (item) =>
            item.staff_comment_type === 'FORM_TEACHER_COMMENT' &&
            item?.result_generation_config?.id === resultConfig?.id,
        )?.comments ?? '';

      // If no result config comment exist, check for existing comment that have no result config id.
      if (principalComment === '') {
        principalComment =
          studentComments?.find(
            (item) =>
              item.staff_comment_type === 'PRINCIPAL_COMMENT' &&
              item?.result_generation_config?.id === undefined,
          )?.comments ?? '';
      }
      if (formTeacherComment === '') {
        formTeacherComment =
          studentComments?.find(
            (item) =>
              item.staff_comment_type === 'FORM_TEACHER_COMMENT' &&
              item?.result_generation_config?.id === undefined,
          )?.comments ?? '';
      }

      setFieldsValue({ formTeacher: formTeacherComment, headTeacher: principalComment });
      setFormTeacherText(formTeacherComment);
      setHeadTeacherText(principalComment);
    }
    cancelSubjectCommentEdit();
  }, [cancelSubjectCommentEdit, resultConfig?.id, setFieldsValue, studentComments, studentInfo.id]);
  //########    E N D :     H A N D L E   S U B J E C T   C O M M E N T
  const charLimit = 700;

  const [loadingCorrectGrammar, setLoadingCorrectGrammar] = useState(false);

  const formTeacherRef = useRef<HTMLTextAreaElement>(null);
  const headTeacherRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (formTeacherText && !loadingCorrectGrammar) {
      formTeacherRef.current?.focus();
    }
    if (headTeacherText && !loadingCorrectGrammar) {
      headTeacherRef.current?.focus();
    }
  }, [formTeacherText, headTeacherText, loadingCorrectGrammar]);

  const handleCorrectGrammar = async (
    text: string,
    setText: (value: string) => void,
    formKey: string,
    ref: React.RefObject<HTMLTextAreaElement>,
  ) => {
    setLoadingCorrectGrammar(true);
    try {
      const corrected = await correctGrammar(text);
      setText(corrected);
      setFieldsValue({ [formKey]: corrected });
    } catch (error) {
      console.log('Failed to correct grammar');
    } finally {
      setLoadingCorrectGrammar(false);
    }
  };

  const assessmentConfig = useMemo(
    () =>
      resultConfig?.assessment_configuration &&
      resultConfig?.assessment_configuration[0]?.assessment_configurations?.sort(
        (a, b) => (a?.assessment?.assessment_order || 0) - (b?.assessment?.assessment_order || 0),
      ),
    [resultConfig],
  );

  return (
    <>
      <div className="gb_student">
        <ProfileImg
          src={studentInfo.photo}
          height="60px"
          width="60px"
          style={{ background: '#ececec' }}
        />
        <div>
          <Text bold block size="1.1em">
            {studentInfo.name}
          </Text>
          <Text size="0.8em">Performance Records</Text>
        </div>
        <div>
          <Button
            pale
            color="rgba(0, 0, 0, 0)"
            fontColor={Theme.PrimaryColor}
            onClick={() => props.next()}
            iconRight={<i className="flexibull-right" />}
          >
            Next Student
          </Button>
        </div>
      </div>
      <div className="gb_grade">
        <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Box margin="auto 20px">
            <Grid default="1fr 1fr 1fr 1fr 1fr 1fr ">
              <Box pad="20px" style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Text block color={Theme.PrimaryFontColor}>
                  {' '}
                  No. of students:{' '}
                </Text>
                <Text bold color={Theme.PrimaryColor}>
                  {termResult?.result?.out_of}
                </Text>
              </Box>
              <Box pad="20px" style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Text block color={Theme.PrimaryFontColor}>
                  {' '}
                  Class Average:{' '}
                </Text>
                <Text bold color={Theme.PrimaryColor}>
                  {termResult?.result?.average_score}
                </Text>
              </Box>
              <Box pad="20px" style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Text block color={Theme.PrimaryFontColor}>
                  {' '}
                  Highest Average:{' '}
                </Text>
                <Text bold color={Theme.PrimaryColor}>
                  {termResult?.result?.highest_score}
                </Text>
              </Box>
              <Box pad="20px" style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Text block color={Theme.PrimaryFontColor}>
                  {' '}
                  Lowest Average:{' '}
                </Text>
                <Text bold color={Theme.PrimaryColor}>
                  {termResult?.result?.lowest_score}
                </Text>
              </Box>
              <Box pad="20px" style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Text block color={Theme.PrimaryFontColor}>
                  {' '}
                  Final Average:{' '}
                </Text>
                <Text bold color={Theme.PrimaryColor}>
                  {termResult?.result?.final_average}
                </Text>
              </Box>
              <Box pad="20px">
                <Text block color={Theme.PrimaryFontColor}>
                  {' '}
                  Final Grade:{' '}
                </Text>
                <Text bold color={Theme.PrimaryColor}>
                  {termResult?.result?.grade}
                </Text>
              </Box>
            </Grid>
          </Box>
        </Box>
        {isClassSupervisor || headTeacher ? (
          <Box align="right" pad="10px 40px">
            {!editSubjectCommmentMode ? (
              <Button
                pale
                color="rgba(0, 0, 0, 0)"
                fontColor={Theme.PrimaryColor}
                onClick={() => setEditSubjectCommentMode(true)}
                iconLeft={<i className="saf-edit-2" />}
              >
                Edit Comment
              </Button>
            ) : (
              <>
                <Button
                  pale
                  color="rgba(0, 0, 0, 0)"
                  fontColor={Theme.PrimaryColor}
                  onClick={() => cancelSubjectCommentEdit()}
                >
                  Cancel
                </Button>
                <Button onClick={() => onSaveSubjectComment()} iconLeft={<i className="saf-add" />}>
                  Save Comments
                </Button>
              </>
            )}
          </Box>
        ) : null}
        <div className="gb_result">
          {isCumulative ? (
            <TileTable>
              <thead>
                <tr>
                  <th colSpan={2}>Subjects</th>
                  {studentResults?.result?.term_results?.map((item) => (
                    <th key={item.assessment?.id}>{item?.term_result?.term?.term_type} TERM</th>
                  ))}
                  <th>
                    <Text bold uppercase>
                      Total
                    </Text>
                  </th>
                </tr>
              </thead>
              <tbody>
                {termResult?.subject_results?.map((subj) => {
                  return (
                    <tr key={subj.subject_id}>
                      <td colSpan={2}>
                        <Text size="14px" style={{ fontWeight: '600' }}>
                          {subj.subject_name}
                        </Text>
                      </td>

                      {studentResults?.result?.term_results?.map((item) => {
                        const scoreValue = item?.term_result?.subject_results?.find(
                          (a) => a?.subject_id === subj?.subject_id,
                        )?.result?.final_average;
                        return (
                          <td key={`${item?.assessment?.id}`}>
                            <Tile approved data-text="Approved Assessment">
                              {scoreValue ?? ''}
                            </Tile>
                          </td>
                        );
                      })}

                      <td>
                        <Box align="center">
                          <Text bold size="16px">
                            {subj?.result?.final_average}
                          </Text>
                        </Box>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </TileTable>
          ) : (
            <TileTable>
              <thead>
                <tr>
                  <th colSpan={2}>Subjects</th>

                  {assessmentConfig?.map((item) => (
                    <th key={item.assessment?.id}>{item?.assessment?.assessment_name}</th>
                  ))}
                  <th>
                    <Text bold uppercase>
                      Total
                    </Text>
                  </th>
                  <th>Grade</th>
                  <th>Comment</th>
                </tr>
              </thead>
              {subjectResultList?.map((item) => {
                const isWeighted = item?.subject_group?.requires_subject_weight;
                return (
                  <tbody key={item.subject_group?.id}>
                    {item?.resultList?.map((subject, index) => {
                      const weightFactor = (isWeighted ? subject?.subject_weight : 100) / 100;
                      return (
                        <tr key={subject.subject_id} className="group-listing">
                          {index === 0 ? (
                            <td
                              rowSpan={item?.resultList?.length + 1}
                              style={{
                                borderRight: `1px solid #d0d5d9`,
                                textAlign: 'center',
                                width: '50px',
                              }}
                            >
                              <Text
                                style={{
                                  textOrientation: 'upright',
                                  writingMode: 'vertical-lr',
                                  fontWeight: '600',
                                }}
                                uppercase
                                size={Theme.Paragraph}
                                color={Theme.PrimaryGrey}
                              >
                                {' '}
                                {item.subject_group?.name}{' '}
                              </Text>
                            </td>
                          ) : null}

                          <td>
                            <Text uppercase size={Theme.Paragraph} style={{ fontWeight: '600' }}>
                              {subject.subject_name}
                              {isWeighted && (
                                <Text size="10px" color={Theme.PrimaryGrey}>
                                  {' '}
                                  [{subject?.subject_weight}%]
                                </Text>
                              )}
                            </Text>
                          </td>

                          {assessmentConfig?.map((item) => {
                            const assessment = subject?.assessment_results?.find(
                              (ass) => ass?.result?.assessment_id === item?.assessment?.id,
                            );
                            const scoreValue = Number(
                              assessment?.result?.score * weightFactor,
                            )?.toFixed(2);

                            return (
                              <td key={item?.assessment?.id}>
                                <Tile
                                  approved
                                  data-text="Approved Assessment"
                                  style={{ fontSize: '12px' }}
                                >
                                  {scoreValue}
                                </Tile>
                              </td>
                            );
                          })}

                          <td>
                            <Box align="center">
                              <Text size={Theme.Paragraph} style={{ fontWeight: '600' }}>
                                {Number(subject?.result?.final_average * weightFactor)?.toFixed(2)}
                              </Text>
                            </Box>
                          </td>
                          <td>
                            <Box align="center">
                              <Text bold size={Theme.Paragraph} style={{ fontWeight: '600' }}>
                                {subject?.result?.grade}
                              </Text>
                            </Box>
                          </td>
                          <td>
                            {headTeacher && editSubjectCommmentMode ? (
                              <i style={{ display: 'flex', alignItems: 'end' }}>
                                <textarea
                                  placeholder="Comment..."
                                  // type="text"
                                  value={commentForm[subject.subject_id] ?? ''}
                                  onChange={(e) => handleSubjectComment(e, subject.subject_id)}
                                  style={{
                                    border: `0.5px solid #CCCCCC`,
                                    padding: `5px`,
                                    background: 'transparent',
                                    outline: 'none',
                                    fontSize: '10px',
                                    fontStyle: 'italic',
                                    marginRight: '5px',
                                  }}
                                />
                                <Box align="right">
                                  <span>
                                    {commentForm[subject.subject_id]?.length}/
                                    {subjectCommentCharLimit}
                                  </span>
                                </Box>
                              </i>
                            ) : (
                              <Text size="10px">
                                <i>{subject.subject_comment}</i>
                              </Text>
                            )}
                          </td>
                        </tr>
                      );
                    })}

                    <tr className="group-header">
                      <td>
                        <Text uppercase size={Theme.Paragraph}>
                          TOTAL
                        </Text>
                      </td>
                      {item.group_assessment_results.map((assessment) => (
                        <td key={assessment?.result?.assessment_id}>
                          <Tile approved data-text="Approved Assessment">
                            {assessment?.result?.score}
                          </Tile>
                        </td>
                      ))}

                      <td>
                        <Box align="center">
                          <Text bold size="16px">
                            {item?.result?.final_average}
                          </Text>
                        </Box>
                      </td>
                      <td>
                        <Box align="center">
                          <Text bold size="16px">
                            {item?.result?.grade}
                          </Text>
                        </Box>
                      </td>
                      <td>
                        <Text size="10px">
                          <i>{item.subject_comment}</i>
                        </Text>
                      </td>
                    </tr>
                  </tbody>
                );
              })}

              <tbody>
                {termResult?.subject_results
                  ?.filter((sr) => !groupedSubjectId?.includes(sr?.subject_id))
                  ?.map((subject) => (
                    <tr key={subject.subject_id}>
                      <td colSpan={2}>
                        <Text size="14px" style={{ fontWeight: '600' }}>
                          {subject.subject_name}
                        </Text>
                      </td>

                      {assessmentConfig?.map((item) => {
                        const assessment = subject?.assessment_results?.find(
                          (ass) => ass?.result?.assessment_id === item?.assessment?.id,
                        );

                        return (
                          <td key={`${item?.assessment?.id}`}>
                            <Tile approved data-text="Approved Assessment">
                              {assessment?.result?.score ?? ''}
                            </Tile>
                          </td>
                        );
                      })}

                      <td>
                        <Box align="center">
                          <Text bold size="16px">
                            {subject?.result?.final_average}
                          </Text>
                        </Box>
                      </td>
                      <td>
                        <Box align="center">
                          <Text bold size="16px">
                            {subject?.result?.grade}
                          </Text>
                        </Box>
                      </td>
                      <td>
                        {headTeacher && editSubjectCommmentMode ? (
                          <i style={{ display: 'flex', alignItems: 'end' }}>
                            <textarea
                              placeholder="Comment..."
                              value={commentForm[subject.subject_id] ?? ''}
                              onChange={(e) => handleSubjectComment(e, subject.subject_id)}
                              style={{
                                border: `0.5px solid #CCCCCC`,
                                padding: `5px`,
                                background: 'transparent',
                                outline: 'none',
                                fontSize: '10px',
                                fontStyle: 'italic',
                                marginRight: '5px',
                              }}
                            />
                            <Box align="right">
                              <span>
                                {commentForm[subject.subject_id]?.length}/{subjectCommentCharLimit}
                              </span>
                            </Box>
                          </i>
                        ) : (
                          <Text size="10px">
                            <i>{subject.subject_comment}</i>
                          </Text>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </TileTable>
          )}

          {loadingComments ? (
            <>
              <Box pad="20px" display="flex">
                <Loader style={{ margin: '0 auto' }} />
              </Box>
            </>
          ) : (
            <div className="gb_comment">
              <Box
                style={{
                  display: 'flex',
                  gap: '32px',
                }}
              >
                {(isClassFormTeacher || isClassSupervisor || headTeacher) && (
                  <Box style={{ flex: 1, minWidth: 400 }}>
                    <Text
                      className="gb_comment_label"
                      size={Theme.Paragraph}
                      style={{ fontWeight: '600', marginBottom: '8px' }}
                    >
                      Class teacher's comment
                    </Text>
                    <Box
                      style={{
                        position: 'relative',
                        background: '#fff',
                        border: '1px solid #E1E4EA',
                        borderRadius: '8px',
                        padding: '0',
                        marginBottom: '24px',
                      }}
                    >
                      <PrimaryTextArea
                        placeholder="Class teacher's comment"
                        name="form teacher"
                        block
                        error={
                          getFieldError('formTeacher') ? "Form teacher's comment is required" : null
                        }
                        {...getFieldProps('formTeacher', {
                          initialValue: formTeacherText,
                          onChange: handleFormTeacherTextChange,
                          rules: [{ required: false }],
                        })}
                        height="95px"
                        minRows={3}
                        inputRef={formTeacherRef}
                        style={{
                          border: 'none',
                          boxShadow: 'none',
                          padding: '8px 8px 48px 8px',
                          background: 'transparent',
                          resize: 'vertical',
                          minHeight: '95px',
                        }}
                      ></PrimaryTextArea>
                      <Box
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 0,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0 16px 12px 16px',
                          background: 'transparent',
                        }}
                      >
                        <Button
                          color={Theme.PrimaryFontColor}
                          iconLeft={<i className="saf-bubble" />}
                          onClick={() => handleAIModal('classTeacher')}
                          style={{ minWidth: '110px', height: '32px', fontSize: '14px' }}
                        >
                          Generate
                        </Button>
                        <Button
                          type="button"
                          style={{
                            color: '#6B7280',
                            fontSize: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            outline: 'none',
                          }}
                          onClick={() =>
                            handleCorrectGrammar(
                              formTeacherText,
                              setFormTeacherText,
                              'formTeacher',
                              formTeacherRef,
                            )
                          }
                          onFocus={(e) => (e.currentTarget.style.outline = 'none')}
                          disabled={loadingCorrectGrammar}
                        >
                          <span style={{ display: 'flex', alignItems: 'center' }}>
                            <img src={ButtonSmallIcon} alt="icon" height={16} />
                          </span>
                          <i>
                            {formTeacherText?.length || 0}/{charLimit}
                          </i>
                        </Button>
                      </Box>
                    </Box>
                  </Box>
                )}
                {(headTeacher || isClassSupervisor) && (
                  <Box style={{ flex: 1, minWidth: 400 }}>
                    <Text
                      className="gb_comment_label"
                      size={Theme.Paragraph}
                      style={{ fontWeight: '600', marginBottom: '8px' }}
                    >
                      Head teacher's comment
                    </Text>
                    <Box
                      style={{
                        position: 'relative',
                        background: '#fff',
                        border: '1px solid #E1E4EA',
                        borderRadius: '8px',
                        padding: '0',
                        marginBottom: '24px',
                      }}
                    >
                      <PrimaryTextArea
                        placeholder="Head teacher's comment"
                        name="head teacher"
                        {...getFieldProps('headTeacher', {
                          initialValue: headTeacherText,
                          onChange: handleHeadTeacherTextChange,
                          rules: [],
                        })}
                        height="95px"
                        minRows={3}
                        block
                        inputRef={headTeacherRef}
                        style={{
                          border: 'none',
                          boxShadow: 'none',
                          padding: '8px 8px 48px 8px',
                          background: 'transparent',
                          resize: 'vertical',
                          minHeight: '95px',
                        }}
                      ></PrimaryTextArea>
                      <Box
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 0,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0 16px 12px 16px',
                          background: 'transparent',
                        }}
                      >
                        <Button
                          color={Theme.PrimaryFontColor}
                          iconLeft={<i className="saf-bubble" />}
                          onClick={() => handleAIModal('headTeacher')}
                          style={{ minWidth: '110px', height: '32px', fontSize: '14px' }}
                        >
                          Generate
                        </Button>
                        <Button
                          type="button"
                          style={{
                            color: '#6B7280',
                            fontSize: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            outline: 'none',
                          }}
                          onClick={() =>
                            handleCorrectGrammar(
                              headTeacherText,
                              setHeadTeacherText,
                              'headTeacher',
                              headTeacherRef,
                            )
                          }
                          onFocus={(e) => (e.currentTarget.style.outline = 'none')}
                          disabled={loadingCorrectGrammar}
                        >
                          <span style={{ display: 'flex', alignItems: 'center' }}>
                            <img src={ButtonSmallIcon} alt="icon" height={16} />
                          </span>
                          <i>
                            {headTeacherText?.length || 0}/{charLimit}
                          </i>
                        </Button>
                      </Box>
                    </Box>
                  </Box>
                )}
              </Box>
            </div>
          )}
          <PermissionChecker
            permission={headTeacher || isClassSupervisor || isClassFormTeacher ? true : false}
          >
            <div className="gb_button">
              <Box align="right">
                <Button onClick={() => handleStudentComment()} progress={buttonLoading}>
                  Save Comment
                </Button>
              </Box>
            </div>
          </PermissionChecker>
        </div>
      </div>
      <FeedbackModal />
      <AIComments
        open={AImodal}
        close={() => setAImodal(false)}
        AImodalTitle={AImodalTitle}
        studentResults={studentResults}
        studentInfo={studentInfo}
        loadingComment={loadingComment}
        comment={comment}
        saveGeneratedComment={saveGeneratedComment}
        generateAIComment={() => generateAIComment(role)}
      />
    </>
  );
};

export default createForm()(StudentResult);
