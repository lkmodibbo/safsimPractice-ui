import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Loader,
  Modal,
  ModalBody,
  ModalFooter,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import {
  MonthlyBody,
  MonthlyCalendar,
  MonthlyDay,
  useMonthlyCalendar,
} from '@zach.codes/react-calendar';
import '@zach.codes/react-calendar/dist/calendar-tailwind.css';
import DatePicker from 'components/datepicker';
import { Theme } from 'config/theme';
import { startOfMonth } from 'date-fns';
import { useState } from 'react';
import styled, { css } from 'styled-components';

import moment from 'moment';
import { useStudentStatistics } from './hooks/useStudentStatistics';
import { StudentInfoType } from './interface';

const getColor = (status: string) => {
  switch (status) {
    case 'PRESENT':
      return Theme.PrimaryGreen;
    case 'ABSENT':
      return Theme.PrimaryRed;
    default:
      return Theme.PrimaryGrey;
  }
};

const FilterLayout = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 10px 15px;
  margin-bottom: 10px;
  & .date-picker {
    width: auto !important;
    padding: 0 !important;
    margin: 0 !important;
  }
`;

const GroupFilter = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-grow: 1;
  flex-wrap: wrap;
`;

const CalendarArrow = styled.div`
  cursor: pointer;
  border: 1px solid #d8d8e3;
  color: #d8d8e3;
  padding: 5px;
  transition: 0.3s all ease-in-out;
  ${(props) =>
    props.right &&
    css`
      border-radius: 0 3px 3px 0;
    `}
  ${(props) =>
    props.left &&
    css`
      border-radius: 3px 0 0 3px;
    `}

    &:hover {
    border-color: ${Theme.PrimaryColor};
    color: ${Theme.PrimaryColor};
  }
`;
const CalendarEventWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  justify-content: space-between;
  height: 100%;
  margin-top: 10px;
`;

const StatusWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
`;

const Bullets = styled.span`
  height: 6px;
  width: 6px;
  background-color: ${(props) => props.color};
  border-radius: 100px;
`;

const StatusTitle = styled.div`
  display: inline-block;
  font-size: 11px !important;
  align-items: center;
  color: ${(props) => props.color};
  text-transform: capitalize !important;
`;

const DialogBoxFooterActionsWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 10px 10px;
`;

const DialogContentWarapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 40px;
`;

const DialogItemWarapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: ${(props) => (props.gap ? props.gap : '')};
`;

const HorizontalDottedLine = styled.div`
  height: 0;
  width: 100%;
  border: 1px dashed ${Theme.PrimaryGrey};
  margin: 10px 0;
`;

const CalendarEvent = (props) => {
  return (
    <CalendarEventWrapper {...props}>
      {props.status
        .filter((item) => props.statusFilters.includes(item))
        .map((item) => {
          return (
            <>
              <StatusWrapper {...props}>
                <Bullets color={getColor(item)} />{' '}
                <StatusTitle color={getColor(item)}>{item}</StatusTitle>
              </StatusWrapper>
              {item === 'ABSENT' ? (
                <Button
                  pad="0 0"
                  color="transparent"
                  fontColor={Theme.PrimaryBlue}
                  iconLeft={<i className="saf-message-text" style={{ fontSize: '14px' }} />}
                  onClick={props.toggleOpenComment}
                >
                  {' '}
                  View Comment{' '}
                </Button>
              ) : null}
            </>
          );
        })}
    </CalendarEventWrapper>
  );
};

const MonthlyNav = (props) => {
  const { locale, currentMonth, onCurrentMonthChange } = useMonthlyCalendar();

  const { date, setDate } = props;

  return (
    <FilterLayout {...props}>
      <DatePicker
        className="date-picker"
        value={date}
        onDateChange={(_date) => {
          setDate(moment(_date).format('YYYY-MM-DD'));
          onCurrentMonthChange(_date);
        }}
        hideDateDisplay
      />

      <GroupFilter>
        <Text bold title="Status Filter:">
          Status Filter:
        </Text>
        <Checkbox
          label="Present"
          value="PRESENT"
          checked={props.statusFilters.includes('PRESENT')}
          onClick={(e) => {
            e.stopPropagation();
            props.onFilterStatusChange(e.target.value);
          }}
          size="22px"
        />
        <Checkbox
          label="Absent"
          value="ABSENT"
          checked={props.statusFilters.includes('ABSENT')}
          onClick={(e) => {
            e.stopPropagation();
            props.onFilterStatusChange(e.target.value);
          }}
          size="22px"
        />
        <Checkbox
          label="Late"
          value="LATE"
          checked={props.statusFilters.includes('LATE')}
          onClick={(e) => {
            e.stopPropagation();
            props.onFilterStatusChange(e.target.value);
          }}
          size="22px"
        />
      </GroupFilter>
    </FilterLayout>
  );
};

interface IProps {
  student: StudentInfoType;
  refetch: number;
  callback: () => void;
  date: string;
  setDate: (val: string) => void;
}

const Reports = ({ student, refetch, callback, date, setDate }: IProps) => {
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(new Date()));
  const [advanceFilter, setAdvanceFilter] = useState<boolean>(false);
  const [openComment, setOpenComment] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState<any>([]);
  const [startDate, setStartDate] = useState(moment().startOf('month').format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState(moment().endOf('month').format('YYYY-MM-DD'));
  const [statusFilters, setStatusFilters] = useState<string[]>(['PRESENT', 'LATE', 'ABSENT']);
  const studentId = student.studentId;
  const armId = student.armId;
  const classLevelId = student.classLevelId;
  const { statLoading, studentAttendanceStatistics } = useStudentStatistics({
    studentId,
    armId,
    classLevelId,
    startDate,
    endDate,
  });

  const handleStatusFilter = (value: string) => {
    if (statusFilters.includes(value)) {
      const newFilter = statusFilters.filter((item) => item !== value);
      setStatusFilters(newFilter);
    } else {
      setStatusFilters((prev) => [...prev, value]);
    }
  };

  return (
    <Box
      background="#fff"
      pad="13px 0 0 0"
      style={{ borderRadius: '5px 5px 0 0', position: 'relative' }}
    >
      {statLoading ? (
        <>
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        </>
      ) : (
        <MonthlyCalendar
          currentMonth={currentMonth}
          onCurrentMonthChange={(date) => {
            setCurrentMonth(date);
            setStartDate(moment(date).startOf('month').format('YYYY-MM-DD'));
            setEndDate(moment(date).endOf('month').format('YYYY-MM-DD'));
          }}
        >
          <MonthlyNav
            toggleAdvancedFilter={() => setAdvanceFilter(!advanceFilter)}
            date={date}
            setDate={setDate}
            onFilterStatusChange={handleStatusFilter}
            statusFilters={statusFilters}
          />
          <MonthlyBody events={studentAttendanceStatistics as any[]}>
            <MonthlyDay
              renderDay={(data: any) => {
                return data.map((item, index) => (
                  <>
                    <CalendarEvent
                      key={index}
                      status={item.status}
                      statusFilters={statusFilters}
                      toggleOpenComment={() => {
                        setSelectedAttendance(item);
                        setOpenComment(true);
                      }}
                    />
                  </>
                ));
              }}
            />
          </MonthlyBody>
        </MonthlyCalendar>
      )}

      <Modal outerclick onClose={() => setOpenComment(false)} open={openComment}>
        <ModalBody width="50vw">
          <Box pad="20px 20px">
            <DialogContentWarapper>
              <DialogItemWarapper gap="2px">
                <Text style={{ fontSize: '16px', fontWeight: 600, lineHeight: '19.36px' }}>
                  Attendance Report
                </Text>
                <Text style={{ fontSize: '16px', fontWeight: 300, lineHeight: '19.36px' }}>
                  {moment(selectedAttendance.date).format('dddd Do MMMM YYYY')}
                </Text>
              </DialogItemWarapper>
              <Box
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'flex-start',
                  gap: '100px',
                  flexWrap: 'wrap',
                }}
              >
                <DialogItemWarapper>
                  <Text style={{ fontSize: '12px', fontWeight: 600, lineHeight: '19.36px' }}>
                    FORM TEACHER
                  </Text>
                  <Box pad="5px 0" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Avatar
                      src={selectedAttendance.staff_profile_pic}
                      name={`${selectedAttendance.created_by}`}
                      size="30px"
                      round
                    />
                    <Text style={{ fontSize: '12px', fontWeight: 400, lineHeight: '19.36px' }}>
                      {selectedAttendance.created_by}
                    </Text>
                  </Box>
                </DialogItemWarapper>
                <DialogItemWarapper gap="10px">
                  <Text style={{ fontSize: '12px', fontWeight: 600, lineHeight: '19.36px' }}>
                    ATTENDANCE STATUS
                  </Text>
                  <Tag
                    color={getColor(selectedAttendance.status)}
                    style={{
                      border: 'none',
                      borderRadius: Theme.SecondaryRadius,
                      cursor: 'pointer',
                      margin: '0 10px 0 0',
                    }}
                  >
                    <Text color={getColor(selectedAttendance.status)}>
                      {selectedAttendance.status}
                    </Text>
                  </Tag>
                </DialogItemWarapper>
              </Box>
            </DialogContentWarapper>
          </Box>
          <HorizontalDottedLine />
          <Box
            pad="20px 20px"
            style={{ minHeight: '30vh', display: 'flex', flexDirection: 'column', gap: '10px' }}
          >
            <Text style={{ fontSize: '14px', fontWeight: 600, lineHeight: '19.36px' }}>
              COMMENT
            </Text>
            <Text style={{ fontSize: '14px', fontWeight: 400, lineHeight: '22px' }}>
              {selectedAttendance.absence_reason}
            </Text>
          </Box>

          <ModalFooter>
            <DialogBoxFooterActionsWrapper>
              <Button
                pale
                color={Theme.PrimaryGrey}
                fontColor={Theme.PrimaryGrey}
                onClick={() => setOpenComment(false)}
              >
                Close
              </Button>
            </DialogBoxFooterActionsWrapper>
          </ModalFooter>
        </ModalBody>
      </Modal>
    </Box>
  );
};

interface IReportsWrapperProps {
  student: StudentInfoType;
  refetch: number;
  callback: () => void;
}

const ReportsWrapper = (props: IReportsWrapperProps) => {
  const [date, setDate] = useState(moment().format('YYYY-MM-DD'));

  return <Reports {...props} date={date} setDate={(value) => setDate(value)} />;
};

export default ReportsWrapper;
