import { Box, Button, Grid, Notify, StatusIndicator, Switch, Text } from '@flexisaf/flexibull2';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import { Theme } from 'config/theme';
import { AttendanceConfigDto, SchoolEventDto } from 'generated';
import moment from 'moment';
import useAbsenceReasonDataGet from 'pages/safsims-configuration/attendance/hooks/useAbsenceReasonsGet';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectClassInfo } from 'redux/configuration/selector';
import styled from 'styled-components';
import { ValidateAttendanceDate, nameOrder, returnUpdatedList } from 'utils/utils';
import AttendanceForm from './components/AttendanceForm';
import { useClassAttendance } from './hooks/useClassAttendance';

const AttendanceSheet = styled(Box)`
  background-color: #fff;
  border-radius: ${Theme.SecondaryRadius};
  border: 1px solid #ececec;
  position: relative;

  & .wrapper {
    height: auto;
    margin-bottom: 78px;
  }

  & .action {
    position: absolute;
    background-color: #fff;
    width: 100%;
    bottom: 0;
    border-top: 1px solid #ececec;
    left: 0;
    padding: 20px 24px;
  }
`;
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

const toTitleCase = (str: string) => {
  return str?.charAt(0)?.toUpperCase() + str?.slice(1)?.toLowerCase();
};

const MobileView = ({
  activities,
  attendanceConfig,
  startDate,
  endDate,
}: {
  activities: SchoolEventDto[];
  attendanceConfig: AttendanceConfigDto | undefined;
  startDate: string;
  endDate: string;
}) => {
  const [afternoonUse, setAfternoonUse] = useState(false);
  const [date, setDate] = useState(moment());
  const classInfo = useSelector(selectClassInfo);
  const armId = classInfo?.arm?.id;
  const classLevelId = classInfo?.class_level?.id;

  const dateChange = (date) => {
    const momentDate = moment(date);
    const schooldDays = attendanceConfig?.days;
    ValidateAttendanceDate(activities, momentDate, schooldDays)
      .then(() => {
        setDate(momentDate);
      })
      .catch((errorMessage) => {
        Notify(errorMessage, { status: 'error' });
      });
  };

  const { attendance, attendanceError, isLoadingAttendance, postAttendance, postLoading } =
    useClassAttendance({
      armId,
      classLevelId,
      dateRecorded: date.format('YYYY-MM-DD'),
    });

  const [attendanceList, setAttendanceList] = useState<IAttendanceList[]>([]);

  useEffect(() => {
    if (attendanceConfig && attendanceConfig?.type === 'AFTERNOON') {
      setAfternoonUse(true);
    }
  }, [attendanceConfig]);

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

  const { absenceData, fetchAbsenceReasons, refetch } = useAbsenceReasonDataGet();

  return (
    <Box margin="20px 0 0">
      <Grid default="1fr">
        <Grid default="1fr" alignItems="center" sm="minmax(50%, 50%) max-content">
          <DatePicker
            value={date}
            onChange={(date) => dateChange(date)}
            maxDate={
              moment().isBefore(moment(endDate, 'YYYY-MM-DD')) ? new Date() : new Date(endDate)
            }
            minDate={new Date(startDate)}
          />
          <Box pad="0px 15px">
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
        </Grid>
        {attendanceConfig?.type === 'BOTH' && (
          <Switch
            size={10}
            label={
              <Text size="11px" style={{ marginLeft: '-5px' }}>
                {`${'Afternoon attendance'}`}
              </Text>
            }
            elevate="high"
            checked={afternoonUse}
            onChange={(e) => {
              if (e.target.checked) {
                setAfternoonUse(true);
              } else {
                setAfternoonUse(false);
              }
            }}
          />
        )}
      </Grid>
      <Box margin="10px 0 0 0">
        {attendanceConfig?.type === 'BOTH' ? (
          <Text bold>{afternoonUse ? 'Afternoon' : 'Morning'}</Text>
        ) : (
          <Text bold>
            {attendanceConfig?.type && toTitleCase(attendanceConfig?.type as string)}
          </Text>
        )}
      </Box>
      <AttendanceSheet margin="30px 0 0">
        <div className="wrapper">
          {attendanceList &&
            attendanceList.map((elem, index) => {
              return (
                <AttendanceForm
                  config={attendanceConfig}
                  key={elem.student_id}
                  item={elem}
                  update={updateList}
                  afternoonUse={afternoonUse}
                  isMobile
                  absenceData={absenceData}
                />
              );
            })}
        </div>
        <div className="action">
          <Button
            style={{ width: '100%' }}
            progress={postLoading}
            onClick={() => postAttendance(attendanceList)}
          >
            Save
          </Button>
        </div>
      </AttendanceSheet>
    </Box>
  );
};

export default MobileView;
