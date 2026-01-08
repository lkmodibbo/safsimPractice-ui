import { useCallback, useState } from 'react';
import httpClient from 'utils/http-client';
import { handleError, nameOrder } from 'utils/utils';

const addFunction = (arr) => {
  const scores = arr.map((x) => x.student_score);
  return scores.reduce((total, amount) => {
    const t = total === '' ? 0 : parseFloat(total) ? total : 0;
    const a = amount === '' ? 0 : parseFloat(amount) ? amount : 0;
    return t + a;
  });
};

const useStudentScores = () => {
  const [isFetching, setIsFetching] = useState<boolean>(false);

  const fetchFromServer = useCallback(
    async (classLevelId, armId, staffId, termId, callback?: any) => {
      const params = { classLevelId, armId, staffId, termId };
      setIsFetching(true);
      try {
        const response = await httpClient.get('/scores/score-entry-data', {
          params,
        });
        const dbClassInfo =
          response.data.class_and_subjects.length > 0
            ? response.data.class_and_subjects[0]?.class_arm
            : {};
        const students = response.data.students_assessments_scores.map((y, z) => {
          return {
            id: y.student.id,
            name: nameOrder({ data: y.student }),
            code: y.student.student_id,
            photo: y.student.profile_pic,
            subjects: y.subjects.map((sub, index) => ({
              ...sub,
              order: index,
              assessments: sub.assessments.map((x, i) => {
                const breakdown = x.breakdowns.map((j, k) => ({
                  ...j,
                  student_score: j.student_score === -1 ? '' : parseFloat(j.student_score),
                  order: k,
                }));
                return {
                  id: x.id,
                  name: x.name,
                  score: x.score,
                  disabled: false,
                  collapse: false,
                  order: x.assessment_order,
                  breakdown,
                  total: addFunction(breakdown),
                };
              }),
            })),
          };
        });
        const sortedStudents = students
          ?.sort((a, b) => a.name.localeCompare(b.name))
          ?.map((stud, order) => ({
            ...stud,
            order,
          }));
        if (callback) callback({ students: sortedStudents, dbClassInfo });
        setIsFetching(false);
        return { students, dbClassInfo, success: true };
      } catch (err) {
        setIsFetching(false);
        handleError(err);
        return {};
      }
    },
    [],
  );

  return {
    fetchFromServer,
    isFetching,
  };
};

export default useStudentScores;
