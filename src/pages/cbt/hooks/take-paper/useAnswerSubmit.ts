import { Notify } from '@flexisaf/flexibull2';
import { Attempt, ExamRestControllerService, QuestionDto, StudentLiteDto } from 'generated';
import { StudentPaperAnswersRequest } from 'generated/models/StudentPaperAnswersRequest';
import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateGlobalState } from 'redux/global-store/actions';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';
import useTestTakerExamGet from './useTestTakerExamGet';

type QuestionNewDto = QuestionDto & {
  requireSync?: boolean; // This is use to monitor if a question has been synced on the API
};
interface IProps {
  callback?: (question: QuestionNewDto[]) => void;
  paperId: string;
  studentId: string;
}

const useAnswerSubmit = ({ callback, studentId, paperId }: IProps) => {
  const dispatch = useDispatch();
  const history = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);

  const { fetchTestTakerExam } = useTestTakerExamGet();
  const student: StudentLiteDto = useAppSelector((state) => state.global.activeStudent);

  const submitAnswer = useCallback(
    async (question: QuestionNewDto) => {
      setLoading(true);
      try {
        callback?.([{ ...question, requireSync: true }]);
        setLoading(false);
      } catch (error) {
        setLoading(false);
        handleError(error);
      }
    },
    [callback],
  );

  const submitIntervalAnswer = useCallback(
    async (studentAnswers: QuestionNewDto[]) => {
      setLoading(true);
      try {
        const intervalRequest: StudentPaperAnswersRequest = {
          attempts: studentAnswers
            ?.filter((x) => x?.requireSync === true)
            ?.map((item) => ({
              question_id: item?.id,
              selected_option_id: item.options!.find((option) => option.correct)?.id,
            })),
          final_submission: false,
          paper_id: paperId,
          student_id: studentId,
        };

        if (intervalRequest?.attempts?.length > 0) {
          const data = await apiWrapper(() =>
            ExamRestControllerService.submitStudentPaperAnswersUsingPut({
              request: intervalRequest,
            }),
          );
          const newQuestions = [...studentAnswers]?.map((x) => ({ ...x, requireSync: undefined }));
          callback?.(newQuestions);
        }
        setLoading(false);
      } catch (error) {
        setLoading(false);
        handleError(error);
      }
    },
    [callback, paperId, studentId],
  );

  const submitFinalAnswers = useCallback(
    async (questions: QuestionDto[]) => {
      setLoading(true);
      try {
        const attempts: Attempt[] = [];
        questions.forEach((question) => {
          const choice = question.options!.find((option) => option.correct)?.id;
          if (choice) {
            attempts.push({
              question_id: question.id,
              selected_option_id: choice,
            });
          }
        });
        const request: StudentPaperAnswersRequest = {
          attempts,
          final_submission: true,
          paper_id: paperId,
          student_id: studentId,
        };
        const data = await apiWrapper(() =>
          ExamRestControllerService.submitStudentPaperAnswersUsingPut({
            request,
          }),
        );
        Notify('Your answers have been submitted.', { status: 'success' });
        setLoading(false);
        fetchTestTakerExam(student?.student_id || '');
        dispatch(
          updateGlobalState({
            activePaper: undefined,
            lastViewedQuestionId: '',
            activePaperAnswers: [],
            activePaperDuration: undefined,
            activePaperEndTime: undefined,
            activePaperStartTime: undefined,
            hasSubmittedFinal: false,
          }),
        );
        history('/exam-info');
      } catch (error) {
        setLoading(false);
        handleError(error);
      }
    },
    [dispatch, paperId, studentId, fetchTestTakerExam, student, history],
  );

  return {
    isSubmittingAnswer: loading,
    submitAnswer,
    submitFinalAnswers,
    submitIntervalAnswer,
  };
};

export default useAnswerSubmit;
