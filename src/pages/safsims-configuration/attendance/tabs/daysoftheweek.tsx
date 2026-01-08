import {
  Badge,
  Box,
  Button,
  EmptyState,
  Grid,
  Input,
  Loader,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { Fragment, useEffect, useMemo, useState } from 'react';
import Media from 'react-media';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createStructuredSelector } from 'reselect';

import { selectClassInfo } from 'redux/configuration/selector';
import {
  select_safsims_classes_assign_form_teacher,
  select_safsims_classes_view,
  select_school_admin,
  select_school_director,
  select_super_admin,
} from 'redux/privileges/selectors';

import { fetchClassInformationByArmIDStart } from 'redux/configuration/actions';

import {
  assignFormTeachersStart,
  fetchAllTeachersStart,
  fetchListOfClassInformationStart,
  handleAssignFormTeacherModal,
} from 'redux/class-information/actions';

import {
  selectButtonLoading,
  selectFormTeacherModal,
  selectIsLoading,
  selectListOfClassInformation,
  selectTeachers,
} from 'redux/class-information/selectors';

import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import { selectCurrentStaffClassView, selectCurrentStaffSupervisor } from 'redux/users/selectors';

import { ArmDto, ClassLevelDto } from 'generated';
import useGetSections from 'pages/safsims-configuration/levels/hooks/useGetSections';
import { SelectOptionType } from 'utils/types';
import { useAttendanceConfigsForList } from '../hooks/getMultipleAttendanceConfig';
import { updateAttendanceConfig } from '../hooks/updateAttendanceConfig';

const columns = [
  {
    title: 'S/N',
    dataIndex: 'serial_number',
    key: 'serial_number',
  },
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Attendance Time',
    dataIndex: 'form_teacher',
    key: 'form_teacher',
  },
  {
    title: 'Days of Week',
    dataIndex: 'days_of_week',
    key: 'days_of_week',
  },
  {
    title: 'Actions',
    dataIndex: 'actions',
    key: 'operations',
  },
];

const pageOptions = [
  { value: 10, label: '10 Rows' },
  { value: 20, label: '20 Rows' },
  { value: 50, label: '50 Rows' },
];

interface IInformation {
  termId: string;
  armId: string;
  classLevelId: string;
  arm_name: string;
  level_name: string;
  level_short_name: string;
  levelOrder: number;
  frontendId: string;
  teacher_id: string;
  teacher_staff_id: string;
  photo: string;
  name: string;
  sectionId?: string;
  sectionTitle?: string;
  assistant_teacher_id: string;
  assistant_teacher_staff_id: string;
  assistant_photo: string;
  assistant_name: string;
  classLevel: ClassLevelDto;
  arm: ArmDto;
}

const ClassAttendance = ({
  isLoading,
  listOfClassInformation,
  fetchListOfClassInformation,
  fetchClassInformationByArmID,
  handleFormTeacherModal,
  formTeacherModal,
  teachers,
  fetchTeachers,
  assignFormTeachers,
  classInfo,
  buttonLoading,
  staffVisibleClasses,
  supervisorClassess,
  assignFormTeacher,
  classesView,
  superAdmin,
  schoolAdmin,
  schoolDirector,
}) => {
  const { currentTerm: currentTermDefination } = useCurrentTermGet();

  const history = useNavigate();

  // #############   S T A R T   :   H A N  D L E   F I L T E R   P R O P S
  const [searchTerm, setSearchTerm] = useState('');
  const [sectionTagValue, setSectionTagValue] = useState<SelectOptionType | undefined>({
    label: 'Select class section',
    value: '',
  });
  const [selectedLevel, setSelectedLevel] = useState<SelectOptionType>();
  const [selectedArm, setSelectedArm] = useState<SelectOptionType>();

  const { sections } = useGetSections();
  // #############   E N D   :   H A N  D L E   F I L T E R   P R O P S

  // #############   S T A R T   :   H A N  D L E   C L A S S   L I S T
  useEffect(() => {
    if (currentTermDefination?.term_id) {
      fetchListOfClassInformation({ termId: currentTermDefination?.term_id });
    }
  }, [currentTermDefination?.term_id, fetchListOfClassInformation]);

  const unfiltered = useMemo<IInformation[]>(() => {
    if (listOfClassInformation && listOfClassInformation.length > 0) {
      return listOfClassInformation.map((item) => {
        return {
          termId: item?.term?.term_id,
          sessionId: item?.term?.session?.id,
          armId: item?.arm?.id,
          classLevelId: item?.class_level?.id,
          arm_name: item?.arm?.name === '.' ? '' : item?.arm?.name,
          level_name: item?.class_level?.name,
          level_short_name: item?.class_level?.short_name,
          levelOrder: item?.class_level?.class_order,
          frontendId: item?.frontendId,
          classLevel: item?.class_level,
          arm: item?.arm,

          sectionId: item?.class_level?.section?.id,
          sectionTitle: item?.class_level?.section?.title,

          teacher_id: item?.main_form_teacher?.id,
          teacher_staff_id: item?.main_form_teacher?.staff_id,
          photo: item?.main_form_teacher?.profile_url,
          name: item?.main_form_teacher?.full_name,

          assistant_teacher_id: item?.assistant_form_teacher?.id,
          assistant_teacher_staff_id: item?.assistant_form_teacher?.staff_id,
          assistant_photo: item?.assistant_form_teacher?.profile_url,
          assistant_name: item?.assistant_form_teacher?.full_name,
        };
      });
    }

    return [];
  }, [listOfClassInformation]);

  const filtered = useMemo(
    () =>
      unfiltered?.filter((x) => {
        const isClassView = staffVisibleClasses?.find(
          (y) => y.arm === x.armId && y.class_level === x.classLevelId,
        );
        const isSuperviosr = supervisorClassess?.find((y) => y.class_level_id === x.classLevelId);

        return classesView ? classesView : isClassView || isSuperviosr;
      }),
    [classesView, staffVisibleClasses, supervisorClassess, unfiltered],
  );

  const classEdit = superAdmin || schoolAdmin || schoolDirector; // Determine the logged in user access level
  const displayClassLevelList = classEdit ? unfiltered : filtered;

  const filteredResults = useMemo(() => {
    let list = displayClassLevelList
      ?.filter(
        (item) =>
          item?.level_short_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item?.level_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item?.arm_name.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      .sort((a, b) => {
        const armA = a?.arm_name.toLowerCase();
        const armB = b?.arm_name.toLowerCase();
        if (armA < armB) return -1;
        if (armA > armB) return 1;
        return 0;
      })
      .sort((a, b) => (a.levelOrder || 0) - (b.levelOrder || 0));

    if (sectionTagValue?.value) {
      list = list.filter((item) => item?.sectionId === sectionTagValue?.value);
    }

    if (selectedLevel?.value) {
      list = list.filter((item) => item?.classLevelId === selectedLevel?.value);
    }

    if (selectedArm?.value) {
      list = list.filter((item) => item?.armId === selectedArm?.value);
    }

    return list;
  }, [
    displayClassLevelList,
    searchTerm,
    sectionTagValue?.value,
    selectedArm?.value,
    selectedLevel?.value,
  ]);

  // const handleRedirect = (elem) => {
  //   const data = {
  //     offset: 0,
  //     limit: 10,
  //     termId: elem.termId,
  //     classLevelId: elem.classLevelId,
  //     armId: elem.armId,
  //   };

  //   fetchClassInformationByArmID(data, 'classes');
  //   history(
  //     `/class-arm?arm=${elem.armId}&level=${elem.classLevelId}&term=${elem.termId}&session=${elem.sessionId}`,
  //   );
  // };

  const classTermPairs = useMemo(
    () =>
      filteredResults.map((elem) => ({
        classLevelId: elem.classLevelId,
        termId: elem.termId,
      })),
    [filteredResults],
  );

  const { loading, configs, refreshAllConfigs } = useAttendanceConfigsForList(classTermPairs);

  const getDayBadgeStyle = (configDays: string[] | undefined, dayKey: string) => {
    const shouldHighlight = configDays?.includes(dayKey.toUpperCase());
    return {
      display: 'inline-flex',
      height: '20px',
      padding: '2px 6px',
      cursor: 'pointer',
      backgroundColor: shouldHighlight ? '#0066F5' : undefined,
      color: shouldHighlight ? '#fff' : undefined,
    };
  };

  // Map day label to day name used in backend
  const dayMap = [
    { label: 'S', key: 'SUNDAY' },
    { label: 'M', key: 'MONDAY' },
    { label: 'T', key: 'TUESDAY' },
    { label: 'W', key: 'WEDNESDAY' },
    { label: 'T', key: 'THURSDAY' },
    { label: 'F', key: 'FRIDAY' },
    { label: 'S', key: 'SATURDAY' },
  ];

  const [pendingUpdates, setPendingUpdates] = useState({});

  const handleTypeClick = (classLevelId, termId, clickedType) => {
    const key = `${classLevelId}_${termId}`;

    setPendingUpdates((prevPendingUpdates) => {
      // prevPendingUpdates is guaranteed to be the latest state
      const currentItemPendingChanges = prevPendingUpdates[key] || {};
      const currentItemConfig = configs[key] || {}; // Assuming 'configs' is stable or correctly updated from props/state

      // Determine the effective type based on the latest pending changes and config
      const currentEffectiveType =
        currentItemPendingChanges.type !== undefined
          ? currentItemPendingChanges.type
          : currentItemConfig.type || '';

      let newTypeResult = currentEffectiveType;

      if (currentEffectiveType === 'MORNING' && clickedType === 'AFTERNOON') {
        newTypeResult = 'BOTH';
      } else if (currentEffectiveType === 'AFTERNOON' && clickedType === 'MORNING') {
        newTypeResult = 'BOTH';
      } else if (currentEffectiveType === 'BOTH' && clickedType === 'MORNING') {
        newTypeResult = 'AFTERNOON';
      } else if (currentEffectiveType === 'BOTH' && clickedType === 'AFTERNOON') {
        newTypeResult = 'MORNING';
      } else if (currentEffectiveType === clickedType) {
        newTypeResult = ''; // Toggle off
      } else {
        newTypeResult = clickedType; // Set to the newly clicked type
      }

      return {
        ...prevPendingUpdates,
        [key]: {
          ...currentItemPendingChanges, // Preserve other pending changes for this key (e.g., days)
          type: newTypeResult,
        },
      };
    });
  };

  const handleDayClick = (classLevelId, termId, dayKey) => {
    const key = `${classLevelId}_${termId}`;

    setPendingUpdates((prevPendingUpdates) => {
      const currentItemPendingChanges = prevPendingUpdates[key] || {};
      const currentItemConfig = configs[key] || {};

      const currentEffectiveDays =
        currentItemPendingChanges.days !== undefined
          ? currentItemPendingChanges.days
          : currentItemConfig.days || [];

      const daySet = new Set(currentEffectiveDays);

      if (daySet.has(dayKey)) {
        daySet.delete(dayKey);
      } else {
        daySet.add(dayKey);
      }

      return {
        ...prevPendingUpdates,
        [key]: {
          ...currentItemPendingChanges,
          days: Array.from(daySet),
        },
      };
    });
  };

  const handleSave = async (attendanceConfig, class_level_id, term_id) => {
    const key = `${class_level_id}_${term_id}`;
    const existingConfig = configs[key] || {};

    const updates = pendingUpdates[key] || {};

    // Final values: use pending update if available, fallback to existing
    const finalType = updates.type !== undefined ? updates.type : existingConfig.type;
    const finalDays = updates.days !== undefined ? updates.days : existingConfig.days;

    // Merge without overwriting
    const finalPayload = {
      type: finalType,
      days: finalDays,
      class_level_id,
      term_id,
    };

    const result = await updateAttendanceConfig(finalPayload);

    if (result.success) {
      // Remove the saved config from local state
      const newUpdates = { ...pendingUpdates };
      delete newUpdates[key];
      setPendingUpdates(newUpdates);
      refreshAllConfigs();
    }
  };

  const uniqueClassLevels = {};

  displayClassLevelList.forEach((item) => {
    if (item.classLevelId && !uniqueClassLevels[item.classLevelId]) {
      uniqueClassLevels[item.classLevelId] = item;
    }
  });

  // To get an array of the unique classLevel objects:
  const classLevels = Object.values(uniqueClassLevels) as IInformation[];

  const filtereClassLeveldResults = useMemo(() => {
    let list = classLevels
      ?.filter(
        (item) =>
          item?.level_short_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item?.level_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item?.arm_name.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      .sort((a, b) => {
        const armA = a?.arm_name.toLowerCase();
        const armB = b?.arm_name.toLowerCase();
        if (armA < armB) return -1;
        if (armA > armB) return 1;
        return 0;
      })
      .sort((a, b) => (a.levelOrder || 0) - (b.levelOrder || 0));

    if (sectionTagValue?.value) {
      list = list.filter((item) => item?.sectionId === sectionTagValue?.value);
    }

    if (selectedLevel?.value) {
      list = list.filter((item) => item?.classLevelId === selectedLevel?.value);
    }

    if (selectedArm?.value) {
      list = list.filter((item) => item?.armId === selectedArm?.value);
    }

    return list;
  }, [searchTerm, sectionTagValue?.value, selectedArm?.value, selectedLevel?.value, classLevels]);

  return (
    <>
      <Box>
        {/* <PageTitle>
          <Text bold title="Attendance" size={Theme.H6}>
            Attendance
          </Text>
        </PageTitle> */}

        <Box>
          <Box>
            <Grid
              default="minmax(auto, 300px) minmax(auto, 150px) minmax(auto, 150px) minmax(auto, 150px) auto max-content max-content"
              md="1fr 1fr 1fr"
              sm="1fr"
            >
              <Input
                placeholder="Search class level"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Select
                isClearable
                placeholder="Select class section"
                style={{ width: '100%' }}
                options={sections?.map((item) => {
                  return {
                    label: item.title,
                    value: item.id,
                  };
                })}
                value={sectionTagValue}
                onChange={(value) => {
                  setSelectedArm(undefined);
                  setSelectedLevel(undefined);
                  setSectionTagValue(value);
                }}
              />
              <Box />
            </Grid>
          </Box>

          {isLoading || loading ? (
            <Box pad="150px 0">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          ) : (
            <Fragment>
              {filteredResults.length > 0 ? (
                <Fragment>
                  <Media query="(max-width: 480px)">
                    {(matches) => {
                      return matches ? (
                        <Grid sm="1fr" style={{ marginTop: '20px' }}>
                          {filteredResults.map((elem, index) => {
                            return null;
                          })}
                        </Grid>
                      ) : (
                        <Table naked hasShadow striped cellPad="12px 15px">
                          <table className="class_table">
                            <thead>
                              <tr>
                                {columns &&
                                  columns.map((elem, index) => {
                                    return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                                  })}
                              </tr>
                            </thead>
                            <tbody>
                              {filtereClassLeveldResults
                                .sort((a, b) => (a.levelOrder || 0) - (b.levelOrder || 0))
                                .map((elem, index) => {
                                  const key = `${elem.classLevelId}_${elem.termId}`;
                                  const attendanceConfig = configs[key];

                                  // Determine the effective type and days for display
                                  // Prioritize pendingUpdates, then fallback to configs
                                  const currentPendingUpdate = pendingUpdates[key] || {};
                                  const existingConfigData = configs[key] || {};

                                  // Use pending type if set (even if it's an empty string), otherwise use existing or default
                                  const effectiveType =
                                    currentPendingUpdate.type !== undefined
                                      ? currentPendingUpdate.type
                                      : existingConfigData.type || '';

                                  // Use pending days if set (even if it's an empty array), otherwise use existing or default
                                  const effectiveDays =
                                    currentPendingUpdate.days !== undefined
                                      ? currentPendingUpdate.days
                                      : existingConfigData.days || [];

                                  // Determine if the Save button should be disabled
                                  const isSaveDisabled =
                                    (currentPendingUpdate.type === undefined ||
                                      effectiveType === existingConfigData.type) &&
                                    (currentPendingUpdate.days === undefined ||
                                      (Array.isArray(effectiveDays) &&
                                        Array.isArray(existingConfigData.days) &&
                                        effectiveDays.length === existingConfigData.days.length &&
                                        effectiveDays.every((day) =>
                                          existingConfigData?.days?.includes(day),
                                        )));

                                  return (
                                    <tr className={`target${index}`} key={elem.frontendId}>
                                      <td style={{ width: '50px' }}>{index + 1}</td>
                                      <td>
                                        <Text
                                          block
                                          bold
                                          color={Theme.PrimaryColor}
                                          style={{ cursor: 'pointer' }}
                                        >
                                          {elem.level_name}
                                        </Text>
                                      </td>

                                      <td>
                                        <Box display="flex" style={{ alignItems: 'center' }}>
                                          <Box
                                            style={{
                                              display: 'flex',
                                              alignItems: 'center',
                                              gap: '4px',
                                            }}
                                          >
                                            <Badge
                                              style={{
                                                height: '20px',
                                                padding: '2px 8px',
                                                cursor: 'pointer',
                                                backgroundColor:
                                                  effectiveType === 'MORNING' ||
                                                  effectiveType === 'BOTH'
                                                    ? '#0066F5'
                                                    : undefined,
                                                color:
                                                  effectiveType === 'MORNING' ||
                                                  effectiveType === 'BOTH'
                                                    ? '#fff'
                                                    : undefined,
                                              }}
                                              label="Morning"
                                              onClick={() =>
                                                handleTypeClick(
                                                  elem?.classLevelId,
                                                  elem?.termId,
                                                  'MORNING',
                                                )
                                              }
                                            />
                                            <Badge
                                              style={{
                                                height: '20px',
                                                padding: '2px 8px',
                                                cursor: 'pointer',
                                                backgroundColor:
                                                  effectiveType === 'AFTERNOON' ||
                                                  effectiveType === 'BOTH'
                                                    ? '#0066F5' // Active color
                                                    : undefined, // Or your preferred inactive background color
                                                color:
                                                  effectiveType === 'AFTERNOON' ||
                                                  effectiveType === 'BOTH'
                                                    ? '#fff' // Active text color
                                                    : undefined,
                                              }}
                                              onClick={() =>
                                                handleTypeClick(
                                                  elem.classLevelId,
                                                  elem.termId,
                                                  'AFTERNOON',
                                                )
                                              }
                                              label="Afternoon"
                                            />
                                          </Box>
                                        </Box>
                                      </td>
                                      <td>
                                        <Box
                                          style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                          }}
                                        >
                                          {dayMap.map((day, idx) => (
                                            <Badge
                                              key={idx}
                                              style={getDayBadgeStyle(effectiveDays, day.key)}
                                              onClick={() =>
                                                handleDayClick(
                                                  elem?.classLevelId,
                                                  elem?.termId,
                                                  day.key,
                                                )
                                              }
                                              label={day.label}
                                            />
                                          ))}
                                        </Box>
                                      </td>
                                      <td>
                                        <Button
                                          style={{
                                            backgroundColor: '#fff',
                                            color: '#0066F5',
                                            border: '1px solid #BFD8FC',
                                            ...(isSaveDisabled && {
                                              color: '#A0A0A0',
                                              borderColor: '#C0C0C0',
                                              cursor: 'not-allowed',
                                            }),
                                          }}
                                          onClick={() =>
                                            handleSave(
                                              attendanceConfig,
                                              elem?.classLevelId,
                                              elem?.termId,
                                            )
                                          }
                                          disabled={isSaveDisabled}
                                        >
                                          Save
                                        </Button>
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
                </Fragment>
              ) : (
                <EmptyState type="users" title="There are currently no records." />
              )}
            </Fragment>
          )}
        </Box>
      </Box>
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  isLoading: selectIsLoading,
  listOfClassInformation: selectListOfClassInformation,
  formTeacherModal: selectFormTeacherModal,
  teachers: selectTeachers,
  classInfo: selectClassInfo,
  buttonLoading: selectButtonLoading,

  staffVisibleClasses: selectCurrentStaffClassView,
  supervisorClassess: selectCurrentStaffSupervisor,
  assignFormTeacher: select_safsims_classes_assign_form_teacher,
  classesView: select_safsims_classes_view,
  superAdmin: select_super_admin,
  schoolAdmin: select_school_admin,
  schoolDirector: select_school_director,
});

const mapDispatchToProps = (dispatch) => ({
  fetchListOfClassInformation: (data) => dispatch(fetchListOfClassInformationStart(data)),
  fetchClassInformationByArmID: (data, path) =>
    dispatch(fetchClassInformationByArmIDStart(data, path)),
  handleFormTeacherModal: (formTeacherModal) =>
    dispatch(handleAssignFormTeacherModal(formTeacherModal)),
  assignFormTeachers: (data) => dispatch(assignFormTeachersStart(data)),
  fetchTeachers: () => dispatch(fetchAllTeachersStart()),
});

export default connect(mapStateToProps, mapDispatchToProps)(ClassAttendance);
