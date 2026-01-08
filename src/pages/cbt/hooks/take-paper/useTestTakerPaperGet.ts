import { ExamRestControllerService, QuestionDto, StudentPaperDto } from 'generated';
import moment from 'moment';
import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { updateGlobalState } from 'redux/global-store/actions';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import { apiWrapper } from 'utils/http-client';
import { handleError, shuffleArray } from 'utils/utils';

interface IProps {
  paperId: string;
  studentId: string;
}

const useTestTakerPaperGet = ({ paperId, studentId }: IProps) => {
  const dispatch = useDispatch();
  const isExamOngoing = useAppSelector((state) => state.global.isExamOngoing);
  const activePaper = useAppSelector((state) => state.global.activePaper);
  const lastViewedQuestionId = useAppSelector((state) => state.global.lastViewedQuestionId);

  const [loading, setLoading] = useState<boolean>(false);
  const [testPaper, setPaper] = useState<StudentPaperDto | undefined>(activePaper);
  const [fetch, setFetch] = useState<number>(0);
  const [startExam, setStartExam] = useState<boolean>(isExamOngoing);

  const handleIsExamOngoing = (status: boolean) => {
    setStartExam(status);
    dispatch(
      updateGlobalState({
        isExamOngoing: status,
      }),
    );
  };

  const fetchTestPaper = useCallback(
    async (callback?: (data?: StudentPaperDto) => void) => {
      setLoading(true);
      try {
        const data: StudentPaperDto = await apiWrapper(() =>
          ExamRestControllerService.getPaperAndHideCorrectAnswersUsingPost({
            request: {
              paper_id: paperId,
              student_id: studentId,
            },
          }),
        );

        //######## START :  Auto shuffle questions and options
        let modiQuestions = shuffleArray(data?.paper?.questions ?? []);
        modiQuestions = modiQuestions.map((q) => ({
          ...q,
          options: shuffleArray(q?.options ?? []),
        }));

        const modiData = {
          ...data,
          paper: {
            ...data.paper,
            questions: modiQuestions,
          },
        } as StudentPaperDto;
        //######## END :  Auto shuffle questions and options

        setPaper(modiData);
        const startTime = moment(modiData?.time_started).toDate();
        const questions: QuestionDto[] = (modiData?.paper?.questions || []).map((item) => ({
          ...item,
          options: item.options?.map((option) => ({
            ...option,
            correct: modiData?.attempts?.find(
              (res) => res.question_id === item.id && res.selected_option_id === option.id,
            )
              ? true
              : false,
          })),
        }));
        dispatch(
          updateGlobalState({
            activePaper: modiData,
            activePaperAnswers: questions || [],
            activePaperStartTime: startTime,
            activePaperEndTime: moment(startTime)
              .add(modiData?.paper?.duration, 'minutes')
              .toDate(),
            activePaperDuration: modiData?.paper?.duration,
            lastViewedQuestionId: lastViewedQuestionId || questions[0]?.id,
          }),
        );
        setLoading(false);
        callback?.(modiData);
      } catch (error) {
        handleError(error);
        setLoading(false);
      }
    },
    [dispatch, paperId, studentId, lastViewedQuestionId],
  );

  return {
    testPaper,
    loadingTestPaper: loading,
    handleIsExamOngoing,
    fetchTestPaper,
  };
};

export default useTestTakerPaperGet;
