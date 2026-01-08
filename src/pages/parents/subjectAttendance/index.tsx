import { Box, Checkbox, Grid, Loader, Text } from '@flexisaf/flexibull2';
import { useParentSubjectAttendance } from 'pages/safsims-configuration/classArmProfile/hooks/useSubjectAttendance';
import { useEffect, useState } from 'react';
import styled from 'styled-components';

import '@zach.codes/react-calendar/dist/calendar-tailwind.css';
import DatePicker from 'components/datepicker';
import { Theme } from 'config/theme';
import moment from 'moment';
import { useSelector } from 'react-redux';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { CommentModal } from '../attendance-reports/comment';

const Bullets = styled.span`
  height: 6px;
  width: 6px;
  background-color: ${(props) => props.color};
  margin-right: 5px;
  border-radius: 100px;
  display: inline-block;
`;

const getAttendanceColor = (status: string | undefined) => {
  switch (status) {
    case 'PRESENT':
      return Theme.PrimaryGreen;
    case 'ABSENT':
      return Theme.PrimaryRed;
    case 'LATE':
      return Theme.PrimaryOrange;
    default:
      return Theme.PrimaryGrey;
  }
};

export const SubjectAttendance = ({ student }) => {
  const { loadingFetch, fetchParentSubjectAttendance, subjectAttendanceContent } =
    useParentSubjectAttendance();

  const [date, setDate] = useState(moment().format('YYYY-MM-DD'));
  const [startDate, setStartDate] = useState(moment().startOf('month').format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState(moment().endOf('month').format('YYYY-MM-DD'));
  const currentTerm = useSelector(selectCurrentTerm);
  const [statusFilter, setStatusFilter] = useState('');
  const [openCommentModal, setOpenCommentModal] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState({});

  useEffect(() => {
    const hasRequiredParams =
      student?.id && student?.arm_id && student?.class_level_id && startDate && endDate;

    if (!hasRequiredParams) return;

    const payload = {
      studentId: student?.id,
      armId: student?.arm_id,
      classLevelId: student?.class_level_id,
      startDate,
      endDate,
    };

    fetchParentSubjectAttendance(payload);
  }, [
    currentTerm?.id,
    endDate,
    fetchParentSubjectAttendance,
    startDate,
    student?.arm_id,
    student?.class_level_id,
    student?.id,
  ]);

  const openComment = (attendanceDetail) => {
    setSelectedAttendance(attendanceDetail);
    setOpenCommentModal(true);
  };

  return (
    <Box pad="10px">
      <Box background="#FFFFFF" margin="20px 0 0 0">
        <Box pad="10px" display="flex">
          <Grid default="300px auto" tablet="300px auto" mobile="repeat(1, 1fr)" gap="15px">
            <Box pad="0 5px 0 0">
              <DatePicker
                value={date}
                onDateChange={(_date) => {
                  setDate(moment(_date).format('YYYY-MM-DD'));
                  setStartDate(moment(_date).startOf('month').format('YYYY-MM-DD'));
                  setEndDate(moment(_date).endOf('month').format('YYYY-MM-DD'));
                }}
                hideDateDisplay
              />
            </Box>
            <Box display="flex" style={{ flexWrap: 'wrap' }}>
              <Text bold style={{ margin: 'auto 8px auto 0' }}>
                Filter:
              </Text>
              <Checkbox
                label="None"
                value="LATE"
                checked={statusFilter === ''}
                onClick={(e) => {
                  e.stopPropagation();
                  setStatusFilter('');
                }}
                size="22px"
                style={{ marginRight: '8px', marginBottom: '5px' }}
              />
              <Checkbox
                label="Present"
                value="PRESENT"
                checked={statusFilter === 'PRESENT'}
                onClick={(e) => {
                  e.stopPropagation();
                  setStatusFilter('PRESENT');
                }}
                size="22px"
                style={{ marginRight: '8px', marginBottom: '5px' }}
              />
              <Checkbox
                label="Absent"
                value="ABSENT"
                checked={statusFilter === 'ABSENT'}
                onClick={(e) => {
                  e.stopPropagation();
                  setStatusFilter('ABSENT');
                }}
                size="22px"
                style={{ marginRight: '8px', marginBottom: '5px' }}
              />
              <Checkbox
                label="Late"
                value="LATE"
                checked={statusFilter === 'LATE'}
                onClick={(e) => {
                  e.stopPropagation();
                  setStatusFilter('LATE');
                }}
                size="22px"
                style={{ marginRight: '8px', marginBottom: '5px' }}
              />
            </Box>
          </Grid>
        </Box>

        {loadingFetch ? (
          <Box pad="20px" align="center">
            <Loader />
          </Box>
        ) : (
          <>
            {subjectAttendanceContent?.map((attendanceDetail, index) => {
              const filterList = attendanceDetail?.subject_attendance_records?.filter((item) => {
                if (statusFilter) {
                  if (statusFilter === item?.attendance_status) {
                    return true;
                  }
                  return false;
                }
                return true;
              });
              return (
                <Box key={index} pad="10px" margin="5px 0" style={{ border: `1px solid #CECECE` }}>
                  <Text bold>
                    {attendanceDetail?.lesson_date &&
                      moment(attendanceDetail?.lesson_date).format('dddd Do MMMM YYYY')}
                  </Text>
                  <Box display="flex" style={{ flexWrap: 'wrap' }}>
                    {filterList?.map((item, index) => {
                      const attendanceColor = getAttendanceColor(item?.attendance_status);
                      return (
                        <Box
                          key={index}
                          style={{
                            borderRadius: '5px',
                            background: '#f5f5f7',
                            border: '0.5px solid #f5f5f7',
                            boxShadow: `1px 2px 2px #f5f5f7`,
                            minWidth: '150px',
                          }}
                          margin="5px"
                        >
                          <Box pad="5px">
                            <Bullets color={attendanceColor} />
                            <Text size="11px" color={attendanceColor}>
                              {item?.attendance_status}
                            </Text>
                            <br />
                            <Text>{item?.subject_name}</Text>
                            <br />
                          </Box>
                          {item?.comment ? (
                            <Box
                              pad="5px"
                              style={{ background: '#FFFFFF', borderRadius: '0 0 5px 5px' }}
                            >
                              <Text
                                color={Theme.PrimaryBlue}
                                style={{ cursor: 'pointer' }}
                                onClick={() => openComment(item)}
                              >
                                <i className="saf-message" /> View comment
                              </Text>
                            </Box>
                          ) : null}
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              );
            })}

            {subjectAttendanceContent?.length < 1 ? (
              <Box pad="10px" margin="5px 0">
                <Text align="center">No Attendance recorded </Text>
              </Box>
            ) : null}
          </>
        )}
      </Box>
      <CommentModal
        open={openCommentModal}
        onClose={() => setOpenCommentModal(false)}
        attendanceDetail={selectedAttendance}
      />
    </Box>
  );
};
