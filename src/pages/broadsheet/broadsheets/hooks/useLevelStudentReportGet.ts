import { StudentReportProjectionResponse, StudentResultRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';

const useLevelStudentReportGet = () => {
  const [loadingResult, setLoading] = useState<boolean>(false);
  const [levelStudentResult, setLevelStudentResult] = useState<StudentReportProjectionResponse>({});
  const [error, setError] = useState<boolean>(false);
  const [pdfURL, setPdfURL] = useState<string>('');

  const fetchStudentLevelResult = useCallback(
    async (studentId, resultConfigId, termId, includeUnapproved, traitGroupId) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          StudentResultRestControllerService.getStudentClassLevelReportUsingGet({
            studentId,
            resultConfigId,
            termId,
            includeUnapproved,
            traitGroupId,
          }),
        );
        setLevelStudentResult(data);
        setLoading(false);
        setError(false);
      } catch (error) {
        setLoading(false);
        setError(true);
      }
    },
    [],
  );

  const fetchStudentLevelCumulativeResult = useCallback(
    async (studentId, resultConfigId, termId, includeUnapproved, traitGroupId) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          StudentResultRestControllerService.getClassLevelCumulativeStudentReportUsingGet({
            studentId,
            resultConfigId,
            termId,
            includeUnapproved,
            traitGroupId,
          }),
        );
        setLevelStudentResult(data);
        setLoading(false);
        setError(false);
      } catch (error) {
        setLoading(false);
        setError(true);
      }
    },
    [],
  );

  return {
    loadingResult,
    error,
    pdfURL,
    fetchStudentLevelResult,
    fetchStudentLevelCumulativeResult,
    setPdfURL,
    levelStudentResult,
  };
};

export default useLevelStudentReportGet;
