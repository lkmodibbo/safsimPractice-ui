import { Box, Button, Grid, Input, Loader, Notify, Spacer, Text } from '@flexisaf/flexibull2';
import ButtonSmallIcon from 'assets/_button-small.svg';
import StudentEmpty from 'assets/student.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { PrimaryTextArea } from 'components/Input/PrimaryTextArea';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import {
  ClassInformationDto,
  ClassLevelSubjectTraitsResponse,
  ClassMemberDto,
  StudentSubjectTraitAssessmentResponse,
  SubjectTraitAssessmentRequest,
  SubjectTraitScoresAssessmentResponse,
} from 'generated';
import { ProfileImg } from 'pages/staff-management/styles';
import { createForm } from 'rc-form';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Media from 'react-media';
import { useSelector } from 'react-redux';
import { selectCurrentStaffSupervisor, selectFormTeacherClasses } from 'redux/users/selectors';
import { PRIVILEGES } from 'utils/privileges';
import { nameOrder } from 'utils/utils';
import { StudentBox } from '../styles';
import { ResultBookLayout } from '../styles/result';
import {
  useSubjectTraitAssessmentGet,
  useSubjectTraitScorePost,
} from '../subjectsAssessments/hooks/useAssessmentScores';
import useAIComment from './hooks/useAIComment';
import AIComments from './modals/AIcomment';
import { RoleTypeEnum } from './studentResult';

type TraitResultPropsI = {
  studentInfo: ClassMemberDto;
  form: any;
  assessments: StudentSubjectTraitAssessmentResponse | undefined;
  nextStudent: any;
  classInfo: ClassInformationDto;
  callback: () => any;
  onBackToStudents?: () => void;
};

const SubjectTeachersCommentComponent = ({
  studentDetail,
  assessment,
  classInfo,
  isClassSupervisor,
  isHeadTeacher,
  referesh,
}: {
  studentDetail: ClassMemberDto;
  assessment: SubjectTraitScoresAssessmentResponse;
  classInfo: ClassInformationDto;
  isClassSupervisor: boolean;
  isHeadTeacher: boolean;
  referesh?: () => void;
}) => {
  const [comment, setComment] = useState<string>(assessment?.comments || '');
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [assessmentFormat, setAssessmentFormat] = useState<ClassLevelSubjectTraitsResponse>({});
  const [AImodal, setAImodal] = useState(false);
  const [AImodalTitle, setAImodalTitle] = useState<string>('');

  const { fetchSubjectTraitAssessmentFormat, loading } = useSubjectTraitAssessmentGet();
  const { loadingSave, saveSubjectTraitAsessments } = useSubjectTraitScorePost();
  const {
    loadingComment,
    comment: generatedComment,
    generateComment,
    resetComment,
    correctGrammar,
  } = useAIComment();
  const [loadingCorrectGrammar, setLoadingCorrectGrammar] = useState(false);
  const teacherCommentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (comment && !loadingCorrectGrammar) {
      teacherCommentRef.current?.focus();
    }
  }, [comment, loadingCorrectGrammar]);

  const fetchAssessmentFormat = useCallback(
    async (payload) => {
      const { response } = await fetchSubjectTraitAssessmentFormat(payload);
      setAssessmentFormat(response);
    },
    [fetchSubjectTraitAssessmentFormat],
  );

  useEffect(() => {
    // Fetch the Subject Assessment Breakdown
    const payload = {
      classLevelId: classInfo?.class_level?.id,
      subjectId: assessment?.subject?.id,
      termId: classInfo?.term?.term_id,
    };

    if (payload?.classLevelId && payload?.subjectId && payload?.termId) {
      fetchAssessmentFormat(payload);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    assessment?.subject?.id,
    classInfo?.arm?.id,
    classInfo?.class_level?.id,
    classInfo?.term?.term_id,
  ]);

  useEffect(() => {
    if (assessment?.comments) {
      setComment(assessment?.comments);
    }
  }, [assessment?.comments]);

  const onSaveComment = () => {
    const { skill_rating_definitions } = assessmentFormat;

    const payload = {
      student_id: studentDetail?.student_dto?.id,
      scores: assessment?.scores?.map((s) => {
        const skillRatingDefination = skill_rating_definitions?.find(
          (rate) => rate?.skill_rating?.id === s?.skill_rating?.id,
        );
        return {
          skill_rating_definition_id: skillRatingDefination?.id,
          subject_trait_id: s?.subject_trait?.id,
        };
      }),
      comments: comment,
    } as SubjectTraitAssessmentRequest;

    saveSubjectTraitAsessments(
      {
        termId: classInfo?.term?.term_id as string,
        request: payload,
      },
      () => {
        Notify('Successfully saved subject teacher`s comment.', { status: 'success' });
      },
    ).then(() => {
      referesh?.();
    });
  };

  const generateAIComment = () => {
    const data = {
      termId: classInfo?.term?.term_id,
      studentId: studentDetail?.student_dto?.id,
      subjectId: assessment?.subject?.id,
    };
    // generateComment(data);
  };

  const handleAIModal = () => {
    setAImodalTitle('Subject Teacher');
    setAImodal(true);
    generateAIComment();
  };

  const saveGeneratedComment = (generatedComment) => {
    setComment(generatedComment);
    setAImodal(false);
    resetComment();
  };

  const handleCorrectGrammar = async (
    text: string,
    setText: (value: string) => void,
    ref: React.RefObject<HTMLTextAreaElement>,
  ) => {
    try {
      setLoadingCorrectGrammar(true);
      const corrected = await correctGrammar(text);
      setText(corrected);
    } catch (error) {
      Notify('Failed to correct grammar', { position: 'top-right', status: 'error' });
    } finally {
      setLoadingCorrectGrammar(false);
    }
  };

  return (
    <>
      <Box pad="25px">
        <Box
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '5px',
            flexWrap: 'wrap',
          }}
        >
          <Text block bold size="0.8em" color="#7A8599">
            Subject teacher's comment
          </Text>
          {(isClassSupervisor || isHeadTeacher) && isEdit && (
            <Button
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryFontColor}
              style={{ padding: 0 }}
              onClick={() => setIsEdit(false)}
              icon={
                <Text size="25px">
                  <i className="saf-close-circle" />
                </Text>
              }
            />
          )}
          {(isClassSupervisor || isHeadTeacher) && !isEdit && (
            <Button
              pale
              color="rgba(0, 0, 0, 0)"
              fontColor={Theme.PrimaryColor}
              onClick={() => setIsEdit(true)}
              iconLeft={<i className="saf-edit-2" />}
            >
              Edit
            </Button>
          )}
        </Box>
        <Spacer space="5px" />
        {isEdit ? (
          <Box
            style={{
              position: 'relative',
              background: '#fff',
              border: '1px solid #E1E4EA',
              borderRadius: '8px',
              padding: '0',
            }}
          >
            <PrimaryTextArea
              name="teachers comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              height="50px"
              ref={teacherCommentRef}
              style={{
                border: 'none',
                boxShadow: 'none',
                padding: '8px 8px 48px 8px',
                background: 'transparent',
                resize: 'vertical',
                width: '100%',
                minHeight: '50px',
              }}
            />
            <Box
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                padding: '0 16px 12px 16px',
                background: 'transparent',
              }}
            >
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
                onClick={() => handleCorrectGrammar(comment, setComment, teacherCommentRef)}
                onFocus={(e) => (e.currentTarget.style.outline = 'none')}
                disabled={loadingCorrectGrammar}
                progress={loadingCorrectGrammar}
              >
                <span style={{ display: 'flex', alignItems: 'center' }}>
                  <img src={ButtonSmallIcon} alt="icon" height={16} />
                </span>
                <i>{comment?.length || 0}/700</i>
              </Button>
            </Box>
          </Box>
        ) : (
          <Text size="0.9em" italic block color="#7A8599">
            <i>{comment}</i>
          </Text>
        )}
      </Box>
      {(isClassSupervisor || isHeadTeacher) && isEdit && (
        <Box align="right" pad="0 25px 25px">
          <Button
            progress={loadingSave}
            disabled={loadingSave}
            onClick={onSaveComment}
            iconLeft={<i className="saf-add" />}
          >
            <Text size="11px">Save</Text>
          </Button>
        </Box>
      )}
      <AIComments
        open={AImodal}
        close={() => setAImodal(false)}
        AImodalTitle={AImodalTitle}
        studentResults={assessment}
        studentInfo={studentDetail}
        loadingComment={loadingComment}
        comment={generatedComment}
        saveGeneratedComment={saveGeneratedComment}
        generateAIComment={generateAIComment}
      />
    </>
  );
};

const TraitResult = ({
  studentInfo,
  form,
  assessments,
  nextStudent,
  classInfo,
  callback,
  onBackToStudents,
}: TraitResultPropsI) => {
  const supervisorClasses = useSelector(selectCurrentStaffSupervisor);
  const formTeacherClassess = useSelector(selectFormTeacherClasses);
  // const isHeadTeacher = useSelector(select_safsims_headteacher_exclusive);
  const isFormTeacher = !!formTeacherClassess?.find(
    (item) =>
      item?.class_level?.id === classInfo?.class_level?.id && item?.arm?.id === classInfo?.arm?.id,
  );
  const isClassSupervisor = !!supervisorClasses?.find(
    (item) => item?.class_level_id === classInfo?.class_level?.id,
  );
  const { getFieldProps, getFieldError, validateFields, setFieldsValue } = form;
  const { loadingSave, saveSubjectTraitComments } = useSubjectTraitScorePost();
  const {
    loadingComment,
    comment: generatedComment,
    generateComment,
    generateEarlyYearsSubjectTraitComment,
    resetComment,
    correctGrammar,
  } = useAIComment();
  const [AImodal, setAImodal] = useState(false);
  const [AImodalTitle, setAImodalTitle] = useState<string>('');
  const [formTeacherText, setFormTeacherText] = useState(assessments?.form_teacher_comments || '');
  const [headTeacherText, setHeadTeacherText] = useState(assessments?.principal_comments || '');
  const [role, setRole] = useState<'CLASS_TEACHER' | 'HEAD_TEACHER'>();

  const { checkPermission } = usePermissions();

  const isHeadTeacher = checkPermission(PRIVILEGES.HEAD_TEACHER_COMMENT);

  useEffect(() => {
    setFieldsValue({
      headTeacher: assessments?.principal_comments ? assessments?.principal_comments : '',
      formTeacher: assessments?.form_teacher_comments ? assessments?.form_teacher_comments : '',
    });
  }, [
    assessments?.form_teacher_comments,
    assessments?.principal_comments,
    setFieldsValue,
    studentInfo?.student_dto?.id,
  ]);

  const onSubmit = () => {
    validateFields((error, values) => {
      if (!error) {
        const payload = {
          form_teacher_comments: values?.formTeacher?.trim() as string,
          principal_comments: values?.headTeacher?.trim() as string,
          student_id: studentInfo?.student_dto?.id as string,
          term_id: classInfo?.term?.term_id as string,
        };
        saveSubjectTraitComments(payload);
        callback();
      }
    });
  };

  const generateAIComment = (role) => {
    const data = {
      termId: classInfo?.term?.term_id,
      studentId: studentInfo?.student_dto?.id,
      classLevelId: classInfo?.class_level?.id,
      armId: classInfo?.arm?.id,
      role,
    };
    generateEarlyYearsSubjectTraitComment(data);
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

  const saveGeneratedComment = (generatedComment) => {
    if (AImodalTitle === 'Class Teacher') {
      setFieldsValue({ formTeacher: generatedComment });
      setFormTeacherText(generatedComment);
    } else {
      setFieldsValue({ headTeacher: generatedComment });
      setHeadTeacherText(generatedComment);
    }
    setAImodal(false);
    resetComment();
  };

  const charLimit = 700;

  const [loadingCorrectGrammar, setLoadingCorrectGrammar] = useState(false);

  const formTeacherRef = useRef<HTMLTextAreaElement>(null);
  const headTeacherRef = useRef<HTMLTextAreaElement>(null);

  const handleFormTeacherTextChange = (e) => {
    const newText = e?.target?.value || e;
    if (newText?.length <= charLimit) {
      setFormTeacherText(newText);
    }
  };

  const handleHeadTeacherTextChange = (e) => {
    const newText = e?.target?.value || e;
    if (newText?.length <= charLimit) {
      setHeadTeacherText(newText);
    }
  };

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
    const corrected = await correctGrammar(text);
    if (corrected) {
      setText(corrected);
      setFieldsValue({ [formKey]: corrected });
    }
  };

  let errors;

  return (
    <>
      <div style={{ marginBottom: '70px' }}>
        <Media query="(max-width: 768px)">
          {(matches) =>
            matches ? (
              // MOBILE HEADER
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '16px',
                  borderBottom: '1px solid #E1E4EA',
                  background: '#fff',
                }}
              >
                <Button
                  pale
                  color="rgba(0, 0, 0, 0)"
                  fontColor={Theme.PrimaryColor}
                  onClick={onBackToStudents}
                  iconLeft={<i className="flexibull-left" />}
                  style={{
                    marginRight: '12px',
                    minWidth: 'auto',
                    padding: '8px',
                  }}
                />
                <ProfileImg
                  src={studentInfo?.student_dto?.profile_pic}
                  height="50px"
                  width="50px"
                  style={{ background: '#ececec', marginRight: '12px' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    bold
                    block
                    size="1em"
                    style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                  >
                    {nameOrder({ data: studentInfo?.student_dto })}
                  </Text>
                  <Text size="0.8em" color="#7A8599">
                    Subject Trait Records
                  </Text>
                </div>
                <Button
                  pale
                  color="rgba(0, 0, 0, 0)"
                  fontColor={Theme.PrimaryColor}
                  onClick={() => nextStudent()}
                  iconRight={<i className="flexibull-right" />}
                  style={{
                    minWidth: 'auto',
                    padding: '8px 12px',
                  }}
                >
                  Next
                </Button>
              </div>
            ) : (
              <div
                className="gb_student"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '20px 25px',
                  borderBottom: '1px solid #E1E4EA',
                  background: '#fff',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                  <ProfileImg
                    src={studentInfo?.student_dto?.profile_pic}
                    height="60px"
                    width="60px"
                    style={{ background: '#ececec', marginRight: '16px' }}
                  />
                  <div>
                    <Text bold block size="1.1em">
                      {nameOrder({ data: studentInfo?.student_dto })}
                    </Text>
                    <Text size="0.8em" color="#7A8599">
                      Subject Trait Records
                    </Text>
                  </div>
                </div>
                <Button
                  pale
                  color="rgba(0, 0, 0, 0)"
                  fontColor={Theme.PrimaryColor}
                  onClick={() => nextStudent()}
                  iconRight={<i className="flexibull-right" />}
                >
                  Next Student
                </Button>
              </div>
            )
          }
        </Media>

        {(assessments?.subject_scores?.length || 0) > 0 ? (
          <div className="gb_grade">
            <Box pad="20px 40px">
              {assessments?.subject_scores?.map((item, index) => {
                return (
                  <div className="rb-subject-box" key={index}>
                    <table style={{ width: '100%' }}>
                      <tbody>
                        <tr>
                          <td
                            className="rb-subject-title"
                            rowSpan={2 + (item?.scores?.length || 0)}
                            style={{ verticalAlign: 'top' }}
                          >
                            {index + 1}{' '}
                          </td>
                          <td className="rb-subject-title" style={{ borderRight: 'none' }}>
                            {' '}
                            {item?.subject?.subject_name}
                          </td>
                          <td className="rb-subject-title" align="right">
                            Rating
                          </td>
                        </tr>
                        {item?.scores?.map((score, scoreIndex) => (
                          <tr key={scoreIndex}>
                            <td className="rb-subject-trait"> {score?.subject_trait?.title}</td>
                            <td className="rb-subject-rating" align="right">
                              {score?.remark}
                            </td>
                          </tr>
                        ))}
                        <tr>
                          <td className="rb-subject-trait" colSpan={2}>
                            <span className="rb-subject-comment">SUBJECT TEACHER COMMENT</span>
                            <br />
                            <SubjectTeachersCommentComponent
                              studentDetail={studentInfo}
                              assessment={item}
                              classInfo={classInfo}
                              isClassSupervisor={isClassSupervisor}
                              isHeadTeacher={isHeadTeacher}
                              referesh={callback}
                            />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </Box>
            <div className="gb_result">
              <div className="gb_comment">
                <Grid default="max-content max-content">
                  <Box>
                    <Box
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '10px',
                        width: '100%',
                      }}
                    >
                      <Text className="gb_comment_label" bold size="0.9em">
                        Form teacher's comment
                      </Text>
                    </Box>
                    <Box
                      style={{
                        position: 'relative',
                        background: '#fff',
                        border: '1px solid #E1E4EA',
                        borderRadius: '8px',
                        padding: '0',
                        marginBottom: '24px',
                        width: '100%',
                      }}
                    >
                      <PrimaryTextArea
                        placeholder="Form teacher's comment"
                        name="form teacher"
                        block
                        error={
                          (errors = getFieldError('formTeacher')
                            ? "Form teacher's comment is required"
                            : null)
                        }
                        {...getFieldProps('formTeacher', {
                          initialValue: formTeacherText,
                          onChange: handleFormTeacherTextChange,
                          rules: [],
                        })}
                        height="95px"
                        minRows={3}
                        style={{
                          border: 'none',
                          boxShadow: 'none',
                          padding: '8px 8px 48px 8px',
                          background: 'transparent',
                          resize: 'vertical',
                          minHeight: '95px',
                          width: '100%',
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
                          progress={loadingCorrectGrammar}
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

                  <Box>
                    <Box
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '10px',
                      }}
                    >
                      <Text className="gb_comment_label" bold size="0.9em">
                        Head teacher's comment
                      </Text>
                    </Box>
                    <Box
                      style={{
                        position: 'relative',
                        background: '#fff',
                        border: '1px solid #E1E4EA',
                        borderRadius: '8px',
                        padding: '0',
                        marginBottom: '24px',
                        width: '100%',
                      }}
                    >
                      <PrimaryTextArea
                        placeholder="Head teacher's comment"
                        name="head teacher"
                        disabled={!(isHeadTeacher || isClassSupervisor) ? true : false}
                        error={
                          (errors = getFieldError('headTeacher')
                            ? "Head teacher's comment is required"
                            : null)
                        }
                        {...getFieldProps('headTeacher', {
                          initialValue: headTeacherText,
                          onChange: handleHeadTeacherTextChange,
                          rules: [],
                        })}
                        block
                        height="95px"
                        minRows={3}
                        style={{
                          border: 'none',
                          boxShadow: 'none',
                          padding: '8px 8px 48px 8px',
                          background: 'transparent',
                          resize: 'vertical',
                          minHeight: '95px',
                          width: '100%',
                          maxWidth: '100%',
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
                          progress={loadingCorrectGrammar}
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
                </Grid>
              </div>
              <PermissionChecker
                permission={isHeadTeacher || isFormTeacher || isClassSupervisor ? true : false}
              >
                <div className="gb_button">
                  <Box align="right" margin="20px">
                    <Button progress={loadingSave} disabled={loadingSave} onClick={onSubmit}>
                      Save Comment
                    </Button>
                  </Box>
                </div>
              </PermissionChecker>
            </div>
          </div>
        ) : (
          <Box align="center" pad="40px">
            <CustomEmptyState
              image={StudentEmpty}
              title="No Trait found."
              info="No subject trait recorded for this student."
            />
          </Box>
        )}
        <AIComments
          open={AImodal}
          close={() => setAImodal(false)}
          AImodalTitle={AImodalTitle}
          studentResults={assessments}
          studentInfo={studentInfo}
          loadingComment={loadingComment}
          comment={generatedComment}
          saveGeneratedComment={saveGeneratedComment}
          generateAIComment={() => generateAIComment(role)}
        />
      </div>
    </>
  );
};

type SubjectTraitResultPropsI = {
  classMembers: ClassMemberDto[];
  classInfo: ClassInformationDto | undefined;
  form: any;
};

const SubjectTraitResult = ({ classMembers, classInfo, form }: SubjectTraitResultPropsI) => {
  const [selectedStudent, setSelectedStudent] = useState<ClassMemberDto>({});
  const [showStudentList, setShowStudentList] = useState(true);

  const studentList = useMemo(
    () =>
      classMembers?.sort((a, b) =>
        (a?.student_dto?.first_name || '').localeCompare(b?.student_dto?.first_name || ''),
      ),
    [classMembers],
  );
  const [search, setSearch] = useState('');

  const { loadingResult, studentResult, fetchStudentResult } = useSubjectTraitAssessmentGet();

  const fetchResults = useCallback(() => {
    const payload = {
      classLevelId: classInfo?.class_level?.id as string,
      termId: classInfo?.term?.term_id as string,
      armId: classInfo?.arm?.id as string,
    };
    if (payload?.classLevelId && payload?.termId && payload?.armId) {
      if (classInfo?.arm?.id) {
        fetchStudentResult(payload);
      }
    }
  }, [
    classInfo?.arm?.id,
    classInfo?.class_level?.id,
    classInfo?.term?.term_id,
    fetchStudentResult,
  ]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const filteredStudentList = studentList?.filter((item) => {
    if (search) {
      if (
        item?.student_dto?.first_name?.toLowerCase().includes(search?.toLowerCase()) ||
        item?.student_dto?.surname?.toLowerCase().includes(search?.toLowerCase())
      ) {
        return true;
      } else {
        return false;
      }
    } else {
      return true;
    }
  });

  const nextStudent = () => {
    const currentIndex = filteredStudentList?.findIndex(
      (item) => item?.student_dto?.id === selectedStudent?.student_dto?.id,
    );

    if (currentIndex > -1) {
      const newIndex = currentIndex + 1 > filteredStudentList?.length - 1 ? 0 : currentIndex + 1;

      if (filteredStudentList[newIndex]?.student_dto?.id) {
        setSelectedStudent(filteredStudentList[newIndex]);
      }
    }
  };

  const handleStudentSelect = (student: ClassMemberDto) => {
    setSelectedStudent(student);
    setShowStudentList(false);
  };

  const handleBackToStudents = () => {
    setShowStudentList(true);
  };

  const assessments = studentResult?.assessments?.find(
    (item) => item?.student?.id === selectedStudent?.student_dto?.id,
  );

  return (
    <Box>
      <ResultBookLayout>
        <Media query="(max-width: 768px)">
          {(matches) =>
            matches ? (
              <div
                style={{
                  height: '100vh',
                  display: 'flex',
                  flexDirection: 'column',
                  background: '#f8f9fa',
                }}
              >
                {showStudentList ? (
                  <div
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      background: '#fff',
                    }}
                  >
                    <div
                      style={{
                        padding: '16px',
                        borderBottom: '1px solid #E1E4EA',
                        background: '#fff',
                      }}
                    >
                      <Text bold size="1.1em" style={{ marginBottom: '8px' }}>
                        Students
                      </Text>
                      <Input
                        type="search"
                        block
                        placeholder="Search Students..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{
                          borderRadius: '8px',
                          border: '1px solid #E1E4EA',
                        }}
                      />
                    </div>

                    {/* Student List */}
                    <div
                      style={{
                        flex: 1,
                        overflow: 'auto',
                        padding: '8px 16px',
                      }}
                    >
                      {filteredStudentList?.length > 0 ? (
                        filteredStudentList.map((elem, index) => (
                          <StudentBox
                            name={nameOrder({ data: elem?.student_dto })}
                            code={elem?.student_dto?.student_id}
                            key={index}
                            photo={elem.student_dto?.profile_pic}
                            onClick={() => handleStudentSelect(elem)}
                            active={selectedStudent?.student_dto?.id === elem.student_dto?.id}
                            pale
                            style={{
                              marginBottom: '8px',
                              borderRadius: '8px',
                            }}
                          />
                        ))
                      ) : (
                        <Box pad="40px 0" align="center">
                          <Text color="#7A8599">No students found</Text>
                        </Box>
                      )}
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      background: '#fff',
                    }}
                  >
                    {loadingResult ? (
                      <Box pad="250px 0" align="center">
                        <Loader color={Theme.PrimaryColor} section />
                      </Box>
                    ) : (
                      <>
                        {classInfo && selectedStudent?.student_dto?.id ? (
                          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <TraitResult
                              studentInfo={selectedStudent}
                              form={form}
                              assessments={assessments}
                              nextStudent={nextStudent}
                              classInfo={classInfo}
                              callback={fetchResults}
                              onBackToStudents={handleBackToStudents}
                            />
                          </div>
                        ) : (
                          <Box pad="40px" align="center">
                            <CustomEmptyState
                              image={StudentEmpty}
                              title="Select a Student"
                              info="Select a student from the list to view records"
                            />
                          </Box>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  height: '100vh',
                  background: '#f8f9fa',
                }}
              >
                <div
                  style={{
                    width: '320px',
                    background: '#fff',
                    borderRight: '1px solid #E1E4EA',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div
                    style={{
                      padding: '20px',
                      borderBottom: '1px solid #E1E4EA',
                    }}
                  >
                    <Text bold size="1.1em" style={{ marginBottom: '12px' }}>
                      Students
                    </Text>
                    <Input
                      type="search"
                      block
                      placeholder="Search Students..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      style={{
                        borderRadius: '8px',
                        border: '1px solid #E1E4EA',
                      }}
                    />
                  </div>
                  <div
                    style={{
                      flex: 1,
                      overflow: 'auto',
                      padding: '16px 20px',
                    }}
                  >
                    {filteredStudentList?.length > 0 ? (
                      filteredStudentList.map((elem, index) => (
                        <StudentBox
                          name={nameOrder({ data: elem?.student_dto })}
                          code={elem?.student_dto?.student_id}
                          key={index}
                          photo={elem.student_dto?.profile_pic}
                          onClick={() => setSelectedStudent(elem)}
                          active={selectedStudent?.student_dto?.id === elem.student_dto?.id}
                          pale
                          style={{
                            marginBottom: '8px',
                            borderRadius: '8px',
                          }}
                        />
                      ))
                    ) : (
                      <Box pad="40px 0" align="center">
                        <Text color="#7A8599">No students found</Text>
                      </Box>
                    )}
                  </div>
                </div>
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    background: '#fff',
                    overflow: 'auto',
                  }}
                >
                  {loadingResult ? (
                    <Box pad="250px 0" align="center">
                      <Loader color={Theme.PrimaryColor} section />
                    </Box>
                  ) : (
                    <>
                      {classInfo && selectedStudent?.student_dto?.id ? (
                        <TraitResult
                          studentInfo={selectedStudent}
                          form={form}
                          assessments={assessments}
                          nextStudent={nextStudent}
                          classInfo={classInfo}
                          callback={fetchResults}
                        />
                      ) : (
                        <Box
                          pad="40px"
                          align="center"
                          style={{
                            flex: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <CustomEmptyState
                            image={StudentEmpty}
                            title="Select a Student"
                            info="Select a student from the list to the left to view records"
                          />
                        </Box>
                      )}
                    </>
                  )}
                </div>
              </div>
            )
          }
        </Media>
      </ResultBookLayout>
    </Box>
  );
};

export default createForm()(SubjectTraitResult);
