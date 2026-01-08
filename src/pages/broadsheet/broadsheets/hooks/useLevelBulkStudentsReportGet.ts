import { StudentReportProjectionResponse, StudentResultRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';

const useLevelBulkStudentsReportGet = () => {
  const [loadingResult, setLoading] = useState<boolean>(false);
  const [levelStudentResults, setLevelStudentResults] = useState<StudentReportProjectionResponse[]>(
    [],
  );
  const [error, setError] = useState<boolean>(false);
  const [pdfURL, setPdfURL] = useState<string>('');

  const fetchBulkLevelResult = useCallback(
    async (classLevelId, resultConfigId, termId, includeUnapproved, traitGroupId) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          StudentResultRestControllerService.getClassLevelBulkStudentReportUsingGet({
            classLevelId,
            resultConfigId,
            termId,
            includeUnapproved,
            traitGroupId,
          }),
        );
        setLevelStudentResults(data);
        setLoading(false);
        setError(false);
      } catch (error) {
        setLoading(false);
        setError(true);
      }
    },
    [],
  );

  const fetchBulkLevelCumulativeResult = useCallback(
    async (classLevelId, resultConfigId, termId, includeUnapproved, traitGroupId) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          StudentResultRestControllerService.getClassLevelCumulativeBulkStudentReportUsingGet({
            classLevelId,
            resultConfigId,
            termId,
            includeUnapproved,
            traitGroupId,
          }),
        );
        setLevelStudentResults(data);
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
    fetchBulkLevelResult,
    fetchBulkLevelCumulativeResult,
    setPdfURL,
    levelStudentResults,
  };
};

export default useLevelBulkStudentsReportGet;
