import {
  Box,
  Button,
  Grid,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Spacer,
  StatusIndicator,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { AttendanceConfigDto, AttendanceData, StudentAttendance } from 'generated';
import moment from 'moment';
import {
  ColCel,
  ColHead,
  GradeBookLayout,
  StudentBox,
} from 'pages/safsims-configuration/classArmProfile/styles';
import { lighten } from 'polished';
import { useEffect, useMemo, useState } from 'react';
import styled, { css } from 'styled-components';
import { nameOrder } from 'utils/utils';
import useAttendanceConfig from '../../hooks/useAttendanceConfig';
import { IClassInfo } from '../../interface';
import { useAttendanceBreakdown } from '../hooks/useAttendanceBreakdown';

type AttendanceFilterProps = {
  config?: AttendanceConfigDto;
  data?: AttendanceData | AttendanceData[];
  targetMonth: string;
  status?: 'PRESENT' | 'ABSENT';
};

type AttendanceSummaryProps = {
  config?: AttendanceConfigDto;
  breakdown: StudentAttendance;
  targetMonth: string;
  daysSchoolOpened: number;
};

type AttendanceSummaryRespons = {
  presentCount: number;
  absentCount: number;
  lateCount: number;
  presentPercentage: number;
  absentPercentage: number;
  latePercentage: number;
};

const Marker = styled.span`
  display: block;
  height: 6px;
  width: 8px;
  border-radius: 100px;
  margin: auto;
  ${(props) =>
    props.status === 'present' &&
    css`
      background-color: #0066f5;
    `}
  ${(props) =>
    props.status == 'absent' &&
    css`
      background-color: ${Theme.PrimaryRed};
    `}
    ${(props) =>
    props.status == 'late' &&
    css`
      background-color: ${Theme.PrimaryGrey};
    `}
    ${(props) =>
    props.status == 'blank' &&
    css`
      display: none;
    `}
`;

const Switcher = styled.div`
  width: auto;
  border-radius: 3px;
  background-color: #d8d8e3;
  display: inline-flex;
  align-items: center;

  & div {
    padding: 6px 10px;
    cursor: pointer;

    &:first-child {
      border-radius: 3px 0 0 3px;
    }
    &:last-child {
      border-radius: 0 3px 3px 0;
    }

    &.active {
      background-color: ${Theme.PrimaryGrey};
      color: #fff;
    }
  }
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

const FORMAT = 'YYYY-MM-DD';

export const addFunction = (arr) => {
  const scores = arr.map((x) => x.student_score);
  return scores.reduce((total, amount) => {
    const t = total === '' ? 0 : parseInt(total) ? total : 0;
    const a = amount === '' ? 0 : parseInt(amount) ? amount : 0;
    return t + a;
  });
};

const getDaysBetweenDates = (startDate, endDate) => {
  const dates: any = [];
  const now = moment(startDate);
  const end = moment(endDate);
  const diff = moment.duration(end.diff(now)).asDays();
  for (let i = 0; i < diff + 1; i++) {
    const x = moment(now).add(i, 'days');
    dates.push(x);
  }
  return dates;
};

const getMarkerStatus = ({ config, data, targetMonth }: AttendanceFilterProps): string[] => {
  const attendanceData = data as AttendanceData;
  const isCurrentMonth = moment(attendanceData?.date).format('MM') === targetMonth;

  const status: string[] = [];

  if (config?.type === 'BOTH' || config?.type === 'MORNING') {
    status.push(attendanceData?.morning_status ?? '');
  }

  if (config?.type === 'BOTH' || config?.type === 'AFTERNOON') {
    status.push(attendanceData?.afternoon_status ?? '');
  }

  const markerStatus = status.reduce((prev: string[], current: string) => {
    if (!prev.includes(current)) {
      prev.push(current.toLowerCase());
    }
    return prev;
  }, []);

  return isCurrentMonth ? markerStatus : ['blank'];
};

function percentageOf(value: number, total: number): number {
  if (total === 0) return 0;

  const raw = (value / total) * 100;

  // Round UP to 2 decimal places
  const rounded = Math.ceil(raw * 100) / 100;

  // If result is a whole number (e.g., 50.00), return int instead of decimal
  return Number.isInteger(rounded) ? Math.trunc(rounded) : rounded;
}

const getAttendanceCount = ({
  config,
  data,
  targetMonth,
  status,
}: AttendanceFilterProps): number => {
  const attendanceData = data as AttendanceData[];
  const isLate = typeof status === 'undefined';

  if (isLate) {
    const lateCount = attendanceData?.filter((y) => {
      const isCurrentMonth = moment(y?.date).format('MM') === targetMonth;
      return y.late === true && isCurrentMonth;
    }).length;
    return lateCount;
  }

  let counter = 0;

  if (config?.type === 'BOTH' || config?.type === 'MORNING') {
    const morningTotal = attendanceData?.filter((y) => {
      const isCurrentMonth = moment(y?.date).format('MM') === targetMonth;
      return y.morning_status === status && isCurrentMonth;
    }).length;
    counter += morningTotal;
  }

  if (config?.type === 'BOTH' || config?.type === 'AFTERNOON') {
    const afterNoonTotal = attendanceData?.filter((y) => {
      const isCurrentMonth = moment(y?.date).format('MM') === targetMonth;
      return y.afternoon_status === status && isCurrentMonth;
    }).length;
    counter += afterNoonTotal;
  }

  return counter;
};

const getStudentAttendanceSummary = ({
  config,
  breakdown,
  targetMonth,
  daysSchoolOpened,
}: AttendanceSummaryProps): AttendanceSummaryRespons => {
  const { attendance: attendanceData } = breakdown;

  const attendanceCountArgs = {
    config: config,
    data: attendanceData,
    targetMonth: targetMonth,
    status: undefined,
  };

  const absentCount = getAttendanceCount({ ...attendanceCountArgs, status: 'ABSENT' });
  const presentCount = getAttendanceCount({ ...attendanceCountArgs, status: 'PRESENT' });
  const lateCount = getAttendanceCount({ ...attendanceCountArgs });

  const absentPercentage = percentageOf(absentCount, daysSchoolOpened);
  const presentPercentage = percentageOf(presentCount, daysSchoolOpened);
  const latePercentage = percentageOf(lateCount, daysSchoolOpened);

  return {
    absentCount,
    presentCount,
    lateCount,
    absentPercentage,
    presentPercentage,
    latePercentage,
  };
};

interface IProps {
  open: boolean;
  close: () => void;
  start: string;
  end: string;
  classInfo: IClassInfo;
  currentTerm: string;
}

const MultipleDaysSummary = ({ open, close, start, end, classInfo, currentTerm }: IProps) => {
  const classInformation = useMemo(() => {
    const armId = classInfo?.arm?.id;
    const classLevelId = classInfo?.class_level?.id;
    const name = `${classInfo?.class_level?.name} ${classInfo?.arm?.name}`;
    return { armId, classLevelId, name };
  }, [classInfo]);

  const { armId, classLevelId, name } = classInformation;

  const [monthView, setMonthView] = useState(true);
  const [weekView, setWeekView] = useState(false);
  const [startDate, setStartDate] = useState(start);
  const [endDate, setEndDate] = useState(end);

  useEffect(() => {
    setStartDate(start);
    setEndDate(end);
  }, [start, end]);

  const datesArray = useMemo(() => {
    let generatedDates;
    if (monthView) {
      const noOfDays = moment(start).daysInMonth();
      generatedDates = Array.from({ length: noOfDays }, (_, i) =>
        moment(start).clone().add(i, 'days'),
      );
    } else if (weekView) {
      generatedDates = getDaysBetweenDates(startDate, endDate);
    }

    const mapDate = generatedDates.map((date) => ({
      day: date.format('DD'),
      day_title: date.format('ddd'),
      date,
    }));
    return mapDate;
  }, [endDate, monthView, start, startDate, weekView]);

  const {
    breakdownLoading,
    breakdownError,
    breakdown,
    totalAbsent: total_absent,
    totalPresent: total_present,
    totalLate: total_late,
    totalStudents: total_students,
  } = useAttendanceBreakdown({
    armId,
    classLevelId,
    startDate,
    endDate,
  });

  const mon = useMemo(() => moment(start).format('MM'), [start]);
  const [totalAbsent, setTotalAbsent] = useState<string | number>(total_absent);
  const [totalPresent, setTotalPresent] = useState<string | number>(total_present);
  const [totalLate, setTotalLate] = useState<string | number>(total_late);
  const [totalStudents, setTotalStudents] = useState<string | number>(total_students);

  const { loadingConfig, attendanceConfig } = useAttendanceConfig({
    classLevelId,
    termId: currentTerm,
  });

  useEffect(() => {
    setTotalAbsent(total_absent);
    setTotalPresent(total_present);
    setTotalLate(total_late);
    setTotalStudents(total_students);
  }, [total_absent, total_present, total_late, total_students]);

  useEffect(() => {
    if (
      (moment(startDate).format('MM') !== mon || moment(endDate).format('MM') !== mon) &&
      breakdown.length > 0
    ) {
      const tStudents = breakdown.length;
      const items = breakdown?.map((x, _i) => {
        const summaryArgs = {
          config: attendanceConfig,
          breakdown: x,
          targetMonth: mon,
          daysSchoolOpened: x?.days_school_opened ?? 0,
        };

        const summary = getStudentAttendanceSummary({ ...summaryArgs });

        return summary;
      });

      const tAbsent = items
        .map((x) => x.absentCount)
        .reduce((t, a) => {
          return (t || 0) + (a || 0);
        }, 0);
      const tPresent = items
        .map((x) => x.presentCount)
        .reduce((t, a) => {
          return (t || 0) + (a || 0);
        }, 0);
      const tLate = items
        .map((x) => x.lateCount)
        .reduce((t, a) => {
          return (t || 0) + (a || 0);
        }, 0);

      setTotalAbsent(tAbsent || 0);
      setTotalPresent(tPresent || 0);
      setTotalLate(tLate || 0);
      setTotalStudents(tStudents);
    }
  }, [breakdown, startDate, endDate, mon, attendanceConfig]);

  const switchView = () => {
    setMonthView(!monthView);
    setWeekView(!weekView);
  };

  useEffect(() => {
    if (weekView) {
      setStartDate(moment(start).startOf('week').format(FORMAT));
      setEndDate(moment(start).endOf('week').format(FORMAT));
    }
    if (monthView) {
      setStartDate(start);
      setEndDate(end);
    }
  }, [monthView, weekView, start, end]);

  return (
    <Modal
      open={open}
      onClose={() => {
        setWeekView(false);
        setMonthView(true);
        close();
      }}
    >
      <ModalBody width="90vw">
        <ModalClose
          onClick={() => {
            setWeekView(false);
            setMonthView(true);
            close();
          }}
        >
          &times;
        </ModalClose>
        <Box pad="32px 0">
          <Box pad="0 32px">
            <Text block size="20px">
              {' '}
              <Text color={Theme.PrimaryColor}>{name}:</Text>{' '}
              {weekView ? 'Weekly Attendance Report' : 'Monthly Attendance Report'}{' '}
            </Text>
          </Box>
        </Box>
        <Box pad="20px 32px 10px">
          <Grid default="1fr 1fr" alignItems="center">
            <Box>
              <Text color={Theme.PrimaryFontColor} size="13px" style={{ fontWeight: '500' }}>
                {moment(start).format('MMMM')}
              </Text>
              <Text size="13px" color={Theme.PrimaryGrey}>
                {' '}
                {moment(startDate).format('YYYY')}{' '}
              </Text>
            </Box>
            <Box align="right">
              <Switcher>
                <div onClick={switchView} className={monthView ? 'active' : undefined}>
                  month
                </div>
                <div onClick={switchView} className={weekView ? 'active' : undefined}>
                  week
                </div>
              </Switcher>
              {weekView ? (
                <div style={{ display: 'inline-flex', marginLeft: '15px' }}>
                  <CalendarArrow
                    left
                    onClick={() => {
                      if (
                        moment(startDate).format(FORMAT) !==
                        moment(start).startOf('week').format(FORMAT)
                      ) {
                        const en = moment(startDate).subtract(1, 'days').format(FORMAT);
                        const st = moment(en).startOf('week').format(FORMAT);
                        setStartDate(st);
                        setEndDate(en);
                      }
                    }}
                  >
                    <i className="saf-fi-rr-caret-left" />
                  </CalendarArrow>
                  <CalendarArrow
                    right
                    onClick={() => {
                      if (
                        moment(endDate).format('MM') === moment(start).format('MM') &&
                        moment(endDate).format(FORMAT) !==
                          moment(start).endOf('month').format(FORMAT)
                      ) {
                        const st = moment(endDate).add(1, 'days').format(FORMAT);
                        const en = moment(st).endOf('week').format(FORMAT);
                        setStartDate(st);
                        setEndDate(en);
                      }
                    }}
                  >
                    <i className="saf-fi-rr-caret-right" />
                  </CalendarArrow>
                </div>
              ) : null}
            </Box>
          </Grid>
        </Box>
        {breakdownLoading || loadingConfig ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <>
            <GradeBookLayout>
              <Box className="gb_current">
                <Box
                  className="gb_ass_box"
                  style={{
                    borderRadius: 0,
                    background: lighten(0.28, Theme.PrimaryGrey),
                  }}
                >
                  <Box pad="15px 28px">
                    <Grid
                      default="auto max-content"
                      md="auto max-content"
                      lr="auto max-content"
                      sm="1fr"
                    >
                      <Box className="gb_ass_header">
                        <Text color={Theme.PrimaryGrey} style={{ marginRight: '10px' }}>
                          {' '}
                          No. of Students:{' '}
                          <Text color={Theme.PrimaryFontColor}>{totalStudents}</Text>{' '}
                        </Text>
                        <Text color={Theme.PrimaryGrey} style={{ marginRight: '10px' }}>
                          {' '}
                          Total Present: <Text color="#0066F5">{totalPresent}</Text>{' '}
                        </Text>
                        <Text color={Theme.PrimaryGrey} style={{ marginRight: '10px' }}>
                          {' '}
                          Total Absent: <Text color={Theme.PrimaryRed}>{totalAbsent}</Text>{' '}
                        </Text>
                        <Text color={Theme.PrimaryGrey} style={{ marginRight: '10px' }}>
                          {' '}
                          Total Late: <Text>{totalLate}</Text>{' '}
                        </Text>
                      </Box>
                      <Box pad="10px 20px" align="right">
                        <StatusIndicator label="Present" color="#0066F5" />
                        <StatusIndicator label="Absent" color={Theme.PrimaryRed} />
                        <StatusIndicator label="Late" color={Theme.PrimaryGrey} />
                      </Box>
                    </Grid>
                  </Box>

                  <div className="gb_ass_scroll">
                    <table className="gb_ass_table">
                      <thead>
                        <tr>
                          <th
                            rowSpan={2}
                            className="gb_tal gb_pd stick"
                            style={{ width: '1000px' }}
                          >
                            <Text size="18" bold>
                              Students
                            </Text>
                          </th>
                          <th
                            // @ts-ignore
                            colSpan="3"
                            className="gb_tal"
                            style={{ width: '600px' }}
                          >
                            <ColHead>
                              <span>Summary</span>
                            </ColHead>
                          </th>
                          <th
                            // @ts-ignore
                            colSpan="31"
                            className="gb_tal"
                          >
                            <ColHead>
                              <span>Dates</span>
                            </ColHead>
                          </th>
                        </tr>
                        <tr>
                          <ColCel>
                            <span>
                              <StatusIndicator color="#0066F5" />
                            </span>
                          </ColCel>
                          <ColCel>
                            <span>
                              <StatusIndicator color={Theme.PrimaryRed} />
                            </span>
                          </ColCel>
                          <ColCel>
                            <span>
                              <StatusIndicator color={Theme.PrimaryGrey} />
                            </span>
                          </ColCel>
                          {datesArray.map((d, x) => {
                            return (
                              <ColCel key={x}>
                                <small>
                                  {d.day}{' '}
                                  <Text block size="10px" color={Theme.PrimaryGrey}>
                                    {d.day_title}
                                  </Text>{' '}
                                </small>
                              </ColCel>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody>
                        {breakdown?.map((x, i) => {
                          const student = x.student;

                          const summaryArgs = {
                            config: attendanceConfig,
                            breakdown: x,
                            targetMonth: mon,
                            daysSchoolOpened: x?.days_school_opened ?? 0,
                          };

                          const summary = getStudentAttendanceSummary({ ...summaryArgs });

                          const absentCount = summary.absentCount;
                          const presentCount = summary.presentCount;
                          const lateCount = summary.lateCount;

                          const absentPercentage = summary?.absentPercentage;
                          const presentPercentage = summary?.presentPercentage;
                          const latePercentage = summary?.latePercentage;

                          return (
                            <tr>
                              <td className="stick">
                                <StudentBox
                                  name={nameOrder({ data: student })}
                                  code={student?.student_id}
                                  photo={student?.profile_picture}
                                  pale
                                  noHover
                                />
                              </td>
                              <ColCel as="td" style={{ textAlign: 'center' }}>
                                {presentCount}{' '}
                                {presentPercentage !== 0 ? `(${presentPercentage}%)` : ''}
                              </ColCel>
                              <ColCel as="td" style={{ textAlign: 'center' }}>
                                {absentCount}{' '}
                                {absentPercentage !== 0 ? `(${absentPercentage}%)` : ''}
                              </ColCel>
                              <ColCel as="td" style={{ textAlign: 'center' }}>
                                {lateCount} {latePercentage !== 0 ? `(${latePercentage}%)` : ''}
                              </ColCel>

                              {datesArray.map((d) => {
                                const formattedDate = moment(d.date).format('YYYY-MM-DD');
                                const attendance = x?.attendance?.find(
                                  (a) => moment(a.date).format('YYYY-MM-DD') === formattedDate,
                                );
                                const markerStatus = !!attendance
                                  ? getMarkerStatus({
                                      config: attendanceConfig,
                                      data: attendance,
                                      targetMonth: mon,
                                    })
                                  : [];
                                return (
                                  <ColCel as="td" style={{ textAlign: 'center' }}>
                                    <Box
                                      style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '5px',
                                      }}
                                    >
                                      {markerStatus?.map((status) => (
                                        <Marker {...{ status }} />
                                      ))}
                                    </Box>
                                  </ColCel>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Box>
              </Box>
            </GradeBookLayout>
          </>
        )}

        <Spacer space={40} />

        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              onClick={close}
              color={Theme.PrimaryGrey}
              fontColo={Theme.PrimaryGrey}
              height={37}
              spaceRight
            >
              <Text color={Theme.PrimaryGrey}>Cancel</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default MultipleDaysSummary;
