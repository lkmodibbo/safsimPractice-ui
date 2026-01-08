import { Box, Button, Input, Loader, Select, Text } from '@flexisaf/flexibull2';
import StudentEmpty from 'assets/student.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useSubjectsByClassLevelsFetch from 'general-hooks/useSubjectsByClassLevelFetch';
import moment from 'moment';
import { ProfileImg } from 'pages/staff-management/styles';
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentSession } from 'redux/configuration/selector';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import { SelectOptionType } from 'utils/types';
import { getUrlParam, mobileMaxWidth, nameOrder } from 'utils/utils';
import { useStudentProjection } from '../projection/hooks/useStudentProjection';
import SummaryReport from '../projection/report/SummaryReport';
import { StudentBox } from '../styles';
import { ResultBookLayout } from '../styles/result';

const MonthlyReportTab = () => {
  const currentSession = useSelector(selectCurrentSession);
  // Check if the device is mobile
  const isMobile = mobileMaxWidth > window?.screen?.width;

  const urlLevel = getUrlParam('level') as string;
  const urlArm = getUrlParam('arm') as string;
  const urlTerm = getUrlParam('term') as string;

  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);

  // HANDLE SUBJECT LIST
  const currentUser = useSelector(selectCurrentUser);
  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType>(null);
  const { loadingSubjects, subjects } = useSubjectsByClassLevelsFetch({
    classLevelId: urlLevel,
  });

  const modiSubjectList = useMemo(() => {
    const list = subjects
      ?.filter(
        (item) =>
          item?.subject_teachers?.find(
            (st) => st?.id === currentUser?.id && st?.class_information?.arm?.id === urlArm,
          ) ||
          superAdmin ||
          schoolAdmin,
      )
      ?.map((item) => ({ label: item?.subject_name as string, value: item?.id, extra: item }));

    if (list[0]?.value) {
      setSelectedSubject(list[0]);
    }

    return list;
  }, [currentUser?.id, schoolAdmin, subjects, superAdmin, urlArm]);

  // ######   S T A R T  :  S T U D E N T   P R O J E C T I O N   P R O G R E S S    L O G I C

  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<any>({});

  const { loadingFetch, fetchStudentProjectionProgress, studentProgressList } =
    useStudentProjection();

  const onFetchStudentProjectionProgress = useCallback(async () => {
    if (urlLevel && urlTerm && urlArm && selectedSubject?.value) {
      setSelectedStudent({});
      const { success, response } = await fetchStudentProjectionProgress({
        armId: urlArm,
        classLevelId: urlLevel,
        subjectId: selectedSubject?.value,
        termId: urlTerm,
      });

      if (success) {
        if (response?.length > 0) {
          setSelectedStudent({
            id: response[0].student?.id,
            name: nameOrder({ data: response[0]?.student }),
            code: response[0]?.student?.student_id,
            photo: response[0]?.student?.profile_pic,
          });
        }
      }
    }
  }, [urlLevel, urlTerm, urlArm, selectedSubject?.value, fetchStudentProjectionProgress]);

  useEffect(() => {
    onFetchStudentProjectionProgress();
  }, [onFetchStudentProjectionProgress]);

  const students = useMemo(
    () =>
      studentProgressList?.map((spap) => {
        return {
          id: spap.student?.id,
          name: nameOrder({ data: spap?.student }),
          code: spap?.student?.student_id,
          photo: spap?.student?.profile_pic,
        };
      }),
    [studentProgressList],
  );

  const modiStudents = students?.filter((item) => {
    if (search) {
      const exist = item?.name?.toLocaleLowerCase()?.includes(search?.toLocaleLowerCase());
      return exist;
    } else {
      return true;
    }
  });

  const onNextStudent = (studentId) => {
    const studentCount = modiStudents?.length;
    const currentIndex = modiStudents?.findIndex((item) => item?.id === studentId);
    const nextIndex = currentIndex + 1;
    if (studentCount > 1) {
      if (currentIndex > -1 && nextIndex !== studentCount) {
        setSelectedStudent(modiStudents[nextIndex]);
      } else {
        setSelectedStudent(modiStudents[0]);
      }
    }
  };

  // ######   E N D  :  S T U D E N T   P R O J E C T I O N   P R O G R E S S    L O G I C

  return (
    <div>
      <Box pad="10px 0">
        <Select
          label="Subject"
          placeholder="Select Subject..."
          options={modiSubjectList}
          value={selectedSubject}
          onChange={(value) => setSelectedSubject(value)}
        />
      </Box>
      {isMobile && selectedStudent?.id ? (
        <div
          onClick={() => setSelectedStudent(null)}
          style={{ padding: '10px 0', textDecoration: 'underline', cursor: 'pointer' }}
        >
          <i className="saf-arrow-left" />
          Back to student list
        </div>
      ) : null}

      <Box pad="20px 0">
        {loadingFetch ? (
          <Box pad="50px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <>
            {modiStudents?.length > 0 ? (
              <ResultBookLayout>
                <div className="gb_area" style={isMobile ? { gridTemplateColumns: 'auto' } : {}}>
                  {isMobile && selectedStudent?.id ? null : (
                    <div className="gb_leftpane">
                      <div className="gb_title">
                        <Text size="14px">Students</Text>
                      </div>
                      <div className="gb_search">
                        <Input
                          type="search"
                          block
                          placeholder="Search Students"
                          onChange={(e) => {
                            e?.stopPropagation();
                            setSearch(e.target.value);
                          }}
                        />
                      </div>
                      <div className="gb_scroll">
                        {modiStudents
                          ?.sort((a, b) => a.name.localeCompare(b.name))
                          ?.map((elem, index) => {
                            return (
                              <StudentBox
                                name={elem.name}
                                code={elem.code}
                                key={elem.code}
                                photo={elem.photo}
                                onClick={() => setSelectedStudent(elem)}
                                active={selectedStudent?.id === elem.id}
                                pale
                              />
                            );
                          })}
                      </div>
                    </div>
                  )}
                  {!isMobile || selectedStudent?.id ? (
                    <div className="gb_assess">
                      <>
                        {selectedStudent?.id && selectedSubject?.value ? (
                          <Fragment>
                            <div className="gb_student">
                              <ProfileImg
                                src={selectedStudent.photo}
                                height="60px"
                                width="60px"
                                style={{ background: '#ececec' }}
                              />
                              <div>
                                <Text bold block size="1.1em">
                                  {selectedStudent.name}
                                </Text>
                                <Text size="0.8em">Monthly Report</Text>
                              </div>
                              <div>
                                <Button
                                  pale
                                  color="rgba(0, 0, 0, 0)"
                                  fontColor={Theme.PrimaryColor}
                                  onClick={() => onNextStudent(selectedStudent?.id)}
                                  iconRight={<i className="flexibull-right" />}
                                >
                                  Next Student
                                </Button>
                              </div>
                            </div>
                            <div className="gb_grade" style={{ overflow: 'scroll' }}>
                              <SummaryReport
                                studentID={selectedStudent?.id}
                                subjectID={selectedSubject?.value}
                                startDate={moment().startOf('month').format('YYYY-MM-DD')}
                                hideSubjectOption={true}
                                hideDateOption={false}
                              />
                            </div>
                          </Fragment>
                        ) : (
                          <CustomEmptyState
                            image={StudentEmpty}
                            title={modiSubjectList?.length < 1 ? 'No Subject.' : 'Select a Student'}
                            info={
                              modiSubjectList?.length < 1
                                ? 'No Subject is configured for this level.'
                                : 'Select a student from the list to the left to view records'
                            }
                          />
                        )}
                      </>
                    </div>
                  ) : null}
                </div>
              </ResultBookLayout>
            ) : (
              <CustomEmptyState
                image={StudentEmpty}
                title={'No student found'}
                info={
                  modiSubjectList?.length < 1
                    ? 'No Subject is configured for this level.'
                    : 'Select a subject from the list that has student records'
                }
              />
            )}
          </>
        )}
      </Box>
    </div>
  );
};

export default MonthlyReportTab;
