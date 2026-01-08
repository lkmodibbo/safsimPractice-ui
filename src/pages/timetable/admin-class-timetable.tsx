import {
  Accordion,
  Box,
  Button,
  Grid,
  Loader,
  PageTitle,
  Select,
  Spacer,
  Tabs,
  Text,
} from '@flexisaf/flexibull2';
import GreyCalendar from 'assets/gery-calendar.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { EventBat, MiniEventBat, Timetable } from 'components/Timetable';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import moment from 'moment';
import qs from 'query-string';
import { useEffect, useState } from 'react';
import Media from 'react-media';
import { useDispatch, useSelector } from 'react-redux';
import { selectIsLoading, selectListOfClassInformation } from 'redux/class-information/selectors';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { selectCurrentStaffSubjects } from 'redux/users/selectors';
import {
  calculateMinuteDifference,
  getCSSValue,
  getTimePeriod,
  stringToHslColor,
  TIMETABLE_DAYS,
  TIMETABLE_TIME,
} from 'utils/utils';
import useTimeTables from './hooks/useTimeTables';
import AddSchedule from './modal/addSchedule';
import DeleteScheduleModal from './modal/deleteScheduleModal';
import ScheduleDetails from './modal/scheduleDetail';

interface DataItem {
  id: string;
  name: string;
  short_name: string;
  active_status: string;
  date_created: string;
  last_modified: string;
  deleted: boolean;
  early_years: boolean | null;
  class_level_signature: any;
  class_order: number;
  student_count: number;
  class_level_head_teacher: any;
  arms: any;
  assessments: any[];
  score_entry_timeframes: any[];
}

const AdminClassTimetable = () => {
  const [addSchedule, setAddSchedule] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState({
    label: 'All Subjects',
    value: undefined,
  });

  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
  } = useGroupTermsBySessions({});

  const {
    createTimeTable,
    editTimeTable,
    buttonLoading,
    fetchTimeTablesAdmin,
    adminSubjectList,
    fetchTimeTables,
    fetchClassSubjects,
    loading,
    timetables,
  } = useTimeTables();

  const { levelId } = qs.parse(location.search);

  const dispatch = useDispatch();
  const currentTerm = useSelector(selectCurrentTerm);
  const isLoading = useSelector(selectIsLoading);
  const listOfClassInformation = useSelector(selectListOfClassInformation);
  const currentStaffSubjects = useSelector(selectCurrentStaffSubjects);
  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);

  const unfiltered = listOfClassInformation.length
    ? listOfClassInformation.map((item) => {
        return {
          termId: item?.term?.term_id,
          sessionId: item?.term?.session?.id,
          armId: item?.arm?.id,
          classLevelId: item?.class_level?.id,
          arm_name: item?.arm?.name === '.' ? '' : item?.arm?.name,
          level_name: item?.class_level?.name,
          level_short_name: item?.class_level?.short_name,
          levelOrder: item?.class_level?.class_order,
        };
      })
    : [];

  const currentCLasss = currentStaffSubjects.filter(
    (x) => x?.class_information?.class_level?.id === levelId,
  );

  const classInfo =
    superAdmin || schoolAdmin
      ? unfiltered.filter((x) => levelId === x?.classLevelId)
      : unfiltered?.filter((x) => {
          return currentCLasss?.find(
            (y) =>
              y?.class_information?.arm?.id === x?.armId &&
              y?.class_information?.class_level?.id === x.classLevelId,
          );
        });

  const [selectedClass, setSeletedClass] = useState(classInfo[0]);

  const subjectsList =
    superAdmin || schoolAdmin
      ? adminSubjectList
      : currentStaffSubjects.filter(
          (y) =>
            y?.class_information?.arm?.id === selectedClass?.armId &&
            y?.class_information?.class_level?.id === selectedClass.classLevelId,
        );

  useEffect(() => {
    if (selectedClass?.armId && selectedClass?.classLevelId && selectedTerm?.value?.term_id) {
      if (superAdmin || schoolAdmin) {
        fetchClassSubjects({ ...selectedClass, currentTerm: selectedTerm?.value?.term_id });
        fetchTimeTablesAdmin({
          ...selectedClass,
          currentTerm: selectedTerm?.value?.term_id,
          subjectId: selectedSubject?.value,
        });
      } else {
        fetchTimeTables({ ...selectedClass, currentTerm: selectedTerm?.value?.term_id });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClass, selectedTerm, selectedSubject]);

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

    data.forEach((entry) => {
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
          <Text
            size="10px"
            block
            color={event?.break_period ? Theme.PrimaryFontColor : Theme.PrimaryFade}
            style={{ fontWeight: '300' }}
          >
            {event?.break_period
              ? 'All Classes'
              : `${event?.class_level?.name} ${event?.arm?.name}`}
          </Text>
          <Spacer space={3} />
          <Text
            size="9px"
            block
            color={event?.break_period ? Theme.PrimaryFontColor : Theme.PrimaryFade}
            style={{ fontWeight: '300', letterSpacing: '2%' }}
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
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}>Class Time Table</Text>
      </PageTitle>
      <BreadCrumbs
        links={[{ path: `/time-table`, text: 'Time table' }]}
        last={classInfo[0]?.level_name}
      />

      <Box margin="40px 0 0">
        <Tabs
          mode="segmented"
          highlightColor={Theme.PrimaryColor}
          color={Theme.PrimaryColor}
          labelColor={Theme.PrimaryColor}
          padContent="10px 0"
        >
          {classInfo.map((info) => {
            return (
              <div
                key={info?.armId}
                // @ts-ignore
                label={`${info?.level_name} ${info?.arm_name}`}
                tabClick={() => setSeletedClass(info)}
                persist={false}
              >
                <Spacer space={40} />
                <Grid default="repeat(3, max-content) auto max-content" alignItems="flex-end">
                  <Select
                    value={sessionValue}
                    options={Object.keys(groupedTermsBySessions).map((item) => ({
                      label: item,
                      value: groupedTermsBySessions[item],
                    }))}
                    spaceTop
                    onChange={(e) => {
                      setSessionValue(e);
                      setSelectedTerm(null);
                      setSelectTermOptions(e.value);
                    }}
                    label={<Text size={Theme.Paragraph}> Session </Text>}
                  />
                  <Select
                    value={selectedTerm}
                    options={selectTermOptions?.map((item) => ({
                      label: item?.school_term_definition?.name,
                      value: item,
                    }))}
                    onChange={(e) => {
                      setSelectedTerm(e);
                    }}
                    label={<Text size={Theme.Paragraph}> Term </Text>}
                  />
                  {superAdmin || schoolAdmin ? (
                    <Select
                      options={[
                        { label: 'All Subjects', value: undefined },
                        ...subjectsList.map((subject) => {
                          return {
                            label: subject.subject_name,
                            value: subject.subject_id ? subject.subject_id : subject.id,
                          };
                        }),
                      ]}
                      onChange={(e) => {
                        setSelectedSubject(e);
                      }}
                      value={selectedSubject}
                      placeholder="select subject"
                      label="Subject"
                      spaceTop
                    />
                  ) : (
                    <div />
                  )}

                  <div />
                  <Button onClick={() => setAddSchedule(!addSchedule)}> Add Period </Button>
                </Grid>
                <Spacer space={20} />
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
                                  <Box
                                    display="flex"
                                    style={{ flexWrap: 'wrap', alignItems: 'center' }}
                                  >
                                    {Object.entries(groupedByDay[day] ?? {})?.map(
                                      ([key, value]) => {
                                        const event = (value && value[0]) ?? {};
                                        const start_time = moment(
                                          `1970-01-01T${event?.start_time}`,
                                        ).format('hh:mm:ss');
                                        const end_time = moment(
                                          `1970-01-01T${event?.end_time}`,
                                        ).format('hh:mm:ss');

                                        if (!event) {
                                          return null;
                                        }

                                        return (
                                          <MiniEventBat
                                            bgColor={stringToHslColor(
                                              event?.subject?.subject_name,
                                              50,
                                              30,
                                            )}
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
                                                event?.break_period
                                                  ? Theme.PrimaryFontColor
                                                  : Theme.PrimaryFade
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
                                                event?.break_period
                                                  ? Theme.PrimaryFontColor
                                                  : Theme.PrimaryFade
                                              }
                                              style={{ fontWeight: '300' }}
                                            >
                                              {`${start_time.split(':')[0]}:${
                                                start_time.split(':')[1]
                                              }${getTimePeriod(start_time)} - ${
                                                end_time.split(':')[0]
                                              }:${end_time.split(':')[1]}${getTimePeriod(
                                                end_time,
                                              )}`}
                                            </Text>
                                          </MiniEventBat>
                                        );
                                      },
                                    )}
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
                                    info="You have not created any schedule yet for your classes, click the button below to get started"
                                    action={
                                      <Button onClick={() => setAddSchedule(!addSchedule)}>
                                        {' '}
                                        Add period{' '}
                                      </Button>
                                    }
                                  />
                                </Box>
                              )}
                            </Box>
                          </>
                        );
                      }}
                    </Media>
                  </>
                )}
              </div>
            );
          })}
        </Tabs>
      </Box>
      {addSchedule && (
        <AddSchedule
          level={selectedClass}
          open={addSchedule}
          subjects={subjectsList}
          isAdmin={superAdmin || schoolAdmin}
          createTimeTable={createTimeTable}
          buttonLoading={buttonLoading}
          editData={editData}
          refresh={() =>
            superAdmin || schoolAdmin
              ? fetchTimeTablesAdmin({
                  ...selectedClass,
                  currentTerm,
                })
              : fetchTimeTables({ ...selectedClass, currentTerm })
          }
          editTimeTable={editTimeTable}
          close={() => {
            setAddSchedule(!addSchedule);
            setEditData(null);
          }}
        />
      )}
      {showDetails && (
        <ScheduleDetails
          open={showDetails}
          editData={editData}
          formTeacher={false}
          openEdit={() => {
            setAddSchedule(!addSchedule);
            setShowDetails(!showDetails);
          }}
          openDelete={() => {
            setDeleteModal(!deleteModal);
            setShowDetails(!showDetails);
          }}
          close={() => {
            setShowDetails(!showDetails);
            setEditData(null);
          }}
        />
      )}
      <DeleteScheduleModal
        open={deleteModal}
        buttonLoading={buttonLoading}
        deleteSchedule={() => {
          editTimeTable(
            {
              // @ts-ignore
              periods_to_delete: [editData?.id],
              periods_to_update: [],
              term_id: currentTerm,
            },
            () => {
              setDeleteModal(!deleteModal);
              setEditData(null);
              if (superAdmin || schoolAdmin) {
                fetchTimeTablesAdmin({
                  ...selectedClass,
                  currentTerm,
                });
              } else {
                fetchTimeTables({ ...selectedClass, currentTerm });
              }
            },
          );
        }}
        close={() => {
          setDeleteModal(!deleteModal);
          setEditData(null);
        }}
      />
    </Box>
  );
};

export default AdminClassTimetable;
