import { Notify } from '@flexisaf/flexibull2';
import moment from 'moment';
import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { updateLocalScores } from 'redux/score-entry/actions';
import { returnUpdatedList } from 'utils/utils';
import { v4 as uuidv4 } from 'uuid';

export enum StatusTypesEnum {
  fresh = 'fresh',
  hasConflicts = 'hasConflicts',
  resolved = 'resolved',
}

const compareStudents = (localStudents, dbStudents) => {
  const deletedStudents: any = [];
  const studentList: any = [];
  for (let i = 0; i < localStudents.length; i++) {
    const x = dbStudents.find(({ id }) => id === localStudents[i].id);
    if (x) studentList.push(localStudents[i]);
    else deletedStudents.push(localStudents[i]);
  }
  const newStudents = dbStudents.filter(({ id }) => !localStudents.some((item) => item.id === id));
  return {
    studentList: [...studentList, ...newStudents],
    newStudents,
    deletedStudents,
  };
};

const compareSubjects = (localStudents, dbStudents, subjectId) => {
  let stoppedOffering = false;
  const studentList = localStudents.map((student) => {
    const dbSubjects = dbStudents.find(({ id }) => id === student.id).subjects;
    const localSubjects = student.subjects;

    const deletedSubjects = localSubjects.filter(
      ({ id }) => !dbSubjects.some((item) => item.id === id),
    );
    const addedSubjects = dbSubjects.filter(
      ({ id }) => !localSubjects.some((item) => item.id === id),
    );
    if (deletedSubjects.find(({ id }) => id === subjectId)) stoppedOffering = true;

    const subs = student.subjects.filter(({ id }) => !deletedSubjects.some((sub) => sub.id === id));
    return { ...student, subjects: [...subs, ...addedSubjects] };
  });
  return { studentList, stoppedOffering };
};

const compareAssessments = (localStudents, dbStudents, subjectId) => {
  const conflicts: any = [];
  const studentList: any = [];
  for (let i = 0; i < localStudents.length; i++) {
    const localSubject = localStudents[i].subjects.find(({ id }) => id === subjectId);

    const dbSubject = dbStudents
      .find(({ id }) => id === localStudents[i].id)
      .subjects.find(({ id }) => id === subjectId);

    if (localSubject) {
      const localSubjectAssessments = localSubject.assessments.map((localAss) => {
        const dbAss = dbSubject.assessments.find(({ id }) => id === localAss.id);

        const localAssBrk = localAss.breakdown.map((localBrk) => {
          const dbBrk = dbAss.breakdown.find(({ id }) => id === localBrk.id);

          if (moment(dbBrk.last_updated).isAfter(localBrk.last_updated)) {
            if (localBrk.student_score !== dbBrk.student_score) {
              const conflictItem = {
                conflictId: uuidv4(),
                student: localStudents[i],
                subject: localSubject,
                assessment: localAss,
                dbAssessment: dbAss,
                localBreakdown: localBrk,
                dbBreakdown: dbBrk,
                dbAssessments: dbSubject.assessments,
                localAssessments: localSubject.assessments,
              };

              conflicts.push(conflictItem);
            } else {
              localBrk.last_updated = dbBrk.last_updated;
            }
          }
          return localBrk;
        });
        return { ...localAss, breakdown: localAssBrk };
      });
      localSubject.assessments = localSubjectAssessments;
      localStudents[i].subjects = returnUpdatedList(localSubject, localStudents[i].subjects, 'id');
      studentList.push(localStudents[i]);
    }
  }
  return { conflicts, studentList };
};

const useCompareScores = () => {
  const dispatch = useDispatch();
  const updateScores = useCallback((data) => dispatch(updateLocalScores(data)), [dispatch]);

  const compareScores = useCallback(
    ({
      localList,
      dbList,
      subjectId,
      shouldUpdate = false,
      override = false,
      setStudents,
      setConflicts,
      setSubmitStatus,
    }) => {
      const compareStudentsRes = compareStudents(localList, dbList);
      const compareSubjectsRes = compareSubjects(compareStudentsRes.studentList, dbList, subjectId);

      if (compareSubjectsRes.stoppedOffering)
        if (!override) {
          Notify('Some students stopped offering this subject.', {
            status: 'warning',
          });
        }
      const { conflicts, studentList } = compareAssessments(
        compareSubjectsRes.studentList,
        dbList,
        subjectId,
      );

      if (shouldUpdate) {
        if (!override) {
          setStudents(studentList);
          updateScores(studentList);
        } else {
          const overrides = studentList.map((x) => {
            const dbX = dbList.find(({ id }) => id === x.id);
            return {
              ...x,
              subjects: dbX.subjects,
            };
          });
          setStudents(overrides);
          updateScores(overrides);
        }
      }

      if (conflicts.length > 0) {
        Notify(
          'Some records have been updated online. Please resolve conflicts (Marked in a red circle).',
          { status: 'warning' },
        );
        setConflicts(conflicts);
        setSubmitStatus(StatusTypesEnum.hasConflicts);
        return false;
      } else {
        setSubmitStatus(StatusTypesEnum.resolved);
        return true;
      }
    },
    [updateScores],
  );

  return {
    compareScores,
  };
};

export default useCompareScores;
