import useSchoolInfoGet from 'general-hooks/useSchoolInfoGet';
import { ExamDto, PaperLiteDto, QuestionDto, StudentLiteDto, StudentPaperDto } from 'generated';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { updateGlobalState } from 'redux/global-store/actions';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import { returnUpdatedListWithNewList } from 'utils/utils';
import useAnswerSubmit from './useAnswerSubmit';
import usePaperLiteGet from './usePaperLiteGet';
import usePaperTime from './usePaperTime';
import useTestTakerExamGet from './useTestTakerExamGet';
import useTestTakerPaperGet from './useTestTakerPaperGet';

interface ITakePaperContext {
  ongoingExam: ExamDto | undefined;
  testPaper: StudentPaperDto | undefined;
  loadingTestPaper: boolean;
  loadingExam: boolean;
  previousQuestion: () => void;
  nextQuestion: () => void;
  isSubmittingAnswer: boolean;
  submitAnswer: (question: QuestionDto) => void;
  submitFinalAnswers: () => void;
  questions: QuestionDto[];
  totalAttempted: number;
  notAttempted: number;
  student: StudentLiteDto | undefined;
  timeLeft: string;
  fetchTestTakerExam: (studentId: string) => Promise<void>;
  schoolInfo: any;
  paperLite: PaperLiteDto | undefined;
  loadingPaperLite: boolean;
  handleIsExamOngoing: (data: boolean) => void;
  fetchTestPaper: (callback?: (data?: StudentPaperDto) => void) => void;
  studentName: string;
  activeQuestion: QuestionDto | undefined;
  setActiveQuestion: (data: QuestionDto | undefined) => void;
  activeIndex: number;
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  returnQuestionIndex: (id: string) => number;
  updateStudentAnswer: (question: QuestionDto[]) => void;
  signOutTestTaker: () => void;
}

const TakePaperContext = createContext<ITakePaperContext>(null!);

export function useTakePaperContext() {
  const context = useContext(TakePaperContext);
  if (!context) {
    throw new Error('useTakePaperContext must be used within a TakePaperProvider');
  }
  return context;
}

let submitIntervalTimer;

const TakePaperProvider = ({ children }) => {
  const { id } = useParams();
  const history = useNavigate();
  const dispatch = useDispatch();
  const paperId = id;
  const { schoolInfo } = useSchoolInfoGet();
  const studentAnswers: QuestionDto[] = useAppSelector((state) => state.global.activePaperAnswers);
  const lastViewedQuestionId = useAppSelector((state) => state.global.lastViewedQuestionId);
  const [activeQuestion, setActiveQuestion] = useState<QuestionDto | undefined>(
    studentAnswers?.find(({ id }) => id === lastViewedQuestionId),
  );

  const signOutTestTaker = useCallback(() => {
    dispatch(
      updateGlobalState({
        activeStudent: undefined,
        activeExam: undefined,
        activePaper: undefined,
        lastViewedQuestionId: '',
        activePaperAnswers: undefined,
        activePaperDuration: undefined,
        activePaperEndTime: undefined,
        activePaperStartTime: undefined,
        hasSubmittedFinal: false,
      }),
    );
    history('/student-login');
  }, [dispatch, history]);

  const storeStudent: StudentLiteDto = useAppSelector((state) => state.global.activeStudent);
  const storeExam: ExamDto = useAppSelector((state) => state.global.activeExam);

  useEffect(() => {
    if (!storeStudent || !storeExam) {
      signOutTestTaker();
    }
  }, [storeStudent, storeExam, signOutTestTaker]);

  const updateStudentAnswer = useCallback(
    (question: QuestionDto[]) => {
      const activePaperAnswers = returnUpdatedListWithNewList(question, studentAnswers, 'id');
      dispatch(
        updateGlobalState({
          activePaperAnswers,
        }),
      );
    },
    [dispatch, studentAnswers],
  );

  const { ongoingExam, loadingExam, student, studentName, fetchTestTakerExam } =
    useTestTakerExamGet();
  const { testPaper, loadingTestPaper, handleIsExamOngoing, fetchTestPaper } = useTestTakerPaperGet(
    {
      paperId: paperId || '',
      studentId: student?.id || '',
    },
  );

  const { isSubmittingAnswer, submitAnswer, submitFinalAnswers, submitIntervalAnswer } =
    useAnswerSubmit({
      callback: updateStudentAnswer,
      paperId: paperId || '',
      studentId: student?.id || '',
    });

  const { paperLite, loadingPaperLite } = usePaperLiteGet({
    paperId: paperId || '',
  });

  const { timeLeft, initialized } = usePaperTime({
    callback: () => submitFinalAnswers(studentAnswers),
    submitIntervalAnswer: () => submitIntervalAnswer(studentAnswers),
  });

  // ###### S T A R T   :  L O G I C   T O   A U T O    S U B M I T   A T   6 0    S E C    I N T E R V A L
  const [initializeAutoSave, setInitializeAutoSave] = useState(false);
  const studentAnswersRef = useRef(studentAnswers);
  useEffect(() => {
    studentAnswersRef.current = studentAnswers;
  }, [studentAnswers]);

  useEffect(() => {
    if (initialized && !initializeAutoSave) {
      setInitializeAutoSave(true);
      submitIntervalTimer = setInterval(() => {
        submitIntervalAnswer(studentAnswersRef.current);
      }, 60000); //
    }
    return () => {
      if (studentAnswersRef?.current?.length < 1) {
        clearInterval(submitIntervalTimer);
      }
    };
  }, [initializeAutoSave, initialized, submitIntervalAnswer]);
  // ###### E N D   :  L  O G I C   T O   A U T O    S U B M I T   A T   6 0    S E C    I N T E R V A L

  const [activeIndex, setActiveIndex] = useState<number>(0);

  const returnQuestionIndex = useCallback(
    (id: string) => {
      const index = studentAnswers?.findIndex((item) => item.id === id);
      return index;
    },
    [studentAnswers],
  );

  const nextQuestion = useCallback(() => {
    if (activeIndex < studentAnswers.length - 1) {
      const index = activeIndex + 1;
      setActiveQuestion(studentAnswers[index]);
      setActiveIndex(index);
    }
  }, [activeIndex, setActiveIndex, studentAnswers]);

  const previousQuestion = useCallback(() => {
    if (activeIndex > 0) {
      const index = activeIndex - 1;
      setActiveQuestion(studentAnswers[index]);
      setActiveIndex(index);
    }
  }, [activeIndex, setActiveIndex, studentAnswers]);

  const totalAttempted =
    studentAnswers?.filter(({ options }) => options?.find((option) => option.correct))?.length || 0;

  const notAttempted = (studentAnswers?.length || 0) - totalAttempted;

  return (
    <TakePaperContext.Provider
      value={{
        ongoingExam,
        loadingExam,
        testPaper,
        loadingTestPaper,
        previousQuestion,
        nextQuestion,
        isSubmittingAnswer,
        submitAnswer,
        submitFinalAnswers: () => submitFinalAnswers(studentAnswers),
        questions: studentAnswers,
        totalAttempted,
        notAttempted,
        timeLeft,
        student,
        fetchTestTakerExam,
        schoolInfo,
        paperLite,
        loadingPaperLite,
        handleIsExamOngoing,
        fetchTestPaper,
        studentName,
        activeQuestion,
        setActiveQuestion,
        activeIndex,
        setActiveIndex,
        returnQuestionIndex,
        updateStudentAnswer,
        signOutTestTaker,
      }}
    >
      {children}
    </TakePaperContext.Provider>
  );
};

export default TakePaperProvider;
