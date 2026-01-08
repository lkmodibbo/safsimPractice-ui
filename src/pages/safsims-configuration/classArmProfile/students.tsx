import {
  Avatar,
  Box,
  Button,
  ButtonGroup,
  Checkbox,
  DropDown,
  Grid,
  Input,
  Loader,
  Spacer,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyStateImg from 'assets/classEmptyState.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { PlainCard } from 'components/plainCards';
import { Theme } from 'config/theme';
import { Fragment, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  assignStudentsStart,
  getClassMemberStart,
  handleAssignStudentModalAction,
  handleBulkStudentModal,
  handleRemoveStudentModalAction,
  openStudentTransferModal,
  removeStudentFromClassStart,
  transferStudentsAnotherArmStart,
} from 'redux/configuration/actions';
import {
  selectBulkModal,
  selectButtonLoading,
  selectClassInfo,
  selectClassPopulation,
  selectCurrentTerm,
  selectCurrentTermObject,
  selectRemoveStudentModal,
  selectStudentModal,
  selectStudentTransferModal,
  selectTransferLoading,
} from 'redux/configuration/selector';
import {
  select_safsims_classes_edit,
  select_safsims_subjects_profile_edit,
  select_safsims_subjects_profile_view,
} from 'redux/privileges/selectors';
import {
  bulkStudentUploadStart,
  downloadXLSXTempleteStart,
  fetchStudentsWithoutClassStart,
  handleStudentProfileAction,
} from 'redux/student/action';
import {
  selectDownloading,
  selectIsFetching,
  selectLoading,
  selectStudentsWithoutClass,
  selectTotalStudentsWithoutClass,
} from 'redux/student/selectors';
import {
  selectCurrentStaffSubjects,
  selectCurrentStaffSupervisor,
  selectFormTeacherClasses,
} from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import RemoveStudentModal from '../modals/removeStudentModal';
import TransferModal from '../modals/transferModal';
import StudentSubjectProfile from './components/studentSubjectProfile';
import AssignSubject from './modal/assignSubject';
import StudentBulkUpload from './modal/bulkUpload';
import TransferStudent from './modal/transferStudent';

import { selectListOfClassInformation } from 'redux/class-information/selectors';

import PermissionChecker from 'components/permissionChecker';
import useClassMembersFetch from 'general-hooks/useClassMembersFetch';
import { SubjectDto } from 'generated';
import Media from 'react-media';
import { connect, useSelector } from 'react-redux';
import { useReactToPrint } from 'react-to-print';
import { handleSetStudentSubjectModal } from 'redux/subjects/actions';
import { selectStudentSubjectModal } from 'redux/subjects/selectors';
import usePreviousTermGet from '../../../general-hooks/term-hooks/usePreviousTermGet';
import { IClassArmStudentsProps, IClassInfo } from './interface';

import usePermissions from 'general-hooks/usePermissions';
import { PRIVILEGES } from 'utils/privileges';
import { nameOrder } from 'utils/utils';
import PrintHeader from './../../broadsheet/broadsheets/printHeader';
import { useGenerateExcel } from './hooks/useGenerateExcel';

const columns = [
  {
    title: 'Students',
    dataIndex: 'student',
    key: 'student',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];
const excelColumn = [
  { header: 'S/N', key: 'serial_no', width: 12 },
  { header: 'Student ID', key: 'student_id', width: 25 },
  { header: 'First Name', key: 'first_name', width: 16 },
  { header: 'Surname', key: 'surname', width: 12 },
  { header: 'Other Names', key: 'other_names', width: 35 },
];

const pageOptions = [
  { value: 10, label: '10 Rows' },
  { value: 20, label: '20 Rows' },
  { value: 50, label: '50 Rows' },
];

const capitalizeWords = (str) => {
  return str
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const Segment = styled.div`
  font-size: ${(props) => props.size};
  background-color: ${(props) => props.color};
  color: ${(props) => props.fontColor};
  cursor: pointer;
  width: auto;
  padding: 8px;

  &:first-child {
    border-top-left-radius: ${Theme.PrimaryRadius};
    border-bottom-left-radius: ${Theme.PrimaryRadius};
  }

  &:last-child {
    border-top-right-radius: ${Theme.PrimaryRadius};
    border-bottom-right-radius: ${Theme.PrimaryRadius};
  }
`;

const Buttongroup = styled.div`
  border: 1px solid ${Theme.PrimaryColor};
  display: flex;
  border-radius: ${Theme.PrimaryRadius};
`;

const PrintClassMembers = styled.div`
  display: none;

  @media print {
    display: block;
    width: 80%;
    & table {
      font-size: 8px;

      & thead {
        & tr {
          & th {
            padding-top: 3px;
            padding-bottom: 3px;
          }
        }
      }

      & tbody {
        & tr {
          & td {
            padding-top: 3px;
            padding-bottom: 3px;
          }
        }
      }
    }

    margin: 10px auto;
    & .school-info {
      display: grid;
      grid-template-columns: auto max-content;
      align-items: flex-end;
      padding: 20px;
      & .school-info-left img {
        max-height: 80px;
        display: block;
        margin-bottom: 10px;
      }
      & .school-info-right {
        text-align: right;
      }
    }
  }
`;

export interface IStudentData {
  id: string;
  student_id: string;
  name: string;
  profile_pic: string | undefined;
  subjects: SubjectDto[];
}

const ClassStudents = (props: IClassArmStudentsProps) => {
  const {
    classMembers,
    refetchClassMembers,
    classPopulation,
    handleAddStudentModal,
    studentsWithoutClass,
    classInfo,
    studentModal,
    assignStudents,
    buttonLoading,
    removeStudentModal,
    removeStudent,
    handleRemoveStudentModal,
    loadingClassMembers,
    getClassMember,
    isFetching,
    fetchStudentsWithoutClass,
    totalStudentsWithoutClass,
    levelSubjects,
    subjectProfileEdit,
    classesEdit,
    formTeacherClasses,
    subjectProfileView,
    setTransferModal,
    transferModal,
    listOfClassInformation,
    transferStudentsAnotherArm,
    transferLoading,
    handleStudentProfileData,
    studentSubjectModal,
    handleStudentSubjectModal,
    loading,
    downloading,
    downloadXLSXTemplete,
    bulkStudentUpload,
    currentTerm,
    handleBulkStudentModal,
    bulkModal,
    academics,
  } = props;

  const { arm, class_level: classLevel, term } = classInfo;

  const { term: prevTerm, termText } = usePreviousTermGet({
    lastOfPreviousSession: false,
  });

  const { downloadExcelClassMembers } = useGenerateExcel();

  const currentTermObj = useSelector(selectCurrentTermObject);
  const supervisorClasses = useSelector(selectCurrentStaffSupervisor);
  const previousTermId = prevTerm.id === currentTerm ? '' : prevTerm.id;
  const { classMembers: lastTermClassMembers } = useClassMembersFetch({
    armId: arm?.id,
    termId: previousTermId,
    classLevelId: classLevel?.id,
    autoFetch: (classMembers || ['']).length < 1,
  });

  const isClassSupervisor = !!supervisorClasses?.find(
    (item) => item?.class_level_id === classInfo?.class_level?.id,
  );

  const isClassFormTeacher = !!formTeacherClasses?.find(
    (item) =>
      item?.class_level?.id === classInfo?.class_level?.id && item?.arm?.id === classInfo?.arm?.id,
  );

  const showPreviousTermLoadButton =
    prevTerm.id !== currentTerm &&
    lastTermClassMembers.length > 0 &&
    !classMembers.length &&
    currentTermObj?.school_term_definition?.definition_order > 1; // This makes sure you're not importing members instead of promoting them

  const loadFromPreviousTerm = () => {
    const data = {
      student_ids: lastTermClassMembers.map((item) => item?.student_dto?.id),
      class_information_dto: classInfo,
      callback: refetchClassMembers,
    };
    assignStudents(data);
  };

  const AssignModalProps = {
    fetchStudentsWithoutClass,
    isFetching,
    studentsWithoutClass,
    classInfo,
    assignStudents: (data) => {
      data.callback = refetchClassMembers;
      assignStudents(data);
    },
    buttonLoading,
    studentModal,
    term_id: term?.term_id,
    session_id: term?.session.id,
    totalStudentsWithoutClass,
  };

  const bulkStudentUploadProps = {
    loading,
    downloading,
    downloadXLSXTemplete,
    bulkStudentUpload,
    currentTerm,
    classLevelId: classInfo && classInfo?.class_level?.id,
    armId: classInfo && classInfo?.arm?.id,
    bulkModal,
  };

  const [viewType, setViewType] = useState('list');
  const [child, setChild] = useState({});
  const [subjectGrid, setSubjectGrid] = useState(false);
  const [singleAssign, setSingleAssign] = useState(false);
  const [multiTransfer, setMultiTransfer] = useState<IStudentData[]>([]);
  const [listOfClassLevelTransfer, setListOfClassLevelTransfer] = useState<
    (IClassInfo & { frontendId?: string })[]
  >([]);
  const [singleTransfer, setSingleTransfer] = useState(false);
  const [re_render, setRerender] = useState(false);
  const [studentData, setStudentData] = useState<IStudentData | undefined>(undefined);

  const DeleteProps = {
    child,
    buttonLoading,
    classLevel,
    removeStudent,
    refetchClassMembers,
    arm,
    term,
  };

  const studentList = useMemo(
    () =>
      classMembers?.map((student) => {
        const data = {
          id: student.student_dto?.id || '',
          student_id: student.student_dto?.student_id || '',
          name: nameOrder({ data: student.student_dto }),
          first_name: student.student_dto?.first_name,
          surname: student.student_dto?.surname,
          other_names: student.student_dto?.other_names,
          profile_pic: student.student_dto?.profile_pic || '',
          subjects: student.subject_dtos || [],
        };
        return data;
      }),
    [classMembers],
  );

  const [studentInClass, setStudentsInClass] = useState(studentList);

  const [query, setQuery] = useState('');

  const search = (e) => {
    const val = e.target.value.toLowerCase();
    setQuery(val);
    const result = studentList.filter((student) => {
      const nameMatch = student.name.toLowerCase().includes(val);
      const codeMatch = student.student_id?.toLowerCase().includes(val);
      return nameMatch || codeMatch;
    });
    setStudentsInClass(result);
  };

  const handleAddStudent = () => {
    handleAddStudentModal(true);
    fetchStudentsWithoutClass({
      'term-id': term?.term_id,
      'session-id': term?.session.id,
      offset: 0,
      limit: 10,
    });
  };

  const history = useNavigate();

  const viewProfile = (id) => {
    const student = studentInClass?.find((item) => item.id === id);
    handleStudentProfileData(student);
    history(`/student-profile/${student?.id}`);
  };

  const handleAssignSubject = (id) => {
    const student = studentInClass?.find((item) => item.id === id);
    setStudentData(student);
    handleStudentSubjectModal(!studentSubjectModal);
  };

  const handleMenu = (id) => {
    return [
      {
        label: 'View Profile',
        iconLeft: 'saf-eye',
        onClick: () => viewProfile(id),
        privilege: classesEdit,
      },
      // {
      //   label: 'Assign Subjects',
      //   iconLeft: 'saf-user-edit',
      //   onClick: () => handleAssignSubject(id),
      //   privilege: academics && (classesEdit || isClassSupervisor),
      // },
      {
        label: 'Remove from Class',
        iconLeft: 'saf-profile-remove',
        onClick: () => handleRemoveStudent(id),
        privilege: classesEdit || isClassSupervisor,
      },
      {
        label: 'Transfer Student',
        iconLeft: 'saf-export-3',
        onClick: multiTransfer.map((student) => student.id).includes(id)
          ? null
          : () => handleSingleTransfer(id),
        privilege: classesEdit || isClassSupervisor,
        disable: multiTransfer.map((student) => student.id).includes(id),
      },
    ].filter(({ privilege }) => privilege === true);
  };

  const handleListView = () => {
    setViewType('list');
  };

  const handleGridView = () => {
    setViewType('grid');
  };

  const handleSingleTransfer = (id) => {
    handleSingleSelection({ stopPropagation: () => {}, target: { checked: true } }, id);
    handleTrasferModal({}, true);
  };

  const handleRemoveStudent = (id) => {
    handleRemoveStudentModal(!removeStudentModal);
    const student = studentInClass.filter((child) => {
      return child.id === id;
    })[0];
    setChild(student);
  };

  const handleSelectAll = (e) => {
    e.stopPropagation();

    if (e.target.checked) {
      const selectedAll = studentInClass.map((student) => {
        return student;
      });
      setMultiTransfer(selectedAll);
    } else {
      setMultiTransfer([]);
    }
  };

  const handleSingleSelection = (e, id) => {
    e.stopPropagation();

    if (e.target.checked) {
      const studentObj = studentInClass.filter((student) => {
        return student.id === id;
      })[0];

      multiTransfer.push(studentObj);
      setMultiTransfer(multiTransfer);
      setRerender(!re_render);
    } else {
      const removeId = multiTransfer.filter((item) => {
        return item.id !== id;
      });
      setMultiTransfer(removeId);
      setRerender(!re_render);
    }
  };

  const handleTrasferModal = (e, fromSingleTransfer) => {
    const list = listOfClassInformation
      .filter((classInformation) => {
        return classInformation.class_level.id === classLevel?.id;
      })
      .filter((classInformation) => classInformation.arm.id !== arm.id);
    setListOfClassLevelTransfer(list);
    setTransferModal(!transferModal);
    setSingleTransfer(fromSingleTransfer);
  };

  const handleCloseWithSingle = () => {
    setTransferModal(false);
    setMultiTransfer([]);
  };

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
  });

  const { checkPermission } = usePermissions();

  return (
    <>
      <Box>
        <Box>
          <Media query="(max-width: 480px)">
            {(matches) => {
              return matches ? (
                <>
                  <Box>
                    <Input
                      placeholder="search Class Members"
                      name="search"
                      value={query}
                      onChange={(e) => search(e)}
                      style={{ width: '100%' }}
                    />
                  </Box>
                  <Box display="flex" align="right" margin="10px 0">
                    <Box width="80%" />
                    {subjectGrid ? null : (
                      <Fragment>
                        <Buttongroup>
                          <Segment
                            color={viewType === 'list' ? Theme.PrimaryColor : Theme.PrimaryFade}
                            fontColor={viewType === 'list' ? '#fff' : Theme.PrimaryColor}
                            onClick={handleListView}
                          >
                            <Text size="12px">
                              <i className="saf-row-vertical" />
                            </Text>
                          </Segment>
                          <Segment
                            color={viewType === 'grid' ? Theme.PrimaryColor : Theme.PrimaryFade}
                            fontColor={viewType === 'grid' ? '#fff' : Theme.PrimaryColor}
                            onClick={handleGridView}
                          >
                            <Text size="12px">
                              <i className="saf-grid-8" />
                            </Text>
                          </Segment>
                        </Buttongroup>
                      </Fragment>
                    )}
                  </Box>

                  {multiTransfer.length ? (
                    <Box margin="5px 0 10px">
                      <Button
                        onClick={handleTrasferModal}
                        color={Theme.PrimaryYellow}
                        fontColor={Theme.PrimaryFontColor}
                      >
                        {' '}
                        <Text>Transfer students</Text>{' '}
                      </Button>
                    </Box>
                  ) : null}

                  <Box margin="5px 0 10px">
                    <PermissionChecker
                      permission={
                        academics && (subjectProfileView || isClassSupervisor || isClassFormTeacher)
                          ? true
                          : false
                      }
                    >
                      {classLevel?.early_years ? null : (
                        <Button
                          height={37}
                          color={Theme.PrimaryFontColor}
                          fontColor="#fff"
                          onClick={() => setSubjectGrid(!subjectGrid)}
                          style={{ width: '100%' }}
                        >
                          {subjectGrid ? (
                            <Text>Hide subject profile</Text>
                          ) : (
                            <Text>View subject profile</Text>
                          )}
                        </Button>
                      )}
                    </PermissionChecker>
                  </Box>
                  <Box margin="5px 0 10px">
                    <PermissionChecker permission={classesEdit}>
                      <ButtonGroup style={{ width: '100%' }}>
                        <Button
                          pale
                          height={37}
                          onClick={() => handleBulkStudentModal(!bulkModal)}
                          style={{ width: '50%' }}
                        >
                          <Text>Bulk upload</Text>
                        </Button>
                        <Button
                          onClick={() => handleAddStudent()}
                          height={37}
                          style={{ width: '50%' }}
                        >
                          <Text>Add Class Members</Text>
                        </Button>
                      </ButtonGroup>
                    </PermissionChecker>
                  </Box>
                </>
              ) : (
                <>
                  <Box margin="10px 0 30px">
                    <Grid default="auto max-content max-content" alignItems="center">
                      <Box>
                        <Box display="flex" style={{ alignItems: 'center' }}>
                          <i className="saf-people" />
                          <Text>
                            <b>{classMembers?.length || 0}</b> Students in class
                          </Text>
                        </Box>
                      </Box>
                      <Box>
                        <DropDown
                          label={
                            <Button
                              color="#FFF"
                              fontColor={Theme.PrimaryFontColor}
                              style={{ border: `1px solid ${Theme.PrimaryFontColor}` }}
                              iconRight={<i className="flexibull-angle-down" />}
                            >
                              Download
                            </Button>
                          }
                          menuAlign="bottom left"
                        >
                          <li onClick={handlePrint}>Pdf Report</li>
                          <li
                            onClick={() => {
                              downloadExcelClassMembers({
                                fileName: `${classInfo?.class_level?.short_name} Class Members`,
                                classShortName: classInfo?.class_level?.short_name,
                                column: excelColumn,
                                studentInClass: studentInClass,
                              });
                            }}
                          >
                            Excel Report
                          </li>
                        </DropDown>
                      </Box>
                      <Box>
                        {subjectGrid ? null : (
                          <Fragment>
                            <Buttongroup>
                              <Segment
                                color={viewType === 'list' ? Theme.PrimaryColor : Theme.PrimaryFade}
                                fontColor={viewType === 'list' ? '#fff' : Theme.PrimaryColor}
                                onClick={handleListView}
                              >
                                <Text size="12px">
                                  <i className="saf-row-vertical" />
                                </Text>
                              </Segment>
                              <Segment
                                color={viewType === 'grid' ? Theme.PrimaryColor : Theme.PrimaryFade}
                                fontColor={viewType === 'grid' ? '#fff' : Theme.PrimaryColor}
                                onClick={handleGridView}
                              >
                                <Text size="12px">
                                  <i className="saf-grid-8" />
                                </Text>
                              </Segment>
                            </Buttongroup>
                          </Fragment>
                        )}
                      </Box>
                    </Grid>
                  </Box>
                  <Box>
                    <Grid
                      default="minmax(auto, 300px) auto max-content max-content max-content"
                      alignItems="center"
                    >
                      <Input
                        placeholder="search Class Members"
                        name="search"
                        value={query}
                        onChange={(e) => search(e)}
                      />
                      <Box />
                      {multiTransfer.length ? (
                        <Button
                          onClick={handleTrasferModal}
                          color={Theme.PrimaryYellow}
                          fontColor={Theme.PrimaryFontColor}
                        >
                          {' '}
                          <Text>Transfer students</Text>{' '}
                        </Button>
                      ) : null}
                      <PermissionChecker
                        permission={
                          academics &&
                          (checkPermission(PRIVILEGES.SUBJECTS_PROFILE_VIEW) ||
                            isClassSupervisor ||
                            isClassFormTeacher)
                            ? true
                            : false
                        }
                      >
                        {classLevel?.early_years
                          ? null
                          : studentInClass.length > 0 && (
                              <Button
                                height={37}
                                color={Theme.PrimaryFontColor}
                                fontColor="#fff"
                                onClick={() => setSubjectGrid(!subjectGrid)}
                              >
                                {subjectGrid ? (
                                  <Text>Hide subject profile</Text>
                                ) : (
                                  <Text>View subject profile</Text>
                                )}
                              </Button>
                            )}
                        {showPreviousTermLoadButton && (
                          <Button
                            height={37}
                            color={Theme.PrimaryFontColor}
                            fontColor="#fff"
                            progress={buttonLoading}
                            onClick={loadFromPreviousTerm}
                          >
                            <Text>Load from previous term</Text>
                          </Button>
                        )}
                      </PermissionChecker>
                      <PermissionChecker permission={classesEdit || isClassSupervisor}>
                        <ButtonGroup>
                          <Button
                            pale
                            height={37}
                            onClick={() => handleBulkStudentModal(!bulkModal)}
                          >
                            <Text>Bulk upload</Text>
                          </Button>
                          <Button onClick={() => handleAddStudent()} height={37}>
                            <Text>Add Class Members</Text>
                          </Button>
                        </ButtonGroup>
                      </PermissionChecker>
                    </Grid>
                  </Box>
                </>
              );
            }}
          </Media>
        </Box>
        <PrintClassMembers ref={componentRef}>
          <PrintHeader />
          <Box align="center">
            <Box margin="5px 0">
              <Text bold size="15px">
                Class Members
              </Text>
            </Box>
            <Box display="flex" margin="5px 0">
              <Box align="center" margin="0 50px 0 0">
                <Text bold>Class: </Text>
                <Text>{`${classLevel?.short_name || ''} ${arm?.name || ''}`}</Text>
              </Box>
              <Box align="center" margin="0 50px 0 0">
                <Text bold>Total no. of Students: </Text>
                <Text>{classMembers?.length || 0}</Text>
              </Box>
              <Box align="center" margin="0 50px 0 0">
                <Text bold>Term: </Text>
                <Text>{term?.school_term_definition?.name}</Text>
              </Box>
              <Box align="center" margin="0 50px 0 0">
                <Text bold>Session: </Text>
                <Text>{term?.session?.id}</Text>
              </Box>
            </Box>
          </Box>

          <Table striped cellPad="12px 15px">
            <table>
              <thead>
                <tr>
                  <th>S/NO</th>
                  <th>Admission No.</th>
                  <th>Last Name</th>
                  <th>First Name</th>
                  <th>Other Name</th>
                </tr>
              </thead>
              <tbody>
                {studentInClass &&
                  studentInClass
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map((elem, index) => {
                      const studentId = elem.student_id;

                      return (
                        <tr key={index}>
                          <td>{index + 1}</td>
                          <td>{studentId}</td>
                          <td>{elem.surname}</td>
                          <td>{elem.first_name}</td>
                          <td>{elem.other_names}</td>
                        </tr>
                      );
                    })}
              </tbody>
            </table>
          </Table>
        </PrintClassMembers>
        {subjectGrid ? (
          <>
            <StudentSubjectProfile
              studentList={studentList}
              subjectList={levelSubjects}
              term_id={term?.term_id}
              class_level_id={classLevel?.id}
              arm_id={arm?.id}
              formTeacherClasses={formTeacherClasses}
              subjectProfileEdit={subjectProfileEdit}
              lastTermClassMembers={lastTermClassMembers}
              previousTermId={previousTermId}
            />
          </>
        ) : (
          <div>
            {loadingClassMembers ? (
              <Box pad="150px 0">
                <Loader color={Theme.PrimaryColor} section />
              </Box>
            ) : (
              <Fragment>
                {studentInClass.length > 0 ? (
                  viewType === 'list' ? (
                    <Table striped cellPad="12px 15px">
                      <table>
                        <thead>
                          <tr>
                            <th style={{ width: '80px' }}>
                              <Checkbox elevate="high" onChange={handleSelectAll} size="15px" />
                            </th>
                            {columns &&
                              columns.map((elem, index) => {
                                return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                              })}
                          </tr>
                        </thead>
                        <tbody>
                          {studentInClass &&
                            studentInClass
                              .sort((a, b) => a.name.localeCompare(b.name))
                              .map((elem, index) => {
                                const id = elem.id;
                                const name = elem.name;
                                const profile_pic = elem.profile_pic;
                                const studentId = elem.student_id;

                                return (
                                  <tr key={index}>
                                    <td>
                                      <Checkbox
                                        elevate="high"
                                        size="15px"
                                        checked={multiTransfer
                                          .map((student) => student.id)
                                          .includes(id)}
                                        onClick={(e) => handleSingleSelection(e, id)}
                                      />
                                    </td>
                                    <td key="student" data-label="student">
                                      <Box display="inline-flex" style={{ alignItems: 'center' }}>
                                        <Avatar src={profile_pic} name={name} size="30px" round />
                                        <Box style={{ marginLeft: '10px' }}>
                                          <Text block>{capitalizeWords(name)}</Text>
                                          <Text color={Theme.PrimaryColor}>{studentId}</Text>
                                        </Box>
                                      </Box>
                                    </td>
                                    <td key="action" data-label="action">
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
                                        menuList={handleMenu(id)}
                                      />
                                    </td>
                                  </tr>
                                );
                              })}
                        </tbody>
                      </table>
                      <Box pad="20px" margin="20px 0 0 0"></Box>
                    </Table>
                  ) : (
                    <Box margin="40px 0 0 0">
                      <Grid default="repeat(6, 1fr)" lr="repeat(4, 1fr)" pad="30px" gap="30px">
                        {studentInClass &&
                          studentInClass.map((item, index) => {
                            const id = item.id;
                            const name = item.name;
                            const studentId = item.student_id;
                            return (
                              <PlainCard key={index} width="200px" height="200px">
                                <Avatar src={item.profile_pic} name={name} size="100%" />
                                <Box
                                  style={{
                                    position: 'absolute',
                                    top: '10px',
                                    right: '10px',
                                  }}
                                >
                                  <DropDown
                                    label={
                                      <Button
                                        color={Theme.PrimaryBackground}
                                        fontColor={Theme.PrimaryGrey}
                                        pad="0 10px"
                                        icon={<i className="saf-more" />}
                                      />
                                    }
                                    menuAlign="bottom right"
                                    menuList={handleMenu(id)}
                                    trigger="click"
                                  />
                                </Box>
                                <Box
                                  pad="10px"
                                  width="100%"
                                  background={'rgb(56 58 63 / 0.4)'}
                                  style={{
                                    position: 'absolute',
                                    bottom: '0px',
                                    backdropFilter: 'blur(8px)',
                                  }}
                                >
                                  <Text block size="14px" color={Theme.PrimaryWhite}>
                                    {capitalizeWords(name)}
                                  </Text>
                                  <Spacer space={5} />
                                  <Text block color={Theme.PrimaryWhite}>
                                    {studentId}
                                  </Text>
                                </Box>
                              </PlainCard>
                            );
                          })}
                      </Grid>
                    </Box>
                  )
                ) : (
                  <CustomEmptyState
                    image={EmptyStateImg}
                    title="There are currently no records."
                    action={
                      <Box align="center">
                        <Button width={200} onClick={() => handleAddStudent()}>
                          Add Student
                        </Button>
                      </Box>
                    }
                  />
                )}
              </Fragment>
            )}
          </div>
        )}
        <TransferModal
          open={studentModal}
          close={() => handleAddStudentModal(false)}
          {...AssignModalProps}
        />
        <RemoveStudentModal
          open={removeStudentModal}
          close={() => handleRemoveStudentModal(false)}
          {...DeleteProps}
        />
        {studentData && (
          <AssignSubject
            open={studentSubjectModal}
            close={() => handleStudentSubjectModal(false)}
            studentData={studentData}
            subjectList={levelSubjects}
            classInfo={classInfo}
          />
        )}
        {transferModal ? (
          <TransferStudent
            multiTransfer={multiTransfer}
            open={transferModal}
            handleSingleSelection={handleSingleSelection}
            list={listOfClassLevelTransfer}
            close={singleTransfer ? handleCloseWithSingle : () => setTransferModal(false)}
            classLevel={classLevel}
            arm={arm}
            termId={term.term_id}
            transferStudentsAnotherArm={transferStudentsAnotherArm}
            transferLoading={transferLoading}
            clearList={() => setMultiTransfer([])}
          />
        ) : null}
        <StudentBulkUpload
          //here
          open={bulkModal}
          close={() => handleBulkStudentModal(false)}
          {...bulkStudentUploadProps}
        />
      </Box>
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  classPopulation: selectClassPopulation,
  studentsWithoutClass: selectStudentsWithoutClass,
  studentModal: selectStudentModal,
  buttonLoading: selectButtonLoading,
  removeStudentModal: selectRemoveStudentModal,
  // loadingClassMembers: selectLoadingClassMembers,
  classInfo: selectClassInfo,
  isFetching: selectIsFetching,
  totalStudentsWithoutClass: selectTotalStudentsWithoutClass,
  classesEdit: select_safsims_classes_edit,
  subjectProfileView: select_safsims_subjects_profile_view,
  subjectProfileEdit: select_safsims_subjects_profile_edit,
  formTeacherClasses: selectFormTeacherClasses,
  subjectTeacherClasses: selectCurrentStaffSubjects,
  transferModal: selectStudentTransferModal,
  listOfClassInformation: selectListOfClassInformation,
  transferLoading: selectTransferLoading,
  studentSubjectModal: selectStudentSubjectModal,
  downloading: selectDownloading,
  loading: selectLoading,
  currentTerm: selectCurrentTerm,
  bulkModal: selectBulkModal,
});

const mapDispatchToProps = (dispatch) => ({
  fetchStudentsWithoutClass: (data) => dispatch(fetchStudentsWithoutClassStart(data)),
  handleAddStudentModal: (studentModal) => dispatch(handleAssignStudentModalAction(studentModal)),
  assignStudents: (data) => dispatch(assignStudentsStart(data)),
  getClassMember: (classLevelId, armId, sessionId, termId) =>
    dispatch(getClassMemberStart(classLevelId, armId, sessionId, termId)),
  removeStudent: ({ id, classLevelId, armId, sessionId, termId, refetchClassMembers }) =>
    dispatch(
      removeStudentFromClassStart({
        id,
        classLevelId,
        armId,
        sessionId,
        termId,
        refetchClassMembers,
      }),
    ),
  handleRemoveStudentModal: (removeStudentModal) =>
    dispatch(handleRemoveStudentModalAction(removeStudentModal)),
  setTransferModal: (transferModal) => dispatch(openStudentTransferModal(transferModal)),
  transferStudentsAnotherArm: (data, callback) =>
    dispatch(transferStudentsAnotherArmStart(data, callback)),
  handleStudentProfileData: (studentProfileData) =>
    dispatch(handleStudentProfileAction(studentProfileData)),
  handleStudentSubjectModal: (studentSubjectModal) =>
    dispatch(handleSetStudentSubjectModal(studentSubjectModal)),
  downloadXLSXTemplete: () => dispatch(downloadXLSXTempleteStart()),
  bulkStudentUpload: (filename, data, classLevelId, armId, termId) =>
    dispatch(bulkStudentUploadStart(filename, data, classLevelId, armId, termId)),
  handleBulkStudentModal: (payload) => dispatch(handleBulkStudentModal(payload)),
});

export default connect(mapStateToProps, mapDispatchToProps)(ClassStudents);
