import { Box, Loader, PageTitle, Tabs, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import Reports from 'pages/parents/attendance-reports';
import { SubscriptionCheckWrapper } from 'pages/plans/HigherPlanRequired';
import { Fragment, useState } from 'react';
import Media from 'react-media';
import { useSelector } from 'react-redux';
import { selectCurrentUser, selectIsLoading } from 'redux/users/selectors';
import { getUrlParam, nameOrder, subscriptionFeatures } from 'utils/utils';
import { StudentInfoType } from '../attendance-reports/interface';
import { CandidateBubble, StyledFragment } from '../styles';
import { SubjectAttendance } from '../subjectAttendance';
import { CandidateBubbleWrapper, IconWrapper, StudentInfo, StudentInfoText } from './styled';

const StudentAttendanceComponent = () => {
  const isLoading = useSelector(selectIsLoading);
  const currentUser = useSelector(selectCurrentUser);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const activeTab = getUrlParam('activeTab') || '';

  const students =
    currentUser?.linked_students?.map((item) => {
      return {
        name: nameOrder({ data: item.student }),
        id: item.student?.id,
        student_id: item.student?.student_id,
        photo: item.student?.profile_pic,
        firstName: item.student?.first_name,
        class_level_name: item.student?.class_level_name,
        arm_id: item.student?.arm_id,
        arm_name: item.student?.arm_name,
        class_level_id: item.student?.class_level_id,
        early_years: item?.student?.early_years,
      };
    }) || [];
  const [student, setStudent] = useState(students?.[0]);
  const [refetch, setRefetch] = useState<number>(0);
  const [studentInfo, setStudentInfo] = useState<StudentInfoType>({
    studentId: student?.id,
    armId: student?.arm_id,
    classLevelId: student?.class_level_id,
  });

  const handleStudenAssessment = (payload) => {
    setStudentInfo({
      studentId: payload.id,
      armId: payload.arm_id,
      classLevelId: payload.class_level_id,
    });
    setStudent(payload);
  };

  return (
    <>
      <Box pad="30px 36px">
        <StyledFragment>
          <PageTitle>
            {' '}
            <Text bold title="Attendance Report" size={Theme.H6}>
              Attendance Report
            </Text>{' '}
          </PageTitle>
        </StyledFragment>
        {!isOnline && (
          <Box
            pad="10px 20px"
            margin="0 0 20px"
            style={{
              backgroundColor: '#fff3cd',
              border: '1px solid #ffeeba',
              borderRadius: '4px',
              color: '#856404',
            }}
          >
            <Text size="14px">
              <i className="saf-warning" style={{ marginRight: '8px' }}></i>
              You are currently offline. Some features may be unavailable until you reconnect to the
              internet.
            </Text>
          </Box>
        )}
        {isLoading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <>
            <Fragment>
              {students.length ? (
                <Fragment>
                  <Media query="(max-width: 480px)">
                    {(matches) => {
                      return matches ? (
                        <Box>
                          <CandidateBubbleWrapper>
                            {students.map((elem, index) => {
                              return (
                                <CandidateBubble
                                  className="candidate-bubble"
                                  key={index}
                                  src={elem.photo}
                                  label={elem.name}
                                  size={30}
                                  onClick={() => handleStudenAssessment(elem)}
                                  active={student?.id === elem.id}
                                  style={{ margin: '15px 0 0 0' }}
                                />
                              );
                            })}
                          </CandidateBubbleWrapper>
                        </Box>
                      ) : (
                        <Box>
                          {students.map((elem, index) => {
                            return (
                              <CandidateBubble
                                className="candidate-bubble"
                                key={index}
                                src={elem.photo}
                                label={elem.name}
                                size={50}
                                onClick={() => handleStudenAssessment(elem)}
                                active={student?.id === elem.id}
                              />
                            );
                          })}
                        </Box>
                      );
                    }}
                  </Media>
                </Fragment>
              ) : (
                <p>No student</p>
              )}
            </Fragment>

            <Box margin="30px 0 20px">
              <Tabs
                padContent="10px 0 0 0"
                bgColor={Theme.PrimaryWhite}
                activeTab={activeTab ? Number(activeTab) : 0}
              >
                <div
                  // @ts-ignore
                  label={'Class Attendance'}
                  disabled={false}
                  persist={false}
                >
                  <StudentInfo>
                    <Box>
                      <i className="saf-book-1" style={{ fontSize: '20px' }} />
                    </Box>
                    <StudentInfoText weight={400} size={Theme.H6} color="#383A3F">
                      You are Viewing Class Attendance Report for:
                    </StudentInfoText>
                    <StudentInfoText weight={600}>{student ? student?.name : ''}</StudentInfoText>
                    <StudentInfoText weight={600} color="#9D9DB7">
                      {student
                        ? '(' + student?.class_level_name + ' ' + student?.arm_name + ')'
                        : ''}
                    </StudentInfoText>
                  </StudentInfo>

                  <SubscriptionCheckWrapper code={subscriptionFeatures?.ATTENDANCE.code}>
                    <Reports
                      student={studentInfo}
                      refetch={refetch}
                      callback={() => setRefetch((prev) => prev + 1)}
                    />
                  </SubscriptionCheckWrapper>
                </div>
                <div
                  // @ts-ignore
                  label={'Subject Attendance'}
                  disabled={false}
                  persist={false}
                >
                  <StudentInfo>
                    <IconWrapper>
                      <i className="saf-book-1" style={{ fontSize: '20px' }} />
                    </IconWrapper>
                    <StudentInfoText size="18px" color="#383A3F">
                      Subject Attendance Report for:
                    </StudentInfoText>
                    <StudentInfoText weight={300}>{student ? student?.name : ''}</StudentInfoText>
                    <StudentInfoText weight={300} color="#9D9DB7">
                      {student
                        ? '(' + student?.class_level_name + ' ' + student?.arm_name + ')'
                        : ''}
                    </StudentInfoText>
                  </StudentInfo>
                  <SubscriptionCheckWrapper code={subscriptionFeatures?.ATTENDANCE.code}>
                    <SubjectAttendance student={student} />
                  </SubscriptionCheckWrapper>
                </div>
              </Tabs>
            </Box>
          </>
        )}
      </Box>
    </>
  );
};

const StudentAttendance = () => {
  return (
    <>
      <StudentAttendanceComponent />
    </>
  );
};

export default StudentAttendance;
