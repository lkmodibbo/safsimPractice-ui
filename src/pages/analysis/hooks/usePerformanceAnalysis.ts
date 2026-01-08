import { ClassLevelDto, StudentResultRestControllerService, TermDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { SelectOptionType } from 'utils/types';
import { handleError } from 'utils/utils';
import { SchoolPerformanceAnalysisDto, SubjectBreakdownPerformanceAnalysisDto } from '../interface';

const usePerformanceAnalysis = ({ currentTerm }: { currentTerm: TermDto }) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [term, setTerm] = useState<SelectOptionType | undefined>({
    label: currentTerm?.school_term_definition?.term_definition?.description || '',
    value: currentTerm,
  });
  const [compareSessionTerm, setComapareSessionTerm] = useState<SelectOptionType | undefined>({
    label:
      currentTerm?.session?.name +
      ' ' +
      currentTerm?.school_term_definition?.term_definition?.description,
    value: currentTerm,
  });
  const [classLevel, setClassLevel] = useState<
    { label?: string; value?: ClassLevelDto } | undefined
  >(undefined);
  const [schoolPerformanceAnalysis, setSchoolPerformanceAnalysis] = useState<
    SchoolPerformanceAnalysisDto[]
  >([]);
  const [subjectBreakdownPerformanceAnalysis, setSubjectBreakdownPerformanceAnalysis] = useState<
    SubjectBreakdownPerformanceAnalysisDto | undefined
  >(undefined);
  const [trendPeriod, setTrendPeriod] = useState<{ label: string; value: number }>({
    label: 2 + ' ' + 'Years',
    value: 2,
  });

  const [comparativeAnalysis, setComparativeAnalysis] = useState<any[]>([]);
  const [compareTrendAnalysis, setCompareTrendAnalysis] = useState<any[]>([]);

  const [classLevelAnalysis, setClassLevelAnalysis] = useState([]);
  const [armAnalysis, setArmAnalysis] = useState<[]>([]);

  const fetchShoolPerformanceAnalysis = useCallback(async () => {
    setIsLoading(true);
    try {
      const analysis = await apiWrapper(() =>
        StudentResultRestControllerService.getPerformanceAnalysisUsingGet({
          termId: term?.value?.term_id,
        }),
      );
      setSchoolPerformanceAnalysis(analysis.class_level_performance_analysis);
      setIsLoading(false);
    } catch (error) {
      handleError(error);
      setIsLoading(false);
    }
  }, [term?.value?.term_id]);

  const fetchSubjectPerformanceAnalysis = useCallback(async () => {
    setIsLoading(true);
    try {
      const analysis = await apiWrapper(() =>
        StudentResultRestControllerService.getSubjectPerformanceAnalysisUsingGet({
          classLevelId: classLevel?.value?.id || '',
          termId: term?.value?.term_id,
        }),
      );
      setSubjectBreakdownPerformanceAnalysis(analysis);
      setIsLoading(false);
    } catch (error) {
      handleError(error);
      setIsLoading(false);
    }
  }, [classLevel?.value?.id, term?.value?.term_id]);

  const getClassLevelGradeComparativeAnalysisUsingGet = useCallback(async () => {
    setIsLoading(true);
    try {
      const data: any = await apiWrapper(() =>
        StudentResultRestControllerService.getClassLevelTermGradeComparativeAnalysisUsingGet({
          termId: [term?.value?.term_id],
        }),
      );
      setClassLevelAnalysis(data);
      setIsLoading(false);
    } catch (error) {
      handleError(error);
      setIsLoading(false);
    }
  }, [term?.value?.term_id]);

  const getArmTermGradeComparativeAnalysisUsingGet = useCallback(async () => {
    setIsLoading(true);
    try {
      const data: any = await apiWrapper(() =>
        StudentResultRestControllerService.getArmsTermGradeComparativeAnalysisUsingGet({
          classLevelId: classLevel?.value?.id || '',
          termId: [term?.value?.term_id],
        }),
      );
      setArmAnalysis(data);
      setIsLoading(false);
    } catch (error) {
      handleError(error);
      setIsLoading(false);
    }
  }, [classLevel?.value?.id, term?.value?.term_id]);

  const fetchArmTermGradeComparativeAnalysis = useCallback(
    async (classLevelId: string, termId: string) => {
      setIsLoading(true);
      try {
        const data: any = await apiWrapper(() =>
          StudentResultRestControllerService.getArmsTermGradeComparativeAnalysisUsingGet({
            classLevelId,
            termId: [termId],
          }),
        );
        setIsLoading(false);
        return data;
      } catch (error) {
        handleError(error);
        setIsLoading(false);
      }
    },
    [],
  );

  const fetchComparativeAnalysis = useCallback(async () => {
    setIsLoading(true);
    const payload = [currentTerm?.term_id || '', compareSessionTerm?.value?.term_id || ''];
    try {
      const analysis = await apiWrapper(() =>
        StudentResultRestControllerService.getComparativeAnalysisUsingGet({
          termIds: payload,
        }),
      );
      setComparativeAnalysis(analysis);
      setIsLoading(false);
    } catch (error) {
      handleError(error);
      setIsLoading(false);
    }
  }, [compareSessionTerm, currentTerm?.term_id]);

  const fetchCompareTrendAnalysis = useCallback(async () => {
    setIsLoading(true);
    try {
      const analysis = await apiWrapper(() =>
        StudentResultRestControllerService.compareTrendsUsingGet({
          sessionId: term?.value?.session.id,
          years: trendPeriod?.value,
        }),
      );
      setCompareTrendAnalysis(analysis);
      setIsLoading(false);
    } catch (error) {
      handleError(error);
      setIsLoading(false);
    }
  }, [trendPeriod?.value, term?.value?.session.id]);

  useEffect(() => {
    fetchShoolPerformanceAnalysis();
    if (classLevel) {
      fetchSubjectPerformanceAnalysis();
    }
  }, [classLevel, fetchShoolPerformanceAnalysis, fetchSubjectPerformanceAnalysis]);

  useEffect(() => {
    getClassLevelGradeComparativeAnalysisUsingGet();
  }, [getClassLevelGradeComparativeAnalysisUsingGet]);

  useEffect(() => {
    if (classLevel) {
      getArmTermGradeComparativeAnalysisUsingGet();
    }
  }, [classLevel, getArmTermGradeComparativeAnalysisUsingGet]);

  useEffect(() => {
    if (compareSessionTerm) {
      fetchComparativeAnalysis();
    }
  }, [compareSessionTerm, fetchComparativeAnalysis]);

  useEffect(() => {
    if (term) {
      fetchCompareTrendAnalysis();
    }
  }, [term, fetchCompareTrendAnalysis]);

  return {
    isLoading,
    trendPeriod,
    classLevel,
    compareSessionTerm,
    schoolPerformanceAnalysis,
    subjectBreakdownPerformanceAnalysis,
    classLevelAnalysis,
    armAnalysis,
    comparativeAnalysis,
    compareTrendAnalysis,
    setTrendPeriod,
    setComapareSessionTerm,
    setClassLevel,
    setTerm,
    fetchArmTermGradeComparativeAnalysis,
  };
};

export default usePerformanceAnalysis;
