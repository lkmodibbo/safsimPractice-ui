import { Box, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import moment from 'moment';
import ReportHeader from 'pages/staff-management/reportHeader';
import { ReportTable } from 'pages/staff-management/reportStyled';
import { useCallback } from 'react';
import styled from 'styled-components';
import { nameOrder } from 'utils/utils';

const DownloadableArea = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  width: 100%;
  background: #fff;
  display: none;

  @media print {
    width: 100%;
    display: block;

    @page {
      margin: 1.5cm 1cm;
      size: landscape;
    }

    margin: 50px auto;
  }
`;

const ListWrapper = styled.ul`
  list-style-type: disc;
  padding-left: 20px;
`;

const AttendanceReport = ({ attendance, term }) => {
  const groupDatesByMonth = (dates) => {
    return dates.reduce((acc, date) => {
      const month = new Date(date).toLocaleString('default', { month: 'long', year: 'numeric' });
      if (!acc[month]) acc[month] = [];
      acc[month].push(date);
      return acc;
    }, {});
  };

  const getAttendanceStatus = (morning, afternoon) => {
    if (morning && !afternoon) return morning[0];
    if (afternoon && !morning) return afternoon[0];
    return morning && afternoon ? `${morning[0]}${afternoon[0]}` : '-';
  };

  const calculateClassSummary = useCallback((breakdown, allDates) => {
    let totalPresent = 0;
    let totalAbsent = 0;

    breakdown?.forEach((arm) =>
      arm.student_attendance?.forEach((student) =>
        student.attendance?.forEach(({ morning_status, afternoon_status }) => {
          if (morning_status === 'PRESENT' || afternoon_status === 'PRESENT') totalPresent++;
          if (morning_status === 'ABSENT' || afternoon_status === 'ABSENT') totalAbsent++;
        }),
      ),
    );

    const totalDays = allDates.length;
    const attendancePercentage = ((totalPresent / totalDays) * 100).toFixed(2);
    return { totalPresent, totalAbsent, totalDays, attendancePercentage };
  }, []);

  return (
    <>
      {attendance?.map((data) => {
        const { class_level, class_level_attendance_breakdown: breakdown } = data;

        // Collect all unique dates across the dataset
        const allDates: string[] = [];
        breakdown?.arm_attendance_breakdown?.forEach((elem) => {
          elem?.student_attendance?.forEach((student) => {
            student?.attendance?.forEach(({ date }) => {
              if (!allDates.includes(date)) {
                allDates.push(date);
              }
            });
          });
        });

        const groupedDates = groupDatesByMonth(allDates);
        const classSummary = calculateClassSummary(breakdown?.arm_attendance_breakdown, allDates);

        return (
          <>
            {breakdown?.arm_attendance_breakdown?.map((arm, index) => {
              return (
                <DownloadableArea key={arm?.arm?.id}>
                  <ReportHeader
                    headerTitle={
                      <div>
                        <Text style={{ textTransform: 'uppercase' }}>ATTENDANCE REPORT</Text>
                      </div>
                    }
                  />
                  <Box style={{ display: 'flex', justifyContent: 'space-between' }} margin="5px 0">
                    <Box align="center" margin="0 50px 0 0">
                      <Text bold>Class: {`${class_level?.name} ${arm?.arm?.name}`}</Text>
                    </Box>
                    <Box align="center" margin="0 50px 0 0">
                      <Text bold>Term: {term?.school_term_definition?.name}</Text>
                    </Box>
                    <Box align="center" margin="0 50px 0 0">
                      <Text bold>Session: {term?.session?.name}</Text>
                    </Box>
                  </Box>

                  {/* Group attendance by month */}
                  {Object.entries(groupedDates)?.map(([month, dates]: any) => (
                    <div key={month}>
                      <div style={{ margin: '20px 0 5px' }}>
                        <h3 style={{ fontWeight: 'bold' }}>{month}</h3>
                      </div>
                      <ReportTable>
                        <thead>
                          <tr>
                            <th>Student Name</th>
                            {dates.map((date) => (
                              <th key={date}>{moment(date).format('DD')}</th>
                            ))}
                            <th>Total Present</th>
                            <th>Total Absent</th>
                            <th>Attendance %</th>
                          </tr>
                        </thead>
                        <tbody>
                          {arm?.student_attendance
                            ?.sort?.((a, b) =>
                              nameOrder({ data: a.student }).localeCompare(
                                nameOrder({ data: b.student }),
                              ),
                            )
                            ?.map((student) => {
                              // Count Present and Absent days
                              let totalPresent = 0;
                              let totalAbsent = 0;

                              const statusPerDate = dates.map((date) => {
                                const attendanceForDate = student.attendance.find(
                                  (att) => att.date === date,
                                );
                                const morningStatus = attendanceForDate?.morning_status;
                                const afternoonStatus = attendanceForDate?.afternoon_status;

                                if (morningStatus === 'PRESENT') totalPresent++;
                                if (afternoonStatus === 'PRESENT') totalPresent++;
                                if (morningStatus === 'ABSENT') totalAbsent++;
                                if (afternoonStatus === 'ABSENT') totalAbsent++;

                                return getAttendanceStatus(morningStatus, afternoonStatus);
                              });

                              const totalDays = totalPresent + totalAbsent;
                              const attendancePercentage =
                                totalDays > 0
                                  ? ((totalPresent / totalDays) * 100).toFixed(2)
                                  : '0.00';

                              return (
                                <tr key={student.student.id}>
                                  <td>{nameOrder({ data: student.student })}</td>
                                  {statusPerDate.map((status, idx) => (
                                    <td key={dates[idx]}>{status}</td>
                                  ))}
                                  <td>{totalPresent}</td>
                                  <td>{totalAbsent}</td>
                                  <td>{attendancePercentage}%</td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </ReportTable>
                    </div>
                  ))}

                  <Box
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                    }}
                  >
                    <hr
                      style={{
                        border: `1px solid ${Theme.PrimaryGrey}`,
                        width: '100%',
                        margin: '30px 60px',
                      }}
                    />
                  </Box>
                  <Box>
                    <Box margin="0 0 20px">
                      <Text bold>Summary of Attendance for {arm?.arm?.name}</Text>
                    </Box>
                    <ListWrapper>
                      <li>
                        <Text bold>Total Number of School Days: </Text>
                        <span>{arm?.days_school_opened} days</span>
                      </li>
                      <li>
                        <Text bold>Total Present (All Students): </Text>
                        <span>{arm?.total_present}</span>
                      </li>
                      <li>
                        <Text bold>Total Absent (All Students): </Text>
                        <span>{arm?.total_absent}</span>
                      </li>
                      <li>
                        <Text bold>Average Attendance Percentage: </Text>
                        <span>{(arm?.percentage).toFixed(2)}%</span>
                      </li>
                    </ListWrapper>
                  </Box>
                </DownloadableArea>
              );
            })}
          </>
        );
      })}
    </>
  );
};

export default AttendanceReport;
