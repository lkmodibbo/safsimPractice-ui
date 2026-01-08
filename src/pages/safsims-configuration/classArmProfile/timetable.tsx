import { Accordion, Box, Grid, Loader, Spacer, Text } from '@flexisaf/flexibull2';
import GreyCalendar from 'assets/gery-calendar.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { EventBat, MiniEventBat, Timetable } from 'components/Timetable';
import { Theme } from 'config/theme';
import moment from 'moment';
import qs from 'query-string';
import { useEffect, useState } from 'react';
import Media from 'react-media';
import {
  calculateMinuteDifference,
  getCSSValue,
  getTimePeriod,
  stringToHslColor,
  TIMETABLE_DAYS,
  TIMETABLE_TIME,
} from 'utils/utils';
import useTimeTables from './../../timetable/hooks/useTimeTables';
import ScheduleDetails from './../../timetable/modal/scheduleDetail';

const TimeTable = () => {
  const { level, arm } = qs.parse(location.search);

  const [showDetails, setShowDetails] = useState(false);
  const [editData, setEditData] = useState(null);

  const { fetchTimeTablesAdmin, loading, timetables } = useTimeTables();

  useEffect(() => {
    fetchTimeTablesAdmin({ armId: arm, classLevelId: level });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function groupDataByDay(data) {
    const groupedData = {};

    // Initialize all days with an empty array
    const daysOfWeek = [
      'MONDAY',
      'TUESDAY',
      'WEDNESDAY',
      'THURSDAY',
      'FRIDAY',
      'SATURDAY',
      'SUNDAY',
    ];
    daysOfWeek.forEach((day) => {
      groupedData[day] = {};
    });

    data?.forEach((entry) => {
      const dayOfWeek = entry.day_of_week;
      const startTime = entry.start_time.split(':')[0]; // Extract hours
      if (!groupedData[dayOfWeek][startTime]) {
        groupedData[dayOfWeek][startTime] = [];
      }
      groupedData[dayOfWeek][startTime].push(entry);
    });

    return groupedData;
  }

  const groupedByDay = groupDataByDay(timetables);

  const renderCard = (day, time) => {
    const events = groupedByDay[day][time] ? groupedByDay[day][time] : [];

    return events.map((event) => {
      const start_time = moment(`1970-01-01T${event?.start_time}`).format('hh:mm:ss');
      const end_time = moment(`1970-01-01T${event?.end_time}`).format('hh:mm:ss');
      return (
        <EventBat
          key={event.id}
          leftMargin={getCSSValue(Number(event?.start_time.split(':')[1]))}
          eventWidth={getCSSValue(calculateMinuteDifference(event?.start_time, event?.end_time))}
          bgColor={stringToHslColor(event?.subject?.subject_name, 50, 30)}
          onClick={() => {
            setShowDetails(!showDetails);
            setEditData(event);
          }}
          break={event?.break_period ? true : false}
        >
          <Text
            block
            size={Theme.Small}
            color={event?.break_period ? Theme.PrimaryFontColor : Theme.PrimaryWhite}
            uppercase
            style={{ fontWeight: '600', letterSpacing: '.5px' }}
          >
            {event?.break_period ? 'Break Period' : event?.subject?.short_name}
          </Text>
          <Spacer space={3} />
          {/* <Text size="10px" block color={Theme.PrimaryFade} style={{ fontWeight: '300' }}>
            {event?.break_period
              ? 'All Classes'
              : `${event?.class_level?.name} ${event?.arm?.name}`}
          </Text>
          <Spacer space={3} /> */}
          <Text
            size="10px"
            block
            color={event?.break_period ? Theme.PrimaryFontColor : Theme.PrimaryFade}
            style={{ fontWeight: '300' }}
          >
            {`${start_time.split(':')[0]}:${start_time.split(':')[1]}${getTimePeriod(
              event?.start_time,
            )} - ${end_time.split(':')[0]}:${end_time.split(':')[1]}${getTimePeriod(
              event?.end_time,
            )}`}
          </Text>
        </EventBat>
      );
    });
  };

  return (
    <Box>
      <Grid default="auto max-content" alignItems="flex-end">
        <Box>
          <Text block size="14px" style={{ fontWeight: '500' }}>
            {' '}
            Your class weekly scheduled timetable{' '}
          </Text>
          <Spacer space={5} />
          <Text size={Theme.Paragraph}>
            This is a rundown display of all your class and subject with the approved time slot.
          </Text>
        </Box>
      </Grid>

      <Spacer space={30} />
      {loading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <>
          <Media query="(max-width: 480px)">
            {(matches) => {
              return matches ? (
                <Accordion
                  gap="10px"
                  elevate="low"
                  headerBg={Theme.PrimaryBackground}
                  contentBg={Theme.PrimaryWhite}
                  activeColor={Theme.PrimaryFontColor}
                >
                  {Object.keys(groupedByDay).map((day, index) => {
                    return (
                      <div
                        // @ts-ignore
                        label={day}
                      >
                        <Box display="flex" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
                          {Object.entries(groupedByDay[day] ?? {})?.map(([key, value]) => {
                            const event = (value && value[0]) ?? {};
                            const start_time = moment(`1970-01-01T${event?.start_time}`).format(
                              'hh:mm:ss',
                            );
                            const end_time = moment(`1970-01-01T${event?.end_time}`).format(
                              'hh:mm:ss',
                            );

                            if (!event) {
                              return null;
                            }

                            return (
                              <MiniEventBat
                                bgColor={stringToHslColor(event?.subject?.subject_name, 50, 30)}
                                break={event?.break_period ? true : false}
                                startTime="8:10"
                                endTime="9:50"
                                onClick={() => {
                                  setShowDetails(!showDetails);
                                  setEditData(event);
                                }}
                              >
                                <Text
                                  block
                                  size={Theme.Small}
                                  color={
                                    event?.break_period
                                      ? Theme.PrimaryFontColor
                                      : Theme.PrimaryWhite
                                  }
                                  uppercase
                                  style={{ fontWeight: '600', letterSpacing: '.5px' }}
                                >
                                  {event?.break_period
                                    ? 'Break Period'
                                    : event?.subject?.subject_name}
                                </Text>
                                <Spacer space={3} />
                                <Text
                                  size={Theme.Paragraph}
                                  block
                                  color={
                                    event?.break_period ? Theme.PrimaryFontColor : Theme.PrimaryFade
                                  }
                                  style={{ fontWeight: '300' }}
                                >
                                  {event?.class_level?.name} {event?.arm?.name}
                                </Text>
                                <Spacer space={3} />
                                <Text
                                  size={Theme.Paragraph}
                                  block
                                  color={
                                    event?.break_period ? Theme.PrimaryFontColor : Theme.PrimaryFade
                                  }
                                  style={{ fontWeight: '300' }}
                                >
                                  {`${start_time.split(':')[0]}:${
                                    start_time.split(':')[1]
                                  }${getTimePeriod(start_time)} - ${end_time.split(':')[0]}:${
                                    end_time.split(':')[1]
                                  }${getTimePeriod(end_time)}`}
                                </Text>
                              </MiniEventBat>
                            );
                          })}
                        </Box>
                      </div>
                    );
                  })}
                </Accordion>
              ) : (
                <>
                  <Box
                    round="high"
                    background={Theme.PrimaryWhite}
                    style={{
                      border: `1px solid ${Theme.PrimaryBorderColor}`,
                      position: 'relative',
                    }}
                  >
                    <Timetable>
                      <div className="time-intvals">
                        <div>Days</div>
                        {TIMETABLE_TIME?.map((time, time_index) => (
                          <div key={time_index}>
                            {time?.time} {Number(time.hour) > 12 ? 'PM' : 'AM'}
                          </div>
                        ))}
                      </div>

                      {TIMETABLE_DAYS?.map((day, day_index) => (
                        <div className="week-day" key={day_index}>
                          <div className="day">{day}</div>
                          {TIMETABLE_TIME?.map((time, time_index) => (
                            <div
                              className="time-slot"
                              data-time={time?.time}
                              key={`${day_index}-${time_index}`}
                            >
                              {renderCard(day, time?.hour)}
                            </div>
                          ))}
                        </div>
                      ))}
                    </Timetable>

                    {/* This is the empty state for the timetable */}
                    {timetables?.length ? null : (
                      <Box
                        align="center"
                        width="100%"
                        pad="30px"
                        style={{
                          position: 'absolute',
                          background:
                            'radial-gradient(rgba(255, 255, 255, 1), rgba(255, 255, 255, 0.2))',
                          top: 10,
                        }}
                      >
                        <CustomEmptyState
                          image={GreyCalendar}
                          title="No Schedule Found"
                          info="There are no subjects has been allocated a time slot for this class, if you think it is an error contact your admin."
                        />
                      </Box>
                    )}
                  </Box>
                </>
              );
            }}
          </Media>

          {showDetails && (
            <ScheduleDetails
              open={showDetails}
              editData={editData}
              formTeacher={true}
              openEdit={() => {}}
              openDelete={() => {}}
              close={() => {
                setShowDetails(!showDetails);
                setEditData(null);
              }}
            />
          )}
        </>
      )}
    </Box>
  );
};

export default TimeTable;
