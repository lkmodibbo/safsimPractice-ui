import {
  Avatar,
  Box,
  Button,
  DropDown,
  EmptyState,
  Grid,
  Input,
  Loader,
  PageTitle,
  Select,
  Spacer,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import Media from 'react-media';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';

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
import AssignFormTeacher from 'pages/safsims-configuration/modals/assignFormTeacherModal';
import { useReactToPrint } from 'react-to-print';
import { selectCurrentStaffClassView, selectCurrentStaffSupervisor } from 'redux/users/selectors';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { useClassesSubjectTeacherGet } from './hooks/useClasses';
import ClassReport from './Report';

import usePermissions from 'general-hooks/usePermissions';
import { ArmDto, ClassLevelDto } from 'generated';
import useGetSections from 'pages/safsims-configuration/levels/hooks/useGetSections';
import { PRIVILEGES } from 'utils/privileges';
import { SelectOptionType } from 'utils/types';
import { useGenerateExcel } from './hooks/useExcelGenerate';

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
    title: 'Form Teacher',
    dataIndex: 'form_teacher',
    key: 'form_teacher',
  },
  {
    title: 'Assistant Form Teacher',
    dataIndex: 'assistant_form_teacher',
    key: 'assistant_form_teacher',
  },
  {
    title: 'Class Section',
    dataIndex: 'class_section',
    key: 'class_section',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const excelColumn = [
  { header: 'S/N', key: 'serial_no', width: 12 },
  { header: 'Class Name', key: 'class_name', width: 25 },
  { header: 'Class Short Name', key: 'class_short_name', width: 16 },
  { header: 'Class Arm', key: 'class_arm', width: 12 },
  { header: 'Form Teacher', key: 'class_form_teacher', width: 35 },
  { header: 'Supervisor', key: 'class_supervisor', width: 35 },
  { header: 'Subject Teachers', key: 'class_subject_teachers', width: 50 },
];

const ProfileCard = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: #fff;
  position: relative;
  border: 1px solid ${Theme.PrimaryBorderColor};
`;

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

const Classes = ({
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
  const { classLevelSubjectTeachers } = useClassesSubjectTeacherGet({
    termId: currentTermDefination?.term_id,
  });

  const history = useNavigate();

  // #######   S T A R T   :   P E R M I S S I O N
  const { checkPermission } = usePermissions();
  const classView_P = useMemo(() => checkPermission(PRIVILEGES.CLASSES_VIEW), [checkPermission]);
  const assignFormTeacher_P = useMemo(
    () => checkPermission(PRIVILEGES.CLASSES_ASSIGN_FORM_TEACHER),
    [checkPermission],
  );
  // #######   E N D  :   P E R M I S S I O N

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

  const classEdit = classView_P; // Determine the logged in user access level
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

  const classLevelList = useMemo(() => {
    const list_dic: Record<string, any> = {};

    displayClassLevelList?.forEach((item) => {
      const class_level_id = item?.classLevelId;

      if (!list_dic[class_level_id]) {
        list_dic[class_level_id] = item?.classLevel;
      }
    });

    return Object.values(list_dic);
  }, [displayClassLevelList]);

  const classArmList = useMemo(() => {
    const list_dic: Record<string, any> = {};

    displayClassLevelList?.forEach((item) => {
      const armId = item?.armId;

      if (!list_dic[armId]) {
        list_dic[armId] = item?.arm;
      }
    });

    return Object.values(list_dic);
  }, [displayClassLevelList]);
  // #############   E N D   :   H A N  D L E   C L A S S   L I S T

  // #############   S T A R T   :   H A N  D L E   C L A S S   L E V E L    R E P O R T
  const { downloadExcelClasses } = useGenerateExcel();
  const elementRef = useRef(null);
  const reportModalProps = {
    classLevelSubjectTeachers,
    currentTerm: currentTermDefination,
    elementRef,
  };
  const handleDowloadPdf = useReactToPrint({
    content: () => elementRef.current || null,
  });
  // #############   E N D   :   H A N  D L E   C L A S S   L E V E L    R E P O R T

  const [classData, setClassData] = useState({});
  const [fromList, setFromList] = useState(false);

  const handleRedirect = (elem) => {
    const data = {
      offset: 0,
      limit: 10,
      termId: elem.termId,
      classLevelId: elem.classLevelId,
      armId: elem.armId,
    };

    history(
      `/class-arm?arm=${elem.armId}&level=${elem.classLevelId}&term=${elem.termId}&session=${elem.sessionId}`,
    );
  };

  const handleAssignFormTeacher = (elem) => {
    const data = {
      termId: elem.termId,
      classLevelId: elem.classLevelId,
      armId: elem.armId,
      frontendId: elem.frontendId,
      mainTeacherId: elem.teacher_id,
      assistantTeacherId: elem.assistant_teacher_id,
      mainTeacherName: elem.name,
      assistantName: elem.assistant_name,
    };
    setClassData(data);
    setFromList(true);
    handleFormTeacherModal(!formTeacherModal);
  };

  const handleClassArmMenu = (elem) => {
    return [
      {
        onClick: () => handleRedirect(elem),
        label: 'View Class',
        iconLeft: 'saf-eye',
        privilege: true,
      },
      {
        label: 'Assign form Teacher',
        iconLeft: 'saf-user-cirlce-add',
        onClick: () => handleAssignFormTeacher(elem),
        privilege: assignFormTeacher_P,
      },
    ].filter(({ privilege }) => privilege === true);
  };

  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });

  const assignModalProps = {
    data: displayClassLevelList,
    teachers,
    formTeacherModal,
    fetchTeachers,
    assignFormTeachers,
    classInfo,
    buttonLoading,
    fetchListOfClassInformation,
    currentTerm: currentTermDefination?.term_id,
    listOfClassInformation,
  };

  return (
    <>
      <Box pad={padding}>
        <PageTitle>
          <Text bold title="Classes" size={Theme.H6}>
            Classes
          </Text>
        </PageTitle>

        <Box>
          <Box>
            <Grid
              default="minmax(auto, 300px) minmax(auto, 150px) minmax(auto, 150px) minmax(auto, 150px) auto max-content max-content"
              md="1fr 1fr 1fr"
              sm="1fr"
            >
              <Input placeholder="Search class" onChange={(e) => setSearchTerm(e.target.value)} />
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
              <Select
                isClearable
                placeholder="Select level"
                style={{ width: '100%' }}
                options={classLevelList
                  ?.filter((x) => displayClassLevelList.some((y) => x.id === y.classLevelId))
                  .map((item) => {
                    return {
                      label: item.short_name,
                      value: item.id,
                    };
                  })}
                value={selectedLevel}
                onChange={(value) => {
                  setSelectedArm(undefined);
                  setSelectedLevel(value);
                }}
              />
              <Select
                isClearable
                placeholder="Select arm"
                style={{ width: '100%' }}
                options={classArmList
                  ?.filter((x) => displayClassLevelList.some((y) => x.id === y.armId))
                  .map((item) => {
                    return {
                      label: item.name && item.name,
                      value: item.id && item.id,
                    };
                  })}
                value={selectedArm}
                onChange={(value) => setSelectedArm(value)}
              />
              <Box />
              <DropDown
                label={
                  <Button
                    pale
                    color={Theme.PrimaryBorderColor}
                    fontColor={Theme.PrimaryFontColor}
                    iconRight={<i className="flexibull-angle-down" />}
                  >
                    Download
                  </Button>
                }
                menuAlign="bottom left"
              >
                <li onClick={handleDowloadPdf}>
                  <span className="saf-document-text" />
                  Pdf Report
                </li>
                <li
                  onClick={() =>
                    downloadExcelClasses({
                      fileName: 'Classes report',
                      column: excelColumn,
                      classLevelSubjectTeachers: classLevelSubjectTeachers,
                    })
                  }
                >
                  <span className="saf-document" />
                  Excel Report
                </li>
              </DropDown>
            </Grid>
          </Box>

          {isLoading ? (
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
                            return (
                              <ProfileCard key={index}>
                                <Box pad="15px">
                                  <Grid sm="max-content auto" gap="15px" alignItems="center">
                                    <Box
                                      style={{
                                        position: 'absolute',
                                        top: '15px',
                                        right: '15px',
                                      }}
                                    >
                                      <DropDown
                                        label={
                                          <Button
                                            color={Theme.PrimaryFade}
                                            fontColor={Theme.PrimaryGrey}
                                            pad="0 10px"
                                            icon={<i className="saf-more" />}
                                          />
                                        }
                                        menuAlign="bottom right"
                                        trigger="click"
                                        menuList={handleClassArmMenu(elem)}
                                      />
                                    </Box>
                                    <Box onClick={() => handleRedirect(elem)}>
                                      <Text
                                        block
                                        onClick={() => handleRedirect(elem)}
                                        color={Theme.PrimaryColor}
                                        style={{ cursor: 'pointer', fontWeight: '500' }}
                                      >
                                        {elem.level_short_name} {elem.arm_name}{' '}
                                      </Text>
                                      <Spacer />
                                      <Text color={Theme.PrimaryGrey}>{elem.level_name}</Text>
                                    </Box>
                                  </Grid>
                                </Box>
                                <Box
                                  pad="10px 15px"
                                  style={{
                                    borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                                  }}
                                  onClick={() => handleRedirect(elem)}
                                >
                                  <Grid sm="1fr 1fr" gap="15px" alignItems="center">
                                    <Box>
                                      <Text block size={Theme.Small}>
                                        {' '}
                                        <b>Form Teacher</b>{' '}
                                      </Text>

                                      {elem?.name ? (
                                        <Text style={{ marginTop: '5px' }}> {elem.name} </Text>
                                      ) : (
                                        <Text color={Theme.PrimaryGrey} size={Theme.Small}>
                                          No Form Teacher assigned
                                        </Text>
                                      )}
                                    </Box>
                                    <Box>
                                      <Text block size={Theme.Small}>
                                        {' '}
                                        <b>Asst. Form Teacher</b>{' '}
                                      </Text>
                                      {elem?.assistant_name ? (
                                        <Text style={{ marginTop: '5px' }}>
                                          {elem?.assistant_name}
                                        </Text>
                                      ) : (
                                        <Text color={Theme.PrimaryGrey} size={Theme.Small}>
                                          No assistant assigned
                                        </Text>
                                      )}
                                    </Box>
                                    <Box>
                                      <Text block size={Theme.Small}>
                                        {' '}
                                        <b>Class section</b>{' '}
                                      </Text>
                                      {elem?.classLevel?.section ? (
                                        <Text style={{ marginTop: '5px' }}>
                                          {elem?.classLevel?.section?.title}
                                        </Text>
                                      ) : (
                                        <Text color={Theme.PrimaryGrey} size={Theme.Small}>
                                          No class section assigned
                                        </Text>
                                      )}
                                    </Box>
                                  </Grid>
                                </Box>
                              </ProfileCard>
                            );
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
                              {filteredResults
                                .sort((a, b) => (a.levelOrder || 0) - (b.levelOrder || 0))
                                .map((elem, index) => {
                                  return (
                                    <tr className={`target${index}`} key={elem.frontendId}>
                                      <td style={{ width: '50px' }}>{index + 1}</td>
                                      <td>
                                        <Text
                                          block
                                          onClick={() => handleRedirect(elem)}
                                          bold
                                          color={Theme.PrimaryColor}
                                          style={{ cursor: 'pointer' }}
                                        >
                                          {elem.level_short_name} {elem.arm_name}{' '}
                                        </Text>
                                        <Text color={Theme.PrimaryGrey}>{elem.level_name}</Text>
                                      </td>
                                      <td>
                                        <Box display="flex" style={{ alignItems: 'center' }}>
                                          <Box margin="0 10px 0 0">
                                            {elem.photo && (
                                              <Avatar
                                                round
                                                src={elem.photo}
                                                size="24px"
                                                name={elem.name}
                                                // style={{
                                                //   border: `1px solid ${Theme.PrimaryColor}`,
                                                //   boxShadow:
                                                //     '0 5px 15px rgba(0, 102, 245, .24)',
                                                // }}
                                              />
                                            )}
                                          </Box>
                                          <Box>
                                            <Text block>{elem.name}</Text>
                                            {/* <Text size="10px" color={Theme.PrimaryGrey}>
                                                    {elem.teacher_staff_id}
                                                  </Text> */}
                                          </Box>
                                        </Box>
                                      </td>
                                      <td>
                                        <Box display="flex" style={{ alignItems: 'center' }}>
                                          <Box margin="0 10px 0 0">
                                            {elem.assistant_photo && (
                                              <Avatar
                                                round
                                                src={elem.assistant_photo}
                                                size="24px"
                                                name={elem.name}
                                              />
                                            )}
                                          </Box>
                                          <Box>
                                            <Text block>{elem.assistant_name}</Text>
                                            {/* <Text size="10px" color={Theme.PrimaryGrey}>
                                                    {elem.assistant_teacher_staff_id}
                                                  </Text> */}
                                          </Box>
                                        </Box>
                                      </td>
                                      <td>
                                        <Text>{elem?.classLevel?.section?.title}</Text>
                                      </td>
                                      <td>
                                        {/* <Button color={Theme.PrimaryFontColor} onClick={() => handleRedirect(elem)} fontColor="#fff" height={30} style={{ marginTop: '0px' }}> <Text size="12px"> View Details </Text> </Button> */}
                                        <DropDown
                                          label={
                                            <Box
                                              round
                                              background={Theme.PrimaryFade}
                                              fontColor={Theme.PrimaryGrey}
                                              pad="2px 5px"
                                            >
                                              <i className="saf-more" />
                                            </Box>
                                          }
                                          menuAlign="bottom right"
                                          menuList={handleClassArmMenu(elem)}
                                        />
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
        <AssignFormTeacher
          open={formTeacherModal}
          close={() => handleFormTeacherModal(false)}
          classData={classData}
          fromList={fromList}
          {...assignModalProps}
        />
      </Box>
      <ClassReport {...reportModalProps} />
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

export default connect(mapStateToProps, mapDispatchToProps)(Classes);
