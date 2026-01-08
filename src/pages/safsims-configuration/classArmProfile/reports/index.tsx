import { Box, Button, Grid, Loader, Text } from '@flexisaf/flexibull2';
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
import React, { useState } from 'react';
import styled, { css } from 'styled-components';
import MultipleDaysSummary from './modals/mulitpleDays';
import SingleDaySummary from './modals/singleDay';

import moment from 'moment';
import { useSelector } from 'react-redux';
import { selectClassInfo, selectCurrentTerm } from 'redux/configuration/selector';
import { IClassInfo } from '../interface';
import { useAttendanceBreakdown } from './hooks/useAttendanceBreakdown';
import { useGeneralStatistics } from './hooks/useGeneralStatistics';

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
  align-items: center;
  margin-top: 10px;
`;

const Bullets = styled.span`
  height: 6px;
  width: 6px;
  background-color: ${(props) => props.color};
  margin-right: 5px;
  border-radius: 100px;
`;

const CalendarEvent = (props) => {
  return (
    <CalendarEventWrapper {...props}>
      <Bullets color={props.color} />{' '}
      <span style={{ color: `${props.color}`, fontSize: '11px', cursor: 'pointer' }}>
        {props.title}
      </span>
    </CalendarEventWrapper>
  );
};

const MonthlyNav = (props) => {
  const { locale, currentMonth, onCurrentMonthChange } = useMonthlyCalendar();

  const { date, setDate } = props;

  return (
    <Grid default="repeat(2, 1fr)" {...props}>
      <div
        className="rc-ml-4 rc-mr-4 rc-w-32 rc-text-left"
        aria-label="Current Month"
        style={{ marginBottom: '10px' }}
      >
        <DatePicker
          value={date}
          onDateChange={(_date) => {
            setDate(moment(_date).format('YYYY-MM-DD'));
            onCurrentMonthChange(_date);
          }}
          hideDateDisplay
        />
      </div>
      <Box style={{ position: 'absolute', right: '13px', top: '13px' }}>
        <Button height={32} onClick={props.onReportClick}>
          <Text size="10px">Report Summary</Text>
        </Button>
      </Box>
    </Grid>
  );
};

const Reports = () => {
  const [date, setDate] = useState(moment().format('YYYY-MM-DD'));

  const [singleDay, setSignleDay] = useState(false);
  const [multipleDay, setMultipleDay] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(new Date()));
  // let { currentMonthChange, onCurrentMonthChange } = useMonthlyCalendar();

  const [startDate, setStartDate] = useState(moment().startOf('month').format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState(moment().endOf('month').format('YYYY-MM-DD'));
  const [singleDayDate, setSingleDayDate] = useState(moment().format('YYYY-MM-DD'));

  const classInfo: IClassInfo = useSelector(selectClassInfo);
  const armId = classInfo?.arm?.id;
  const classLevelId = classInfo?.class_level?.id;
  const currentTerm = useSelector(selectCurrentTerm);

  const { statLoading, statError, generalStatistics } = useGeneralStatistics({
    armId,
    classLevelId,
    startDate,
    endDate,
  });

  const {
    breakdownLoading,
    breakdownError,
    breakdown,
    totalAbsent,
    totalPresent,
    totalLate,
    totalStudents,
  } = useAttendanceBreakdown({
    armId,
    classLevelId,
    startDate: singleDayDate,
    endDate: singleDayDate,
  });

  return (
    <Box
      background="#fff"
      pad="13px 0 0 0"
      style={{ borderRadius: '5px 5px 0 0', position: 'relative' }}
    >
      <MonthlyCalendar
        currentMonth={currentMonth}
        onCurrentMonthChange={(date) => {
          setCurrentMonth(date);
          setStartDate(moment(date).startOf('month').format('YYYY-MM-DD'));
          setEndDate(moment(date).endOf('month').format('YYYY-MM-DD'));
        }}
      >
        <MonthlyNav
          onReportClick={() => setMultipleDay(!multipleDay)}
          date={date}
          setDate={setDate}
        />
        {statLoading ? (
          <>
            <Box pad="150px 0">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          </>
        ) : (
          <MonthlyBody events={generalStatistics}>
            <MonthlyDay
              renderDay={(data: any) =>
                data.map((item, index) => (
                  <React.Fragment>
                    {item.status == 'Present' && (
                      <CalendarEvent
                        onClick={() => {
                          setSingleDayDate(moment(item.date).format('YYYY-MM-DD'));
                          setSignleDay(true);
                        }}
                        color="#0066F5"
                        key={index}
                        status={item.status}
                        title={item.title}
                      />
                    )}
                    {item.status === 'Absent' && (
                      <CalendarEvent
                        onClick={() => {
                          setSingleDayDate(moment(item.date).format('YYYY-MM-DD'));
                          setSignleDay(true);
                        }}
                        color={Theme.PrimaryRed}
                        key={index}
                        status={item.status}
                        title={item.title}
                      />
                    )}
                    {item.status === 'Late' && (
                      <CalendarEvent
                        onClick={() => {
                          setSingleDayDate(moment(item.date).format('YYYY-MM-DD'));
                          setSignleDay(true);
                        }}
                        color={Theme.PrimaryGrey}
                        key={index}
                        status={item.status}
                        title={item.title}
                      />
                    )}
                  </React.Fragment>
                ))
              }
            />
          </MonthlyBody>
        )}
      </MonthlyCalendar>

      <SingleDaySummary
        open={singleDay}
        close={() => setSignleDay(!singleDay)}
        totalAbsent={totalAbsent}
        totalPresent={totalPresent}
        totalLate={totalLate}
        breakdown={breakdown}
        singleDayDate={singleDayDate}
        loading={breakdownLoading}
      />

      <MultipleDaysSummary
        open={multipleDay}
        close={() => setMultipleDay(!multipleDay)}
        start={startDate}
        end={endDate}
        classInfo={classInfo}
        currentTerm={currentTerm}
      />
    </Box>
  );
};

const ReportsWrapper = () => {
  return <Reports />;
};

export default ReportsWrapper;
