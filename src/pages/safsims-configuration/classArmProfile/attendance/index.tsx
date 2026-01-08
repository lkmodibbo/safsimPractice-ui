import {
  Box,
  Button,
  DropDown,
  EmptyState,
  Grid,
  Input,
  Loader,
  Notify,
  StatusIndicator,
  Text,
} from '@flexisaf/flexibull2';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import PosthogFeedbackWidget from 'components/posthogFeedbackWidget';
import { Theme } from 'config/theme';
import { TermAttendanceDto, TermAttendanceRequest } from 'generated';
import moment from 'moment';
import useAbsenceReasonDataGet from 'pages/safsims-configuration/attendance/hooks/useAbsenceReasonsGet';
import useActivityGet from 'pages/safsims-configuration/notification/hooks/useActivityGet';
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import Joyride, { STATUS } from 'react-joyride';
import Media from 'react-media';
import { connect, useDispatch, useSelector } from 'react-redux';
import {
  selectClassMembers,
  selectCurrentTermObject,
  selectDataLoading,
} from 'redux/configuration/selector';
import { handleFeedBackAction } from 'redux/parent/actions';
import { selectFeedbackModal } from 'redux/parent/selectors';
import { handleShowContinueHowToTour } from 'redux/users/actions';
import { selectShowHowContinueToTour } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { CSAT_ID } from 'utils/constants';
import { ValidateAttendanceDate, getUrlParam, nameOrder, returnUpdatedList } from 'utils/utils';
import useAttendanceConfig from '../hooks/useAttendanceConfig';
import AttendanceForm from './components/AttendanceForm';
import ManualAttendanceForm from './components/ManualAttendanceForm';
import MobileManualAttendanceForm from './components/mobileManualAttendance';
import { useClassAttendance } from './hooks/useClassAttendance';
import useManualAttendancePost from './hooks/useManualAttendancePost';
import useManualTermAttendance from './hooks/useManualTermAttendance';
import MobileView from './mobileView';
import DeleteTermAttendance from './modals/deleteTermAttendance';

type StepProps = {
  target: string;
  content: any;
  disableBeacon: boolean;
  placement?: any;
  name?: string;
  privilege?: boolean;
};

const AttendanceTable = styled(Box)`
  border-radius: ${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0;
  border: 1px solid ${Theme.PrimaryBorderColor};
  bottom: 0;
  background-color: #fff;
  display: flex;

  & table {
    font-family: arial, sans-serif;
    border-collapse: collapse;
    width: 100%;

    & td,
    th {
      border: 1px solid ${Theme.PrimaryBorderColor};
      border-bottom: none;
      text-align: left;
      padding: 12px 12px;

      &:first-child {
        border-left: none;
      }
      &:last-child {
        border-right: none;
      }
    }

    & th {
      font-weight: 400;
      border-top: none;
    }

    & tr:nth-child(even) {
      background-color: ${Theme.PrimaryFade};
    }
  }
`;

const Panel = styled(Box)`
  margin-top: 38px;
  border-radius: ${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0;
  border: 1px solid ${Theme.PrimaryBorderColor};
  /* position: sticky; */
  bottom: 0;
  background-color: #fff;
  display: flex;

  .studentList {
    width: 100%;
    height: 100%;
    position: relative;

    & .flexi-select {
      height: 60px;
      border-right: 1px solid ${Theme.PrimaryBorderColor};
      & .flexi__control {
        border: none;
        box-shadow: none;
        /* border-right: 1px solid ${Theme.PrimaryBorderColor}; */
      }
    }

    & .flexi-input {
      height: 60px;
      width: 280px;
      border: none;
      box-shadow: none;
    }

    & table {
      font-family: arial, sans-serif;
      border-collapse: collapse;
      width: 100%;

      & td,
      th {
        border: 1px solid ${Theme.PrimaryBorderColor};
        border-bottom: none;
        text-align: left;
        padding: 20px 12px;

        &:first-child {
          border-left: none;
        }
        &:last-child {
          border-right: none;
        }

        &:nth-child(2) {
          width: 70%;
        }
      }

      & th {
        font-weight: 400;
        border-top: none;
      }

      & tr:nth-child(even) {
        background-color: ${Theme.PrimaryFade};
      }
    }
  }
  .classList {
    width: 40%;
    background-color: #fafafa;
    height: 100%;
    border-radius: 0 ${Theme.SecondaryRadius} 0 0;
  }
`;

const subColumns = [
  {
    title: 'Present',
    dataIndex: '',
    key: 'late',
  },
  {
    title: 'Late',
    dataIndex: '',
    key: 'late',
  },
  {
    title: 'Absent',
    dataIndex: '',
    key: 'absent',
  },
];

const columns = [
  {
    dataIndex: 'morning',
    columns: subColumns,
  },
  {
    dataIndex: 'afternoon',
    columns: subColumns,
  },
];

const manualSort = (a: TermAttendanceDto, b: TermAttendanceDto) =>
  (a.class_member?.student_dto?.first_name || '').localeCompare(
    b.class_member?.student_dto?.first_name || '',
  );

interface IAttendanceList {
  name: string;
  profile_pic: string | undefined;
  morning_status: string;
  afternoon_status: string;
  late: boolean;
  date_recorded: Date | null;
  studentId: string;
  arm_id: string;
  class_level_id: string;
  student_id: string | null;
  term_id: string | null;
  absence_reason: string | null;
}

const RollCall = () => {
  const armId = getUrlParam('arm') || '';
  const classLevelId = getUrlParam('level') || '';
  const termId = getUrlParam('term') || '';

  const [afternoonUse, setAfternoonUse] = useState(true);
  const dataloading = useSelector(selectDataLoading);

  const [date, setDate] = useState<any>(moment());
  const [manual, setManual] = useState(false);
  const [deleteModal, setDeleteModal] = useState<boolean>(false);

  const currentTermObj = useSelector(selectCurrentTermObject);
  const showHowContinueToTour = useSelector(selectShowHowContinueToTour);
  const numDaysInTerm = moment(currentTermObj?.end_date).diff(
    moment(currentTermObj?.start_date),
    'days',
  );

  const format = 'YYYY-MM-DD';
  const startDate = moment(currentTermObj?.start_date).format(format);
  const endDate = moment(currentTermObj?.end_date).format(format);

  const { activities } = useActivityGet({
    startDate,
    endDate,
  });

  const modiActivities = useMemo(
    () =>
      activities?.filter((ac) =>
        ac?.class_levels?.find((cl) => cl?.class_level_id === classLevelId)?.class_level_id
          ? true
          : false,
      ),
    [activities, classLevelId],
  );

  const { attendanceConfig } = useAttendanceConfig({ classLevelId, termId });

  const dateChange = (date) => {
    const momentDate = moment(date);
    const schooldDays = attendanceConfig?.days;
    ValidateAttendanceDate(modiActivities, momentDate, schooldDays)
      .then(() => {
        const thisDate = moment(date);
        setDate(thisDate);
      })
      .catch((errorMessage) => {
        Notify(errorMessage, { status: 'error' });
      });
  };

  const { attendance, isLoadingAttendance, postAttendance, postLoading } = useClassAttendance({
    armId,
    classLevelId,
    dateRecorded: date.format('YYYY-MM-DD'),
  });
  const [attendanceList, setAttendanceList] = useState<IAttendanceList[]>([]);

  const handlePostAttendance = () => {
    const momentDate = moment(date);
    const schooldDays = attendanceConfig?.days;
    ValidateAttendanceDate(modiActivities, momentDate, schooldDays)
      .then(() => {
        postAttendance(attendanceList);
      })
      .catch((errorMessage) => {
        Notify(errorMessage, { status: 'error' });
      });
  };

  useEffect(() => {
    const isMorning = attendanceConfig?.type === 'MORNING' || attendanceConfig?.type === 'BOTH';
    const isAfternoon = attendanceConfig?.type === 'AFTERNOON' || attendanceConfig?.type === 'BOTH';
    const list = attendance?.map((x) => ({
      ...x.pk,
      name: nameOrder({ data: x.class_member.student_dto }),
      profile_pic: x.class_member.student_dto.profile_pic,
      morning_status: isMorning ? x?.morning_status : 'ABSENT',
      afternoon_status: isAfternoon ? x?.afternoon_status : 'ABSENT',
      late: x.late,
      date_recorded: x.date_recorded,
      studentId: x.class_member.student_dto.student_id,
      absence_reason: x.absence_reason,
    }));
    setAttendanceList(list);
  }, [attendance, attendanceConfig?.type]);

  const updateList = useCallback(
    (item) => {
      const newList = returnUpdatedList(item, attendanceList, 'student_id');
      setAttendanceList([...newList]);
    },
    [attendanceList],
  );

  const { termAttendance, refetchManualTermAttendance, loading } = useManualTermAttendance({
    armId,
    classLevelId,
  });

  const { postManualAttendance, isLoading } = useManualAttendancePost({
    callback: refetchManualTermAttendance,
  });

  const [studentManualList, setStudentManualList] = useState(termAttendance);
  const [displayList, setDisplayList] = useState(termAttendance);

  const handleEditStudent = ({ absent_count, late_count, present_count, id }) => {
    const student = studentManualList.find(
      (student) => student.class_member?.student_dto?.id === id,
    );
    if (student) {
      student.late_count = late_count;
      student.absent_count = absent_count;
      student.present_count = present_count;
      const index = studentManualList.findIndex((item) => {
        return item.class_member?.student_dto?.id === id;
      });
      if (index !== -1) studentManualList[index] = student;
      setStudentManualList([...studentManualList]);
    }
  };

  const handlePost = () => {
    const postValues: TermAttendanceRequest = {
      term_id: termId,
      arm_id: armId,
      class_level_id: classLevelId,
      student_attendance_count: studentManualList.map((student) => ({
        absent_count: student.absent_count,
        late_count: student.late_count,
        present_count: student.present_count,
        student_id: student.class_member?.student_dto?.id,
      })),
    };
    postManualAttendance(postValues);
  };

  useEffect(() => {
    setStudentManualList(termAttendance);
    setDisplayList(termAttendance);
  }, [termAttendance]);

  const [query, setQuery] = useState('');
  const [run, setRun] = useState(true);

  const search = (e) => {
    const val = e.target.value.toLowerCase();
    setQuery(val);
    const result = studentManualList?.filter((student) => {
      const nameMatch =
        student?.class_member?.student_dto?.first_name?.toLowerCase().includes(val) ||
        student?.class_member?.student_dto?.surname?.toLowerCase().includes(val);
      const codeMatch = student?.class_member?.student_dto?.student_id?.toLowerCase().includes(val);
      return nameMatch || codeMatch;
    });
    setDisplayList(result);
  };
  const dispatch = useDispatch();
  const feedbackToggle = useSelector(selectFeedbackModal);
  const handleFeedbackToggle = useCallback(
    (bool) => dispatch(handleFeedBackAction(bool)),
    [dispatch],
  );

  const { onOpenFeedback, FeedbackModal } = PosthogFeedbackWidget({
    id: CSAT_ID,
    type: 'CSAT',
    question: 'How satisfied are you with using SAFSIMS?',
  });
  const [showOnce, setShowOnce] = useState<boolean>(false);

  useEffect(() => {
    if (!showOnce && feedbackToggle) {
      onOpenFeedback();
      handleFeedbackToggle(false);
      setShowOnce(true);
    }
  }, [feedbackToggle, onOpenFeedback, handleFeedbackToggle, showOnce]);

  const handleJoyrideHowTo = (data) => {
    const { status, type, step } = data;
    const finishedStatuses = [STATUS.FINISHED, STATUS.SKIPPED];
    if (finishedStatuses.includes(status)) {
      setRun(false);
      dispatch(handleShowContinueHowToTour(false));
    }
  };

  const { absenceData, fetchAbsenceReasons, refetch } = useAbsenceReasonDataGet();

  const steps: StepProps[] = [
    {
      target: '.attendance_datepicker',
      content: (
        <div>
          <h3>Pick a date</h3>
          <p>
            The system automatically picks today's date for attendance, However, you can use the
            date picker to select other dates that you want to mark attendance for.
          </p>
        </div>
      ),
      disableBeacon: true,
      placement: 'top',
    },
    {
      target: '.attendance_indicator',
      content: (
        <div>
          <h3>Indicator</h3>
          <p>This indicate whether you took attendance or not.</p>
        </div>
      ),
      disableBeacon: true,
      placement: 'left',
    },
    {
      target: '.save_attendance',
      content: (
        <div>
          <h3>Save Attendance</h3>
          <p>
            All students are automatically <b>present</b>. You can simply select the students that
            are
            <b>absent</b> or <b>late</b> and then click this button to save.
          </p>
        </div>
      ),
      disableBeacon: true,
      placement: 'left',
    },
  ];

  return (
    <Box>
      <div>
        {dataloading || isLoadingAttendance || loading ? (
          <Box pad="100px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <Fragment>
            {showHowContinueToTour && (
              <Joyride
                steps={steps}
                run={false}
                continuous
                locale={{ last: 'Finish' }}
                showSkipButton
                spotlightClicks
                callback={handleJoyrideHowTo}
                styles={{
                  options: {
                    arrowColor: '#fafafa',
                    backgroundColor: '#fafafa',
                    overlayColor: 'rgba(0, 0, 0, 0.4)',
                    primaryColor: Theme.PrimaryColor,
                    textColor: Theme.PrimaryFontColor,
                    width: 300,
                    zIndex: 999999,
                    beaconSize: 26,
                  },
                }}
              />
            )}
            <Grid default="max-content max-content auto max-content">
              {!manual ? (
                <>
                  {window.innerWidth <= 480 ? null : (
                    <>
                      <DatePicker
                        // @ts-ignore
                        className="attendance_datepicker"
                        value={date}
                        maxDate={
                          moment().isBefore(moment(endDate, 'YYYY-MM-DD'))
                            ? new Date()
                            : new Date(endDate)
                        }
                        minDate={new Date(startDate)}
                        onChange={(date) => dateChange(date)}
                      />
                      <Box pad="12px 20px" className="attendance_indicator">
                        <StatusIndicator
                          label={
                            attendanceList.length
                              ? attendanceList[0]?.date_recorded
                                ? 'Attendance Taken'
                                : 'Attendance Not Taken'
                              : ''
                          }
                          color={
                            attendanceList.length
                              ? attendanceList[0]?.date_recorded
                                ? Theme.PrimaryGreen
                                : Theme.PrimaryRed
                              : Theme.PrimaryGrey
                          }
                          pulse
                        />
                      </Box>
                    </>
                  )}
                </>
              ) : (
                <>
                  <Box />
                  <Box />
                </>
              )}
              <Box />
              <Grid
                default="max-content max-content max-content"
                sm="minmax(50%, 50%) minmax(15%, 15%) minmax(20%, 20%)"
              >
                <Button
                  pale
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  onClick={() => setManual(!manual)}
                >
                  {!manual ? 'Use manual attendance' : 'Use daily attendance'}
                </Button>
                {!manual ? (
                  <>
                    {window.innerWidth <= 480 ? (
                      <Box />
                    ) : (
                      <Button
                        className="save_attendance"
                        width={80}
                        progress={postLoading}
                        onClick={() => handlePostAttendance()}
                      >
                        Save
                      </Button>
                    )}
                  </>
                ) : null}
                <DropDown
                  label={
                    <Button
                      color={Theme.PrimaryFontColor}
                      fontColor={Theme.PrimaryWhite}
                      pad="0 10px"
                      iconRight={<i className="saf-arrow-down-1" />}
                    >
                      {' '}
                      Actions{' '}
                    </Button>
                  }
                  menuAlign="bottom right"
                  trigger="click"
                >
                  <li key="text" onClick={() => setDeleteModal(!deleteModal)}>
                    <i className="saf-trash" /> Delete term attendance
                  </li>
                </DropDown>
              </Grid>
            </Grid>
            <FeedbackModal />

            {attendanceList?.length > 0 ? (
              <>
                {!manual ? (
                  <Media query="(max-width: 480px">
                    {(matches) => {
                      return matches ? (
                        <MobileView
                          activities={modiActivities}
                          attendanceConfig={attendanceConfig}
                          startDate={startDate}
                          endDate={endDate}
                        />
                      ) : (
                        <AttendanceTable>
                          <table>
                            <thead>
                              <tr>
                                <th>Students</th>
                                {(attendanceConfig?.type === 'MORNING' ||
                                  attendanceConfig?.type === 'BOTH') && (
                                  <th colSpan={3}>
                                    <Box
                                      style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                      }}
                                    >
                                      <Text>Morning attendance</Text>
                                    </Box>
                                  </th>
                                )}
                                {(attendanceConfig?.type === 'AFTERNOON' ||
                                  attendanceConfig?.type === 'BOTH') && (
                                  <th colSpan={3}>
                                    <Box
                                      style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                      }}
                                    >
                                      <Text>Afternoon attendance</Text>
                                    </Box>
                                  </th>
                                )}
                                <th></th>
                              </tr>
                              <tr>
                                <th></th>
                                {columns.map((elem) => {
                                  const isEnable =
                                    elem.dataIndex === 'morning'
                                      ? attendanceConfig?.type === 'MORNING' ||
                                        attendanceConfig?.type === 'BOTH'
                                      : attendanceConfig?.type === 'AFTERNOON' ||
                                        attendanceConfig?.type === 'BOTH';
                                  return (
                                    isEnable &&
                                    elem.columns.map((col, colIndex) => (
                                      <th
                                        key={col.key ? col.key : colIndex}
                                        style={{ width: 'auto' }}
                                      >
                                        {col.title}
                                      </th>
                                    ))
                                  );
                                })}
                                <th style={{ width: 'auto' }}>Comment</th>
                              </tr>
                            </thead>
                            <tbody>
                              {attendanceList
                                .sort((a, b) => a.name.localeCompare(b.name))
                                .map((elem, index) => {
                                  return (
                                    <AttendanceForm
                                      config={attendanceConfig}
                                      isMobile={false}
                                      key={`${elem.student_id}-${index}`}
                                      item={elem}
                                      update={updateList}
                                      afternoonUse={afternoonUse}
                                      absenceData={absenceData}
                                    />
                                  );
                                })}
                            </tbody>
                          </table>
                        </AttendanceTable>
                      );
                    }}
                  </Media>
                ) : (
                  <Panel style={{ marginTop: '65px' }}>
                    <Media query="(max-width: 480px)">
                      {(matches) => {
                        return matches ? (
                          <>
                            <div className="studentList">
                              <Box
                                style={{
                                  borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                                }}
                              >
                                <Grid sm="1fr">
                                  <Input
                                    type="search"
                                    placeholder="Search by name or student id"
                                    spaceRight
                                    value={query}
                                    onChange={(e) => search(e)}
                                    required
                                    iconLeft="saf-search-normal-1"
                                    style={{ width: '100%' }}
                                  />
                                  <Box width="100%" vAlign pad="0 10px 20px">
                                    <Button
                                      onClick={handlePost}
                                      progress={isLoading}
                                      style={{ width: '100%' }}
                                    >
                                      Save record
                                    </Button>
                                  </Box>
                                </Grid>
                              </Box>

                              <Box
                                pad="20px"
                                style={{
                                  borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                                }}
                              >
                                <Text>
                                  Current term actively runs for <b>{numDaysInTerm} days</b>
                                </Text>
                              </Box>
                              {displayList.sort(manualSort).map((student, index) => {
                                const stud = student.class_member?.student_dto;
                                return (
                                  <MobileManualAttendanceForm
                                    index={index}
                                    student={student}
                                    handleEditStudent={handleEditStudent}
                                    key={stud?.id}
                                  />
                                );
                              })}
                            </div>
                          </>
                        ) : (
                          <div className="studentList">
                            <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
                              <Grid default="max-content auto max-content ">
                                <Input
                                  type="search"
                                  placeholder="Search by name or student id"
                                  spaceRight
                                  value={query}
                                  onChange={(e) => search(e)}
                                  required
                                  iconLeft="saf-search-normal-1"
                                />
                                <Box />
                                <Box align="right" width="100%" vAlign pad="0 20px 0 0">
                                  <Text>
                                    Current term actively runs for <b>{numDaysInTerm} days</b>
                                  </Text>
                                  <Button
                                    spaceLeft="40px"
                                    spaceRight
                                    onClick={handlePost}
                                    progress={isLoading}
                                  >
                                    Save record
                                  </Button>
                                </Box>
                              </Grid>
                            </Box>
                            <Box>
                              {displayList && displayList?.length > 0 ? (
                                <table>
                                  <thead>
                                    <tr>
                                      <th>S/N</th>
                                      <th>Student</th>
                                      <th>
                                        No. Of days <b>Present</b>
                                      </th>
                                      <th>
                                        No. Of days <b>Late</b>
                                      </th>
                                      <th>
                                        No. Of days <b>Absent</b>
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {displayList.sort(manualSort).map((student, index) => {
                                      const stud = student.class_member?.student_dto;
                                      return (
                                        <ManualAttendanceForm
                                          index={index}
                                          student={student}
                                          handleEditStudent={handleEditStudent}
                                          key={stud?.id}
                                        />
                                      );
                                    })}
                                  </tbody>
                                </table>
                              ) : (
                                <EmptyState type="users" title={`No records found for ${query}`} />
                              )}
                            </Box>
                          </div>
                        );
                      }}
                    </Media>
                  </Panel>
                )}
              </>
            ) : (
              <EmptyState type="users" title="There are currently no records." />
            )}
          </Fragment>
        )}
      </div>
      <DeleteTermAttendance
        open={deleteModal}
        armId={armId}
        classLevelId={classLevelId}
        refetchManualTermAttendance={refetchManualTermAttendance}
        close={() => setDeleteModal(!deleteModal)}
      />
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  classMembers: selectClassMembers,
  dataloading: selectDataLoading,
});

const mapDispatchToProps = (dispatch) => ({});

export default connect(mapStateToProps, mapDispatchToProps)(RollCall);
