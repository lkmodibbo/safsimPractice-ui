import moment from 'moment';
import { returnUpdatedList } from 'utils/utils';
import { v4 as uuidv4 } from 'uuid';

export const compareStudents = (localStudents, dbStudents) => {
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

export const compareSubjects = (localStudents, dbStudents, subjectId) => {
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

export const compareAssessments = (localStudents, dbStudents, subjectId) => {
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

export const updateLocalScoreList = (state) => {
  try {
    const serializedState = JSON.stringify(state);
    localStorage.setItem('localScoreList', serializedState);
  } catch (e) {}
};

export const fetchLocalScores = () => {
  try {
    const serializedState = localStorage.getItem('localScoreList');
    if (serializedState === null) {
      return [];
    } else {
      return JSON.parse(serializedState);
    }
  } catch (e) {
    return [];
  }
};
