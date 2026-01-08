import { Avatar, Box, Loader, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useStudentInfoByTermGet from 'general-hooks/useStudenInfoByTermGet';
import { ExamAttemptData, FormTeacherData } from 'generated';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { selectCurrentTermDTO } from 'redux/configuration/selector';

import EmptyFolder from 'assets/emptyFolder.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { getOrdinalSuffix, nameOrder } from 'utils/utils';
import useExaminerAssessment from './hooks/useExaminerAssessment';
import ExamDetailModal from './modals/ExamDetailModal';

const borderValue = `0.5px solid ${Theme.PrimaryBorderColor}`;

const ExamStudentProfile = (props: { studentId?: string; subjectId?: string }) => {
  const urlParams = useParams<{ studentId: string; subjectId: string }>();

  const studentId = props.studentId ?? urlParams.studentId;
  const subjectId = props.subjectId ?? urlParams.subjectId;
  const currentTerm = useSelector(selectCurrentTermDTO);
  const [openDetailModal, setOpenDetailModal] = useState<{
    attempt: ExamAttemptData;
    formTeacher?: FormTeacherData;
  }>();

  const { studentInfo, loadingStudent } = useStudentInfoByTermGet({
    termId: currentTerm?.term_id,
    studentId: studentId as string,
  });

  // ######   S T A R T  :  E X A M   H I S T O R Y   L O G I C
  const { examHistory, loadingHistory, fetchStudentHistory } = useExaminerAssessment();

  useEffect(() => {
    if (studentId && subjectId) {
      fetchStudentHistory({ studentId, subjectId: subjectId });
    }
  }, [studentId, subjectId, fetchStudentHistory]);
  // ######   E N D  :  E X A M   H I S T O R Y   L O G I C

  return (
    <div>
      <Box pad="20px 10px">
        <Box
          display="flex"
          pad="10px 0"
          style={{ alignItems: 'center', gap: '8px', borderBottom: borderValue }}
        >
          {studentInfo?.profile_pic && <Avatar src={studentInfo?.profile_pic} size="48px" round />}
          <span>
            <Text bold block size="16px">
              {studentInfo?.id && nameOrder({ data: studentInfo })}
            </Text>
            <Text color={Theme.PrimaryBlue} size="12px">
              {studentInfo?.student_id}
            </Text>
          </span>
        </Box>

        <Box pad="10px" display="flex" gap="10px">
          {/* <Box pad="10px" style={{ borderRight: borderValue }}>
            <Text block>Subject</Text>
            <Text bold>{}</Text>
          </Box> */}

          <Box pad="10px" style={{ borderRight: borderValue }}>
            <Text block>Current Class</Text>
            <Text bold>{studentInfo?.class_level_name}</Text>
          </Box>
          <Box pad="10px">
            <Text block>Current Session</Text>
            <Text bold>{currentTerm?.session?.name}</Text>
          </Box>
        </Box>

        {loadingHistory ? (
          <Box pad="10px" display="flex">
            <Loader style={{ margin: 'auto' }} />
          </Box>
        ) : (
          <Box pad="10px">
            {(examHistory?.classes?.length || 0) > 0 ? (
              <>
                {examHistory?.classes?.map((examClass, index) => {
                  return (
                    <Box key={index}>
                      <Text>
                        Class:{' '}
                        <b>
                          {examClass?.class_level_name} {examClass?.arm_name}{' '}
                        </b>
                      </Text>
                      <ul>
                        {examClass?.exams?.map((exam, examIndex) => (
                          <li key={examIndex}>
                            <Text block style={{ padding: '10px 0' }} bold>
                              {exam?.exam_name}
                            </Text>
                            <ul
                              style={{
                                marginLeft: '10px',
                                borderLeft: borderValue,
                                paddingLeft: '0',
                              }}
                            >
                              {exam?.attempts?.map((attempt, attemptIndex) => {
                                return (
                                  <li
                                    key={attemptIndex}
                                    style={{
                                      padding: '8px 10px',
                                      borderTop: attemptIndex !== 0 ? borderValue : 'undest',
                                      display: 'flex',
                                      alignItems: 'center',
                                    }}
                                  >
                                    <Text
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '5px 0',
                                      }}
                                    >
                                      {getOrdinalSuffix(
                                        (exam?.attempts?.length || 0) - attemptIndex,
                                      )}{' '}
                                      Attempt - {moment(attempt?.attempt_date).format('ll')}
                                      <span
                                        style={{
                                          marginLeft: '10px',
                                          padding: '6px 8px',
                                          borderRadius: Theme.SecondaryRadius,
                                          background: attempt?.passed
                                            ? `${Theme.PrimaryGreen}60`
                                            : `${Theme.PrimaryRed}60`,
                                          color: attempt?.passed
                                            ? Theme.PrimaryGreen
                                            : Theme.PrimaryRed,
                                          fontWeight: '600',
                                        }}
                                      >
                                        {attempt?.passed ? 'PASS' : 'FAILED'}
                                      </span>
                                      <span
                                        style={{
                                          marginLeft: '10px',
                                          padding: '6px 8px',
                                          borderRadius: Theme.SecondaryRadius,
                                          background: `#ECECEC`,
                                          color: `#383A3F`,
                                          fontWeight: '600',
                                        }}
                                      >
                                        <i className="saf-briefcase" />
                                        {attempt?.examiner &&
                                          nameOrder({ data: attempt?.examiner })}
                                      </span>
                                    </Text>

                                    <span
                                      style={{
                                        color: Theme.PrimaryColor,
                                        cursor: 'pointer',
                                        marginLeft: 'auto',
                                        textDecoration: 'underline',
                                      }}
                                      onClick={() =>
                                        setOpenDetailModal({
                                          attempt,
                                          formTeacher: examClass?.form_teacher,
                                        })
                                      }
                                    >
                                      View Exam
                                    </span>
                                  </li>
                                );
                              })}
                            </ul>
                          </li>
                        ))}
                      </ul>
                    </Box>
                  );
                })}
              </>
            ) : (
              <Box>
                <CustomEmptyState
                  image={EmptyFolder}
                  title="No record found"
                  info="There are currently no records found."
                />
              </Box>
            )}
          </Box>
        )}
      </Box>
      <ExamDetailModal
        open={!!openDetailModal}
        onClose={() => setOpenDetailModal(undefined)}
        attempt={openDetailModal?.attempt}
        formTeacher={openDetailModal?.formTeacher}
      />
    </div>
  );
};

export default ExamStudentProfile;
