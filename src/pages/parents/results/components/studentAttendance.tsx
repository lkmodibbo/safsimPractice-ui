import React from 'react';
import { Text, Box, Table } from '@flexisaf/flexibull2';
import { lighten } from 'polished';
import { Theme } from 'config/theme';
import styled from 'styled-components';
import { FIX_ANY } from 'utils/types';
import Media from 'react-media';
// import StyledTable, { SubjectContainer } from 'components/StyledTable'

const StyledTable = styled.table`
  font-family: arial, sans-serif;
  border-collapse: collapse;
  width: 100%;
  color: ${Theme.PrimaryGrey};

  & td,
  th {
    border: 1px solid #dddddd;
    text-align: center;
    padding: 15px;
  }

  & .no_center {
    text-align: left;
  }
  & .present {
    color: ${Theme.PrimaryBlue};
  }
  & .absent {
    color: ${Theme.PrimaryRed};
  }
`;

const SubjectContainer = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  border: 1px solid ${lighten(0.2, Theme.PrimaryGrey)};
  width: 100%;
  background: #fff;
`;

type StudentAttendaneProps = {
  monthly_attendance: FIX_ANY[];
};

const StudentAttendance = ({ monthly_attendance }: StudentAttendaneProps) => {
  return (
    <StyledTable>
      <Media query="(max-width: 480px)">
        {(matches) => {
          return matches ? (
            <>
              {monthly_attendance.map((item, index) => (
                <tr key={index}>
                  <tr style={{ width: '100%' }}>
                    <th className="no_center" style={{ width: '100%' }}>
                      Months
                    </th>
                    <td style={{ width: '100%' }}>{item.month}</td>
                  </tr>
                  <tr>
                    <th className="no_center" style={{ width: '100%' }}>
                      Present
                    </th>
                    <td className="present" style={{ width: '100%' }}>
                      {item.days_present}
                    </td>
                  </tr>
                  <tr>
                    <th className="no_center" style={{ width: '100%' }}>
                      Absent
                    </th>
                    <td className="absent" style={{ width: '100%' }}>
                      {item.days_absent}
                    </td>
                  </tr>
                  <tr>
                    <th className="no_center" style={{ width: '100%' }}>
                      Late
                    </th>
                    <td style={{ width: '100%' }}>{item.days_late}</td>
                  </tr>
                  <tr>
                    <th className="no_center" style={{ width: '100%' }}>
                      Not Recorded
                    </th>
                    <td style={{ width: '100%' }}>{item.days_not_recorded}</td>
                  </tr>
                </tr>
              ))}
            </>
          ) : (
            <>
              <tr>
                <th className="no_center" colSpan={2}>
                  Months
                </th>
                <th>Present</th>
                <th>Absent</th>
                <th>Late</th>
                <th colSpan={0}>Not Recorded</th>
              </tr>
              {monthly_attendance.map((item, index) => (
                <tr key={index}>
                  <td className="no_center" colSpan={2}>
                    {item.month}
                  </td>
                  <td className="present">{item.days_present}</td>
                  <td className="absent">{item.days_absent}</td>
                  <td>{item.days_late}</td>
                  <td>{item.days_not_recorded}</td>
                </tr>
              ))}
            </>
          );
        }}
      </Media>
    </StyledTable>
  );
};

const Summary = ({ attendanceSummary }) => {
  return (
    <SubjectContainer>
      <Media query="(max-width: 480px)">
        {(matches) => {
          return matches ? (
            <Box pad="20px">
              <Box margin="0 0 10px 0">
                <Text color="black" bold size="14px">
                  Attendance Summary
                </Text>
              </Box>
              <Box margin="5px 0">
                <Text color={Theme.PrimaryGrey}> No. of days school opened: </Text>
                <Text bold color="black">
                  {' '}
                  {attendanceSummary.days_school_opened}{' '}
                </Text>
              </Box>
              <Box margin="5px 0">
                <Text color={Theme.PrimaryGrey}> No. of days present: </Text>
                <Text bold color={Theme.PrimaryBlue}>
                  {attendanceSummary.total_days_present}
                </Text>
              </Box>
              <Box margin="5px 0">
                <Text color={Theme.PrimaryGrey}> No. of days absent: </Text>
                <Text bold color={Theme.PrimaryRed}>
                  {attendanceSummary.total_days_absent}
                </Text>
              </Box>
              <Box margin="5px 0">
                <Text color={Theme.PrimaryGrey}> No. of days late: </Text>
                <Text bold color={Theme.PrimaryGrey}>
                  {attendanceSummary.total_days_late}
                </Text>
              </Box>
            </Box>
          ) : (
            <>
              <Box pad="20px" display="flex">
                <Text color="black" bold size="14px">
                  Attendance Summary
                </Text>
                <Box align="right" margin="0 15px 0 200px">
                  <Text color={Theme.PrimaryGrey}> No. of days school opened: </Text>
                  <Text bold color="black">
                    {' '}
                    {attendanceSummary.days_school_opened}{' '}
                  </Text>
                </Box>
                <Box margin="0 15px">
                  <Text color={Theme.PrimaryGrey}> No. of days present: </Text>
                  <Text bold color={Theme.PrimaryBlue}>
                    {attendanceSummary.total_days_present}
                  </Text>
                </Box>
                <Box margin="0 15px" align="right">
                  <Text color={Theme.PrimaryGrey}> No. of days absent: </Text>
                  <Text bold color={Theme.PrimaryRed}>
                    {attendanceSummary.total_days_absent}
                  </Text>
                </Box>
                <Box margin="0 15px" align="right">
                  <Text color={Theme.PrimaryGrey}> No. of days late: </Text>
                  <Text bold color={Theme.PrimaryGrey}>
                    {attendanceSummary.total_days_late}
                  </Text>
                </Box>
              </Box>
            </>
          );
        }}
      </Media>

      <StudentAttendance monthly_attendance={attendanceSummary.monthly_attendance} />
      <Box pad="20px">
        <Text color={Theme.PrimaryGrey}>
          For more insights into this child's attendance record for this term, you can directly
          check if from the attendance menu or follow up with the class teacher
        </Text>
      </Box>
    </SubjectContainer>
  );
};

export default Summary;
