import { Avatar, Box, Checkbox, Grid, Select, Text } from '@flexisaf/flexibull2';
import { PrimaryTextArea } from 'components/Input/PrimaryTextArea';
import { Theme } from 'config/theme';
import { AttendanceConfigDto } from 'generated';
import { useEffect, useState } from 'react';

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

interface IProps {
  config: AttendanceConfigDto | undefined;
  item: IAttendanceList;
  update: (item: any) => void;
  afternoonUse: boolean;
  isMobile: boolean;
  absenceData?: any;
}

const AttendanceForm = ({ config, item, update, afternoonUse, isMobile, absenceData }: IProps) => {
  const [using, setUsing] = useState(afternoonUse);
  const [attendanceConfig, setAttendanceConfig] = useState<AttendanceConfigDto | undefined>(
    undefined,
  );
  const [morning_status, setMorning] = useState(item?.morning_status);
  const [afternoon_status, setAfternoon] = useState(item?.afternoon_status);
  const [late, setLate] = useState(item?.late);
  const [absenceReason, setAbsenceReason] = useState<any>(item?.absence_reason);

  const [isMorning, setIsMorning] = useState<boolean>(false);
  const [isAfternoon, setIsAfternoon] = useState<boolean>(false);

  const onPresentChange = (e) => {
    if (e.target.checked) {
      if (afternoonUse) {
        setAfternoon('PRESENT');
      } else {
        setMorning('PRESENT');
      }
      setLate(false);
    } else {
      if (afternoonUse) {
        setAfternoon('ABSENT');
      } else {
        setMorning('ABSENT');
      }
    }
  };

  const onAbsentChange = (e) => {
    if (e.target.checked) {
      if (afternoonUse) {
        setAfternoon('ABSENT');
      } else {
        setMorning('ABSENT');
      }
      setLate(false);
    }
  };

  const onLateChange = (e) => {
    if (e.target.checked) {
      setLate(true);
      setMorning('PRESENT');
    } else {
      setLate(false);
    }
  };

  useEffect(() => {
    setAttendanceConfig(config);
    setIsMorning(config?.type === 'MORNING' || config?.type === 'BOTH');
    setIsAfternoon(config?.type === 'AFTERNOON' || config?.type === 'BOTH');
  }, [config]);

  useEffect(() => {
    setMorning(item?.morning_status);
    setAfternoon(item?.afternoon_status);
    setLate(item?.late);
    setAbsenceReason(item?.absence_reason);
  }, [item]);

  useEffect(() => {
    const newItem = {
      ...item,
      morning_status,
      afternoon_status,
      late,
      absence_reason: absenceReason,
    };

    update(newItem);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [morning_status, afternoon_status, late, absenceReason]);

  return (
    <>
      {isMobile ? (
        <Box margin="0 0 20px" round style={{ border: '1px solid #ececec' }}>
          <Box pad="14px" style={{ borderBottom: '1px solid #ececec' }}>
            <Box display="inline-flex" style={{ alignItems: 'center' }}>
              <Avatar src={item.profile_pic} name={item?.name} size="30px" round />
              <Box style={{ marginLeft: '10px' }}>
                <Text block>{item.name}</Text>
                <Text size="10px" color={Theme.PrimaryColor}>
                  {item.studentId}
                </Text>
              </Box>
            </Box>
          </Box>
          <Grid sm="auto auto auto" style={{ borderBottom: '1px solid #ececec' }} gap="0">
            <Box
              style={{ border: '1px solid #ececec', boxSizing: 'border-box' }}
              pad="16px 14px 16px 10px"
            >
              <Checkbox
                size="18px"
                color={Theme.PrimaryGreen}
                label="Present"
                checked={
                  afternoonUse ? afternoon_status === 'PRESENT' : morning_status === 'PRESENT'
                }
                onChange={(e) => onPresentChange(e)}
              />
            </Box>
            <Box
              style={{ border: '1px solid #ececec', boxSizing: 'border-box' }}
              pad="16px 14px 16px 10px"
            >
              <Checkbox
                size="18px"
                label="Absent"
                color={Theme.PrimaryGreen}
                checked={afternoonUse ? afternoon_status === 'ABSENT' : morning_status === 'ABSENT'}
                onChange={(e) => onAbsentChange(e)}
              />
            </Box>
            <Box
              style={{ border: '1px solid #ececec', boxSizing: 'border-box' }}
              pad="16px 14px 16px 10px"
            >
              <Checkbox
                size="18px"
                color={Theme.PrimaryGreen}
                label="Late"
                checked={attendanceConfig?.type === 'BOTH' && afternoonUse ? false : late}
                disabled={attendanceConfig?.type === 'BOTH' && afternoonUse}
                onChange={(e) => onLateChange(e)}
              />
            </Box>
          </Grid>
          {late ? (
            absenceData ? (
              <Select
                placeholder="Select lateness reason"
                options={absenceData
                  ?.filter((item) => item?.reason_type === 'LATENESS')
                  .map((item) => ({
                    label: item.name,
                    value: item.name,
                  }))}
                onChange={(e) => {
                  setAbsenceReason(e.value);
                }}
                value={
                  absenceData
                    ?.filter((item) => item?.reason_type === 'LATENESS')
                    .map((item) => ({
                      label: item.name,
                      value: item.name,
                    }))
                    .find((option) => option.value === absenceReason) || null
                }
                style={{ width: '100%' }}
              />
            ) : (
              <PrimaryTextArea
                name="lateness_comment"
                width="100%"
                height="30px"
                placeholder="Reason for lateness"
                value={absenceReason}
                onChange={(e) => setAbsenceReason(e.target.value)}
              />
            )
          ) : (isMorning && morning_status === 'ABSENT') ||
            (isAfternoon && afternoon_status === 'ABSENT') ? (
            absenceData ? (
              <Select
                placeholder="Select absence reason"
                options={absenceData
                  ?.filter((item) => item?.reason_type === 'ABSENCE')
                  .map((item) => ({
                    label: item.name,
                    value: item.name,
                  }))}
                onChange={(e) => {
                  setAbsenceReason(e.value);
                }}
                value={
                  absenceData
                    ?.filter((item) => item?.reason_type === 'ABSENCE')
                    .map((item) => ({
                      label: item.name,
                      value: item.name,
                    }))
                    .find((option) => option.value === absenceReason) || null
                }
                style={{ width: '100%' }}
              />
            ) : (
              <PrimaryTextArea
                name="absence_comment"
                width="100%"
                height="30px"
                placeholder="Reason for absence"
                value={absenceReason}
                onChange={(e) => setAbsenceReason(e.target.value)}
              />
            )
          ) : null}
        </Box>
      ) : (
        <tr>
          <td key="student" data-label="student">
            <Box display="inline-flex" style={{ alignItems: 'center' }}>
              <Avatar src={item?.profile_pic} name={item?.name} size="30px" round />
              <Box style={{ marginLeft: '10px' }}>
                <Text block>{item?.name}</Text>
                <Text size="10px" color={Theme.PrimaryColor}>
                  {item?.studentId}
                </Text>
              </Box>
            </Box>
          </td>
          {isMorning && (
            <>
              <td key="action" data-label="morning">
                <Checkbox
                  size="20px"
                  color={Theme.PrimaryGreen}
                  checked={morning_status === 'PRESENT'}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setMorning('PRESENT');
                      setLate(false);
                    } else {
                      setMorning('ABSENT');
                    }
                  }}
                />
              </td>
              <td key="action" data-label="late">
                <Checkbox
                  size="20px"
                  color={Theme.PrimaryGreen}
                  checked={late}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setLate(true);
                      setMorning('PRESENT');
                    } else {
                      setLate(false);
                    }
                  }}
                />
              </td>
              <td key="action" data-label="absent">
                <Checkbox
                  size="20px"
                  color={Theme.PrimaryGreen}
                  checked={morning_status === 'ABSENT'}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setMorning('ABSENT');
                      setLate(false);
                    }
                  }}
                />
              </td>
            </>
          )}

          {isAfternoon && (
            <>
              <td key="action" data-label="morning">
                <Checkbox
                  size="20px"
                  color={Theme.PrimaryGreen}
                  checked={afternoon_status === 'PRESENT'}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setAfternoon('PRESENT');
                      setLate(false);
                    } else {
                      setAfternoon('ABSENT');
                    }
                  }}
                />
              </td>
              <td key="action" data-label="late">
                <Checkbox
                  size="20px"
                  color={Theme.PrimaryGreen}
                  checked={attendanceConfig?.type === 'BOTH' ? false : late}
                  disabled={attendanceConfig?.type === 'BOTH'}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setAfternoon('PRESENT');
                      setLate(true);
                    } else {
                      setLate(false);
                    }
                  }}
                />
              </td>
              <td key="action" data-label="absent">
                <Checkbox
                  size="20px"
                  color={Theme.PrimaryGreen}
                  checked={afternoon_status === 'ABSENT'}
                  disabled={!afternoonUse}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setAfternoon('ABSENT');
                      setLate(false);
                    }
                  }}
                />
              </td>
            </>
          )}
          <td key="reason" data-label="reason">
            {late ? (
              absenceData ? (
                <Select
                  placeholder="Select lateness reason"
                  options={absenceData
                    ?.filter((item) => item?.reason_type === 'LATENESS')
                    .map((item) => ({
                      label: item.name,
                      value: item.name,
                    }))}
                  onChange={(e) => {
                    setAbsenceReason(e.value);
                  }}
                  value={
                    absenceData
                      ?.filter((item) => item?.reason_type === 'LATENESS')
                      .map((item) => ({
                        label: item.name,
                        value: item.name,
                      }))
                      .find((option) => option.value === absenceReason) || null
                  }
                />
              ) : (
                <PrimaryTextArea
                  name="lateness_comment"
                  width="100%"
                  height="30px"
                  placeholder="Reason for lateness"
                  value={absenceReason}
                  onChange={(e) => setAbsenceReason(e.target.value)}
                />
              )
            ) : (isMorning && morning_status === 'ABSENT') ||
              (isAfternoon && afternoon_status === 'ABSENT') ? (
              absenceData ? (
                <Select
                  placeholder="Select absence reason"
                  options={absenceData
                    ?.filter((item) => item?.reason_type === 'ABSENCE')
                    .map((item) => ({
                      label: item.name,
                      value: item.name,
                    }))}
                  onChange={(e) => {
                    setAbsenceReason(e.value);
                  }}
                  value={
                    absenceData
                      ?.filter((item) => item?.reason_type === 'ABSENCE')
                      .map((item) => ({
                        label: item.name,
                        value: item.name,
                      }))
                      .find((option) => option.value === absenceReason) || null
                  }
                />
              ) : (
                <PrimaryTextArea
                  name="absence_comment"
                  width="100%"
                  height="30px"
                  placeholder="Reason for absence"
                  value={absenceReason}
                  onChange={(e) => setAbsenceReason(e.target.value)}
                />
              )
            ) : null}
          </td>
        </tr>
      )}
    </>
  );
};

export default AttendanceForm;
