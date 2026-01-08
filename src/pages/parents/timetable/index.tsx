import { Accordion, Box, Loader, PageTitle, Spacer, Text } from '@flexisaf/flexibull2';
import EmptyState from 'assets/academics.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import moment from 'moment';
import { useEffect, useState } from 'react';
import Media from 'react-media';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from 'redux/users/selectors';
import styled, { css } from 'styled-components';
import { capitalizeString, getTimePeriod, nameOrder, stringToHslColor } from 'utils/utils';
import useTimeTables from '../../timetable/hooks/useTimeTables';
import { CandidateBubble } from '../styles';

const EventBat = styled.span`
  padding: 10px;
  background-color: ${(props) => props.bgColor};
  width: ${(props) => props.eventWidth}%;
  /* min-height: 50px; */
  height: auto;
  cursor: pointer;
  margin-left: ${(props) => props.leftMargin}%;
  margin-right: 2px;
  z-index: 1;
  border-radius: ${Theme.PrimaryRadius};
  ${(props) =>
    props.break &&
    css`
      color: ${Theme.PrimaryFontColor};
      background: repeating-linear-gradient(
        45deg,
        #ececec,
        #ececec 10px,
        #f2f2f2 10px,
        #f2f2f2 20px
      );
    `}
`;

const ChildTimeTable = () => {
  const currentUser = useSelector(selectCurrentUser);

  const students =
    currentUser?.linked_students?.map((item) => {
      return {
        name: nameOrder({ data: item.student }),
        id: item.student?.id,
        student_id: item.student?.student_id,
        photo: item.student?.profile_pic,
        firstName: item.student?.first_name,
        class_level_name: item.student?.class_level_name,
        arm_name: item.student?.arm_name,
        class_level_id: item.student?.class_level_id,
        early_years: item?.student?.early_years,
      };
    }) || [];

  const [student, setStudent] = useState(students?.[0]);

  const { fetchTimeTablesStudent, loading, timetables } = useTimeTables();

  useEffect(() => {
    if (student?.id) {
      fetchTimeTablesStudent({
        studentId: student?.id,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student?.id]);

  const groupDataByDay = (data) => {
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
      groupedData[day] = [];
    });

    data.forEach((entry) => {
      const dayOfWeek = entry.day_of_week;
      groupedData[dayOfWeek].push(entry);
    });

    return groupedData;
  };

  const groupedByDay = groupDataByDay(timetables);

  Object.keys(groupedByDay).forEach((day) => {
    groupedByDay[day].sort((a, b) => {
      const startTimeA = a.start_time;
      const startTimeB = b.start_time;

      const hourA = parseInt(startTimeA.split(':')[0], 10);
      const hourB = parseInt(startTimeB.split(':')[0], 10);

      return hourA - hourB;
    });
  });

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}> Time table </Text>
      </PageTitle>
      <Media query="(max-width: 480px)">
        {(matches) => {
          return matches ? (
            <>
              {students.map((elem) => {
                return (
                  <CandidateBubble
                    key={elem.id}
                    src={elem.photo}
                    label={elem.name}
                    size={30}
                    onClick={() => setStudent(elem)}
                    active={student?.id === elem.id}
                    style={{ margin: '15px 0 0 0' }}
                  />
                );
              })}
            </>
          ) : (
            <>
              {students.map((elem) => {
                return (
                  <CandidateBubble
                    key={elem.id}
                    src={elem.photo}
                    label={elem.name}
                    size={50}
                    onClick={() => setStudent(elem)}
                    active={student?.id === elem.id}
                  />
                );
              })}
            </>
          );
        }}
      </Media>

      <Box margin="40px 0 0">
        {
          // <Grid default=" max-content max-content">
          //   <Select
          //     value={sessionValue}
          //     options={Object.keys(groupedTermsBySessions).map((item) => ({
          //       label: item,
          //       value: groupedTermsBySessions[item],
          //     }))}
          //     onChange={(e) => {
          //       setSessionValue(e);
          //       setSelectedTerm(null);
          //       setSelectTermOptions(e.value);
          //     }}
          //     label={<Text size={Theme.Paragraph}> Session </Text>}
          //   />
          //   <Select
          //     value={selectedTerm}
          //     options={selectTermOptions?.map((item) => ({
          //       label: item?.school_term_definition?.name,
          //       value: item,
          //     }))}
          //     onChange={(e) => {
          //       setSelectedTerm(e);
          //     }}
          //     label={<Text size={Theme.Paragraph}> Term </Text>}
          //   />
          // </Grid>
        }

        <Box margin="30px 0 0">
          <Text block size="14px">
            Weekly Timetable for{' '}
            <b>
              {student?.class_level_name} {student?.arm_name}
            </b>
          </Text>
          <Spacer space={5} />
          <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
            {' '}
            This is a rundown display of all {student?.name} class and subject with the approved
            time slot.{' '}
          </Text>
          <Spacer space={30} />
          {loading ? (
            <Box pad="150px 0">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          ) : (
            <>
              {timetables?.length ? (
                <Accordion
                  gap="10px"
                  elevate="low"
                  headerBg={Theme.PrimaryBackground}
                  contentBg={Theme.PrimaryWhite}
                  activeColor={Theme.PrimaryFontColor}
                >
                  {Object.keys(groupedByDay).map((day) => (
                    <div
                      // @ts-ignore
                      label={capitalizeString(day)}
                    >
                      <Box display="flex" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
                        {groupedByDay[day].map((event) => {
                          const start_time = moment(`1970-01-01T${event?.start_time}`).format(
                            'hh:mm:ss',
                          );
                          const end_time = moment(`1970-01-01T${event?.end_time}`).format(
                            'hh:mm:ss',
                          );
                          return (
                            <EventBat
                              bgColor={stringToHslColor(event?.subject?.subject_name, 50, 30)}
                              break={event?.break_period ? true : false}
                              startTime="8:10"
                              endTime="9:50"
                            >
                              <Text
                                block
                                size={Theme.Small}
                                color={
                                  event?.break_period ? Theme.PrimaryFontColor : Theme.PrimaryWhite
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
                                }${getTimePeriod(event?.start_time)} - ${end_time.split(':')[0]}:${
                                  end_time.split(':')[1]
                                }${getTimePeriod(event?.end_time)}`}
                              </Text>
                            </EventBat>
                          );
                        })}
                      </Box>
                    </div>
                  ))}
                </Accordion>
              ) : (
                <CustomEmptyState image={EmptyState} title="There are currently no records." />
              )}
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default ChildTimeTable;
