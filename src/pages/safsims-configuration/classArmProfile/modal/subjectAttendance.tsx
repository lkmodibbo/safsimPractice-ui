/* eslint-disable react-hooks/exhaustive-deps */
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Grid,
  Input,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  Notify,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import { Theme } from 'config/theme';
import moment from 'moment';
import useActivityGet from 'pages/safsims-configuration/notification/hooks/useActivityGet';
import { useEffect, useState } from 'react';

import Media from 'react-media';
import { useSelector } from 'react-redux';
import { selectCurrentTermObject } from 'redux/configuration/selector';
import styled from 'styled-components';
import { ValidateAttendanceDate, nameOrder } from 'utils/utils';
import { useSubjectAttendance } from '../hooks/useSubjectAttendance';

const ProfileCard = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: #fff;
  position: relative;
  border: 1px solid ${Theme.PrimaryBorderColor};
  margin: 10px 0;
`;

export const SubjectAttendance = (props: any) => {
  const { attendanceConfig, open, subjectData, classMembers, onClose } = props;
  const [search, setSearch] = useState('');
  const [studentList, setStudentList] = useState<any>([]);
  const [date, setDate] = useState<any>(moment());
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const currentTermObj = useSelector(selectCurrentTermObject);

  const format = 'YYYY-MM-DD';
  const startDate = moment(currentTermObj?.start_date).format(format);
  const endDate = moment(currentTermObj?.end_date).format(format);

  const { activities } = useActivityGet({
    startDate,
    endDate,
  });

  const {
    loadingAttendance,
    attendanceList,
    setAttendanceList,
    setAttendanceDate,
    postSubjectAttendance,
  } = useSubjectAttendance({ subjectData, classMembers });

  const dateChange = (date) => {
    const momentDate = moment(date);
    ValidateAttendanceDate(activities, momentDate, attendanceConfig?.days)
      .then(() => {
        setDate(moment(date));
        setAttendanceDate(new Date(date));
      })
      .catch((errorMessage) => {
        Notify(errorMessage, { status: 'error' });
      });
  };

  useEffect(() => {
    const list = classMembers?.filter((student) => {
      let exist = false;
      student?.subject_dtos?.forEach((offeredSubject) => {
        if (offeredSubject?.id === subjectData?.subjectId) {
          return (exist = true);
        }
      });
      return exist;
    });

    setStudentList(
      list.sort(function (a, b) {
        if (a?.student_dto?.first_name > b?.student_dto?.first_name) {
          return 1;
        }
        if (a?.student_dto?.first_name < b?.student_dto?.first_name) {
          return -1;
        }
        return 0;
      }),
    );
  }, [classMembers, subjectData?.subjectId]);

  const handleMarkAttendance = (_value, student_id, type) => {
    const newList = [...attendanceList];
    const index = newList.findIndex((item) => item.student_id === student_id);
    if (index > -1) {
      if (type === newList[index]?.attendance_status) {
        newList.splice(index, 1);
      } else {
        newList[index] = { ...newList[index], attendance_status: type };
      }
    } else {
      newList.push({
        attendance_status: type,
        comment: '',
        student_id: student_id,
      });
    }
    setAttendanceList(newList);
  };

  const handleComment = (student_id, comment) => {
    const newList = [...attendanceList];
    const index = newList.findIndex((item) => item.student_id === student_id);
    if (index > -1) {
      newList[index] = { ...newList[index], comment: comment };
      setAttendanceList(newList);
    }
  };

  const onSubmit = async () => {
    const momentDate = moment(date);
    ValidateAttendanceDate(activities, momentDate, attendanceConfig?.days)
      .then(async () => {
        const payload = {
          arm_id: subjectData?.armId,
          class_level_id: subjectData?.classLevelId,
          lesson_date: date?.format('YYYY-MM-DD'),
          student_subject_attendance_requests: attendanceList,
          subject_id: subjectData?.subjectId,
          term_id: subjectData?.termId,
        };
        const { success } = await postSubjectAttendance(payload);
        if (success) {
          onClose();
        }
      })
      .catch((errorMessage) => {
        Notify(errorMessage, { status: 'error' });
      });
  };

  const searchedList = studentList?.filter((student) => {
    if (search) {
      if (
        student?.student_dto?.first_name?.toUpperCase()?.includes(search?.toUpperCase()) ||
        student?.student_dto?.surname?.toUpperCase()?.includes(search?.toUpperCase()) ||
        student?.student_dto?.other_names?.toUpperCase()?.includes(search?.toUpperCase())
      ) {
        return true;
      } else {
        return false;
      }
    }
    return true;
  });

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="880px">
        <ModalClose onClick={onClose} style={{ color: '#fff', top: '4px', right: '5px' }}>
          &times;
        </ModalClose>
        <Box
          pad="32px"
          background={Theme.PrimaryColor}
          style={{
            borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
          }}
        >
          <Box display="flex" style={{ alignItems: 'center' }}>
            <Box margin="0 0 0 20px">
              <Text block bold color="#fff" size="24px">
                SUBJECT ATTENDANCE
              </Text>
            </Box>
          </Box>
        </Box>
        <Box>
          <Box pad="10px 15px">
            <Text block size="16px">
              {subjectData?.classLevelName} {subjectData?.classArmName}: {subjectData?.subject_name}
            </Text>
            <Box pad="10px 0">
              <Grid default="350px auto" tablet="350px auto" sm="130px auto">
                <Box>
                  <DatePicker
                    // @ts-ignore
                    className="attendance_datepicker"
                    value={date}
                    maxDate={new Date()}
                    onChange={(date) => dateChange(date)}
                  />
                  {/* <Box pad="12px 20px" className="attendance_indicator">
                  <StatusIndicator
                    label={
                      attendanceList.length
                        ? attendanceList[0]?.attendance_status
                          ? 'Attendance Taken'
                          : 'Attendance Not Taken'
                        : ''
                    }
                    color={
                      attendanceList.length
                        ? attendanceList[0]?.attendance_status
                          ? Theme.PrimaryGreen
                          : Theme.PrimaryRed
                        : Theme.PrimaryGrey
                    }
                    pulse
                  />
                </Box> */}
                </Box>

                <Box align="right">
                  <Button
                    pale
                    onClick={onClose}
                    color={Theme.PrimaryGrey}
                    fontColo={Theme.PrimaryGrey}
                    height={37}
                    spaceRight
                  >
                    <Text>Cancel</Text>
                  </Button>
                  <Button height={37} progress={false} onClick={() => onSubmit()}>
                    <Text>Save & Apply</Text>
                  </Button>
                </Box>
              </Grid>
            </Box>
          </Box>

          <Box pad="10px">
            <Input
              width="100%"
              type="search"
              value={search}
              onChange={(e) => setSearch(e?.target?.value)}
              placeholder="Search by name..."
            />
          </Box>
          {loadingAttendance ? (
            <Box pad="50px 0">
              <Loader section color={Theme.PrimaryColor} />
            </Box>
          ) : (
            <Media query="(max-width: 480px)">
              {(matches) => {
                return matches ? (
                  <Box margin="10px" style={{ maxHeight: '55vh', overflowY: 'scroll' }}>
                    {searchedList?.map((student, index) => {
                      const attendenceDetail = attendanceList?.find(
                        (item) => item.student_id === student?.student_dto?.id,
                      );

                      const isPresent = attendenceDetail?.attendance_status === 'PRESENT';
                      const isAbsent = attendenceDetail?.attendance_status === 'ABSENT';
                      const isLate = attendenceDetail?.attendance_status === 'LATE';
                      return (
                        <ProfileCard key={index}>
                          <Box pad="10px 15px">
                            <Box display="inline-flex" style={{ alignItems: 'center' }}>
                              <Avatar src={student?.student_dto?.profile_pic} size="45px" round />
                              <Box style={{ marginLeft: '10px' }}>
                                <Text block>{nameOrder({ data: student?.student_dto })}</Text>
                                <Text color={Theme.PrimaryColor}>
                                  {student?.student_dto?.student_id}
                                </Text>
                              </Box>
                            </Box>
                          </Box>
                          <Box
                            pad="10px 15px"
                            style={{
                              borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                            }}
                          >
                            <Grid default="350px auto" tablet="350px auto" sm="repeat(3, 1fr)">
                              <Button
                                color={isPresent ? Theme.PrimaryGreen : Theme.PrimaryGrey}
                                onClick={() =>
                                  handleMarkAttendance(
                                    isPresent,
                                    student?.student_dto?.id,
                                    'PRESENT',
                                  )
                                }
                              >
                                Present
                              </Button>
                              <Button
                                color={isLate ? Theme.PrimaryOrange : Theme.PrimaryGrey}
                                onClick={() =>
                                  handleMarkAttendance(isLate, student?.student_dto?.id, 'LATE')
                                }
                              >
                                Late
                              </Button>
                              <Button
                                color={isAbsent ? Theme.PrimaryRed : Theme.PrimaryGrey}
                                onClick={() =>
                                  handleMarkAttendance(isAbsent, student?.student_dto?.id, 'ABSENT')
                                }
                              >
                                Absent
                              </Button>
                            </Grid>
                          </Box>

                          {isAbsent || isLate ? (
                            <Box
                              pad="10px 15px"
                              style={{
                                borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                              }}
                            >
                              <Input
                                value={attendenceDetail?.comment}
                                onChange={(e) =>
                                  handleComment(student?.student_dto?.id, e?.target?.value)
                                }
                                placeholder="Enter comment..."
                                width="100%"
                              />
                            </Box>
                          ) : null}
                        </ProfileCard>
                      );
                    })}
                  </Box>
                ) : (
                  <Table striped style={{ borderRadius: 0, border: 'none' }} cellPad="8px 20px">
                    <table>
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Present</th>
                          <th>Late</th>
                          <th>Absent</th>
                          <th>Comment</th>
                        </tr>
                      </thead>
                      <tbody>
                        {searchedList?.map((student, index) => {
                          const attendenceDetail = attendanceList?.find(
                            (item) => item.student_id === student?.student_dto?.id,
                          );

                          const isPresent = attendenceDetail?.attendance_status === 'PRESENT';
                          const isAbsent = attendenceDetail?.attendance_status === 'ABSENT';
                          const isLate = attendenceDetail?.attendance_status === 'LATE';
                          return (
                            <tr key={index}>
                              <td>
                                <Box display="inline-flex" style={{ alignItems: 'center' }}>
                                  <Avatar
                                    src={student?.student_dto?.profile_pic}
                                    size="30px"
                                    round
                                  />
                                  <Box style={{ marginLeft: '10px' }}>
                                    <Text block>{nameOrder({ data: student?.student_dto })}</Text>
                                    <Text color={Theme.PrimaryColor}>
                                      {student?.student_dto?.student_id}
                                    </Text>
                                  </Box>
                                </Box>
                              </td>
                              <td>
                                <Checkbox
                                  color={Theme.PrimaryGreen}
                                  size="16px"
                                  checked={isPresent || isLate}
                                  onClick={(e) =>
                                    handleMarkAttendance(
                                      e?.target?.value,
                                      student?.student_dto?.id,
                                      'PRESENT',
                                    )
                                  }
                                />
                              </td>
                              <td>
                                <Checkbox
                                  color={Theme.PrimaryGreen}
                                  size="16px"
                                  checked={isLate}
                                  onClick={(e) =>
                                    handleMarkAttendance(
                                      e?.target?.value,
                                      student?.student_dto?.id,
                                      'LATE',
                                    )
                                  }
                                />
                              </td>
                              <td>
                                <Checkbox
                                  color={Theme.PrimaryGreen}
                                  size="16px"
                                  checked={isAbsent}
                                  onClick={(e) =>
                                    handleMarkAttendance(
                                      e?.target?.value,
                                      student?.student_dto?.id,
                                      'ABSENT',
                                    )
                                  }
                                />
                              </td>
                              <td>
                                {isAbsent || isLate ? (
                                  <Input
                                    value={attendenceDetail?.comment}
                                    onChange={(e) =>
                                      handleComment(student?.student_dto?.id, e?.target?.value)
                                    }
                                    placeholder="Enter comment..."
                                  />
                                ) : null}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </Table>
                );
              }}
            </Media>
          )}

          {searchedList?.length === 0 ? (
            <Box pad="10px 15px">
              <Text>No student record found...</Text>
            </Box>
          ) : null}
        </Box>
      </ModalBody>
    </Modal>
  );
};
