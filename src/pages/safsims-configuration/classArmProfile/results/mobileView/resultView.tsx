import { Accordion, Avatar, Box, Button, Grid, Text, TextArea } from '@flexisaf/flexibull2';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import { TermCommentRequest } from 'generated';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectClassInfo, selectCurrentTerm } from 'redux/configuration/selector';
import { selectCurrentStaffSupervisor, selectCurrentUser } from 'redux/users/selectors';
import { getUrlParam } from 'utils/utils';
import useTermComment from '../../hooks/useTermComment';
import useAIComment from '../hooks/useAIComment';
import useTermGradeFormatGet from '../hooks/useTermGradeFormatGet';
import AIComments from '../modals/AIcomment';

const Result = ({
  form,
  back,
  student,
  studentResults,
  studentComments,
  headTeacher,
  formTeacherClasses,
  buttonLoading,
  next,
  previous,
  resultConfig,
}) => {
  const { getFieldProps, getFieldError, validateFields, getFieldValue, setFieldsValue } = form;

  const termId = useSelector(selectCurrentTerm);
  const currentUser = useSelector(selectCurrentUser);
  const classInfo = useSelector(selectClassInfo);
  const supervisorClasses = useSelector(selectCurrentStaffSupervisor);
  const [AImodal, setAImodal] = useState(false);
  const [AImodalTitle, setAImodalTitle] = useState('');
  const [role, setRole] = useState<'CLASS_TEACHER' | 'HEAD_TEACHER'>();
  const { loadingComment, comment, generateComment, resetComment } = useAIComment();
  const isClassSupervisor = !!supervisorClasses?.find(
    (item) => item?.class_level_id === classInfo?.class_level?.id,
  );

  const isClassFormTeacher = !!formTeacherClasses?.find(
    (item) =>
      item?.class_level?.id === classInfo?.class_level?.id && item?.arm?.id === classInfo?.arm?.id,
  );

  const { saveTermComment, deleteTermComment } = useTermComment({ student, classInfo });

  const { gradeFormats } = useTermGradeFormatGet();
  const classLevelId = getUrlParam('level');

  // ######    S T A R T    :   C O M M E N T   L O G I C
  const levelGradeFormat = gradeFormats?.find((gradeFormat) =>
    gradeFormat?.class_levels?.find((item) => item.class_level_id === classLevelId),
  );

  const levelGradeFormatTeacherComment =
    levelGradeFormat?.grades?.find(
      (grade) => grade?.letter_grade === studentResults?.term_result?.result?.grade,
    )?.teacher_auto_comment || '';

  const levelGradeFormatPrincipalComment =
    levelGradeFormat?.grades?.find(
      (grade) => grade?.letter_grade === studentResults?.term_result?.result?.grade,
    )?.principal_auto_comment || '';

  const [formTeacherText, setFormTeacherText] = useState(levelGradeFormatTeacherComment || '');
  const [headTeacherText, setHeadTeacherText] = useState(levelGradeFormatPrincipalComment || '');

  const handleCommentChange = (e: any, key: 'FORM_TEACHER_COMMENT' | 'PRINCIPAL_COMMENT') => {
    e?.stopPropagation();
    const newText = e?.target?.value || '';

    if (newText?.length <= charLimit) {
      if (key === 'FORM_TEACHER_COMMENT') {
        setFormTeacherText(newText);
      }

      if (key === 'PRINCIPAL_COMMENT') {
        setHeadTeacherText(newText);
      }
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
  }, [resultConfig?.id, setFieldsValue, studentComments]);

  const onSaveResultComment = (
    comments: string,
    key: 'FORM_TEACHER_COMMENT' | 'PRINCIPAL_COMMENT',
  ) => {
    const existingStudentComment = studentComments?.length
      ? studentComments?.find(
          (item) =>
            item?.staff_comment_type === key &&
            item?.result_generation_config?.id === resultConfig?.id,
        )
      : undefined;

    if (!!existingStudentComment && comments?.length < 1) {
      deleteTermComment({
        termCommentId: existingStudentComment?.id as string,
        commentor: "Class teacher's",
      });
    } else {
      const payload: TermCommentRequest = {
        student_id: student?.id,
        staff_id: currentUser.id,
        term_id: classInfo?.term?.term_id as string,
        term_comment_type: 'END_OF_TERM',
        staff_comment_type: key,
        result_config_id: resultConfig?.id as string,
        comments,
        ...(existingStudentComment ? { term_comment_id: existingStudentComment.id } : {}),
      };

      saveTermComment({ payload });
    }
  };
  const generateAIComment = (roleType: 'CLASS_TEACHER' | 'HEAD_TEACHER') => {
    if (!student?.id) {
      console.error('Student information is not available');
      return;
    }
    const data = {
      termId,
      studentId: student.id,
      role: roleType,
    };
    generateComment(data);
  };

  const handleAIModal = (staffTitle: 'classTeacher' | 'headTeacher') => {
    let modalTitle = '';
    let roleType: 'CLASS_TEACHER' | 'HEAD_TEACHER';

    switch (staffTitle) {
      case 'classTeacher':
        modalTitle = 'Class Teacher';
        roleType = 'CLASS_TEACHER';
        break;
      case 'headTeacher':
        modalTitle = 'Head Teacher';
        roleType = 'HEAD_TEACHER';
        break;
      default:
        return;
    }

    setAImodalTitle(modalTitle);
    setAImodal(true);
    setRole(roleType);
    generateAIComment(roleType);
  };

  const saveGeneratedComment = (commentText: string) => {
    if (AImodalTitle === 'Class Teacher') {
      setFieldsValue({ formTeacher: commentText });
      setFormTeacherText(commentText);
    } else {
      setFieldsValue({ headTeacher: commentText });
      setHeadTeacherText(commentText);
    }
    setAImodal(false);
    resetComment();
  };
  const handleStudentComment = () => {
    validateFields((err, values) => {
      if (!err) {
        if (headTeacher) {
          onSaveResultComment(values.headTeacher, 'PRINCIPAL_COMMENT');
          onSaveResultComment(values.formTeacher, 'FORM_TEACHER_COMMENT');
        } else {
          onSaveResultComment(values.formTeacher, 'FORM_TEACHER_COMMENT');
        }
      }
    });
  };
  // ######    E N D    :   C O M M E N T   L O G I C

  const isCumulative = resultConfig?.type === 'CUMULATIVE';
  const termResult = isCumulative
    ? studentResults?.result?.cumulative_result
    : studentResults?.term_result?.term_result;
  const charLimit = 700;

  let errors;

  return (
    <>
      <div style={{ marginBottom: '50px' }}>
        <Box
          display="flex"
          pad="15px"
          style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}`, alignItems: 'center' }}
        >
          <Box>
            <Button
              pale
              color="rgba(0, 0, 0, 0)"
              fontColor={Theme.PrimaryGrey}
              iconLeft={<i className="saf-arrow-left" />}
              onClick={back}
            >
              Back
            </Button>
          </Box>
          <Avatar round src={student?.photo} name={student?.name} size="30px" />
          <Box margin="0 0 0 10px" width="40%">
            <Text block size={Theme.Paragraph}>
              {student?.name}
            </Text>
            <Text size={Theme.Small} color={Theme.PrimaryGrey}>
              {student?.code}
            </Text>
          </Box>
        </Box>
        <Box pad="10px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Button
            pale
            color={Theme.PrimaryFontColor}
            fontColor={Theme.PrimaryFontColor}
            style={{ width: '45%' }}
            spaceRight
            onClick={() => previous()}
          >
            {' '}
            Previous student
          </Button>
          <Button
            pale
            color="#0066F5"
            fontColor="#0066F5"
            style={{ width: '50%' }}
            onClick={() => next()}
          >
            {' '}
            Next student
          </Button>
        </Box>
        <Box>
          {/* class average info goes here */}
          <Grid sm="1fr 1fr" gap="0">
            <Box pad="5px 10px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Text block size={Theme.Small}>
                {' '}
                NO. of students{' '}
              </Text>
              <Text bold size={Theme.Small} color={Theme.PrimaryColor}>
                {termResult?.result?.out_of}
              </Text>
            </Box>
            <Box pad="5px 10px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Text block size={Theme.Small}>
                {' '}
                Class Average{' '}
              </Text>
              <Text bold size={Theme.Small} color={Theme.PrimaryColor}>
                {termResult?.result?.average_score}
              </Text>
            </Box>
            <Box pad="5px 10px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Text block size={Theme.Small}>
                {' '}
                Highest Average{' '}
              </Text>
              <Text bold size={Theme.Small} color={Theme.PrimaryColor}>
                {termResult?.result?.highest_score}
              </Text>
            </Box>
            <Box pad="5px 10px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Text block size={Theme.Small}>
                {' '}
                Lowest Average{' '}
              </Text>
              <Text bold size={Theme.Small} color={Theme.PrimaryColor}>
                {termResult?.result?.lowest_score}
              </Text>
            </Box>
            <Box pad="5px 10px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Text block size={Theme.Small}>
                {' '}
                Final Average{' '}
              </Text>
              <Text bold size={Theme.Small} color={Theme.PrimaryColor}>
                {termResult?.result?.final_average}
              </Text>
            </Box>
            <Box pad="5px 10px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Text block size={Theme.Small}>
                {' '}
                Final Grade{' '}
              </Text>
              <Text bold size={Theme.Small} color={Theme.PrimaryColor}>
                {termResult?.result?.grade}
              </Text>
            </Box>
          </Grid>
        </Box>
        <Box pad="15px">
          <Accordion gap="10px" elevate="none">
            {isCumulative
              ? termResult?.subject_results?.map((subj) => {
                  return (
                    <div
                      // @ts-ignore
                      label={subj?.subject_name}
                      key={subj?.subject_id}
                    >
                      <Grid sm="1fr 1fr">
                        {studentResults?.result?.term_results?.map((item) => {
                          const scoreValue = item?.term_result?.subject_results?.find(
                            (a) => a?.subject_id === subj?.subject_id,
                          )?.result?.final_average;
                          return (
                            <Box key={item?.term_result?.term?.term_type}>
                              <Text block color={Theme.PrimaryGrey}>
                                {item?.term_result?.term?.term_type} TERM
                              </Text>
                              <Text> {scoreValue ?? ''}</Text>
                            </Box>
                          );
                        })}
                      </Grid>
                      <Grid
                        sm="1fr 1fr"
                        style={{
                          margin: '10px 0',
                          padding: '10px 0',
                          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                          borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                          backgroundColor: '#FAFAFA',
                        }}
                      >
                        <Box>
                          <Text bold block uppercase color={Theme.PrimaryGrey} size={Theme.Small}>
                            Total
                          </Text>
                          <Text bold> {subj?.result?.final_average}</Text>
                        </Box>
                      </Grid>
                    </div>
                  );
                })
              : termResult?.subject_results?.map((subject) => (
                  <div
                    // @ts-ignore
                    label={subject?.subject_name}
                    key={subject?.subject_id}
                  >
                    <Grid sm="1fr 1fr">
                      {subject?.assessment_results?.map((assessment, index) => (
                        <Box key={`${index}-${assessment?.id}`}>
                          <Text block color={Theme.PrimaryGrey}>
                            {assessment?.result?.assessment_name}
                          </Text>
                          <Text>{assessment?.result?.score}</Text>
                        </Box>
                      ))}
                    </Grid>
                    <Grid
                      sm="1fr 1fr"
                      style={{
                        margin: '10px 0',
                        padding: '10px 0',
                        borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                        borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                        backgroundColor: '#FAFAFA',
                      }}
                    >
                      <Box>
                        <Text bold block uppercase color={Theme.PrimaryGrey} size={Theme.Small}>
                          Total
                        </Text>
                        <Text bold> {subject?.result?.final_average}</Text>
                      </Box>
                      <Box>
                        <Text block color={Theme.PrimaryGrey}>
                          Grade
                        </Text>
                        <Text> {subject?.result?.grade}</Text>
                      </Box>
                    </Grid>
                    <Grid>
                      <Text block color={Theme.PrimaryGrey}>
                        Comments
                      </Text>
                      <Text>{subject.subject_comment}</Text>
                    </Grid>
                  </div>
                ))}
          </Accordion>

          {isClassFormTeacher || isClassSupervisor || headTeacher ? (
            <Box>
              <TextArea
                name="class teacher's comment"
                label="Class teacher's comment"
                width="100%"
                height="120px"
                placeholder="Type comment here"
                required
                spaceTop="40px"
                error={
                  (errors = getFieldError('formTeacher')
                    ? "Form teacher's comment is required"
                    : null)
                }
                {...getFieldProps('formTeacher', {
                  initialValue: formTeacherText,
                  onChange: (e) => handleCommentChange(e, 'FORM_TEACHER_COMMENT'),
                  rules: [{ required: true }],
                })}
                value={formTeacherText}
              />
              <Button
                color={Theme.PrimaryFontColor}
                iconLeft={<i className="saf-bubble" />}
                onClick={() => handleAIModal('classTeacher')}
                style={{ minWidth: '110px', height: '32px', fontSize: '14px' }}
              >
                Generate
              </Button>

              <Box align="right" style={{ margin: '10px 0 15px' }}>
                <span>
                  Character Count:{' '}
                  <i>
                    {formTeacherText?.length || 0}/{charLimit}
                  </i>
                </span>
              </Box>
            </Box>
          ) : null}
          {headTeacher || isClassSupervisor ? (
            <Box>
              <TextArea
                name="head teacher's comment"
                label="Head teacher's comment"
                width="100%"
                height="120px"
                placeholder="Type comment here"
                required
                spaceTop="40px"
                {...getFieldProps('headTeacher', {
                  initialValue: headTeacherText,
                  onChange: (e) => handleCommentChange(e, 'PRINCIPAL_COMMENT'),
                  rules: [],
                })}
                value={headTeacherText}
              />
              <Button
                color={Theme.PrimaryFontColor}
                iconLeft={<i className="saf-bubble" />}
                onClick={() => handleAIModal('headTeacher')}
                style={{ minWidth: '110px', height: '32px', fontSize: '14px' }}
              >
                Generate
              </Button>
              <Box align="right" style={{ margin: '10px 0 15px' }}>
                <span>
                  Character Count:{' '}
                  <i>
                    {headTeacherText?.length || 0}/{charLimit}
                  </i>
                </span>
              </Box>
            </Box>
          ) : null}
          <PermissionChecker
            permission={headTeacher || isClassSupervisor || isClassFormTeacher ? true : false}
          >
            <Box margin="10px 0 0">
              <Button onClick={() => handleStudentComment()} progress={buttonLoading}>
                Save Comment
              </Button>
            </Box>
          </PermissionChecker>
        </Box>
        <AIComments
          open={AImodal}
          close={() => setAImodal(false)}
          AImodalTitle={AImodalTitle}
          studentResults={studentResults}
          studentInfo={student}
          loadingComment={loadingComment}
          comment={comment}
          saveGeneratedComment={saveGeneratedComment}
          generateAIComment={() => role && generateAIComment(role)}
        />
      </div>
    </>
  );
};

export default createForm()(Result);
