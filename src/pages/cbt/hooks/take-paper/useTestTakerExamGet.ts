import { ExamDto, ExamRestControllerService, StudentLiteDto } from 'generated';
import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { updateGlobalState } from 'redux/global-store/actions';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import { handleError, nameOrder } from 'utils/utils';

const useTestTakerExamGet = () => {
  const dispatch = useDispatch();
  const storeStudent = useAppSelector((state) => state.global.activeStudent);
  const storeExam = useAppSelector((state) => state.global.activeExam);

  const [loading, setLoading] = useState<boolean>(false);
  const [exam, setExam] = useState<ExamDto | undefined>(storeExam);
  const [student, setStudent] = useState<StudentLiteDto | undefined>(storeStudent);
  const studentName = nameOrder({ data: student });

  const fetchTestTakerExam = useCallback(
    async (studentId: string) => {
      setLoading(true);
      try {
        const data = await ExamRestControllerService.getStudentExamUsingGet({ studentId });
        if (data) {
          setExam(data);
        }
        setStudent(data.student);
        setLoading(false);
        dispatch(
          updateGlobalState({
            activeStudent: data?.student,
            activeExam: data || undefined,
            activeStudentSubmittedPapers: data.submitted_papers || [],
          }),
        );
      } catch (error) {
        handleError(error);
        setLoading(false);
      }
    },
    [dispatch],
  );

  return {
    ongoingExam: exam,
    loadingExam: loading,
    student,
    fetchTestTakerExam,
    studentName,
  };
};

export default useTestTakerExamGet;
