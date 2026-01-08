import { Box, Button, Checkbox, Grid, Loader, Notify, Text } from '@flexisaf/flexibull2';
import StyledTable, { Orbs, SubjectContainer } from 'components/StyledTable';
import { Theme } from 'config/theme';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setStudentSubjectProfileStart } from 'redux/subjects/actions';
import { selectIsLoading } from 'redux/subjects/selectors';

import PermissionChecker from 'components/permissionChecker';
import usePermissions from 'general-hooks/usePermissions';
import { ClassMemberDto, SubjectDto } from 'generated';
import { selectClassInfo, selectCurrentTerm } from 'redux/configuration/selector';
import { SelectRefetchScores } from 'redux/score-entry/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import { PRIVILEGES } from 'utils/privileges';
import { IClassInfo, ISubject } from '../interface';
import useStudentScores from '../subjectsAssessments/hooks/useStudentScores';
import SubjectConflictModal from './modals/subjectConflictModal';
import StudentRow from './subComponents/studentRow';

interface IStudentList {
  id: string;
  student_id: string;
  name: string;
  profile_pic: string | undefined;
  subjects: SubjectDto[];
}

interface IProps {
  studentList: IStudentList[];
  subjectList: ISubject[];
  term_id: string;
  callback?: () => void;
  class_level_id: string;
  arm_id: string;
  formTeacherClasses: IClassInfo[];
  subjectProfileEdit: boolean;
  lastTermClassMembers: ClassMemberDto[];
  previousTermId: string;
}

export enum SubjectConflictTypeEnum {
  ALL_SUBJECTS_SINGLE_STUDENT = 'ALL_SUBJECTS_SINGLE_STUDENT',
  SINGLE_SUBJECT_ALL_STUDENTS = 'SINGLE_SUBJECT_ALL_STUDENTS',
  SINGLE_SUBJECT = 'SINGLE_SUBJECT',
  ALL_SUBJECTS_ALL_STUDENTS = 'ALL_SUBJECTS_ALL_STUDENTS',
}

export interface IConflictItem {
  callback: (data?: any) => void;
  item: any;
}

const StudentSubjectProfile = ({
  studentList,
  subjectList,
  term_id,
  callback = () => {},
  class_level_id,
  arm_id,
  formTeacherClasses,
  subjectProfileEdit,
  lastTermClassMembers,
  previousTermId,
}: IProps) => {
  const dispatch = useDispatch();
  const currentTerm = useSelector(selectCurrentTerm);
  const loading = useSelector(selectIsLoading);
  const staff = useSelector(selectCurrentUser);
  const [studentScores, setStudentScores] = useState<any>([]);
  const { fetchFromServer, isFetching } = useStudentScores();

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeConflictTye, setActiveConflictType] = useState<undefined | SubjectConflictTypeEnum>(
    undefined,
  );
  const [conflictItem, setConflictItem] = useState<any>(undefined);
  const [reloading, setReloading] = useState<boolean>(false);

  const refetch = useSelector(SelectRefetchScores);
  const classInfo = useSelector(selectClassInfo);

  const isClassFormTeacher = !!formTeacherClasses?.find(
    (item) =>
      item?.class_level?.id === classInfo?.class_level?.id && item?.arm?.id === classInfo?.arm?.id,
  );

  const reload = () => {
    setReloading(true);
    setTimeout(() => {
      setReloading(false);
    }, 100);
  };

  useEffect(() => {
    fetchFromServer(class_level_id, arm_id, staff?.id, term_id, (data) => {
      setStudentScores(data?.students || []);
    });
  }, [fetchFromServer, class_level_id, arm_id, term_id, staff, refetch]);

  const checkForStudentScores = useCallback(
    (studentID, subjectID) => {
      const student = studentScores.find((student) => student.id === studentID);
      const subject = student?.subjects.find((subject) => subject.id === subjectID);
      const hasScore = subject?.assessments.find((assessment) =>
        assessment.breakdown.find(({ student_score }) => student_score !== ''),
      );
      return hasScore ? true : false;
    },
    [studentScores],
  );

  const allStudents = useMemo(() => {
    return studentList.length > 0
      ? studentList.map((x, i) => ({
          ...x,
          sortOrder: i,
        }))
      : [];
  }, [studentList]);

  const [students, setStudents] = useState<any[]>([...allStudents]);

  useEffect(() => {
    setStudents(allStudents);
  }, [allStudents]);

  const subjects = useMemo(() => {
    const allSubjects =
      subjectList.length > 0
        ? subjectList.map((x, i) => ({
            ...x,
            sortOrder: i,
          }))
        : [];
    return allSubjects;
  }, [subjectList]);

  // Checking a subject for all students
  const handleSubjectCheck = useCallback(
    (e, sub) => {
      e.stopPropagation();
      if (e.target.checked) {
        setStudents((prev) =>
          prev.map((x) => ({
            ...x,
            subjects: x.subjects.find(({ id }) => id === sub.id)
              ? x.subjects
              : [...x.subjects, sub],
          })),
        );
      } else {
        setActiveConflictType(SubjectConflictTypeEnum.SINGLE_SUBJECT_ALL_STUDENTS);
        setConflictItem({ students: students, subject: sub });
        setIsOpen(true);
      }
    },
    [students],
  );

  // Checking all subjects for all students
  const handleCheckAll = (e) => {
    e.stopPropagation();
    if (e.target.checked) {
      const newList = students.map((student) => ({
        ...student,
        subjects,
      }));
      setStudents([...newList]);
    } else {
      let hasScores = false;
      const newList = students.map((stud) => ({
        ...stud,
        subjects: subjects.filter((sub) => {
          const has = checkForStudentScores(stud.id, sub.id);
          if (has) hasScores = true;
          return has;
        }),
      }));
      setStudents([...newList]);
      if (hasScores) {
        Notify('Some students have scores in some subjects. Unassign them individually.', {
          status: 'warning',
        });
      }
    }
  };

  // Checking all subjects for a particular student
  const handleStudentCheck = (e, stud) => {
    e.stopPropagation();
    const arr = students.filter(({ id }) => id !== stud.id);
    if (e.target.checked) {
      setStudents([...arr, { ...stud, subjects }]);
    } else {
      let hasScores = false;
      const studSubjects = subjects.filter((sub) => {
        const has = checkForStudentScores(stud.id, sub.id);
        if (has) hasScores = true;
        return has;
      });
      setStudents([...arr, { ...stud, subjects: studSubjects }]);
      if (hasScores) {
        setActiveConflictType(SubjectConflictTypeEnum.ALL_SUBJECTS_SINGLE_STUDENT);
        setConflictItem({ student_id: stud.id, subjects: studSubjects });
        setIsOpen(true);
      }
    }
  };

  // Checking a single subject for a single student
  const handleSingleSubjectCheck = (e, stud, sub, override = false) => {
    const arr = students.filter(({ id }) => id !== stud.id);
    if (e.target.checked) {
      setStudents([...arr, { ...stud, subjects: [...stud.subjects, sub] }]);
    } else {
      const hasScore = true;
      if (!hasScore || override) {
        setStudents([
          ...arr,
          { ...stud, subjects: stud.subjects.filter(({ id }) => id !== sub.id) },
        ]);
      } else {
        setActiveConflictType(SubjectConflictTypeEnum.SINGLE_SUBJECT);
        setConflictItem({ student_id: stud.id, subject_id: sub.id });
        setIsOpen(true);
      }
    }
  };

  const submitData = () => {
    const data = {
      student_subjects_requests: students.map((x) => ({
        student_id: x.id,
        subject_ids: x.subjects.map((i) => i.id).filter(Boolean),
      })),
      term_id,
      class_level_id,
      arm_id,
    };
    const payload = { data, callback };
    dispatch(setStudentSubjectProfileStart(payload));
  };

  const showPreviousTermLoadButton =
    previousTermId !== currentTerm &&
    !!!students.find((student) => student.subjects.length > 0) &&
    lastTermClassMembers.length > 0;

  const loadFromPreviousTerm = () => {
    const studentIds = students.map((student) => student.id);
    const studentsInBothTerms = lastTermClassMembers.filter((student) =>
      studentIds.includes(student.student_dto!.id!),
    );
    if (studentsInBothTerms.length < students.length) {
      Notify(
        'Some students were added to this class this term. Please assign their subjects afresh.',
        { status: 'warning' },
      );
    }
    const data = {
      student_subjects_requests: studentsInBothTerms.map((x) => ({
        student_id: x?.student_dto?.id,
        subject_ids: x.subject_dtos?.map((i) => i.id),
      })),
      term_id,
      class_level_id,
      arm_id,
    };
    const payload = { data, callback };
    dispatch(setStudentSubjectProfileStart(payload));
  };

  const { checkPermission } = usePermissions();

  return (
    <>
      <Box margin="30px 0">
        <SubjectContainer>
          <Box
            pad="16px"
            background={Theme.PrimaryColor}
            style={{
              borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
            }}
          >
            <Grid default="max-content auto max-content" alignItems="center">
              <Box>
                <Text color="#fff" size="16p">
                  Students Subject Profile
                </Text>
              </Box>
              <Box />
              <PermissionChecker
                permission={
                  checkPermission(PRIVILEGES.SUBJECTS_PROFILE_UPDATE) || isClassFormTeacher
                    ? true
                    : false
                }
              >
                <Box>
                  <Button
                    progress={loading}
                    onClick={submitData}
                    color="#fff"
                    fontColor={Theme.PrimaryColor}
                  >
                    Save changes
                  </Button>
                  {showPreviousTermLoadButton && (
                    <Button
                      spaceLeft
                      progress={loading}
                      onClick={loadFromPreviousTerm}
                      color="#fff"
                      fontColor={Theme.PrimaryColor}
                    >
                      Load from previous term
                    </Button>
                  )}
                </Box>
              </PermissionChecker>
            </Grid>
          </Box>
          <Box display="flex" pad="26px" style={{ alignItems: 'center' }}>
            <Box margin="0 10px 0 0">
              <Orbs size="8px" orbColor="#2E94B9" /> <Text>Statistics</Text>
            </Box>
            <Box margin="0 10px 0 0">
              <Orbs size="8px" orbColor="#825EFA" /> <Text>Science</Text>
            </Box>
          </Box>
          <StyledTable size="500px" col1Width="300px" col2Width="100px">
            <thead>
              <tr>
                <th>Students</th>
                <th>
                  {/* <Box style={{}}>
                    <Checkbox onChange={(e) => handleCheckAll(e)} elevate="high" size="15px" />
                  </Box> */}
                </th>
                {subjects
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((sub) => {
                    const assignedToSubject = students?.filter((student) =>
                      student.subjects?.find(({ id }) => id === sub.id),
                    );
                    return (
                      <th key={sub.id}>
                        <Box display="flex" style={{ alignItems: 'flex-end' }}>
                          <Box>
                            <Text block>{sub.abbreviation}</Text>
                            <Orbs orbColor={Theme.PrimaryOrange} /> <Orbs orbColor="purple" />
                          </Box>
                          <Box>
                            <Checkbox
                              onChange={(e) => handleSubjectCheck(e, sub)}
                              checked={assignedToSubject.length === students.length ? true : false}
                              elevate="high"
                              size="15px"
                            />
                          </Box>
                        </Box>
                      </th>
                    );
                  })}
              </tr>
            </thead>
            <tbody>
              {reloading || isFetching ? (
                <tr>
                  <td colSpan={subjects.length + 2}>
                    <Box pad="150px 0" style={{ width: '100%' }}>
                      <Loader color={Theme.PrimaryColor} section />
                    </Box>
                  </td>
                </tr>
              ) : (
                students
                  ?.sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((stud) => (
                    <StudentRow
                      key={stud.id}
                      student={stud}
                      handleStudentCheck={handleStudentCheck}
                      handleSingleSubjectCheck={handleSingleSubjectCheck}
                      subjects={subjects}
                    />
                  ))
              )}
            </tbody>
          </StyledTable>
        </SubjectContainer>
      </Box>

      {conflictItem && (
        <SubjectConflictModal
          isOpen={isOpen}
          students={students}
          subjects={subjects}
          conflictType={activeConflictTye}
          conflictItem={conflictItem}
          reload={reload}
          onClose={() => {
            setIsOpen(false);
            setActiveConflictType(undefined);
          }}
          handleSingleSubjectCheck={handleSingleSubjectCheck}
        />
      )}
    </>
  );
};

export default StudentSubjectProfile;
