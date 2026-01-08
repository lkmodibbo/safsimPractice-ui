import {
  Box,
  Button,
  Checkbox,
  Grid,
  Modal,
  ModalBody,
  Notify,
  Spacer,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import usePreviousTermGet from 'general-hooks/term-hooks/usePreviousTermGet';
import usePermissions from 'general-hooks/usePermissions';
import useSchoolType from 'general-hooks/useSchoolType';
import moment from 'moment';
import { useEffect, useState } from 'react';
import Media from 'react-media';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchLevelsAssessmentsStart } from 'redux/assessment/actions';
import { SelectLevelsAssessments } from 'redux/assessment/selectors';
import { fetchAllTeachersStart } from 'redux/class-information/actions';
import { selectTeachers } from 'redux/class-information/selectors';
import { selectCurrentTerm } from 'redux/configuration/selector';
import {
  assignSubjectTeachersStart,
  editSubjectTeachersStart,
  handleAssignSubjectTeacherModal,
} from 'redux/subjects/actions';
import {
  selectButtonLoading,
  selectEditing,
  selectSubjectTeacherModal,
} from 'redux/subjects/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { Loadable } from 'utils/ComponentLoader';
import { PRIVILEGES } from 'utils/privileges';
import { FIX_ANY } from 'utils/types';
import AssignSubjectTeacher from '../modals/assignSubjectTeacherModal';
import useAttendanceConfig from './hooks/useAttendanceConfig';
import useClassSubjectsGet from './hooks/useClassSubjectsGet';
import useSubjectTeacherAssign from './hooks/useSubjectTeacherAssign';
import { IClassMember, IStaffDto, ISubject, ISubjectTeacher } from './interface';
import AssignMultiple from './modal/assignMultipleSubjects';
import { SubjectAttendance } from './modal/subjectAttendance';

const AssessmentSheet = Loadable(
  () => import('./subjectsAssessments/assessmentSheet'),
  'AssessmentSheet',
);
const SubjectResult = Loadable(() => import('./modal/subjectResult'), 'SubjectResult');

const ProfileCard = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: #fff;
  position: relative;
  border: 1px solid ${Theme.PrimaryBorderColor};
`;

const columns = [
  {
    title: 'Name',
    dataIndex: 'subject_name',
    key: 'subject_name',
  },
  // {
  //   title: 'Tags',
  //   dataIndex: 'tags',
  //   key: 'tags',
  // },
  {
    title: 'Subject teacher(s)',
    dataIndex: 'teacher',
    key: 'teacher',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
    align: 'right',
  },
];

export interface ISelectedSubject {
  id: string;
  subject_name: string;
  unit: string | number;
  abbrevation: string;
  short_name: string;
  alias: string;
  tags: string[];
  teacher: ISubjectTeacher[];
}

interface IActiveSubject {
  id: string;
  subject_name: string;
  unit: string | number;
  abbrevation: string;
  short_name: string;
  alias: string;
  tags: string[];
  teacher: ISubjectTeacher[];
}

interface IProps {
  levelSubjects: ISubject[];
  subjectTeacherModal: boolean;
  handleSubjectTeacherModal: (data: any, isEdit?: boolean) => void;
  teachers: IStaffDto[];
  fetchTeachers: () => void;
  buttonLoading: boolean;
  classInfo: any;
  assignSubjectTeachers: (data: any) => void;
  editing: boolean;
  editSubjectTeachers: (data: any) => void;
  classMembers: IClassMember[];
  currentUser: FIX_ANY;
  levelAssessments;
  fetchLevelAssessments: (data: any) => void;
  currentTerm: string;
  assignSubjectTeacher: boolean;
  refetchSubjects: () => void;
}

const Subjects = (props: IProps) => {
  const {
    levelSubjects,
    subjectTeacherModal,
    handleSubjectTeacherModal,
    teachers,
    fetchTeachers,
    buttonLoading,
    classInfo,
    assignSubjectTeachers,
    editing,
    editSubjectTeachers,
    classMembers,
    currentUser,
    levelAssessments,
    fetchLevelAssessments,
    currentTerm,
    assignSubjectTeacher,
    refetchSubjects,
  } = props;

  const history = useNavigate();

  const [subjectData, setSubjectData] = useState({});
  const [modal, setModal] = useState(false);
  const [subResult, setSubResult] = useState(false);
  const [multiSubject, setMultiSubject] = useState<ISelectedSubject[]>([]);
  const [re_render, setRerender] = useState(false);
  const [multiSubjectModal, setMultiSubjectModal] = useState(false);

  const [subjectAttendanceModal, setSubjectAttendanceModal] = useState(false);

  useEffect(() => {
    if (currentTerm) {
      fetchLevelAssessments({ term_id: currentTerm });
    }
  }, [currentTerm, fetchLevelAssessments]);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  const handleViewSubjectProjection = () => {
    history(
      `/class-arm/subject-projection?arm=${classInfo?.arm?.id}&level=${classInfo?.class_level?.id}&term=${classInfo?.term?.term_id}&session=${classInfo?.term?.session?.id}`,
    );
  };

  const handleSelectAll = (e) => {
    e.stopPropagation();

    if (e.target.checked) {
      const selectedSubjects = tableData?.map((subject) => subject);
      setMultiSubject(selectedSubjects);
    } else {
      setMultiSubject([]);
    }
  };

  const handleSingleSelection = (e, id) => {
    e.stopPropagation();

    if (e.target.checked) {
      const subject = tableData.filter((elem) => {
        return elem.id === id;
      })[0];
      multiSubject.push(subject);
      setMultiSubject(multiSubject);
      setRerender(!re_render);
    } else {
      const removeId = multiSubject.filter((item) => {
        return item.id !== id;
      });
      setMultiSubject(removeId);
      setRerender(!re_render);
    }
  };

  const SubjectResultProps = {
    termId: currentTerm,
    subjectsList: levelSubjects,
    armId: classInfo?.arm?.id,
    armName: classInfo?.arm?.name,
    classLevelId: classInfo?.class_level?.id,
    classLevelCode: classInfo?.class_level?.short_name,
    subResult,
  };

  const assessmentStatus =
    classInfo?.class_level &&
    levelAssessments.find(({ id }) => id === classInfo?.class_level?.id)?.assessments.length;
  const scoreEntryTimeframes =
    classInfo?.class_level &&
    levelAssessments.find(({ id }) => id === classInfo?.class_level?.id)?.score_entry_timeframes;
  const today = moment();
  const showAssessmentButton = scoreEntryTimeframes?.find((x) =>
    today.isBetween(moment(x.start_date), moment(x.end_date), 'days', '[]'),
  );

  const multipleAssignProps = {
    teachers,
    classLevelId: classInfo?.class_level?.id,
    armId: classInfo?.arm?.id,
    currentTerm,
    multiSubject,
    refetchSubjects,
  };

  const modalProps = {
    teachers,
    fetchTeachers,
    buttonLoading,
    classInfo,
    assignSubjectTeachers,
    subjectTeacherModal,
    editing,
    editSubjectTeachers,
  };

  const [activeSubject, setActiveSubject] = useState<IActiveSubject | undefined>(undefined);

  const { assignSubjectTeachers: handleAssignSubjectTeachers, loading: assigning } =
    useSubjectTeacherAssign();

  const { term: prevTerm } = usePreviousTermGet({
    lastOfPreviousSession: false,
  });

  const { attendanceConfig } = useAttendanceConfig({
    classLevelId: classInfo?.class_level?.id,
    termId: currentTerm,
  });

  const { subjects: prevSubjects, loading: loadingPrev } = useClassSubjectsGet({
    classLevelId: classInfo?.class_level?.id,
    armId: classInfo?.arm?.id,
    termId: prevTerm?.id,
  });
  const prevHaveTeachers = !!prevSubjects.find((item) => item.subject_teachers?.length);
  const currentHaveTeachers = !!levelSubjects.find((item) => item.subject_teachers?.length);

  const showPreviousTermLoadButton =
    prevTerm.id !== currentTerm && !loadingPrev && prevHaveTeachers && !currentHaveTeachers;

  const loadFromPreviousTerm = () => {
    const contains = (id) =>
      levelSubjects.findIndex((item) => item.id === id) === -1 ? false : true;
    const payload = prevSubjects
      .filter((item) => contains(item.id))
      .map((item) => ({
        arm_id: classInfo?.arm?.id,
        class_level_id: classInfo?.class_level?.id,
        staff_id: (item.subject_teachers || [])?.map((teacher) => teacher.id!),
        subject_id: item.id!,
        term_id: currentTerm,
      }));
    handleAssignSubjectTeachers(payload, refetchSubjects);
  };

  const tableData = levelSubjects?.map((item) => {
    return {
      id: item.id,
      subject_name: item.subject_name,
      unit: item.units ? item.units : '--/--',
      abbrevation: item.abbreviation,
      short_name: item.short_name,
      alias: item.subject_alias ? item.subject_alias : '--/--',
      tags: item.tags ? item.tags.split(',') : [],
      teacher: item?.subject_teachers,
    };
  });

  const handleAssignSubjectTeacher = (elem) => {
    const data = {
      classLevelId: classInfo?.class_level?.id,
      armId: classInfo?.arm?.id,
      subjectId: elem?.id,
      termId: classInfo?.term.term_id,
      subject_teachers: elem?.teacher.map((teacher) => ({
        label: teacher.full_name,
        value: teacher.id,
      })),
    };
    setSubjectData(data);
    handleSubjectTeacherModal(!subjectTeacherModal);
  };

  const handleChangeSubjectTeacher = (elem) => {
    const data = {
      classLevelId: classInfo?.class_level?.id,
      armId: classInfo?.arm?.id,
      subjectId: elem?.id,
      termId: classInfo?.term.term_id,
      subject_teachers: elem?.teacher.map((teacher) => ({
        label: teacher.full_name,
        value: teacher.id,
      })),
    };
    setSubjectData(data);
    handleSubjectTeacherModal(!subjectTeacherModal, true);
  };

  const openSubjectAttendanceModal = (elem) => {
    const data = {
      classLevelId: classInfo?.class_level?.id,
      armId: classInfo?.arm?.id,
      armName: classInfo?.arm?.name,
      classLevelName: classInfo?.class_level?.name,
      subjectId: elem?.id,
      short_name: elem?.short_name,
      subject_name: elem?.subject_name,
      termId: classInfo?.term.term_id,
      subject_teachers: elem?.teacher.map((teacher) => ({
        label: teacher.full_name,
        value: teacher.id,
      })),
    };
    setSubjectData(data);
    setSubjectAttendanceModal(true);
  };

  const { checkPermission } = usePermissions();
  const { isScoreAssessment } = useSchoolType();

  return (
    <Box>
      <Box>
        <Box display="flex" style={{ justifyContent: 'end', columnGap: '20px' }}>
          {multiSubject.length ? (
            <Button
              color={Theme.PrimaryFontColor}
              fontColor="#fff"
              onClick={() => setMultiSubjectModal(!multiSubjectModal)}
            >
              <Text> Assign Subjects to a teacher</Text>
            </Button>
          ) : null}

          {showPreviousTermLoadButton && (
            <Button
              height={37}
              color={Theme.PrimaryFontColor}
              fontColor="#fff"
              progress={assigning}
              onClick={loadFromPreviousTerm}
            >
              <Text>Load from previous term</Text>
            </Button>
          )}
          <PermissionChecker permission={checkPermission(PRIVILEGES.STUDENT_RESULT_VIEW)}>
            <Button
              color={Theme.PrimaryYellow}
              fontColor={Theme.PrimaryFontColor}
              onClick={() => setSubResult(!subResult)}
            >
              View subject result
            </Button>
          </PermissionChecker>
        </Box>
        <Media query="(max-width: 480px)">
          {(matches) => {
            return matches ? (
              <Box margin="30px 0">
                <Grid sm="1fr">
                  {tableData?.map((elem) => {
                    // const tag = elem.tags;
                    const name = elem.subject_name;
                    const abbrv = elem.abbrevation;
                    const teacher = elem.teacher ?? [];
                    const subject_teacher_names = teacher.map((teacher) => teacher.full_name);
                    const isSubjectTeacher = teacher?.find(({ id }) => id === currentUser?.id);
                    const canAssessStudents = isSubjectTeacher;
                    return (
                      <ProfileCard key={name}>
                        <Box pad="15px">
                          <Box>
                            <Text block color={Theme.PrimaryColor} style={{ fontWeight: '500' }}>
                              {name}
                            </Text>
                            <Spacer space={5} />
                            <Text color={Theme.PrimaryGrey}>{abbrv}</Text>
                          </Box>
                        </Box>
                        <Box
                          pad="10px 15px"
                          style={{
                            borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                          }}
                        >
                          <Text
                            block
                            size={Theme.Small}
                            uppercase
                            color={Theme.PrimaryGrey}
                            style={{ fontWeight: '700' }}
                          >
                            Subject Teachers
                          </Text>
                          {subject_teacher_names.join(', ')}
                        </Box>
                        <Box
                          pad="10px 15px"
                          style={{
                            borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                          }}
                        >
                          <Grid sm="1fr 1fr" style={{ gap: '10px' }}>
                            {isScoreAssessment && canAssessStudents && (
                              <>
                                <Button
                                  iconLeft={
                                    <i className="saf-book-square" style={{ fontSize: '15px' }} />
                                  }
                                  disabled={classMembers.length < 1}
                                  onClick={() => {
                                    if (assessmentStatus) {
                                      setActiveSubject(elem);
                                      setModal(!modal);
                                    } else {
                                      Notify(
                                        'An Assessment Format has not been set for this level. Contact your administrator.',
                                        { status: 'warning' },
                                      );
                                    }
                                  }}
                                  height={35}
                                >
                                  Assess Students
                                </Button>
                              </>
                            )}
                            {teacher.length > 0 ? (
                              <PermissionChecker
                                permission={checkPermission(PRIVILEGES.ASSIGN_SUBJECT_TEACHER)}
                              >
                                <Button
                                  pale
                                  fontColor={Theme.PrimaryFontColor}
                                  color={Theme.PrimaryFontColor}
                                  height={35}
                                  spaceLeft
                                  onClick={() => handleChangeSubjectTeacher(elem)}
                                >
                                  <Text size="11px">Change Teacher</Text>
                                </Button>
                              </PermissionChecker>
                            ) : (
                              <PermissionChecker
                                permission={checkPermission(PRIVILEGES.ASSIGN_SUBJECT_TEACHER)}
                              >
                                <Button
                                  color={Theme.PrimaryFontColor}
                                  height={35}
                                  spaceLeft
                                  onClick={() => handleAssignSubjectTeacher(elem)}
                                >
                                  <Text size="11px">Assign Teacher</Text>
                                </Button>
                              </PermissionChecker>
                            )}

                            {isSubjectTeacher && (
                              <Button
                                color={Theme.PrimaryFontColor}
                                height={35}
                                spaceLeft
                                onClick={() => openSubjectAttendanceModal(elem)}
                              >
                                <Text size="11px">Take Attendance</Text>
                              </Button>
                            )}
                          </Grid>
                        </Box>
                      </ProfileCard>
                    );
                  })}
                </Grid>
              </Box>
            ) : (
              <Table striped cellPad="12px 15px">
                <table>
                  <thead>
                    <tr>
                      <th>
                        <Checkbox elevate="high" size="15px" onChange={handleSelectAll} />
                      </th>
                      {columns &&
                        columns.map((elem, index) => {
                          return (
                            <th
                              key={elem.key ? elem.key : index}
                              // @ts-ignore
                              style={{ textAlign: elem.align }}
                            >
                              {elem.title}
                            </th>
                          );
                        })}
                    </tr>
                  </thead>
                  <tbody>
                    {tableData?.map((elem, index) => {
                      // const tag = elem.tags;
                      const name = elem.subject_name;
                      const abbrv = elem.abbrevation;
                      const teacher = elem.teacher ?? [];
                      const subject_teacher_names = teacher.map((teacher) => teacher.full_name);
                      const isSubjectTeacher = teacher?.find(({ id }) => id === currentUser?.id);
                      const canAssessStudents = isSubjectTeacher;
                      return (
                        <tr key={name}>
                          <td style={{ width: '50px' }}>
                            <Checkbox
                              elevate="high"
                              size="15px"
                              checked={multiSubject.map((subject) => subject.id).includes(elem.id)}
                              onClick={(e) => handleSingleSelection(e, elem.id)}
                            />
                          </td>
                          <td key="subject_name" data-label="subject_name">
                            <Text block>{name}</Text>
                            <Text color={Theme.PrimaryGrey}> {abbrv} </Text>
                          </td>
                          {/* <td key="tag" data-label="tag">
                            {tag.length > 0
                              ? tag.map((item, index) => {
                                  return (
                                    <Tag
                                      solid
                                      small
                                      color={stringToHslColor(item, 80, 90)}
                                      fontColor={stringToHslColor(item, 50, 30)}
                                      spaceRight
                                      style={{ marginBottom: '10px' }}
                                      key={index}
                                    >
                                      <Text bold uppercase size="9px" style={{ opacity: 0.8 }}>
                                        {item}
                                      </Text>
                                    </Tag>
                                  );
                                })
                              : '--/--'}
                          </td> */}
                          <td key="tag" data-label="tag">
                            {teacher.length > 0 ? (
                              <Text>{subject_teacher_names.join(', ')}</Text>
                            ) : (
                              '--/--'
                            )}
                          </td>
                          <td key="action" data-label="action" style={{ textAlign: 'right' }}>
                            {isScoreAssessment && canAssessStudents && (
                              <>
                                <Button
                                  iconLeft={
                                    <i className="saf-book-square" style={{ fontSize: '15px' }} />
                                  }
                                  disabled={classMembers.length < 1}
                                  onClick={() => {
                                    if (assessmentStatus) {
                                      setActiveSubject(elem);
                                      setModal(!modal);
                                    } else {
                                      Notify(
                                        'An Assessment Format has not been set for this level. Contact your administrator.',
                                        { status: 'warning' },
                                      );
                                    }
                                  }}
                                  height={35}
                                >
                                  Assess Students
                                </Button>
                              </>
                            )}
                            {isSubjectTeacher && (
                              <Button
                                color={Theme.PrimaryFontColor}
                                height={35}
                                spaceLeft
                                onClick={() => openSubjectAttendanceModal(elem)}
                              >
                                <Text size="11px">Take Attendance</Text>
                              </Button>
                            )}
                            {teacher.length > 0 ? (
                              <PermissionChecker
                                permission={checkPermission(PRIVILEGES.ASSIGN_SUBJECT_TEACHER)}
                              >
                                <Button
                                  pale
                                  fontColor={Theme.PrimaryFontColor}
                                  color={Theme.PrimaryFontColor}
                                  height={35}
                                  spaceLeft
                                  onClick={() => handleChangeSubjectTeacher(elem)}
                                >
                                  <Text size="11px">Change Teacher</Text>
                                </Button>
                              </PermissionChecker>
                            ) : (
                              <PermissionChecker
                                permission={checkPermission(PRIVILEGES.ASSIGN_SUBJECT_TEACHER)}
                              >
                                <Button
                                  color={Theme.PrimaryFontColor}
                                  height={35}
                                  spaceLeft
                                  onClick={() => handleAssignSubjectTeacher(elem)}
                                >
                                  <Text size="11px">Assign Teacher</Text>
                                </Button>
                              </PermissionChecker>
                            )}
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
      </Box>
      <AssignSubjectTeacher
        open={subjectTeacherModal}
        close={() => handleSubjectTeacherModal(false)}
        refetchSubjects={refetchSubjects}
        subjectData={subjectData}
        {...modalProps}
      />
      <SubjectResult
        open={subResult}
        close={() => setSubResult(!subResult)}
        {...SubjectResultProps}
      />
      <Modal open={modal} center={false}>
        {/* <ModalBody bgColor="#fff" width="100vw">
            <MobileAssessmentSheet
              classInfo={classInfo}
              onClose={setModal}
              open={modal}
              levelSubjects={levelSubjects}
              activeSubject={{
                ...(activeSubject || {}),
                label: activeSubject?.short_name,
                value: activeSubject?.id,
              }} 
              />
          </ModalBody> */}

        <ModalBody bgColor="#fff" width="100vw">
          <AssessmentSheet
            classInfo={classInfo}
            classMembers={classMembers}
            onClose={setModal}
            open={modal}
            levelSubjects={levelSubjects}
            activeSubject={{
              ...(activeSubject || {}),
              label: activeSubject?.short_name,
              value: activeSubject?.id,
            }}
          />
        </ModalBody>
      </Modal>
      <AssignMultiple
        open={multiSubjectModal}
        close={() => {
          setMultiSubjectModal(false);
          setMultiSubject([]);
        }}
        {...multipleAssignProps}
      />
      {subjectAttendanceModal && (
        <SubjectAttendance
          attendanceConfig={attendanceConfig}
          subjectData={subjectData}
          classMembers={classMembers}
          open={subjectAttendanceModal}
          onClose={() => setSubjectAttendanceModal(false)}
        />
      )}
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  subjectTeacherModal: selectSubjectTeacherModal,
  teachers: selectTeachers,
  buttonLoading: selectButtonLoading,
  // classInfo: selectClassInfo,
  editing: selectEditing,
  currentUser: selectCurrentUser,
  levelAssessments: SelectLevelsAssessments,
  currentTerm: selectCurrentTerm,
});

const mapDispatchToProps = (dispatch) => ({
  handleSubjectTeacherModal: (subjectTeacherModal, editing) =>
    dispatch(handleAssignSubjectTeacherModal(subjectTeacherModal, editing)),
  fetchTeachers: () => dispatch(fetchAllTeachersStart()),
  assignSubjectTeachers: (data) => dispatch(assignSubjectTeachersStart(data)),
  editSubjectTeachers: (data) => dispatch(editSubjectTeachersStart(data)),
  fetchLevelAssessments: (data) => dispatch(fetchLevelsAssessmentsStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Subjects);
