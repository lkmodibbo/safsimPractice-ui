import {
  Avatar,
  Box,
  Button,
  Grid,
  Loader,
  MultiTooltip,
  MultiTooltiptext,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import {
  ProjectionConfigDto,
  StudentProjectionAssessmentProgressResponse,
  SubjectDto,
} from 'generated';
import moment from 'moment';
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { getUrlParam, nameOrder } from 'utils/utils';
import { useStudentProjection } from '../hooks/useStudentProjection';
import { ProjectionReport } from '../report/ProjectionReport';
import SummaryReport from '../report/SummaryReport';
import CalendarAssessment from './CalendarAssessment';
import RecordAssessment from './RecordAssessment';
import StartWeekModal from './StartWeekModal';

type StudentRibbonProps = {
  studentProgressList: StudentProjectionAssessmentProgressResponse[];
  selectedStudent: StudentProjectionAssessmentProgressResponse;
  handleSelection: (progress: StudentProjectionAssessmentProgressResponse) => any;
};

export const StudentRibbon = ({
  studentProgressList,
  selectedStudent,
  handleSelection,
}: StudentRibbonProps) => {
  return (
    <Box display="flex" style={{ flexWrap: 'wrap' }}>
      {studentProgressList?.map((item) => {
        const isActive = selectedStudent?.student?.id === item?.student?.id;
        return (
          <MultiTooltip>
            <Avatar
              src={item?.student?.profile_pic}
              size="35px"
              style={{
                margin: '2px',
                cursor: 'pointer',
                border: `1.5px solid ${isActive ? Theme.PrimaryColor : Theme.PrimaryBorderColor} `,
              }}
              round
              onClick={isActive ? () => {} : () => handleSelection(item)}
            />
            <MultiTooltiptext topStart>
              <Text>{item?.student?.id && nameOrder({ data: item?.student })}</Text>
            </MultiTooltiptext>
          </MultiTooltip>
        );
      })}
    </Box>
  );
};

type StudentNavigationProps = {
  studentProgress: StudentProjectionAssessmentProgressResponse;
  toggleStudent: (direction: string) => void;
  trackProgress: boolean;
  setOpenStartWeekModal?: any;
  subjectName: string;
};

export const StudentNavigation = ({
  studentProgress,
  toggleStudent,
  trackProgress,
  setOpenStartWeekModal,
  subjectName,
}: StudentNavigationProps) => {
  return (
    <>
      <Box pad="15px 5px">
        <Grid
          default="max-content auto max-content"
          alignItems="center"
          md="repeat(1, 1fr)"
          sm="repeat(1, 1fr)"
        >
          <Box>
            <Grid
              default="max-content max-content max-content max-content"
              alignItems="center"
              md="max-content max-content max-content max-content"
              sm="max-content max-content auto max-content"
            >
              <span>
                <i
                  className="saf-arrow-circle-left"
                  onClick={() => toggleStudent('PREV')}
                  style={{
                    fontSize: '25px',
                    color: `${Theme.PrimaryGrey}`,
                    cursor: 'pointer',
                  }}
                />
              </span>
              <Box align="center">
                <Avatar
                  round
                  size="80px"
                  src={studentProgress?.student?.profile_pic}
                  name={studentProgress?.student && nameOrder({ data: studentProgress?.student })}
                />
              </Box>

              <Box margin="0 0 0 15px">
                <Box>
                  <Text block bold size="18px">
                    {nameOrder({ data: studentProgress?.student })}
                  </Text>
                  <Spacer />
                  <Text size="13px" color={Theme.PrimaryGrey} style={{ marginTop: '12px' }}>
                    <i className="saf-personalcard" /> {studentProgress?.student?.student_id}
                  </Text>
                  {/* <span style={{ marginLeft: '15px', color: `${Theme.PrimaryGrey}` }}>
                              &#x2022;
                            </span> */}
                  {/* <Text
                              size="14px"
                              color={Theme.PrimaryGrey}
                              style={{ marginLeft: '15px' }}
                            >
                              <i className="saf-grid-2" />{' '}
                              <span style={{ margin: '0 0 0 0px' }}>
                                {studentProgress?.student?.class_level_name}{' '}
                                {studentProgress?.student?.arm_name}
                              </span>
                            </Text> */}
                </Box>
              </Box>
              <span>
                <i
                  className="saf-arrow-circle-right"
                  onClick={() => toggleStudent('NEXT')}
                  style={{
                    fontSize: '25px',
                    color: `${Theme.PrimaryGrey}`,
                    cursor: 'pointer',
                  }}
                />
              </span>
            </Grid>
          </Box>
          <Box />
          <Box display="inline-flex" style={{ alignItems: 'center' }}>
            <Grid
              default="max-content max-content auto max-content"
              md="repeat(4, 1fr)"
              sm="repeat(4, 1fr)"
            >
              {trackProgress ? (
                <>
                  {/* <Box pad="10px 10px" style={{ backgroundColor: '#f7f7f7' }}>
                    <Text block size="14px" color={Theme.PrimaryBlue} style={{ cursor: 'pointer' }}>
                      {studentProgress?.start_week?.title}
                    </Text>
                    <Spacer />
                    <Text color={Theme.PrimaryGrey}>Start</Text>
                  </Box> */}
                  <Box pad="10px 10px" style={{ backgroundColor: '#f7f7f7' }}>
                    <Text
                      block
                      size="14px"
                      color={setOpenStartWeekModal ? Theme.PrimaryBlue : Theme.PrimaryFontColor}
                      onClick={setOpenStartWeekModal ? () => setOpenStartWeekModal(true) : () => {}}
                      style={{ cursor: setOpenStartWeekModal ? 'pointer' : 'unset' }}
                    >
                      {studentProgress?.actual_week?.title}
                    </Text>
                    <Spacer />
                    <Text color={Theme.PrimaryGrey}>Actual</Text>
                  </Box>{' '}
                </>
              ) : null}

              <Box pad="10px 10px" style={{ backgroundColor: '#f7f7f7' }}>
                <Text block size="14px">
                  {subjectName}
                </Text>
                <Spacer />
                <Text color={Theme.PrimaryGrey}>Subject</Text>
              </Box>
              {trackProgress ? (
                <Box pad="10px 10px" style={{ backgroundColor: '#f7f7f7' }}>
                  <Text block size="14px">
                    {studentProgress?.pages_read}/{studentProgress?.total_pages}
                  </Text>
                  <Spacer />
                  <Text color={Theme.PrimaryGrey}>Page Completed</Text>
                </Box>
              ) : null}
            </Grid>
          </Box>
        </Grid>
      </Box>
    </>
  );
};

type IProps = {
  subject: SubjectDto;
  projectionConfig: ProjectionConfigDto;
};

export const ProjectionSubject = ({ subject, projectionConfig }: IProps) => {
  const [openStartWeekModal, setOpenStartWeekModal] = useState(false);
  const [recordAssessment, setRecordAssessment] = useState<
    'ASSESSMENT' | 'PROGRESS_REPORT' | 'MONTHLY_REPORT' | 'CALENDAR'
  >('ASSESSMENT');

  const urlLevel = getUrlParam('level') as string;
  const urlArm = getUrlParam('arm') as string;
  const urlTerm = getUrlParam('term') as string;

  // ######   S T A R T  :  S T U D E N T   P R O J E C T I O N   P R O G R E S S    L O G I C
  const [selectedStudent, setSelectedStudent] =
    useState<StudentProjectionAssessmentProgressResponse>({});

  const {
    loadingFetch: loadingStudentProjectionProgress,
    fetchStudentProjectionProgress,
    studentProgressList,
  } = useStudentProjection();

  const onFetchStudentProjectionProgress = useCallback(async () => {
    if (urlLevel && urlTerm && urlArm && subject?.id) {
      setSelectedStudent({});
      const { success, response } = await fetchStudentProjectionProgress({
        armId: urlArm,
        classLevelId: urlLevel,
        subjectId: subject?.id,
        termId: urlTerm,
      });

      if (success) {
        if (response?.length > 0) {
          setSelectedStudent(response[0]);
        }
      }
    }
  }, [fetchStudentProjectionProgress, urlArm, urlLevel, subject?.id, urlTerm]);

  useEffect(() => {
    onFetchStudentProjectionProgress();
  }, [onFetchStudentProjectionProgress]);
  // ######   E N D  :  S T U D E N T   P R O J E C T I O N   P R O G R E S S    L O G I C

  // Handle the Next and Previous toggle of student
  const toggleStudent = (direction: string) => {
    const listCount = studentProgressList?.length;
    const currentPositon = studentProgressList?.findIndex(
      (item) => item?.student?.id === selectedStudent?.student?.id,
    );

    if (currentPositon > -1) {
      if (direction === 'NEXT') {
        const nextPosition = listCount > currentPositon + 1 ? currentPositon + 1 : 0;
        setSelectedStudent(studentProgressList[nextPosition]);
      } else {
        const prevPosition = currentPositon === 0 ? listCount - 1 : currentPositon - 1;
        setSelectedStudent(studentProgressList[prevPosition]);
      }
    }
  };

  // Handle callback after updating start week
  const updateStartWeekCallback = useCallback(async () => {
    if (urlLevel && urlTerm && urlArm && subject?.id) {
      const { success, response } = await fetchStudentProjectionProgress({
        armId: urlArm,
        classLevelId: urlLevel,
        subjectId: subject?.id,
        termId: urlTerm,
      });

      if (success) {
        const existIndex = response?.findIndex(
          (item) => item?.student?.id === selectedStudent?.student?.id,
        );
        if (existIndex > -1) {
          setSelectedStudent(response[existIndex]);
        }
      }
    }
  }, [
    fetchStudentProjectionProgress,
    selectedStudent?.student?.id,
    urlArm,
    urlLevel,
    subject?.id,
    urlTerm,
  ]);

  const studentDetail = useMemo(
    () => ({
      name: selectedStudent?.student?.first_name
        ? (nameOrder({ data: selectedStudent?.student }) as string)
        : '',
      id: selectedStudent?.student?.id as string,
      student_id: selectedStudent?.student?.student_id as string,
      photo: selectedStudent?.student?.profile_pic as string,
      firstName: selectedStudent?.student?.first_name as string,
      class_level_name: selectedStudent?.student?.class_level_name as string,
      arm_name: selectedStudent?.student?.arm_name as string,
      arm_id: selectedStudent?.student?.id as string,
      class_level_id: selectedStudent?.student?.class_level_id as string,
      early_years: 'false',
    }),
    [selectedStudent],
  );

  return (
    <Box pad="5px 0">
      {loadingStudentProjectionProgress ? (
        <Box align="center">
          <Loader margin="auto" />
        </Box>
      ) : (
        <>
          {selectedStudent?.student?.id && (
            <Box pad="5px 0">
              <Fragment>
                <Box pad="5px">
                  <StudentRibbon
                    studentProgressList={studentProgressList}
                    selectedStudent={selectedStudent}
                    handleSelection={(value) => setSelectedStudent(value)}
                  />
                </Box>
                <Box pad="5px">
                  <StudentNavigation
                    studentProgress={selectedStudent}
                    toggleStudent={toggleStudent}
                    trackProgress={projectionConfig?.track_progress ? true : false}
                    setOpenStartWeekModal={setOpenStartWeekModal}
                    subjectName={subject?.subject_name ?? ''}
                  />
                </Box>

                <Box
                  pad="10px 10px"
                  style={{
                    borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                    borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                    boxShadow: '0 3px 6px rgba(122, 133, 153, .16)',
                    display: 'flex',
                  }}
                >
                  <Box
                    pad="5px"
                    style={{
                      backgroundColor: '#f7f7f7',
                      borderRadius: Theme.PrimaryRadius,
                      boxShadow: '0 3px 6px rgba(122, 133, 153, .16)',
                      marginLeft: 'auto',
                      width: '100%',
                    }}
                  >
                    <Grid
                      default="max-content max-content max-content max-content"
                      sm="repeat(2, 1fr)"
                      md="repeat(4, 1fr)"
                      gap="5px"
                    >
                      <Button
                        color={recordAssessment === 'CALENDAR' ? '#FFFFFF' : '#dedede'}
                        fontColor={Theme.PrimaryFontColor}
                        onClick={() => setRecordAssessment('CALENDAR')}
                      >
                        <i className="saf-calendar-1" style={{ color: '#000' }} />
                        Calendar
                      </Button>
                      <Button
                        color={recordAssessment === 'PROGRESS_REPORT' ? '#FFFFFF' : '#dedede'}
                        fontColor={Theme.PrimaryFontColor}
                        onClick={() => setRecordAssessment('PROGRESS_REPORT')}
                      >
                        <i className="saf-archive-book" style={{ color: '#000' }} />
                        Progress Report
                      </Button>

                      <Button
                        color={recordAssessment === 'MONTHLY_REPORT' ? '#FFFFFF' : '#dedede'}
                        fontColor={Theme.PrimaryFontColor}
                        onClick={() => setRecordAssessment('MONTHLY_REPORT')}
                      >
                        <i className="saf-archive-book" style={{ color: '#000' }} />
                        Monthly Report
                      </Button>
                      <Button
                        color={recordAssessment === 'ASSESSMENT' ? '#FFFFFF' : '#dedede'}
                        fontColor={Theme.PrimaryFontColor}
                        onClick={() => setRecordAssessment('ASSESSMENT')}
                      >
                        <i className="saf-archive-tick" style={{ color: '#000' }} />
                        Record assessment
                      </Button>
                    </Grid>
                  </Box>
                </Box>
              </Fragment>

              <Box pad="10px 5px">
                {recordAssessment === 'ASSESSMENT' && (
                  <RecordAssessment
                    projectionConfig={projectionConfig}
                    studentProgress={selectedStudent}
                    subjectId={subject?.id ?? ''}
                  />
                )}
                {recordAssessment === 'CALENDAR' && (
                  <Box>
                    <CalendarAssessment
                      projectionConfig={projectionConfig}
                      studentProgress={selectedStudent}
                      subjectId={subject?.id ?? ''}
                    />
                  </Box>
                )}
                {recordAssessment === 'MONTHLY_REPORT' && (
                  <Box>
                    <SummaryReport
                      studentID={selectedStudent?.student?.id}
                      subjectID={subject?.id}
                      startDate={moment().startOf('month').format('YYYY-MM-DD')}
                      hideSubjectOption={true}
                      hideDateOption={false}
                    />
                  </Box>
                )}

                {recordAssessment === 'PROGRESS_REPORT' && (
                  <Box>
                    <ProjectionReport
                      student={{ ...studentDetail, class_level_id: urlLevel }}
                      subject={subject}
                      termId={urlTerm}
                      trackProgress={projectionConfig?.track_progress}
                    />
                  </Box>
                )}
              </Box>

              <StartWeekModal
                open={openStartWeekModal}
                onClose={() => setOpenStartWeekModal(false)}
                studentProgress={selectedStudent}
                subjectId={subject?.id ?? ''}
                levelId={urlLevel}
                termId={urlTerm}
                callback={updateStartWeekCallback}
              />
            </Box>
          )}
        </>
      )}
    </Box>
  );
};
