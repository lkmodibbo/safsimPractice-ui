import { Box, Button, Grid, Notify, Select, Text } from '@flexisaf/flexibull2';
import { Spacer } from '@flexisaf/flexibull2/build/layout';
import ButtonSmallIcon from 'assets/_button-small.svg';
import { PrimaryTextArea } from 'components/Input/PrimaryTextArea';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import { ClassInformationDto, ResultGenerationConfigDto } from 'generated';
import { ProfileImg } from 'pages/staff-management/styles';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { saveStudentTraitAssessmentStart } from 'redux/configuration/actions';
import { selectClassInfo, selectCurrentStudentAssessment } from 'redux/configuration/selector';
import { select_safsims_headteacher_exclusive } from 'redux/privileges/selectors';
import styled from 'styled-components';
import { SelectOptionType } from 'utils/types';
import { mobileMaxWidth } from 'utils/utils';
import useAIComment from '../results/hooks/useAIComment';
import AIComments from '../results/modals/AIcomment';
import { selectCurrentStaffSupervisor } from './../../../../redux/users/selectors';

const ModSelect = styled(Select)`
  &.flexi-select {
    outline: none;
    & .flexi__control {
      border-radius: 0px;
      border: 0px solid transparent;
      outline: none;
    }
  }
`;

interface IProps {
  traits: any;
  student: any;
  handleStudentCommentFormTeacher: (data: any) => void;
  handleStudentCommentHeadTeacher: (data: any) => void;
  buttonLoading: boolean;
  studentComments: any;
  headTeacher: boolean;
  formTeacherClasses: ClassInformationDto[];
  next: () => void;
  traitGroup: SelectOptionType;
  refresh?: (data: any) => void;
  resultConfig: ResultGenerationConfigDto;
}

const SubjectTeachersComment = ({
  student,
  comment,
  subTraits,
  onEditSuccess,
}: {
  student: any;
  comment: string;
  subTraits: any;
  onEditSuccess?: () => void;
}) => {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [groupComment, setGroupComment] = useState<string>(comment);
  const [charLimit] = useState(640);
  const { correctGrammar, loadingCorrectGrammar } = useAIComment();
  const classInfo = useSelector(selectClassInfo);
  const selectedStudent = useSelector(selectCurrentStudentAssessment);
  const supervisorClasses = useSelector(selectCurrentStaffSupervisor);
  const isHeadTeacher = useSelector(select_safsims_headteacher_exclusive);
  const isClassSupervisor = !!supervisorClasses?.find(
    (item) => item?.class_level_id === classInfo?.class_level?.id,
  );

  const saveComment = (payload: any) => dispatch(saveStudentTraitAssessmentStart(payload));

  const handleSaveComment = () => {
    setIsLoading(true);

    const trait_assessment_request = selectedStudent?.subTraits
      ?.filter((item) => {
        const isSubtrait = !!subTraits?.find((data) => data?.id === item?.id);
        return isSubtrait;
      })
      ?.map((item) => {
        return {
          comments: item.comments,
          trait_definition_id: item.id,
          trait_rating_definition_id: item.trait_rating_definition_id,
          group_comments: groupComment,
        };
      });

    const payload = {
      term_id: classInfo?.term?.term_id,
      student_id: student?.id,
      trait_assessment_requests: trait_assessment_request,
    };

    saveComment({
      data: payload,
      callback: () => {
        setIsLoading(false);
        onEditSuccess?.();
        Notify("Subject teacher's comment saved successfully", { position: 'top-right' });
      },
    });
  };

  const teacherCommentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEdit && groupComment) {
      teacherCommentRef.current?.focus();
    }
  }, [groupComment, isEdit]);

  const handleCorrectGrammar = async () => {
    const corrected = await correctGrammar(groupComment);
    setGroupComment(corrected);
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
              value={groupComment}
              onChange={(e) => setGroupComment(e.target.value)}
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
                onClick={handleCorrectGrammar}
                onFocus={(e) => (e.currentTarget.style.outline = 'none')}
                disabled={loadingCorrectGrammar}
                progress={loadingCorrectGrammar}
              >
                <span style={{ display: 'flex', alignItems: 'center' }}>
                  <img src={ButtonSmallIcon} alt="icon" height={16} />
                </span>
                <i>
                  {groupComment?.length || 0}/{charLimit}
                </i>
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
            progress={isLoading}
            disabled={isLoading}
            onClick={handleSaveComment}
            iconLeft={<i className="saf-add" />}
          >
            <Text size="11px">Save</Text>
          </Button>
        </Box>
      )}
    </>
  );
};

const StudentResult = (props: IProps) => {
  const {
    traits,
    student,
    handleStudentCommentFormTeacher,
    handleStudentCommentHeadTeacher,
    buttonLoading,
    studentComments,
    headTeacher,
    formTeacherClasses,
    traitGroup,
    refresh,
    resultConfig,
  } = props;

  const classInfo = useSelector(selectClassInfo);
  const isClassFormTeacher =
    formTeacherClasses?.findIndex(
      (item) =>
        item?.class_level?.id === classInfo?.class_level?.id &&
        item?.arm?.id === classInfo?.arm?.id,
    ) > -1;

  const [studentee, setStudent] = useState(props.student);
  const [AImodal, setAImodal] = useState(false);
  const [AImodalTitle, setAImodalTitle] = useState<string>('');
  const [charLimit] = useState(640);
  const {
    correctGrammar,
    loadingCorrectGrammar,
    generateComment,
    loadingComment,
    comment,
    resetComment,
    generateEarlyYearsStudentTraitComment,
  } = useAIComment();

  const formTeacherRef = useRef<HTMLTextAreaElement>(null);
  const headTeacherRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setStudent(student);
    return () => {
      setStudent(null);
    };
  }, [student]);

  const [formTeacherText, setFormTeacherText] = useState<string>('');
  const [headTeacherText, setHeadTeacherText] = useState<string>('');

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

      setHeadTeacherText(principalComment);
      setFormTeacherText(formTeacherComment);
    }
  }, [resultConfig?.id, student.id, studentComments]);

  const [loadingCorrectFormTeacher, setLoadingCorrectFormTeacher] = useState(false);
  const [loadingCorrectHeadTeacher, setLoadingCorrectHeadTeacher] = useState(false);

  const handleAIModal = (staffTitle: 'classTeacher' | 'headTeacher') => {
    let modalTitle = '';
    let role: 'CLASS_TEACHER' | 'HEAD_TEACHER' = 'CLASS_TEACHER';
    switch (staffTitle) {
      case 'classTeacher':
        modalTitle = 'Class Teacher';
        role = 'CLASS_TEACHER';
        break;
      case 'headTeacher':
        modalTitle = 'Head Teacher';
        role = 'HEAD_TEACHER';
        break;
      default:
        return;
    }
    setAImodalTitle(modalTitle);
    setAImodal(true);
    const isEarlyYears = classInfo?.class_level?.early_years === true;
    if (traitGroup?.value) {
      const request = {
        include_unapproved: true,
        student_id: studentee?.id,
        term_id: classInfo?.term?.term_id,
        trait_group_id: traitGroup?.value,
        role: role || 'CLASS_TEACHER',
      };
      generateEarlyYearsStudentTraitComment(request);
    } else {
      generateComment({
        studentId: studentee?.id,
        termId: classInfo?.term?.term_id,
        role,
      });
    }
  };

  const handleAutoCorrect = async (type: 'PRINCIPAL_COMMENT' | 'FORM_TEACHER_COMMENT') => {
    if (type === 'FORM_TEACHER_COMMENT') {
      setLoadingCorrectFormTeacher(true);
      const corrected = await correctGrammar(formTeacherText);
      setFormTeacherText(corrected);
      setLoadingCorrectFormTeacher(false);
      setTimeout(() => {
        formTeacherRef.current?.focus(); // Focus using ref
      }, 0);
    } else {
      setLoadingCorrectHeadTeacher(true);
      const corrected = await correctGrammar(headTeacherText);
      setHeadTeacherText(corrected);
      setLoadingCorrectHeadTeacher(false);
      setTimeout(() => {
        headTeacherRef.current?.focus(); // Focus using ref
      }, 0);
    }
  };

  const handleStudentComment = () => {
    if (headTeacher) {
      handleStudentCommentFormTeacher(formTeacherText);
      handleStudentCommentHeadTeacher(headTeacherText);
    } else {
      handleStudentCommentFormTeacher(formTeacherText);
    }
  };

  const handleRefresh = () => {
    const data = {
      termId: classInfo?.term?.term_id,
      studentId: studentee?.id,
      includeUnapproved: true,
      traitGroupId: traitGroup?.value,
    };

    refresh?.(data);
  };

  const isMobileView = window?.screen?.width < mobileMaxWidth;

  const saveGeneratedComment = (generatedComment: string) => {
    if (AImodalTitle === 'Head Teacher') {
      setHeadTeacherText(generatedComment);
    } else {
      setFormTeacherText(generatedComment);
    }
    setAImodal(false);
    resetComment();
  };

  return (
    <>
      <div className="gb_student">
        <ProfileImg
          src={studentee.photo}
          height="60px"
          width="60px"
          style={{ background: '#ececec' }}
        />
        <div>
          <Text bold block size="1.1em">
            {studentee.name}
          </Text>
          <Text size="0.8em">Performance Records</Text>
        </div>

        <div>
          <Button
            spaceLeft
            onClick={() => props.next()}
            pale
            iconRight={<i className="flexibull-right" />}
          >
            Next {isMobileView ? '' : 'Student'}
          </Button>
        </div>
      </div>
      <div className="gb_grade">
        <div className="gb_result">
          <table>
            {traits?.map((elem, index) => {
              return (
                <tbody key={elem.id || index}>
                  <tr>
                    <td className="br lm-60" rowSpan={elem.subTraits.length + 2}>
                      <Box pad="15px 10px">{index + 1}</Box>
                    </td>
                    <td>
                      <Box pad="15px 10px">
                        <Text bold>{elem.name}</Text>
                      </Box>
                    </td>
                    <td>
                      <Box pad="15px 10px">Teacher's Comment</Box>
                    </td>
                    <td width="80px">
                      <Box pad="15px 10px" align="right">
                        Rating
                      </Box>
                    </td>
                  </tr>
                  {elem.subTraits.map((sub, i) => {
                    const studentSubTrait = sub;
                    return (
                      <tr key={sub.id || i}>
                        <td>
                          <Box pad="10px">{sub.name}</Box>
                        </td>
                        <td>
                          <Box pad="10px">{studentSubTrait && studentSubTrait.comments}</Box>
                        </td>
                        <td>
                          <Box pad="10px" align="right">
                            <strong>{studentSubTrait ? studentSubTrait.rating : '-'}</strong>
                          </Box>
                        </td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td
                      // @ts-ignore
                      colSpan="3"
                    >
                      <SubjectTeachersComment
                        subTraits={elem?.subTraits}
                        student={studentee}
                        comment={elem.comment}
                        onEditSuccess={handleRefresh}
                      />
                    </td>
                  </tr>
                </tbody>
              );
            })}
          </table>
          {/* <div className="gb_comment"> */}
          <Grid
            default="repeat(2, 1fr)"
            md="repeat(2,1fr)"
            sm="repeat(1, 1fr)"
            style={{ padding: '20px', gap: '20px' }}
          >
            <PermissionChecker permission={headTeacher || isClassFormTeacher}>
              <Box>
                <Text className="gb_comment_label" bold size="0.8em">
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
                    height="95px"
                    rows={3}
                    value={formTeacherText}
                    onChange={(e) => setFormTeacherText(e?.target?.value || '')}
                    ref={formTeacherRef}
                    style={{
                      border: 'none',
                      boxShadow: 'none',
                      padding: '8px 8px 48px 8px',
                      background: 'transparent',
                      resize: 'vertical',
                      minHeight: '95px',
                    }}
                  />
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
                    <button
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
                      onClick={() => handleAutoCorrect('FORM_TEACHER_COMMENT')}
                      onFocus={(e) => (e.currentTarget.style.outline = 'none')}
                      disabled={loadingCorrectFormTeacher}
                    >
                      <span style={{ display: 'flex', alignItems: 'center' }}>
                        <img src={ButtonSmallIcon} alt="icon" height={16} />
                      </span>
                      <i>
                        {formTeacherText?.length || 0}/{charLimit}
                      </i>
                    </button>
                  </Box>
                </Box>
              </Box>
            </PermissionChecker>
            <PermissionChecker permission={headTeacher}>
              <Box>
                <Text className="gb_comment_label" bold size="0.8em">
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
                    block
                    height="95px"
                    rows={3}
                    value={headTeacherText}
                    onChange={(e) => setHeadTeacherText(e?.target?.value || '')}
                    ref={headTeacherRef}
                    style={{
                      border: 'none',
                      boxShadow: 'none',
                      padding: '8px 8px 48px 8px',
                      background: 'transparent',
                      resize: 'vertical',
                      minHeight: '95px',
                    }}
                  />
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
                    <button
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
                      onClick={() => handleAutoCorrect('PRINCIPAL_COMMENT')}
                      onFocus={(e) => (e.currentTarget.style.outline = 'none')}
                      disabled={loadingCorrectHeadTeacher}
                    >
                      <span style={{ display: 'flex', alignItems: 'center' }}>
                        <img src={ButtonSmallIcon} alt="icon" height={16} />
                      </span>
                      <i>
                        {headTeacherText?.length || 0}/{charLimit}
                      </i>
                    </button>
                  </Box>
                </Box>
              </Box>
            </PermissionChecker>
          </Grid>
          <AIComments
            open={AImodal}
            close={() => setAImodal(false)}
            AImodalTitle={AImodalTitle}
            studentResults={{}}
            studentInfo={studentee}
            loadingComment={loadingComment}
            comment={comment}
            saveGeneratedComment={saveGeneratedComment}
            generateAIComment={() =>
              traitGroup?.value
                ? generateEarlyYearsStudentTraitComment({
                    include_unapproved: true,
                    student_id: studentee?.id,
                    term_id: classInfo?.term?.term_id,
                    trait_group_id: traitGroup?.value,
                    role: AImodalTitle === 'Head Teacher' ? 'HEAD_TEACHER' : 'CLASS_TEACHER',
                  })
                : generateComment({
                    studentId: studentee?.id,
                    termId: classInfo?.term?.term_id,
                    role: AImodalTitle === 'Head Teacher' ? 'HEAD_TEACHER' : 'CLASS_TEACHER',
                  })
            }
          />
          {/* </div> */}
          <PermissionChecker permission={headTeacher || isClassFormTeacher}>
            <div className="gb_button">
              <Box align="right">
                <Button onClick={() => handleStudentComment()} progress={buttonLoading}>
                  UPDATE REPORT
                </Button>
              </Box>
            </div>
          </PermissionChecker>
        </div>
      </div>
    </>
  );
};

export default StudentResult;
