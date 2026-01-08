import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Grid,
  Input,
  Loader,
  Select,
  Table,
} from '@flexisaf/flexibull2';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { CustomEmptyState } from 'components/EmptyState';

import EmptyFolder from 'assets/emptyFolder.svg';

import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useClassMemberSessionGet from 'general-hooks/useClassMemberSessionGet';
import { ClassLevelDto } from 'generated';
import useAcademicProfileConfig from 'pages/safsims-configuration/classLevelProfile/hooks/useAcademicProfileConfig';
import { useDispatch, useSelector } from 'react-redux';
import { fetchLevelsAndArmsStart } from 'redux/configuration/actions';
import {
  selectCurrentTermDTO,
  selectLevelDataLoading,
  selectListOfClassLevelsWithArms,
} from 'redux/configuration/selector';
import { select_safsims_classes_view } from 'redux/privileges/selectors';
import { selectCurrentStaffClassView, selectCurrentStaffSupervisor } from 'redux/users/selectors';
import { SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';
import AcademicProfileModal from './modals/AcademicProfileModal';
import SendNotificationModal from './modals/SendNotificationModal';

const AcademicProfileReport = () => {
  const dispatch = useDispatch();

  const [openAcademicProfileModal, setOpenAcademicProfileModal] = useState<any>(null);

  const currentTerm = useSelector(selectCurrentTermDTO);
  const { sessionValue, setSessionValue, groupedTermsBySessions } = useGroupTermsBySessions({});

  // ######   S T A R T  :  C L A S S   L E V E L   L I S T
  const [selectedClass, setSelectedClass] = useState<SelectOptionType | null>(null);
  const classList: ClassLevelDto[] = useSelector(selectListOfClassLevelsWithArms);
  const loadingClassLevelList = useSelector(selectLevelDataLoading);

  const staffVisibleClasses = useSelector(selectCurrentStaffClassView);
  const supervisorClassess = useSelector(selectCurrentStaffSupervisor);
  const classesView = useSelector(select_safsims_classes_view);

  const modiClassList = useMemo(() => {
    const list: SelectOptionType[] = [];

    classList
      ?.sort((a, b) => {
        if ((a?.class_order || 0) > (b?.class_order || 0)) {
          return 1;
        } else {
          return -1;
        }
      })
      .forEach((level) => {
        const isClassView = Array.isArray(staffVisibleClasses)
          ? staffVisibleClasses.find((y) => y.class_level === level.id)
          : undefined;
        const isSuperviosr = Array.isArray(supervisorClassess)
          ? supervisorClassess.find((y) => y.class_level_id === level.id)
          : undefined;

        const classLevelAccess = classesView ? classesView : isClassView || isSuperviosr;

        if (classLevelAccess) {
          level?.arms?.forEach((arm) => {
            const isArmView = Array.isArray(staffVisibleClasses)
              ? staffVisibleClasses.find((y) => y.arm === arm?.id && y.class_level === level?.id)
              : undefined;
            const armAccess = classesView ? classesView : isArmView || isSuperviosr;

            if (armAccess) {
              list.push({
                label: `${level?.name} ${arm?.name}`,
                value: `${level?.id}-${arm?.id}`,
                extra: {
                  level: level,
                  arm: arm,
                },
              });
            }
          });
        }
      });

    if (list?.length > 0) {
      setSelectedClass(list[0]);
    }
    return list;
  }, [classList, classesView, staffVisibleClasses, supervisorClassess]);

  useEffect(() => {
    if (sessionValue?.value?.term_id) {
      dispatch(fetchLevelsAndArmsStart(sessionValue?.value?.term_id));
    }
  }, [dispatch, sessionValue?.value?.term_id]);
  // ######   E N D  :  C L A S S   L E V E L   L I S T

  // ######   S T A R T  : F E T C H   T E M P L A T E   L O G I C
  const [selectedTemplate, setSelectedTemplate] = useState<SelectOptionType>(null);
  const { loadingFetch, fetchClassLevelAcademicProfileConfig, allAcademicProfile } =
    useAcademicProfileConfig();

  const onFetchTemplateList = useCallback(
    async (payload: { classLevelId: string; sessionId: string }) => {
      const { success, response } = await fetchClassLevelAcademicProfileConfig(payload);

      if (success && response) {
        setSelectedTemplate({
          label: response[0]?.title ?? '',
          value: response[0]?.id,
          extra: response[0],
        });
      }
    },
    [fetchClassLevelAcademicProfileConfig],
  );

  useEffect(() => {
    if (selectedClass?.extra?.level?.id && sessionValue?.value?.session?.id) {
      onFetchTemplateList({
        classLevelId: selectedClass?.extra?.level?.id,
        sessionId: sessionValue?.value?.session?.id,
      });
    }
  }, [selectedClass?.extra?.level?.id, onFetchTemplateList, sessionValue?.value?.session?.id]);
  // ######   E N  D  : F E T C H   T E M P L A T E   L O G I C

  // ######   S T A R T  :  C L A S S   M E M B E R   L I S T
  const [search, setSearch] = useState('');
  const { loading, classMembers } = useClassMemberSessionGet({
    armId: selectedClass?.extra?.arm?.id,
    classLevelId: selectedClass?.extra?.level?.id,
    sessionId: sessionValue?.value?.session?.id,
  });

  const modiClassMembers = useMemo(
    () =>
      classMembers?.filter((item) => {
        if (search) {
          const name = nameOrder({ data: item });
          if (name?.toLocaleLowerCase()?.includes(search?.toLocaleLowerCase())) {
            return true;
          }
          return false;
        } else {
          return true;
        }
      }),
    [classMembers, search],
  );
  // ######   E N D  :  C L A S S   M E M B E R   L I S T

  const handleToggleStudent = (value) => {
    const listLength = classMembers?.length;
    if (listLength > 1) {
      const currentIndex = classMembers?.findIndex(
        (item) => item?.id === openAcademicProfileModal?.student?.id,
      );

      let nextIndex = currentIndex;
      if (value === 'NEXT') {
        nextIndex = currentIndex + 1;
        if (nextIndex === listLength) {
          nextIndex = 0;
        }
      }

      if (value === 'PREVIOUS') {
        nextIndex = currentIndex - 1;
        if (nextIndex === -1) {
          nextIndex = listLength - 1;
        }
      }

      setOpenAcademicProfileModal(() => ({
        id: classMembers[nextIndex]?.id,
        student: classMembers[nextIndex],
        classLevelId: selectedClass?.extra?.level?.id,
        templateId: selectedTemplate?.value,
      }));
    }
  };

  // ######   S T A R T  :  B U L K  L I S T
  const [bulkList, setBulkList] = useState<Record<string, string>>({});
  const handleBulkList = ({
    studentId,
    action,
  }: {
    studentId: string;
    action: 'ADD' | 'REMOVE';
  }) => {
    const newList = { ...bulkList };
    if (studentId) {
      if (action === 'ADD') {
        newList[studentId] = studentId;
      }

      if (action === 'REMOVE') {
        delete newList[studentId];
      }

      setBulkList(newList);
    }
  };

  const handleCheckAll = (type: 'ADD' | 'REMOVE') => {
    if (type === 'ADD') {
      const list = { ...bulkList };
      modiClassMembers?.forEach((item) => item?.id && (list[item?.id] = item?.id));
      setBulkList(list);
    }
    if (type === 'REMOVE') {
      setBulkList({});
    }
  };
  const totalBulkList = Object.values(bulkList).length;

  const isAllChecked = useMemo(() => {
    let value = true;
    modiClassMembers?.forEach((item) => {
      if (item?.id && !bulkList[item?.id]) {
        value = false;
      }
    });

    if (modiClassMembers?.length < 1) {
      value = false;
    }

    return value;
  }, [bulkList, modiClassMembers]);

  // ######   E N D  :  B U L K  L I S T

  // ######   S T A R T  : S E N D    N OT I F I C A T I O N
  const [openSendNotificationModal, setOpenNotificationModal] = useState(false);
  // ######   E N D  : S E N D    N OT I F I C A T I O N

  return (
    <div>
      <Box pad="10px 0">
        <Grid default="repeat(5,1fr)" md="repeat(5,1fr)" sm="repeat(1, 1fr)" gap="5px">
          <Box>
            <Select
              label="Session"
              placeholder="Select session..."
              loading={loadingClassLevelList}
              options={Object?.entries(groupedTermsBySessions)?.map(([sessionId, session]) => ({
                label: sessionId,
                value: session ? session[0] : {},
              }))}
              value={sessionValue}
              onChange={(value) => {
                setBulkList({});
                setSelectedTemplate(null);
                setSessionValue(value);
              }}
            />
          </Box>
          <Box>
            <Select
              label="Class"
              placeholder="Select Class..."
              loading={loadingClassLevelList}
              options={modiClassList}
              value={selectedClass}
              onChange={(value) => {
                setBulkList({});
                setSelectedTemplate(null);
                setSelectedClass(value);
              }}
            />
          </Box>
          <Box>
            <Select
              label="Template"
              placeholder="Select template..."
              loading={loadingFetch}
              options={allAcademicProfile?.map((item) => ({
                label: item?.title,
                value: item?.id,
                extra: item,
              }))}
              value={selectedTemplate}
              onChange={(value) => setSelectedTemplate(value)}
            />
          </Box>
        </Grid>

        <Box pad="10px 0">
          <Grid default="repeat(4, 1fr)" gap="5px">
            <Box pad="10px 0">
              <Input
                type="search"
                placeholder="Search by name..."
                value={search}
                onChange={(e) => setSearch(e?.tartget?.value)}
              />
            </Box>
            <div />
            <Box style={{ marginLeft: 'atuo', display: 'flex', alignItems: 'center' }}>
              {totalBulkList > 0 ? `Selected: ${totalBulkList}` : ''}
            </Box>
            <Box pad="10px 0">
              <Button
                color={'#000000'}
                fontColor="#fff"
                disabled={totalBulkList > 0 && selectedTemplate?.value ? false : true}
                onClick={() => setOpenNotificationModal(true)}
              >
                Send Notification
              </Button>
            </Box>
          </Grid>

          {loading ? (
            <Box pad="20px" display="flex">
              <Loader style={{ margin: 'auto' }} />
            </Box>
          ) : (
            <Box>
              {modiClassMembers?.length > 0 ? (
                <>
                  <Table>
                    <table>
                      <thead>
                        <tr>
                          <th style={{ width: '50px' }}>
                            <Checkbox
                              label=""
                              checked={isAllChecked}
                              onChange={(e) => handleCheckAll(isAllChecked ? 'REMOVE' : 'ADD')}
                              size="15px"
                            />
                          </th>
                          <th>Student</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {modiClassMembers?.map((item, index) => {
                          const studentName = nameOrder({ data: item }) ?? '';

                          const isExistingInBulkList = item?.id && bulkList[item?.id];
                          return (
                            <tr key={index}>
                              <td>
                                <Checkbox
                                  label=""
                                  checked={isExistingInBulkList ? true : false}
                                  onChange={(e) =>
                                    handleBulkList({
                                      studentId: item?.id || '',
                                      action: isExistingInBulkList ? 'REMOVE' : 'ADD',
                                    })
                                  }
                                  size="15px"
                                />
                              </td>
                              <td>
                                <p style={{ display: 'flex', gap: '5px' }}>
                                  <Avatar
                                    src={item?.profile_pic}
                                    name={studentName}
                                    size="30px"
                                    round
                                  />
                                  <span>
                                    {studentName} <br />
                                    <span style={{ color: Theme.PrimaryColor }}>
                                      {item?.student_id}
                                    </span>
                                  </span>
                                </p>
                              </td>
                              <td>
                                <Button
                                  color="#000000"
                                  onClick={() =>
                                    setOpenAcademicProfileModal({
                                      id: item?.id,
                                      student: {
                                        ...item,
                                        arm_id: selectedClass?.extra?.arm?.id,
                                      },
                                      classLevelId: selectedClass?.extra?.level?.id,
                                      templateId: selectedTemplate?.value,
                                      term: currentTerm,
                                    })
                                  }
                                  style={{ margin: '0' }}
                                  disabled={!selectedTemplate?.value}
                                >
                                  <i className="saf-eye" /> View Profile
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </Table>
                </>
              ) : (
                <Box>
                  <CustomEmptyState
                    image={EmptyFolder}
                    title="No student found"
                    info="There are currently records found."
                  />
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Box>

      <AcademicProfileModal
        open={openAcademicProfileModal?.student?.id ? true : false}
        onClose={() => setOpenAcademicProfileModal(null)}
        student={openAcademicProfileModal?.student}
        templateId={selectedTemplate?.value}
        toggleStudent={(value) => handleToggleStudent(value)}
        term={openAcademicProfileModal?.term}
      />
      <SendNotificationModal
        open={openSendNotificationModal}
        onClose={() => setOpenNotificationModal(false)}
        data={bulkList}
        templateId={selectedTemplate?.value}
        type={'ACADEMIC_PROFILE'}
      />
    </div>
  );
};

export default AcademicProfileReport;
