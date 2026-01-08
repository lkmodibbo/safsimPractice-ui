import {
  Avatar,
  Box,
  Button,
  ButtonGroup,
  CardSection,
  DashCard,
  DropDown,
  FlexiPagination,
  FlexiPie,
  Grid,
  Input,
  Loader,
  Select,
  Spacer,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import { Badge } from 'components/Badge';
import { CustomEmptyState } from 'components/EmptyState';
import PageTitleComponent from 'components/PageTitleComponent';
import { Wrapper } from 'components/filterWrapper/wrapper';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import moment from 'moment';
import { darken, lighten } from 'polished';
import { Fragment, useContext, useEffect, useMemo, useState } from 'react';
import Media from 'react-media';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchListOfClassInformationStart } from 'redux/class-information/actions';
import { selectListOfClassInformation } from 'redux/class-information/selectors';
import { selectCurrentTerm, selectSchoolInfo } from 'redux/configuration/selector';
import { fetchParentsStart } from 'redux/parent/actions';
import { selectParentList } from 'redux/parent/selectors';
import {
  select_safsims_headteacher_exclusive,
  select_safsims_student_create,
  select_safsims_student_delete,
  select_safsims_student_edit,
  select_safsims_student_profile_view,
  select_safsims_student_view,
} from 'redux/privileges/selectors';
import {
  bulkStudentUploadStart,
  deleteStudentStart,
  downloadXLSXTempleteStart,
  fetchAllStudentStart,
  fetchCountriesStart,
  fetchLgaStart,
  fetchStatesStart,
  fetchStudentsStatsStart,
  filterStudentsStart,
  handleBulkModalAction,
  handleCreateModal,
  handleEditAction,
  handleLinkParentModalAction,
  handleSoftDeleteAction,
  handleStudentProfileAction,
  linkParentStart,
  resetEverythingAction,
} from 'redux/student/action';
import {
  selectBulkModal,
  selectButtonProgress,
  selectDeleteModal,
  selectDownloading,
  selectEdit,
  selectLinkModal,
  selectLoading,
  selectModal,
  selectStats,
  selectStudentProfileData,
  selectTotalStudents,
} from 'redux/student/selectors';
import { createStructuredSelector } from 'reselect';
import styled, { ThemeContext } from 'styled-components';
import { OverlappingUsers } from '../../components/OverlappingImg';
import StudentBulkUpload from './modals/bulkUpload';
import DeleteStudentModal from './modals/deleteStudent';
import LinkParentModal from './modals/linkParent';

import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

import PosthogFeedbackWidget from 'components/posthogFeedbackWidget';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useClassInformationGet from 'general-hooks/useClassInformationGet';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import usePermissions from 'general-hooks/usePermissions';
import useStudentsTermlyGet from 'general-hooks/useStudentsTermlyGet';
import useStudentsTermlyStatisticsGet from 'general-hooks/useStudentsTermlyStatisticsGet';
import useGetSections from 'pages/safsims-configuration/levels/hooks/useGetSections';
import { useSelector } from 'react-redux';
import { handleFeedBackAction } from 'redux/parent/actions';
import { selectFeedbackModal } from 'redux/parent/selectors';
import { NPS_ID } from 'utils/constants';
import { PRIVILEGES } from 'utils/privileges';
import { nameOrder } from 'utils/utils';
import { useGenerateExcel } from './hooks/useExcelGenerateReport';
import useGetParentsLinked from './hooks/useParentsLinkedGet';
import { useStudentReport } from './hooks/useStudentReport';
import MessageStudentModal from './modals/MessageStudentModal';
import AssignClassModal from './modals/assignClassModal';
import StudentReport from './studentReport';

const columns = [
  {
    title: 'Student',
    dataIndex: 'student',
    key: 'name',
  },
  {
    title: 'Gender',
    dataIndex: 'gender',
    key: 'gender',
  },
  {
    title: 'Level',
    dataIndex: 'level',
    key: 'level',
  },
  {
    title: 'Class',
    dataIndex: 'class',
    key: 'class',
  },
  {
    title: 'Parent/Guardian',
    dataIndex: 'parent_guardian',
    key: 'parent_guardian',
  },
  {
    title: 'Date Created',
    dataIndex: 'date_created',
    key: 'dateCreated',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const excelColumn = [
  { header: 'S/NO', key: 'serial_no', width: 10 },
  { header: 'Student ID.', key: 'student_id', width: 20 },
  { header: 'First Name', key: 'first_name', width: 32 },
  { header: 'Surname', key: 'surname', width: 15 },
  { header: 'Other Name', key: 'other_names', width: 25 },
  { header: 'Gender', key: 'gender', width: 10 },
  { header: 'Class', key: 'class_level_name', width: 40 },
  { header: 'Class Arm', key: 'arm_name', width: 35 },
];

const lmsExcelColumn = [
  { header: 'useralias', key: 'student_id', width: 20 },
  { header: 'fullname', key: 'full_name', width: 40 },
  { header: 'email', key: 'email', width: 32 },
  { header: 'role', key: 'role', width: 15 },
  { header: 'class', key: 'class_level_name', width: 25 },
  { header: 'category', key: 'class_category', width: 18 },
  { header: 'phone', key: 'phone', width: 25 },
  { header: 'classarm', key: 'arm_name', width: 25 },
];

const ProfileCard = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: #fff;
  position: relative;
  border: 1px solid ${Theme.PrimaryBorderColor};
`;

const StudentManagement = ({
  createModalDisplay,
  linkModal,
  //loading,
  handleLinkModal,
  modal,
  parentList,
  getAllStudents,
  fetchParents,
  //studentList,
  linkParent,
  handleStudentProfileData,
  resetEverything,
  buttonProgress,
  fetchStates,
  fetchLga,
  handleEditStudent,
  handleStudentBulkModal,
  bulkStudentUpload,
  downloadXLSXTemplete,
  bulkModal,
  totalStudents,
  fetchStudentsStats,
  //stats,
  filterStudents,
  deleteModal,
  deleteStudent,
  handleDeleteModal,
  studentProfileData,
  studentView,
  studentCreate,
  headTeacher,
  studentEdit,
  studentDelete,
  studentProfileView,
  downloading,
  currentTerm,
  fetchClassList,
  listOfClasses,
  feedbackToggle,
  handleFeedbackToggle,
}) => {
  const schoolInfo = useSelector(selectSchoolInfo);

  const { downloadExcelStudentClassByClass, lmsDownloadStudentExcel } = useGenerateExcel({
    schoolInfo,
  });

  // ##### S T A R T  : P E R M I S S I O N
  const { checkPermission } = usePermissions();

  const studentProfileView_P = useMemo(
    () => checkPermission([PRIVILEGES.STUDENT_PROFILE_VIEW1, PRIVILEGES.STUDENT_PROFILE_VIEW2]),
    [checkPermission],
  );

  const studentCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.STUDENT_CREATE),
    [checkPermission],
  );
  const studentCreateBulk_P = useMemo(
    () => checkPermission(PRIVILEGES.STUDENT_BULK_CREATE),
    [checkPermission],
  );

  const studentEdit_P = useMemo(() => checkPermission(PRIVILEGES.STUDENT_EDIT), [checkPermission]);
  const studentDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.STUDENT_DELETE),
    [checkPermission],
  );
  // ##### E N D  : P E R M I S S I O N

  const [statusTagValue, setStatusTagValue] = useState({
    label: 'Select status',
    value: '',
  });
  const [sectionTagValue, setSectionTagValue] = useState({
    label: 'Select class section',
    value: '',
  });
  const [classLevelTagValue, setClassLevelTagValue] = useState({
    label: 'Select class level',
    value: '',
  });

  const [unassigned, setUnassigned] = useState(false);
  const [openMessageStudentModal, setOpenMessageStudentModal] = useState(false);

  const paginationDefault = {
    offset: 0,
    limit: 10,
  };

  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
    allTerms,
    currentTermDTO,
  } = useGroupTermsBySessions({});

  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const filterPayload = {
    ...paginationDefault,
    termId: selectedTerm?.value?.term_id,
    status: statusTagValue?.value,
    sectionId: sectionTagValue?.value,
    classLevelId: classLevelTagValue?.value,
    sortBy: sortConfig.key,
    sortDir: sortConfig.direction,
    unassigned,
  };

  const {
    students: studentList,
    loading,
    setSearchText,
    limit,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
    fetchTermlyStudents,
    refetch,
  } = useStudentsTermlyGet(filterPayload);

  const {
    loadingReport,
    allStudent,
    studentList: allStudentList,
    studentListElementRef,
    setLoadingReport,
    handleDowload,
    getAllStudent,
  } = useStudentReport(filterPayload);

  const { allLinkedParents } = useGetParentsLinked();

  const { studentsTermlyStats: stats } = useStudentsTermlyStatisticsGet({
    termId: selectedTerm?.value?.term_id,
  });

  useEffect(() => {
    const payload = {
      termId: currentTerm,
    };
    fetchClassList(payload);
    fetchParents({ offset: 0, limit: -1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bulkStudentUploadProps = {
    buttonProgress,
    downloading,
    downloadXLSXTemplete,
    bulkStudentUpload,
    currentTerm,
    listOfClasses,
  };

  const [studentDetail, setStudentDetail] = useState({});
  const ThemeDefault = useContext(ThemeContext);

  const isStudentWithoutClass = (student) => {
    return !student?.arm_name && !student?.class_level_id;
  };

  const handlePdfReportDownload = () => {
    getAllStudent(() => {
      handleDowload();

      setTimeout(() => {
        setLoadingReport(false);
      }, 10000);
    });
  };

  const handleExcelReportDownload = () => {
    getAllStudent(() => {
      downloadExcelStudentClassByClass({
        fileName: 'Report Student List',
        column: excelColumn,
        students: allStudent,
        parents: allLinkedParents,
      });

      setLoadingReport(false);
    });
  };

  const handleExcelReportDownloadLMS = () => {
    getAllStudent(() => {
      lmsDownloadStudentExcel({
        fileName: 'LMS Student List',
        column: lmsExcelColumn,
        students: allStudentList,
      });

      setLoadingReport(false);
    });
  };

  const handleMenu = (student) => {
    const id = student?.student_id;
    const isWithoutClass = isStudentWithoutClass(student);

    return [
      {
        onClick: () => viewProfile(id),
        label: 'View Profile',
        iconLeft: 'saf-eye',
        privilege: studentProfileView_P,
      },
      {
        onClick: () => {
          handleEdit(id);
        },
        label: 'Edit Student',
        iconLeft: 'saf-user-edit',
        privilege: studentEdit_P,
      },
      {
        onClick: () => {
          handleAssignClass(id);
        },
        label: 'Assign Class',
        iconLeft: 'saf-user-cirlce-add',
        privilege: studentEdit_P && isWithoutClass,
      },
      {
        onClick: () => {
          handleSendMessage(id);
        },
        label: 'Message Parent/Guardian',
        iconLeft: 'saf-messages-2',
        privilege: studentEdit_P,
      },
      {
        onClick: () => {
          handleLinkParent(id);
        },
        label: 'Link Parent/Guardian',
        iconLeft: 'saf-link-21',
        privilege: studentEdit_P,
      },
      {
        onClick: () => handleDelete(id),
        label: 'Delete Student',
        iconLeft: 'saf-trash',
        privilege: studentDelete_P,
        color: Theme.PrimaryRed,
      },
    ].filter(({ privilege }) => privilege === true);
  };

  let history = useNavigate();

  const viewProfile = (id) => {
    const student = studentList.filter((item) => {
      return item.student_id === id;
    })[0];
    handleStudentProfileData(student);
    if (student?.id) {
      history(`/student-profile/${student.id}`);
    }
  };

  const handleEdit = (id) => {
    const student = studentList?.find((item) => item.student_id === id);
    const studentBio = {
      student_id: student?.student_id,
      first_name: student?.first_name,
      surname: student?.surname,
      other_names: student?.other_names,
      gender: student?.gender,
      email: student?.email,
      phone: student?.phone,
      dob: student?.dob,
      height: student?.height,
      weight: student?.weight,
      country: {
        label: student?.country && student?.country.name,
        value: student?.country,
        iso3: student?.country && student?.country.iso3,
      },
      // @ts-ignore
      city: student?.city
        ? {
            // @ts-ignore
            label: student?.city && student?.city.name,
            // @ts-ignore
            value: student?.city,
          }
        : null,
      state: student?.state
        ? {
            label: student?.state.state_name,
            value: student?.state,
          }
        : null,
      lga: student?.lga
        ? {
            // @ts-ignore
            label: student?.lga?.lga_name,
            value: student?.lga,
          }
        : null,
      home_address: student?.home_address,
    };
    const studentOtherInfo = {};
    // handleEditStudent(student, studentBio, studentOtherInfo);
    navigate(`/student-management/edit-student/${student?.id}`);
  };

  const studentData = studentList?.map((student) => {
    return {
      student: nameOrder({ data: student }),
      student_id: student.student_id,
      gender: student.gender === 'MALE' ? 'M' : 'F',
      level: student.class_level_name === null ? '--/-- ' : student.class_level_name,
      class:
        student.class_level_name === null
          ? 'Unassigned'
          : `${student.class_level_name} ${student.arm_name}`,
      parent_guardian: student.parents,
      date_created: moment(student.date_created).format('YYYY-MM-DD'),
      status: student.active_status,
      profile_pic: `${student?.profile_pic}?id=${Date.now()}`,
      class_level_id: student?.class_level_id,
      arm_name: student?.arm_name,
    };
  });

  const handleDelete = (id) => {
    const student = studentList.find((item) => item.student_id === id);
    handleStudentProfileData(student);
    handleDeleteModal(!deleteModal);
  };

  const handleClose = () => {
    createModalDisplay(false);
    resetEverything();
  };

  const handleDeleteStudent = () => {
    deleteStudent(studentProfileData.id);
    history(`/student-management`);
  };

  const handleLinkParent = (id) => {
    const student = studentList.find((item) => item.student_id === id);
    setStudentDetail(student);
    handleLinkModal(!linkModal);
  };

  const handleSendMessage = (id) => {
    const student = studentList?.find((item) => item.student_id === id);
    setStudentDetail(student);
    setOpenMessageStudentModal(true);
  };

  const linkModalData = {
    linkParent,
    studentDetail,
    parentList,
    buttonProgress,
  };

  const [assignClassModal, setAssignClassModal] = useState(false);

  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });

  const { onOpenFeedback, FeedbackModal } = PosthogFeedbackWidget({
    id: NPS_ID,
    type: 'NPS',
    question: 'How likely are you to recommend SAFSIMS to other schools?',
  });

  useEffect(() => {
    if (feedbackToggle) {
      onOpenFeedback();
      handleFeedbackToggle(false);
    }
  }, [feedbackToggle, onOpenFeedback, handleFeedbackToggle]);

  const { fetchClassInfo, classInformationList } = useClassInformationGet({ termId: currentTerm });
  useEffect(() => {
    if (selectedTerm?.value?.term_id) {
      fetchClassInfo({ termId: selectedTerm?.value?.term_id });
    }
  }, [fetchClassInfo, selectedTerm?.value?.term_id]);

  const handleAssignClass = (id) => {
    const student = studentList?.find((item) => item.student_id === id);
    setStudentDetail(student);
    setAssignClassModal(true);
  };

  const { sections } = useGetSections();

  const { classLevels: listOfClassLevel } = useClassLevelsFetch();

  const navigate = useNavigate();

  useEffect(() => {
    resetEverything();
  }, [resetEverything]);

  return (
    <Wrapper
      render={(
        handlePagination,
        changePageSize,
        search,
        currentPage,
        pageSize,
        filter,
        allFilters,
        removeTag,
      ) => {
        let fitersKeys = [];
        let Tags = [];
        for (let key in allFilters) {
          fitersKeys.push(key);
          Tags.push({ key, value: allFilters[key] });
        }
        const tags = Tags.filter((item) => item.key !== 'limit' && item.key !== 'offset');
        const studentsStatusTag = (arr) => {
          const studentStatusItem = arr.filter((item) => item.key === 'status')[0];
          return (
            <Tag
              onClose={(e) => {
                removeTag(studentStatusItem, fetchTermlyStudents);
                setStatusTagValue({ label: 'Select status', value: '' });
              }}
              round
              spaceRight
            >
              {studentStatusItem.value === 'ACTIVE'
                ? 'ACTIVE'
                : studentStatusItem.value === 'INACTIVE'
                ? 'INACTIVE'
                : 'ALL'}
            </Tag>
          );
        };
        const sectionTag = (arr) => {
          const sectionItem = arr?.find((item) => item.key === 'sectionId');
          return (
            <Tag
              onClose={(e) => {
                removeTag(sectionItem, fetchTermlyStudents);
                setSectionTagValue({ label: 'Select class section', value: '' });
              }}
              round
              spaceRight
            >
              Section: {sectionTagValue.label}
            </Tag>
          );
        };

        const classLevelTag = (arr) => {
          const classLevelItem = arr?.find((item) => item.key === 'classLevelId');
          return (
            <Tag
              onClose={(e) => {
                removeTag(classLevelItem, fetchTermlyStudents);
                setClassLevelTagValue({ label: 'Select class level', value: '' });
              }}
              round
              spaceRight
            >
              Level: {classLevelTagValue.label}
            </Tag>
          );
        };

        const unassignedTag = (arr) => {
          const unassignedItem = arr?.find((item) => item.key === 'unassigned');
          return (
            <Tag
              onClose={(e) => {
                removeTag(unassignedItem, fetchTermlyStudents);
                setClassLevelTagValue({ label: 'Select class level', value: '' });
                setUnassigned(false);
              }}
              round
              spaceRight
            >
              Unassigned
            </Tag>
          );
        };
        return (
          <Box pad={padding}>
            <PageTitleComponent title="Student" />
            <Box margin="0 0 40px 0" maxWidth="1200px">
              <Grid default="150px repeat(3, 1fr)" md="150px repeat(3, 1fr)" sm="1fr" gap="20px">
                <DashCard
                  elevate="none"
                  color={lighten(0.5, ThemeDefault.PrimaryRed)}
                  style={{ border: `1px solid ${ThemeDefault.PrimaryRed}` }}
                >
                  <CardSection valign="center">
                    <Box align="center">
                      <i
                        className="saf-teacher"
                        style={{
                          fontSize: '60px',
                          color: ThemeDefault.PrimaryRed,
                        }}
                      />
                    </Box>
                  </CardSection>
                </DashCard>
                <DashCard elevate="none" color={darken(0.28, ThemeDefault.PrimaryRed)}>
                  <CardSection topLeft>
                    <Text size="26px">{stats?.total}</Text>
                  </CardSection>
                  <CardSection bottomLeft>Total Student</CardSection>
                  <CardSection topRight>
                    <Box align="right">
                      <Text block color={Theme.PrimaryGreen}>
                        Active Student
                      </Text>
                      <Text size="16px">{stats?.total_active}</Text>
                    </Box>
                  </CardSection>
                  <CardSection bottomRight>
                    <Box align="right">
                      <Text block color="#FFF" align="right">
                        Deactivated Student
                      </Text>
                      <Text size="16px">{stats?.total_inactive}</Text>
                    </Box>
                  </CardSection>
                </DashCard>
                <DashCard color={Theme.PrimaryColor}>
                  <CardSection topLeft>
                    <Text color="#FFF" size="26px">
                      {stats?.total_in_current_term}
                    </Text>
                  </CardSection>
                  <CardSection color="#FFF" bottomLeft>
                    <Text color="#FFF">Total students in current term</Text>
                  </CardSection>
                </DashCard>
                <Box>
                  <DashCard elevate="none">
                    <CardSection left style={{ width: '120px', alignItems: 'flex-end' }}>
                      <FlexiPie
                        doughnut
                        radius={40}
                        thickness={5}
                        xData={[`Male`, `Female`]}
                        colors={[Theme.PrimaryBlue, '#fb5e9a']}
                        yData={[
                          {
                            uv: stats?.total_males,
                          },
                          {
                            uv: stats?.total_females,
                          },
                        ]}
                      />
                    </CardSection>
                    <CardSection topRight>
                      <Text block color={ThemeDefault.PrimaryBlue} size="16px">
                        {stats?.total_males}
                      </Text>{' '}
                      <Text color={Theme.PrimaryFontColor}>Male </Text>
                    </CardSection>
                    <CardSection bottomRight>
                      <Text block color="#fb5e9a" size="16px">
                        {stats?.total_females}
                      </Text>{' '}
                      <Text color={Theme.PrimaryFontColor}>Female</Text>
                    </CardSection>
                  </DashCard>
                </Box>
              </Grid>
            </Box>

            <Box>
              <Box margin="0 0 18px 0">
                <Grid
                  default="minmax(auto, 300px)  minmax(auto, 180px) minmax(auto, 150px) minmax(auto, 150px) auto  max-content max-content"
                  md="minmax(auto, 300px)  minmax(auto, 150px) minmax(auto, 150px) minmax(auto, 150px) auto max-content max-content"
                  sm="1fr"
                >
                  <Box style={{ display: 'flex' }}>
                    <Select
                      label="Session"
                      value={sessionValue}
                      spaceRight
                      options={Object.keys(groupedTermsBySessions).map((item) => ({
                        label: item,
                        value: groupedTermsBySessions[item],
                      }))}
                      onChange={(e) => {
                        setSessionValue(e);
                        setSelectedTerm(null);
                        setSelectTermOptions(e.value);
                      }}
                      style={{ width: '100%' }}
                    />
                    <Select
                      label="Term"
                      value={selectedTerm}
                      options={selectTermOptions.map((item) => ({
                        label: `${item.school_term_definition?.term_definition?.description}`,
                        value: item,
                      }))}
                      onChange={(e) => {
                        setSelectedTerm(e);
                      }}
                      style={{ width: '100%' }}
                    />
                  </Box>
                  <Box>
                    <Select
                      block
                      value={sectionTagValue}
                      placeholder="Select class section"
                      options={sections?.map((section) => ({
                        label: section?.title,
                        value: section?.id,
                      }))}
                      onChange={(e) => {
                        filter(e, 'sectionId', filterStudents);
                        setSectionTagValue(e);
                      }}
                    />
                  </Box>
                  <Box>
                    <Select
                      block
                      value={classLevelTagValue}
                      placeholder="Select class level"
                      options={[
                        { label: 'Unassigned', value: '' },
                        ...listOfClassLevel?.map((item) => {
                          return {
                            label: item.short_name,
                            value: item.id,
                          };
                        }),
                      ]}
                      onChange={(e) => {
                        if (e?.label === 'Unassigned') {
                          setUnassigned(true);
                          filter(e, 'unassigned', filterStudents);
                        } else {
                          setClassLevelTagValue(e);
                          filter(e, 'classLevelId', filterStudents);
                        }
                      }}
                    />
                  </Box>
                  <Box>
                    <Select
                      block
                      value={statusTagValue}
                      placeholder="Select status"
                      options={[
                        { label: 'Active', value: 'ACTIVE' },
                        { label: 'Inactive', value: 'INACTIVE' },
                        { label: 'All', value: '' },
                      ]}
                      onChange={(e) => {
                        filter(e, 'status', filterStudents);
                        setStatusTagValue(e);
                      }}
                    />
                  </Box>
                  <Box />
                </Grid>
              </Box>
              <Box
                style={{
                  borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                  borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                  padding: '10px 0',
                }}
              >
                <Grid
                  default="max-content auto max-content max-content max-content max-content"
                  alignItems="center"
                >
                  <Box>
                    <Input
                      name="search"
                      placeholder="search students"
                      style={{ width: '300px' }}
                      onKeyUp={(e) => {
                        setSearchText(e.target.value);
                      }}
                    />
                  </Box>
                  <Box />
                  <>
                    <DropDown
                      label={
                        <Button
                          pale
                          color={Theme.PrimaryBorderColor}
                          fontColor={Theme.PrimaryFontColor}
                          iconRight={<i className="flexibull-angle-down" />}
                          progress={loadingReport}
                          disabled={loadingReport}
                        >
                          Export as
                        </Button>
                      }
                      menuAlign="bottom left"
                    >
                      <li onClick={handlePdfReportDownload}>
                        <span className="saf-document-text" />
                        Pdf Report
                      </li>
                      <li onClick={handleExcelReportDownload}>
                        <span className="saf-document" />
                        Excel Report
                      </li>
                      <li onClick={handleExcelReportDownloadLMS}>
                        <span className="saf-document-text-1" />
                        Excel Report {`(LMS)`}
                      </li>
                    </DropDown>
                    <PermissionChecker permission={studentCreateBulk_P || studentCreate_P}>
                      <ButtonGroup>
                        {studentCreateBulk_P ? (
                          <Button
                            pale
                            // color="rgba(0,0,0,0)"
                            onClick={() => handleStudentBulkModal(bulkModal)}
                          >
                            {' '}
                            Bulk Upload Student
                          </Button>
                        ) : null}
                        {studentCreate_P ? (
                          <Button onClick={() => navigate('/student-management/create-student')}>
                            Create Student
                          </Button>
                        ) : null}
                      </ButtonGroup>
                    </PermissionChecker>
                  </>
                </Grid>
              </Box>
              {tags.length ? (
                <Box pad="30px 0px 10px 0px">
                  {fitersKeys.includes('status') ? studentsStatusTag(Tags) : null}
                  {fitersKeys.includes('sectionId') ? sectionTag(Tags) : null}
                  {fitersKeys.includes('classLevelId') ? classLevelTag(Tags) : null}
                  {fitersKeys.includes('unassigned') ? unassignedTag(Tags) : null}
                </Box>
              ) : null}
              {loading ? (
                <Box pad="150px 0">
                  <Loader color={Theme.PrimaryColor} section />
                </Box>
              ) : (
                <Fragment>
                  {studentData?.length ? (
                    <Fragment>
                      <Media query="(max-width: 480px)">
                        {(matches) => {
                          return matches ? (
                            <Grid sm="1fr">
                              {studentData &&
                                studentData.map((elem, index) => {
                                  const id = elem.student_id;
                                  const student_name = elem.student;
                                  const status = elem.status;
                                  const date = elem.date_created;
                                  const profile_pic = elem.profile_pic;
                                  const parent = elem.parent_guardian;
                                  const level = elem.level;
                                  const classArm = elem.class;

                                  return (
                                    <ProfileCard>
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
                                              menuList={handleMenu(elem)}
                                            />
                                          </Box>
                                          <Box
                                            onClick={
                                              studentProfileView_P
                                                ? () => viewProfile(id)
                                                : () => {}
                                            }
                                          >
                                            <Avatar
                                              round
                                              src={profile_pic}
                                              size="50px"
                                              name={student_name}
                                            />
                                          </Box>
                                          <Box
                                            onClick={
                                              studentProfileView_P
                                                ? () => viewProfile(id)
                                                : () => {}
                                            }
                                          >
                                            <Text
                                              block
                                              size={Theme.Paragraph}
                                              style={{ fontWeight: '500' }}
                                            >
                                              {student_name}
                                            </Text>
                                            <Spacer />
                                            <Text color={Theme.PrimaryGrey} size={Theme.Paragraph}>
                                              {id}
                                            </Text>
                                            <Text
                                              color={Theme.PrimaryGrey}
                                              size={Theme.Paragraph}
                                              style={{ margin: '0 5px' }}
                                            >
                                              &#x2022;
                                            </Text>
                                            <Text color={Theme.PrimaryGrey} size={Theme.Paragraph}>
                                              {classArm}
                                            </Text>
                                            <Spacer />
                                          </Box>
                                        </Grid>
                                      </Box>
                                      <Box
                                        pad="5px 15px"
                                        style={{
                                          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                                        }}
                                        onClick={
                                          studentProfileView_P ? () => viewProfile(id) : () => {}
                                        }
                                      >
                                        <Grid sm="max-content auto" gap="15px" alignItems="center">
                                          <Box>
                                            {status === 'ACTIVE' ? (
                                              <Tag
                                                color={Theme.PrimaryGreen}
                                                style={{
                                                  border: 'none',
                                                  borderRadius: Theme.SecondaryRadius,
                                                  cursor: 'pointer',
                                                  padding: '10px',
                                                }}
                                              >
                                                <Text
                                                  size={Theme.Small}
                                                  color={darken(0.2, Theme.PrimaryGreen)}
                                                  bold
                                                >
                                                  Active
                                                </Text>
                                              </Tag>
                                            ) : (
                                              <Tag
                                                color={Theme.PrimaryRed}
                                                style={{
                                                  border: 'none',
                                                  borderRadius: Theme.SecondaryRadius,
                                                  cursor: 'pointer',
                                                }}
                                              >
                                                <Text
                                                  size={Theme.Small}
                                                  color={darken(0.2, Theme.PrimaryRed)}
                                                >
                                                  Inactive
                                                </Text>
                                              </Tag>
                                            )}
                                          </Box>
                                          <Box>
                                            <OverlappingUsers>
                                              {parent
                                                ? parent.map((item, index) => {
                                                    return (
                                                      <Avatar
                                                        data-title={nameOrder({ data: item })}
                                                        onClick={() =>
                                                          history(
                                                            `/parent-profile/${item.parent_id}`,
                                                          )
                                                        }
                                                        key={item.parent_id}
                                                        className="member-overlap-item"
                                                        src={
                                                          item.profile_pic ||
                                                          'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                                                        }
                                                        size="30px"
                                                        round
                                                      />
                                                    );
                                                  })
                                                : ''}
                                            </OverlappingUsers>
                                          </Box>
                                        </Grid>
                                      </Box>
                                    </ProfileCard>
                                  );
                                })}
                            </Grid>
                          ) : (
                            <Table
                              naked
                              hasShadow
                              striped
                              cellPad="12px 15px"
                              style={{
                                paddingBottom: '100px',
                                marginBottom: '-150px',
                              }}
                            >
                              <table>
                                <thead>
                                  <tr>
                                    {columns &&
                                      columns.map((elem, index) => {
                                        return (
                                          <th key={elem.key ? elem.key : index}>
                                            {elem.title}{' '}
                                            {['name', 'gender', 'dateCreated'].includes(
                                              elem?.key,
                                            ) && (
                                              <i
                                                className={`demo-icon ${
                                                  sortConfig.key === elem.key &&
                                                  sortConfig.direction === 'asc'
                                                    ? 'saf-arrow-up-2'
                                                    : 'saf-arrow-down-1'
                                                }`}
                                                title={`Sort in ${
                                                  sortConfig.key === elem.key &&
                                                  sortConfig.direction === 'asc'
                                                    ? 'Descending'
                                                    : 'Ascending'
                                                } Order`}
                                                onClick={() => handleSort(elem.key)}
                                                style={{ cursor: 'pointer' }}
                                              ></i>
                                            )}
                                          </th>
                                        );
                                      })}
                                  </tr>
                                </thead>
                                <tbody>
                                  {studentData &&
                                    studentData.map((elem, index) => {
                                      const id = elem.student_id;
                                      const student_name = elem.student;
                                      const status = elem.status;
                                      const date = elem.date_created;
                                      const profile_pic = elem.profile_pic;
                                      const parent = elem.parent_guardian;
                                      const level = elem.level;
                                      const classArm = elem.class;

                                      return (
                                        <tr key={index}>
                                          <td key="student" data-label="student">
                                            <Box
                                              onClick={
                                                studentProfileView_P
                                                  ? () => viewProfile(id)
                                                  : () => {}
                                              }
                                              display="inline-flex"
                                              style={{
                                                alignItems: 'center',
                                                cursor: 'pointer',
                                              }}
                                            >
                                              <Avatar
                                                round
                                                src={profile_pic}
                                                size="24px"
                                                name={student_name}
                                              />
                                              <Box style={{ marginLeft: '10px' }}>
                                                <Text block>{student_name}</Text>
                                                <Text color={Theme.PrimaryColor}>{id}</Text>
                                              </Box>
                                            </Box>
                                          </td>
                                          <td key="gender" data-label="date_created">
                                            {elem.gender}
                                          </td>
                                          <td key="level" data-label="date_created">
                                            {level}
                                          </td>
                                          <td key="class" data-label="date_created">
                                            {classArm}
                                          </td>

                                          <td key="parent_guardian" data-label="parent_guardian">
                                            <OverlappingUsers>
                                              {parent
                                                ? parent.map((item, index) => {
                                                    return (
                                                      <Avatar
                                                        data-title={nameOrder({ data: item })}
                                                        onClick={() =>
                                                          history(
                                                            `/parent-profile/${item.parent_id}`,
                                                          )
                                                        }
                                                        key={item.parent_id}
                                                        className="member-overlap-item"
                                                        src={
                                                          item.profile_pic ||
                                                          'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                                                        }
                                                        size="30px"
                                                        round
                                                      />
                                                    );
                                                  })
                                                : ''}
                                            </OverlappingUsers>
                                          </td>
                                          <td key="date_created" data-label="date_created">
                                            {date}
                                          </td>
                                          <td key="status" data-label="status">
                                            {status === 'ACTIVE' ? (
                                              <Badge color={Theme.PrimaryGreen} label="active" />
                                            ) : (
                                              <Badge color={Theme.PrimaryRed} label="inactive" />
                                            )}
                                          </td>
                                          <td key="action" data-label="action">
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
                                              menuList={handleMenu(elem)}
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
                      <Box pad="20px" margin="40px 0 0 0">
                        <FlexiPagination
                          pageCounts={pageOptions}
                          itemsDisplayed
                          total={totalElements}
                          pageSize={limit}
                          onChange={(page) => {
                            setOffset(page - 1);
                          }}
                          changePageSize={({ value }) => setLimit(value)}
                          current={page}
                        />
                      </Box>
                    </Fragment>
                  ) : (
                    <CustomEmptyState
                      image={EmptyFolder}
                      title="There are currently no records."
                      action={
                        <PermissionChecker permission={studentCreate_P}>
                          <Box align="center">
                            <Button onClick={() => navigate('/student-management/create-student')}>
                              Create Student
                            </Button>
                          </Box>
                        </PermissionChecker>
                      }
                    />
                  )}
                </Fragment>
              )}
            </Box>
            {bulkModal ? (
              <StudentBulkUpload
                open={bulkModal}
                onClose={() => {
                  handleStudentBulkModal(bulkModal);
                }}
                {...bulkStudentUploadProps}
              />
            ) : null}
            {/* {modal ? <CreateStudent open={modal} close={handleClose} /> : null} */}
            <DeleteStudentModal
              open={deleteModal}
              close={() => handleDeleteModal(false)}
              deleteStudent={() => handleDeleteStudent()}
              resetEverything={resetEverything}
              studentProfileData={studentProfileData}
              fetchStudentsStats={fetchStudentsStats}
            />
            <AssignClassModal
              open={assignClassModal}
              close={() => setAssignClassModal(false)}
              classInformationList={classInformationList}
              studentDetail={studentDetail}
              students={studentList}
              getAllStudents={getAllStudents}
              refetch={refetch}
            />

            <MessageStudentModal
              open={openMessageStudentModal}
              close={() => {
                setOpenMessageStudentModal(false);
              }}
              student={studentDetail}
            />

            {linkModal ? (
              <LinkParentModal
                open={linkModal}
                close={() => handleLinkModal(false)}
                {...linkModalData}
              />
            ) : null}

            <StudentReport
              parents={allLinkedParents}
              students={allStudent}
              forwardedRef={studentListElementRef}
            />

            <FeedbackModal />
          </Box>
        );
      }}
    />
  );
};

const mapStateToProps = createStructuredSelector({
  loading: selectLoading,
  modal: selectModal,
  //studentList: selectStudentList,
  edit: selectEdit,
  bulkModal: selectBulkModal,
  totalStudents: selectTotalStudents,
  stats: selectStats,
  deleteModal: selectDeleteModal,
  studentProfileData: selectStudentProfileData,
  linkModal: selectLinkModal,
  parentList: selectParentList,
  buttonProgress: selectButtonProgress,
  studentView: select_safsims_student_view,
  studentCreate: select_safsims_student_create,
  headTeacher: select_safsims_headteacher_exclusive,
  studentEdit: select_safsims_student_edit,
  studentDelete: select_safsims_student_delete,
  studentProfileView: select_safsims_student_profile_view,
  downloading: selectDownloading,
  currentTerm: selectCurrentTerm,
  listOfClasses: selectListOfClassInformation,
  feedbackToggle: selectFeedbackModal,
});

const mapDispatchToProps = (dispatch) => ({
  createModalDisplay: (modal) => dispatch(handleCreateModal(modal)),
  getAllStudents: (data) => dispatch(fetchAllStudentStart(data)),
  handleStudentProfileData: (studentProfileData) =>
    dispatch(handleStudentProfileAction(studentProfileData)),
  handleEditStudent: (studentProfileData, studentBio, studentOtherInfo) =>
    dispatch(handleEditAction(studentProfileData, studentBio, studentOtherInfo)),
  fetchStates: (data) => dispatch(fetchStatesStart(data)),
  fetchLga: (data) => dispatch(fetchLgaStart(data)),
  fetchCountries: () => dispatch(fetchCountriesStart()),
  downloadXLSXTemplete: () => dispatch(downloadXLSXTempleteStart()),
  bulkStudentUpload: (filename, data, classLevelId, armId, termId) =>
    dispatch(bulkStudentUploadStart(filename, data, classLevelId, armId, termId)),
  handleStudentBulkModal: (bulkModal) => dispatch(handleBulkModalAction(bulkModal)),
  resetEverything: () => dispatch(resetEverythingAction()),
  fetchStudentsStats: (data) => dispatch(fetchStudentsStatsStart(data)),
  filterStudents: (data) => dispatch(filterStudentsStart(data)),
  handleDeleteModal: (deleteModal) => dispatch(handleSoftDeleteAction(deleteModal)),
  deleteStudent: (id) => dispatch(deleteStudentStart(id)),
  handleLinkModal: (linkModal) => dispatch(handleLinkParentModalAction(linkModal)),
  linkParent: (data) => dispatch(linkParentStart(data)),
  fetchParents: (data) => dispatch(fetchParentsStart(data)),
  fetchClassList: (data) => dispatch(fetchListOfClassInformationStart(data)),
  handleFeedbackToggle: (data) => dispatch(handleFeedBackAction(data)),
});
export default connect(mapStateToProps, mapDispatchToProps)(StudentManagement);
