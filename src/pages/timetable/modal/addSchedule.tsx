/* eslint-disable */
import {
  Box,
  Button,
  Checkbox,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Spacer,
  Switch,
  Text,
} from '@flexisaf/flexibull2';
import TimeInput from 'components/TimeInput';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { selectCurrentUser } from 'redux/users/selectors';
import { nameOrder } from 'utils/utils';

const AddSchedule = ({
  open,
  close,
  level,
  subjects,
  form,
  buttonLoading,
  createTimeTable,
  editTimeTable,
  editData,
  refresh,
  isAdmin,
}) => {
  const [doublePeriod, setDoublePeriod] = useState(false);
  const [doubleStartTime, setDoubleStartTime] = useState('1970-01-01T08:00');
  const [rerender, setRerender] = useState(false);
  const [subject_teachers, setSubjectTeachers] = useState<any[]>(
    editData
      ? subjects?.filter((subject) => subject?.id === editData?.subject?.id)[0]?.subject_teachers
      : [],
  );

  const [breakPeriod, setBreakPeriod] = useState(editData ? editData?.break_period : false);
  const [days, setDays] = useState<string[]>(editData ? [editData?.day_of_week] : []);

  const currentTerm = useSelector(selectCurrentTerm);
  const user = useSelector(selectCurrentUser);

  const { getFieldError, getFieldProps, validateFields, getFieldValue, setFieldsValue } = form;

  const handleSubmit = () => {
    validateFields((err, values) => {
      if (!err) {
        const schedule = [
          {
            arm_id: !breakPeriod ? level.armId : undefined,
            class_level_id: level.classLevelId,
            [editData ? 'day_of_week' : 'days_of_the_week']: editData ? days[0] : days,
            end_time: values.stop_time.format('HH:mm'),
            is_break_period: breakPeriod,
            start_time: values.start_time.format('HH:mm'),
            subject_id: values?.subject?.value,
            teacher_id: !isAdmin && !breakPeriod ? user?.id : values?.subject_teacher?.value,
          },
        ];

        if (doublePeriod) {
          schedule.push({
            arm_id: !breakPeriod ? level.armId : undefined,
            class_level_id: level.classLevelId,
            days_of_the_week: days,
            end_time: values.stop_time_double.format('HH:mm'),
            is_break_period: breakPeriod,
            start_time: values.start_time_double.format('HH:mm'),
            subject_id: values?.subject?.value,
            teacher_id: !isAdmin && !breakPeriod ? user?.id : values?.subject_teacher?.value,
          });
        }

        if (editData) {
          schedule[0]['period_id'] = editData?.id;

          editTimeTable(
            {
              periods_to_add: [],
              periods_to_delete: [],
              periods_to_update: schedule,
              term_id: currentTerm,
            },
            () => {
              close();
              refresh();
            },
          );
        } else {
          createTimeTable({ term_id: currentTerm, schedule }, () => {
            close();
            refresh();
          });
        }
      }
    });
  };

  const handleDays = (e, day) => {
    e.stopPropagation();

    if (e.target.checked) {
      if (editData) {
        setDays([day]);
      } else {
        days.push(day);

        setDays(days);
      }

      setRerender(!rerender);
    } else {
      const filterdDays = days.filter((item) => {
        return item !== day;
      });
      setDays(filterdDays);
      setRerender(!rerender);
    }
  };

  const handleSelect = (values) => {
    const filteredSubjects = subjects?.filter((subject) => subject.id === values.value);
    setSubjectTeachers(filteredSubjects[0]?.subject_teachers);
    if (getFieldValue('subject_teacher')?.value) {
      setFieldsValue({ subject_teacher: { label: '', value: '' } });
    }
  };

  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="34vw">
        <ModalClose onClick={close}> &times; </ModalClose>
        <Box>
          <Box pad="20px">
            {' '}
            <Text size={Theme.H6}> {editData ? 'Edit Period' : 'Add Period'} </Text>{' '}
          </Box>

          <Box pad="20px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Box>
              <Text block size="14px" style={{ fontWeight: '600' }}>
                {' '}
                Day of the week{' '}
              </Text>
              <Spacer space={5} />
              <Text size={Theme.Paragraph}> Select what day this period </Text>
            </Box>
            <Box
              display="flex"
              style={{ display: 'flex', flexWrap: 'wrap' }}
              margin="10px 0 0 -1px"
            >
              <Checkbox
                label="Monday"
                checked={days.includes('MONDAY')}
                onChange={(e) => handleDays(e, 'MONDAY')}
                elevate="high"
              />
              <Checkbox
                label="Tuesday"
                checked={days.includes('TUESDAY')}
                onChange={(e) => handleDays(e, 'TUESDAY')}
                elevate="high"
              />
              <Checkbox
                label="Wednesday"
                checked={days.includes('WEDNESDAY')}
                onChange={(e) => handleDays(e, 'WEDNESDAY')}
                elevate="high"
              />
              <Checkbox
                label="Thursday"
                checked={days.includes('THURSDAY')}
                onChange={(e) => handleDays(e, 'THURSDAY')}
                elevate="high"
              />
              <Checkbox
                label="Friday"
                checked={days.includes('FRIDAY')}
                onChange={(e) => handleDays(e, 'FRIDAY')}
                elevate="high"
              />
              <Checkbox
                label="Saturday"
                checked={days.includes('SATURDAY')}
                onChange={(e) => handleDays(e, 'SATURDAY')}
                elevate="high"
              />
              <Checkbox
                label="Sunday"
                checked={days.includes('SUNDAY')}
                onChange={(e) => handleDays(e, 'SUNDAY')}
                elevate="high"
              />
            </Box>
          </Box>

          <Box pad="20px">
            <Select
              label={<Text>Class</Text>}
              placeholder="Select Class"
              spaceTop="40px"
              style={{ width: '100%' }}
              disable
              options={[]}
              error={getFieldError('level') ? 'level is required' : null}
              {...getFieldProps('level', {
                initialValue: !breakPeriod
                  ? {
                      label: `${level?.level_name} ${level?.arm_name}`,
                      value: level?.arm_name,
                    }
                  : {
                      label: 'All classes',
                      value: level?.arm_name,
                    },
                rules: [{ required: false }],
              })}
            />
            {!breakPeriod && (
              <Select
                label={<Text>Subject</Text>}
                placeholder="Select subject"
                spaceTop="40px"
                style={{ width: '100%' }}
                options={subjects.map((subject) => {
                  return {
                    label: subject.subject_name,
                    value: subject.subject_id ? subject.subject_id : subject.id,
                  };
                })}
                error={getFieldError('subject') ? 'subject is required' : null}
                {...getFieldProps('subject', {
                  initialValue: editData
                    ? {
                        label: editData?.subject?.subject_name,
                        value: editData?.subject?.id,
                      }
                    : null,
                  onChange: (e) => (isAdmin ? handleSelect(e) : {}),
                  rules: [{ required: true }],
                })}
              />
            )}
            {!breakPeriod && isAdmin && (
              <Select
                label={<Text>Subject Teacher</Text>}
                placeholder="Select subject teacher"
                spaceTop="40px"
                style={{ width: '100%' }}
                options={subject_teachers.map((teacher) => {
                  return {
                    label: teacher?.full_name,
                    value: teacher.id,
                  };
                })}
                error={getFieldError('subject_teacher') ? 'Subject Teacher is required' : null}
                {...getFieldProps('subject_teacher', {
                  initialValue: editData
                    ? {
                        label: nameOrder({ data: editData }),
                        value: editData?.teacher?.id,
                      }
                    : null,
                  rules: [{ required: true }],
                })}
              />
            )}

            {isAdmin && (
              <Checkbox
                label="This is break period"
                checked={breakPeriod}
                spaceTop="20px"
                onChange={(e) => {
                  e.stopPropagation();
                  setBreakPeriod(!breakPeriod);
                }}
                elevate="high"
              />
            )}

            {breakPeriod && (
              <>
                <Spacer space={5} />
                <Text size="10px">
                  <b>Note:</b> Break period applies to all classes under <b>{level?.level_name}</b>{' '}
                  level.
                </Text>
              </>
            )}
          </Box>
          <Box
            pad="20px"
            margin="15px 0"
            style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}
          >
            <Box>
              <Text block size="14px" style={{ fontWeight: '600' }}>
                {' '}
                Time slot{' '}
              </Text>
              <Spacer space={5} />

              {!editData && (
                <>
                  <Text size={Theme.Paragraph}>
                    {' '}
                    Select what time this schedule will hold and if it is a double period{' '}
                  </Text>
                  <Box margin="10px 0 0">
                    <Switch
                      label="Double period class"
                      elevate="high"
                      size={18}
                      style={{ marginLeft: '-1px' }}
                      onChange={() => setDoublePeriod(!doublePeriod)}
                    />
                  </Box>
                </>
              )}
            </Box>
            <Box margin="30px 0 0">
              <Grid default="repeat(3, max-content)" alignItems="center" gap="40px">
                <TimeInput
                  label="Start time"
                  date={
                    editData?.start_time ? `1970-01-01T${editData?.start_time}` : '1970-01-01T08:00'
                  }
                  error={getFieldError('start_time') ? 'Start Time is required' : null}
                  {...getFieldProps('start_time', {
                    initialValue: '',
                    rules: [{ required: true }],
                  })}
                />
                <TimeInput
                  label="Stop time"
                  date={
                    editData?.end_time ? `1970-01-01T${editData?.end_time}` : '1970-01-01T08:00'
                  }
                  error={getFieldError('stop_time') ? 'Stop Time is required' : null}
                  {...getFieldProps('stop_time', {
                    initialValue: '',
                    onChange: (time) => setDoubleStartTime(time),
                    rules: [{ required: true }],
                  })}
                />
              </Grid>
            </Box>
            {doublePeriod && (
              <Box margin="30px 0 0">
                <Grid default="repeat(3, max-content)" alignItems="center" gap="40px">
                  <TimeInput
                    label="Start time (Double Period)"
                    date={doubleStartTime}
                    disabled
                    error={getFieldError('start_time_double') ? 'Start Time is required' : null}
                    {...getFieldProps('start_time_double', {
                      initialValue: '',
                      rules: [{ required: true }],
                    })}
                  />
                  <TimeInput
                    label="Stop time (Double Period)"
                    date="1970-01-01T08:00"
                    error={getFieldError('stop_time_double') ? 'Stop Time is required' : null}
                    {...getFieldProps('stop_time_double', {
                      initialValue: '',
                      rules: [{ required: true }],
                    })}
                  />
                </Grid>
              </Box>
            )}
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              spaceRight
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
              onClick={close}
            >
              Cancel
            </Button>
            <Button progress={buttonLoading} onClick={handleSubmit} disabled={!days.length}>
              <Text size={Theme.Paragraph}> {editData ? 'Edit Period' : 'Add Period'} </Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(AddSchedule);
