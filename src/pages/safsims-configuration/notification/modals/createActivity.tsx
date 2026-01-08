import {
  Box,
  Button,
  CardSelector,
  Checkbox,
  Datepicker,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Select,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import EventIcon from 'assets/event-icon.svg';
import HolidayIcon from 'assets/holiday-icon.svg';
import TimeInput from 'components/TimeInput';
import { Theme } from 'config/theme';
import moment from 'moment';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { handleActivityData } from 'redux/configuration/actions';
import { selectClassLevelsList, selectCurrentTerm } from 'redux/configuration/selector';
import useCreateActivity from '../hooks/useActivityPost';
import useActivityPut from '../hooks/useActivityPut';

export enum EventType {
  HOLIDAY = 'HOLIDAY',
  ACTIVITY = 'ACTIVITY',
}

const CreateActivity = ({
  open,
  close,
  form,
  currentTerm,
  editEvent,
  activityData,
  fetchActivities,
  setEditEvent,
}) => {
  const termStartDate = moment(currentTerm?.value?.start_date);
  const termEndDate = moment(currentTerm?.value?.end_date);

  const [allDay, setAllDay] = useState(false);
  const [startDate, setStartDate] = useState<any>('');
  const [endDate, setEndDate] = useState<any>('');
  const [dateData, setDateData] = useState<any>([termStartDate.toDate(), '']);
  const [classLevelIds, setClassLevelIds] = useState<any[]>([]);
  const [activityType, setActivityType] = useState('');

  const classLevelsList = useSelector(selectClassLevelsList);
  const termId = useSelector(selectCurrentTerm);

  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const handleDate = (val) => {
    if (!val || !val[0] || !val[1]) return;

    const start = moment(val[0]);
    const end = moment(val[1]);

    const isValidStartDate = start.isSameOrAfter(termStartDate, 'day');
    const isValidEndDate = end.isSameOrBefore(termEndDate, 'day');

    if (isValidStartDate && isValidEndDate) {
      setDateData(val);
      setStartDate(start);
      setEndDate(end);
    } else {
      try {
        Notify('Date must be within the current term date range', { status: 'error' });
      } catch (e) {
        console.error('Notify failed:', e);
      }
    }
  };

  const dispatch = useDispatch();

  const onClose = () => {
    close();
    resetFields();
    setActivityType('');
    setEditEvent(false);
    dispatch(handleActivityData({}));
    setDateData('');
    setAllDay(false);
    setClassLevelIds([]);
    setAllLevels(false);
  };

  const allClassLevelsIds = classLevelsList?.map((level) => level?.id);

  const [allLevels, setAllLevels] = useState(false);

  const { isLoading, createActivity } = useCreateActivity();
  const { updateActivity } = useActivityPut();

  useEffect(() => {
    if (editEvent && activityData) {
      setActivityType(activityData?.event_type);
      setDateData([moment(activityData?.start_date), moment(activityData?.end_date)]);
      setStartDate(moment(activityData?.start_date));
      setEndDate(moment(activityData?.end_date));
      setAllDay(activityData?.all_day);
      setClassLevelIds(activityData?.class_levels);
      setAllLevels(activityData?.class_levels?.length === allClassLevelsIds?.length ? true : false);
    }
  }, [editEvent, activityData, allClassLevelsIds?.length, resetFields]);

  const handleCreateActivity = () => {
    validateFields((err, values) => {
      if (!err) {
        if (!activityType) {
          Notify('Please select an activity type', { status: 'error' });
          return;
        }

        const start_date = moment(startDate).startOf('day').set('hour', 12).toISOString();
        const end_date = moment(endDate).endOf('day').toISOString();
        const data = {
          name: values?.name,
          description: values?.description,
          start_date: start_date,
          end_date: end_date,
          class_level_ids: allLevels
            ? allClassLevelsIds
            : values?.classes?.map((level) => level?.value),
          all_day: allDay,
          event_type: activityType,
          term_id: termId,
        };
        if (editEvent) {
          const editData = {
            ...activityData,
            ...data,
          };
          updateActivity({
            id: activityData?.id,
            payload: editData,
            callback: () => {
              fetchActivities();
              onClose();
            },
          });
        } else {
          createActivity(data, () => {
            fetchActivities();
            onClose();
          });
        }
      }
    });
  };

  let errors;

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="500px">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="30px" background="#FFF">
          <Box>
            <Text bold size="20px">
              {editEvent ? 'Edit Activity' : 'Add Activity'}
            </Text>
          </Box>
          <Box margin="40px 0 0">
            <Text uppercase block bold size="10px">
              {' '}
              Activity Type{' '}
            </Text>
            <CardSelector
              name="select"
              value="holiday"
              view="icon"
              label="Holiday"
              iconSize="60px"
              size="140px"
              checked={activityType === EventType.HOLIDAY}
              onChange={(e) => {
                if (e.target.checked) {
                  setActivityType(EventType.HOLIDAY);
                }
              }}
              icon={<img src={HolidayIcon} />}
            />
            <CardSelector
              name="select"
              value="event"
              view="icon"
              label="Event"
              iconSize="60px"
              size="140px"
              checked={activityType === EventType.ACTIVITY}
              onChange={(e) => {
                if (e.target.checked) {
                  setActivityType(EventType.ACTIVITY);
                }
              }}
              icon={<img src={EventIcon} />}
            />
          </Box>
          <Box margin="40px 0">
            <Input
              placeholder="e.g Final year examination for ss2"
              required
              label={
                <Text uppercase block bold size="10px">
                  {' '}
                  Name{' '}
                </Text>
              }
              style={{ width: '100%' }}
              error={(errors = getFieldError('name') ? 'Event name is required' : null)}
              {...getFieldProps('name', {
                initialValue: activityData.name || '',
                rules: [{ required: true }],
              })}
            />
          </Box>
          <Box margin="40px 0 0">
            <TextArea
              placeholder="Description"
              name="Description"
              label={
                <Text uppercase block bold size="10px">
                  {' '}
                  Description{' '}
                </Text>
              }
              height="80px"
              style={{ width: '100%' }}
              {...getFieldProps('description', {
                initialValue: activityData.description || '',
              })}
            />
          </Box>
          <Box margin="40px 0 0">
            <Datepicker
              range
              block
              label={<Text size="10px">Start date / End date</Text>}
              style={{ width: '100%' }}
              onChange={(val) => handleDate(val)}
              value={dateData}
              minDate={termStartDate.toDate()}
              maxDate={termEndDate.toDate()}
            />
            <Checkbox
              label="All day"
              elevate="high"
              spaceLeft="-8px"
              lineColor={Theme.PrimaryBorderColor}
              thickness="1.5px"
              checked={allDay}
              onClick={() => setAllDay(!allDay)}
            />
          </Box>
          {!allDay && (
            <Box margin="20px 0 0">
              <Grid default="max-content max-content max-content">
                <TimeInput
                  label="start time"
                  date={startDate}
                  onChange={(e) => setStartDate(e.toDate())}
                  {...getFieldProps('start_date', {
                    initialValue: activityData.start_date || '',
                  })}
                />
                <Box width="30px" />
                <TimeInput
                  label="End time"
                  date={endDate}
                  onChange={(e) => setEndDate(e.toDate())}
                  {...getFieldProps('end_date', {
                    initialValue: activityData.end_date || '',
                  })}
                />
              </Grid>
            </Box>
          )}
          <Box style={{ paddingTop: '20px' }}>
            <Checkbox
              label="All Classes"
              elevate="high"
              spaceLeft="-8px"
              lineColor={Theme.PrimaryBorderColor}
              thickness="1.5px"
              checked={allLevels}
              onClick={() => setAllLevels(!allLevels)}
            />
          </Box>
          <Box margin="40px 0 0" display="flex">
            {!allLevels && (
              <Select
                placeholder="Select class"
                label={<Text size="10px"> Assign Class </Text>}
                isMulti
                block
                onChange={(e) => setClassLevelIds(e)}
                style={{ width: '100%' }}
                options={classLevelsList?.map((item) => {
                  return {
                    label: item?.short_name,
                    value: item?.id,
                  };
                })}
                {...getFieldProps('classes', {
                  initialValue:
                    activityData?.class_levels?.map((item) => {
                      return {
                        label: item?.short_name,
                        value: item?.class_level_id,
                      };
                    }) || [],
                })}
              />
            )}
          </Box>
        </Box>
        <ModalFooter>
          <Box align="right" pad="30px">
            <Button
              pale
              spaceRight
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              onClick={onClose}
            >
              {' '}
              Cancel{' '}
            </Button>
            <Button progress={isLoading} onClick={() => handleCreateActivity()}>
              {' '}
              {editEvent ? 'Edit Activity' : 'Create Activity'}{' '}
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(CreateActivity);
