import {
  AttendanceRestControllerService,
  ClassLevelAttendanceAnalysisResponse,
  ClassLevelDto,
  SchoolAttendanceAnalysisResponse,
  TermDto,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useAttendanceAnalysis = ({ currentTerm }: { currentTerm: TermDto }) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [analysis, setAnalysis] = useState<SchoolAttendanceAnalysisResponse | undefined>(undefined);
  const [classLevelAnalysis, setClassLevelAnalysis] = useState<
    ClassLevelAttendanceAnalysisResponse | undefined
  >(undefined);
  const [termId, setTermId] = useState<string>(currentTerm?.term_id || '');
  const [classLevel, setClassLevel] = useState<
    { label?: string; value?: ClassLevelDto } | undefined
  >(undefined);

  const fetchAttendanceAnalysis = useCallback(() => {
    setIsLoading(true);
    try {
      apiWrapper(() =>
        AttendanceRestControllerService.getSchoolAttendanceAnalysisUsingGet({
          termId: termId,
        }),
      ).then((response) => {
        setAnalysis(() => response);
        setIsLoading(false);
      });
    } catch (error) {
      handleError(error);
      setIsLoading(false);
    }
  }, [termId]);

  const fetchClassLevelAttendanceAnalysis = useCallback(() => {
    setIsLoading(true);
    try {
      apiWrapper(() =>
        AttendanceRestControllerService.getClassLevelAttendanceAnalysisUsingGet({
          classLevelId: classLevel?.value?.id || '',
          termId: termId,
        }),
      ).then((response) => {
        setClassLevelAnalysis(response);
        setIsLoading(false);
      });
    } catch (error) {
      handleError(error);
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classLevel?.value?.id]);

  useEffect(() => {
    fetchAttendanceAnalysis();
    if (classLevel) {
      fetchClassLevelAttendanceAnalysis();
    }
  }, [
    fetchAttendanceAnalysis,
    fetchClassLevelAttendanceAnalysis,
    termId,
    classLevel?.value?.id,
    classLevel,
  ]);

  return {
    isLoading,
    classLevel,
    analysis,
    classLevelAnalysis,
    setClassLevel,
    setTermId,
  };
};

export default useAttendanceAnalysis;
