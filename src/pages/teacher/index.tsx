import { Avatar, Box, Button, Loader, PageTitle, Text } from '@flexisaf/flexibull2';
import useClassLevelsWithArmsFetch from 'general-hooks/useClassLevelsWithArmsFetch';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import useSchoolType from 'general-hooks/useSchoolType';
import useSubjectsByClassLevelsFetch from 'general-hooks/useSubjectsByClassLevelFetch';
import useTimeTables from 'pages/timetable/hooks/useTimeTables';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCollaboratorActive } from 'redux/configuration/selector';
import { selectModules } from 'redux/plans/selectors';
import {
  select_safsims_broadsheet_view,
  select_safsims_classes_view,
  select_safsims_fees_view,
  select_safsims_parent_view,
  select_safsims_staff_view,
  select_safsims_student_view,
  select_school_admin,
  select_super_admin,
} from 'redux/privileges/selectors';
import {
  selectActiveUserType,
  selectCurrentStaffClassView,
  selectCurrentStaffEvaluatorRoles,
  selectCurrentStaffSubCollaborators,
  selectCurrentStaffSubjects,
  selectCurrentStaffSupervisor,
  selectCurrentUser,
  selectFormTeacherClasses,
  selectOnboarded,
} from 'redux/users/selectors';
import { SelectOptionType } from 'utils/types';
// import Timeline from './components/Timeline';
import { Theme } from 'config/theme';
import moment from 'moment';
import { calculateMinuteDifference } from 'utils/utils';
import VerticalLineWithCircle from './components/LineWithCircle';
import ClassModal from './modals/ClassArmModal';
import SubjectModal from './modals/SubjectModal';

const TeacherHome = () => {
  const navigate = useNavigate();

  const { isProjection, isScoreAssessment, isAcademicProfileActive } = useSchoolType();

  const currentUser = useSelector(selectCurrentUser);
  const activeUserType = useSelector(selectActiveUserType);
  const siteUserType = activeUserType;
  const onboarded = useSelector(selectOnboarded);
  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);
  const staffView = useSelector(select_safsims_staff_view);
  const studentView = useSelector(select_safsims_student_view);
  const parentView = useSelector(select_safsims_parent_view);
  const accountDashboardView = useSelector(select_safsims_fees_view);
  const classesView = useSelector(select_safsims_classes_view);
  const currentStaffClassView = useSelector(selectCurrentStaffClassView);
  const supervisor = useSelector(selectCurrentStaffSupervisor);
  const broadsheetView = useSelector(select_safsims_broadsheet_view);
  const isSupervisor = supervisor?.length > 0;
  const evaluator = useSelector(selectCurrentStaffEvaluatorRoles);
  const isEvaluator = evaluator?.length > 0;
  const formTeacher = useSelector(selectFormTeacherClasses);
  const isFormTeacher = formTeacher?.length > 0;
  const currentStaffSubjects = useSelector(selectCurrentStaffSubjects);
  const subCollaborators = useSelector(selectCurrentStaffSubCollaborators);
  const isSubCollaboratorAdmin = subCollaborators?.length > 0;
  const isCollaborators_Active = useSelector(selectCollaboratorActive);
  const modules = useSelector(selectModules);
  const onboardCheck = superAdmin | schoolAdmin ? onboarded : true;
  const isSubjecctTeacher = currentStaffClassView?.find((x) => x?.subjects.length > 0)?.class_level
    ? true
    : false;

  const selectedModules = modules?.modules
    ?.filter((item) => item.selected === true)
    .map((item) => item.name);
  const academics = selectedModules?.find((item) => item === 'ACADEMICS');
  const fees = selectedModules?.find((item) => item === 'FEES_MANAGEMENT');

  const { currentTerm } = useCurrentTermGet();
  const termId = currentTerm?.term_id ?? '';

  const { classLevelsWithArms, loadingClassLevels } = useClassLevelsWithArmsFetch({ termId });

  const [selectedClass, setSelectedClass] = useState<SelectOptionType | null>(null);

  const modiClassList = useMemo(() => {
    const list: SelectOptionType[] = [];

    classLevelsWithArms
      ?.sort((a, b) => {
        if ((a?.class_order || 0) > (b?.class_order || 0)) {
          return 1;
        } else {
          return -1;
        }
      })
      ?.forEach((level) => {
        level?.arms?.forEach((arm) => {
          list.push({
            label: `${level?.name} ${arm?.name}`,
            value: `${level?.id}-${arm?.id}`,
            extra: {
              level: level,
              arm: arm,
            },
          });
        });
      });

    if (list?.length > 0) {
      setSelectedClass(list[0]);
    }
    return list;
  }, [classLevelsWithArms]);

  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType | null>(null);

  const { loadingSubjects, subjects } = useSubjectsByClassLevelsFetch({
    classLevelId: selectedClass?.extra?.level?.id,
  });

  const modiSubjects = useMemo(() => {
    const list: SelectOptionType[] = [];
    subjects?.forEach((item) =>
      list.push({ label: `${item?.subject_name}`, value: item?.id, extra: item }),
    );

    if (list?.length > 0) {
      setSelectedSubject(list[0]);
    }

    return list;
  }, [subjects]);

  const [showAll, setShowAll] = useState(false);

  const toggleShowAll = () => {
    setShowAll((prevState) => !prevState);
  };

  // Quick Access items with permissions
  const quickAccessItems = [
    {
      name: 'dashboard',
      icon: 'saf-status-up',
      label: 'Dashboard',
      navlink: '/dashboard',
      privilege:
        staffView && siteUserType === 'staff' && (superAdmin || schoolAdmin) && onboardCheck,
    },
    {
      name: 'staff-management',
      icon: 'saf-presention-chart',
      label: 'Staff',
      navlink: '/staff-management',
      privilege: staffView && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'student-management',
      icon: 'saf-teacher',
      label: 'Student',
      navlink: '/student-management',
      privilege: studentView && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'parent-management',
      icon: 'saf-profile-circle',
      label: 'Parent',
      navlink: '/parent-management',
      privilege: parentView && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'account-officer',
      icon: 'saf-discount-shape',
      label: 'Fees',
      navlink: '/fees',
      privilege: fees && accountDashboardView && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'classes',
      icon: 'saf-grid-2',
      label: 'Classes',
      navlink: '/classes',
      privilege:
        (classesView || currentStaffClassView.length || isSupervisor || isEvaluator) &&
        siteUserType === 'staff' &&
        onboardCheck,
    },
    {
      name: 'broadsheet',
      icon: 'saf-clipboard-text',
      label: 'Broadsheet',
      navlink: '/broadsheet',
      privilege:
        isScoreAssessment &&
        academics &&
        (broadsheetView || isSupervisor || isFormTeacher) &&
        siteUserType === 'staff' &&
        onboardCheck,
    },
    {
      name: 'PerformanceReport',
      icon: 'saf-clipboard-text',
      label: 'Performance Report',
      navlink: '/performance-report',
      privilege:
        (isProjection || isAcademicProfileActive) &&
        academics &&
        (broadsheetView || isSupervisor || isFormTeacher) &&
        siteUserType === 'staff' &&
        onboardCheck,
    },
    {
      name: 'cbt',
      icon: 'saf-monitor',
      label: 'CBT',
      navlink: '/cbt',
      privilege:
        isScoreAssessment &&
        ((academics && broadsheetView) || isSubjecctTeacher) &&
        siteUserType === 'staff' &&
        onboardCheck,
    },
    {
      name: 'lessonplan',
      icon: 'saf-size',
      label: 'Lesson Plan',
      navlink: '/lesson-plan',
      privilege:
        isScoreAssessment &&
        (classesView || currentStaffClassView.length) &&
        siteUserType === 'staff' &&
        onboardCheck,
    },
    {
      name: 'examiner',
      icon: 'saf-layer',
      label: 'Exam',
      navlink: '/examiner',
      privilege: isProjection && siteUserType === 'staff' && onboardCheck,
    },

    {
      name: 'messaging-centre',
      icon: 'saf-direct-notification',
      label: 'Messaging',
      navlink: '/other-configs',
      privilege: (superAdmin || schoolAdmin) && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'timetable',
      icon: 'saf-calendar',
      label: 'Time Table',
      navlink: '/time-table',
      privilege:
        (superAdmin || schoolAdmin || currentStaffSubjects.length) &&
        siteUserType === 'staff' &&
        onboardCheck,
    },

    {
      name: 'assessment format',
      icon: 'saf-hierarchy',
      label: 'Assessment Format',
      navlink: '/my-assessment-format',
      privilege:
        isScoreAssessment &&
        (superAdmin || superAdmin || currentStaffSubjects.length) &&
        siteUserType === 'staff' &&
        onboardCheck,
    },
    {
      name: 'collaborators',
      icon: 'saf-share',
      label: 'Collaborators',
      navlink: '/collaborators',
      privilege:
        isScoreAssessment &&
        (superAdmin || schoolAdmin || isSubCollaboratorAdmin) &&
        siteUserType === 'staff' &&
        onboardCheck &&
        isCollaborators_Active,
    },
  ].filter(({ privilege }) => privilege === true);

  const { fetchTimeTablesAdmin, loading, timetables } = useTimeTables();

  const fetchTimeTablesAdminRef = useRef(fetchTimeTablesAdmin);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();

  useEffect(() => {
    if (selectedClass?.extra?.arm?.id && selectedClass?.extra?.level?.id && termId) {
      fetchTimeTablesAdminRef.current({
        armId: selectedClass.extra.arm.id,
        classLevelId: selectedClass.extra.level.id,
        termId,
      });
    }
  }, [selectedClass?.extra?.arm?.id, selectedClass?.extra?.level?.id, termId]);

  const stringToHslaColor = (text = '', s = 50, l = 80, a = 1) => {
    const str = text.replace(/\s+/g, ''); // Remove all spaces
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = Math.abs(hash) % 360;
    return `hsla(${h}, ${s}%, ${l}%, ${a})`;
  };

  // Utility to merge consecutive double periods
  const mergeDoublePeriods = (lessons) => {
    const merged: any = [];
    for (let i = 0; i < lessons.length; i++) {
      const current = lessons[i];
      const next = lessons[i + 1];

      if (
        next &&
        !current.break_period &&
        !next.break_period &&
        current.subject?.subject_name === next.subject?.subject_name &&
        selectedClass?.label === selectedClass?.label // assuming same class
      ) {
        // Merge into one entry
        merged.push({
          ...current,
          end_time: next.end_time, // extend end time to the second period's end
          double_period: true,
        });
        i++; // skip the next one since it's merged
      } else {
        merged.push(current);
      }
    }
    return merged;
  };

  const todayLessons = timetables
    ?.filter((item) => item.day_of_week === today)
    .sort((a, b) => {
      const timeA = new Date(`1970-01-01T${a?.start_time}`).getTime();
      const timeB = new Date(`1970-01-01T${b?.start_time}`).getTime();
      return timeA - timeB;
    });

  const mergedLessons = mergeDoublePeriods(todayLessons);

  const [openClassModal, setOpenClassModal] = useState(false);

  const [openSubjectModal, setOpenSubjectModal] = useState(false);

  return (
    <>
      <Box style={{ padding: '0px 16px' }}>
        <PageTitle>
          <Text bold size={Theme.H6}>
            {' '}
            Dashboard{' '}
          </Text>
        </PageTitle>
        <Box
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '32px',
          }}
        >
          <Box>
            <Text block>Today</Text>
            <Text block>{moment().format('ll')}</Text>
          </Box>
          <Box style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <Box>
              <i style={{ fontSize: '24px' }} className="demo-icon saf-search-normal"></i>
            </Box>
            <Box>
              <i style={{ fontSize: '24px' }} className="saf-direct-notification"></i>
            </Box>
            <Box>
              <Avatar
                round
                size="30px"
                src={currentUser?.profile_pic}
                name={`${currentUser?.first_name} ${currentUser?.surname}`}
              />
            </Box>
          </Box>
        </Box>
        <Box
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '8px',
          }}
        >
          <Box>
            <Button
              style={{ backgroundColor: '#F5F5F5', borderRadius: '999px', color: 'black' }}
              iconRight={
                <i className="saf-arrow-down-1" style={{ cursor: 'pointer', color: '#000' }} />
              }
              onClick={() => {
                setOpenClassModal(!openClassModal);
              }}
            >
              {loadingClassLevels ? (
                <Box>
                  <Loader section size={15} color={Theme.PrimaryColor} />
                </Box>
              ) : (
                selectedClass?.label
              )}
            </Button>
          </Box>
          <Box>
            <Button
              style={{ backgroundColor: '#F5F5F5', borderRadius: '999px', color: 'black' }}
              iconRight={
                <i className="saf-arrow-down-1" style={{ cursor: 'pointer', color: '#000' }} />
              }
              onClick={() => {
                setOpenSubjectModal(!openSubjectModal);
              }}
            >
              {loadingSubjects ? (
                <Box>
                  <Loader section size={15} color={Theme.PrimaryColor} />
                </Box>
              ) : (
                selectedSubject?.label
              )}
            </Button>
          </Box>
        </Box>
        <Box style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '32px' }}>
          <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Box
              style={{
                width: '50%',
                height: '112px',
                display: 'flex',
                padding: '8px 12px',
                flexDirection: 'column',
                backgroundColor: '#FEEFEF',
                borderRadius: '12px',
              }}
            >
              <i
                style={{ fontSize: '24px', color: '#DF0707', marginBottom: '16px' }}
                className="demo-icon saf-profile-2user"
              ></i>
              <Text
                style={{
                  fontWeight: '700',
                  fontSize: '24px',
                  color: '#DF0707',
                  marginBottom: '4px',
                }}
              >
                32
              </Text>
              <Text style={{ fontWeight: '400', fontSize: '14px', color: '#DF0707' }}>
                No. of Students
              </Text>
            </Box>
            <Box
              style={{
                width: '50%',
                height: '112px',
                display: 'flex',
                padding: '8px 12px',
                flexDirection: 'column',
                backgroundColor: '#EFEDFC',
                borderRadius: '12px',
              }}
            >
              <i
                style={{ fontSize: '24px', color: '#614FE0', marginBottom: '16px' }}
                className="demo-icon saf-book-1"
              ></i>
              <Text
                style={{
                  fontWeight: '700',
                  fontSize: '24px',
                  color: '#614FE0',
                  marginBottom: '4px',
                }}
              >
                4
              </Text>
              <Text style={{ fontWeight: '400', fontSize: '14px', color: '#614FE0' }}>
                Classes Today
              </Text>
            </Box>
          </Box>
          <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Box
              style={{
                width: '50%',
                height: '112px',
                display: 'flex',
                padding: '8px 12px',
                flexDirection: 'column',
                backgroundColor: '#F3F3F3',
                borderRadius: '12px',
              }}
            >
              <i
                style={{ fontSize: '24px', marginBottom: '16px' }}
                className="demo-icon saf-user-tick"
              ></i>
              <Text style={{ fontWeight: '700', fontSize: '24px', marginBottom: '4px' }}>89%</Text>
              <Text style={{ fontWeight: '400', fontSize: '14px' }}>Class Attendance</Text>
            </Box>
            <Box
              style={{
                width: '50%',
                height: '112px',
                display: 'flex',
                padding: '8px 12px',
                flexDirection: 'column',
                backgroundColor: '#F3F3F3',
                borderRadius: '12px',
              }}
            >
              <i
                style={{ fontSize: '24px', marginBottom: '16px' }}
                className="demo-icon saf-check"
              ></i>
              <Text style={{ fontWeight: '700', fontSize: '24px', marginBottom: '4px' }}>95%</Text>
              <Text style={{ fontWeight: '400', fontSize: '14px' }}>Subject Attendance</Text>
            </Box>
          </Box>
        </Box>

        <Box
          style={{
            marginBottom: '32px',
          }}
        >
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '18px',
            }}
          >
            <Box>
              <Text style={{ fontWeight: '700', fontSize: '16px' }}>Quick Access</Text>
            </Box>
            <Box>
              <Button style={{ color: '#0066F5' }} onClick={toggleShowAll} pale>
                {showAll ? 'Hide' : 'View all'}
              </Button>
            </Box>
          </Box>
          <Box
            style={{
              width: '100%',
              gap: '24px',
              margin: '0 auto',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            {quickAccessItems.slice(0, showAll ? quickAccessItems.length : 5).map((item, index) => {
              return (
                <Box
                  key={index}
                  display="flex"
                  style={{
                    background: 'none',
                    direction: 'column',
                    justify: 'center',
                    borderRadius: '0',
                    width: 'calc(33.33% - 16px)',
                    height: '72px',
                    margin: '0',
                    flex: 'none',
                    border: 'none',
                    padding: '0',
                    flexDirection: 'column',
                    alignItems: 'center',
                    cursor: 'pointer',
                  }}
                  onClick={() => navigate(item?.navlink)}
                >
                  <Box
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      border: '1px solid #D8D8E3',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '4px',
                      background: '#fff',
                      flexShrink: 0,
                    }}
                  >
                    <i className={item.icon} style={{ color: 'black', fontSize: '24px' }} />
                  </Box>
                  <Text
                    size="11px"
                    color="#383A3F"
                    style={{
                      fontWeight: 500,
                      textAlign: 'center',
                      marginTop: '2px',
                    }}
                  >
                    {item.label}
                  </Text>
                </Box>
              );
            })}
            {/* Show "More" button if not showing all items */}
            {!showAll && (
              <Box
                display="flex"
                style={{
                  background: 'none',
                  direction: 'column',
                  justify: 'center',
                  borderRadius: '0',
                  width: 'calc(33.33% - 16px)',
                  height: '72px',
                  margin: '0',
                  flex: 'none',
                  border: 'none',
                  padding: '0',
                  flexDirection: 'column',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
                onClick={toggleShowAll}
              >
                <Box
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    border: '1px solid #D8D8E3',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '4px',
                    background: '#fff',
                    flexShrink: 0,
                  }}
                >
                  <i className="demo-icon saf-more" style={{ color: 'black', fontSize: '24px' }} />
                </Box>
                <Text
                  size="11px"
                  color="#383A3F"
                  style={{
                    fontWeight: 500,
                    textAlign: 'center',
                    marginTop: '2px',
                  }}
                >
                  More
                </Text>
              </Box>
            )}
          </Box>
        </Box>

        <Box>
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '18px',
            }}
          >
            <Box>
              <Text style={{ fontWeight: '700', fontSize: '16px' }}>Today's Schedule</Text>
            </Box>
            <Box>
              <Button style={{ color: '#0066F5' }} onClick={toggleShowAll} pale>
                {showAll ? 'Hide' : 'View all'}
              </Button>
            </Box>
          </Box>
          <Box>
            {/* Schedule Timeline*/}
            {loading ? (
              <Box>
                <Loader section size={60} color={Theme.PrimaryColor} />
              </Box>
            ) : mergedLessons.length > 0 ? (
              mergedLessons.map((item, index) => (
                <Box
                  key={item.id || index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '32px',
                  }}
                >
                  {/* Left side - time */}
                  <Box>
                    <Text size="14px" style={{ fontWeight: 500 }} block>
                      {item?.start_time}
                    </Text>
                    <Text size="12px">
                      {`${calculateMinuteDifference(item?.start_time, item?.end_time)} mins`}
                    </Text>
                  </Box>

                  {/* Middle - vertical line */}
                  <Box>
                    <VerticalLineWithCircle
                      height="80px"
                      lineWidth={1}
                      lineColor="#D8D8E3"
                      circleSize={10}
                      circleColor="#D8D8E3"
                      circleBorder="#D8D8E3"
                    />
                  </Box>

                  {/* Right side */}
                  {item.break_period ? (
                    <Box
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: '#FFF5E1',
                        border: '1px solid #FFD580',
                        borderRadius: '5px',
                        width: '227px',
                        height: '80px',
                      }}
                    >
                      <Text
                        size="14px"
                        style={{
                          fontWeight: 600,
                          color: '#B36B00',
                        }}
                      >
                        Lunch Break
                      </Text>
                    </Box>
                  ) : (
                    <Box
                      style={{
                        display: 'flex',
                        gap: '10px',
                        backgroundColor: stringToHslaColor(item?.subject?.subject_name, 58, 95, 1),
                        alignItems: 'center',
                        padding: '8px',
                        width: '227px',
                        height: '80px',
                      }}
                    >
                      <Box
                        style={{
                          backgroundColor: stringToHslaColor(
                            item?.subject?.subject_name,
                            95,
                            74,
                            1,
                          ),
                          width: '6px',
                          height: '64px',
                          borderRadius: '5px',
                        }}
                      />
                      <Box
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                          backgroundColor: stringToHslaColor(
                            item?.subject?.subject_name,
                            58,
                            95,
                            1,
                          ),
                          width: '227px',
                          height: '80px',
                          padding: '8px',
                          borderRadius: '5px',
                        }}
                      >
                        <Text size="14px" style={{ fontWeight: 500 }}>
                          {item?.subject?.subject_name}
                        </Text>
                        <Box style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <Text block size="12px">
                            {selectedClass?.label}
                          </Text>{' '}
                          {item.double_period && (
                            <Text
                              block
                              size="10px"
                              style={{
                                color: '#383A3F',
                                fontWeight: 800,
                              }}
                            >
                              DOUBLE PERIOD
                            </Text>
                          )}
                        </Box>
                        <Text size="11px">
                          {item?.start_time} - {item?.end_time}
                        </Text>
                      </Box>
                    </Box>
                  )}
                </Box>
              ))
            ) : (
              <Box
                style={{
                  padding: '20px',
                  textAlign: 'center',
                  color: '#666',
                }}
              >
                No Timetable Found
              </Box>
            )}
          </Box>
        </Box>
      </Box>
      <ClassModal
        open={openClassModal}
        close={() => setOpenClassModal(!openClassModal)}
        classList={modiClassList}
        setClass={setSelectedClass}
      />
      <SubjectModal
        open={openSubjectModal}
        close={() => setOpenSubjectModal(!openSubjectModal)}
        subjects={modiSubjects}
        setSubject={setSelectedSubject}
      />
    </>
  );
};

export default TeacherHome;
