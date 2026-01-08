import { StudentResultRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';

const useGenerateAsposeReport = () => {
  const [loadingResult, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const [pdfURL, setPdfURL] = useState<string>('');

  const singleResult = useCallback(
    async (studentId, termId, resultConfigId, templateId, includeUnapproved, traitGroupId) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          StudentResultRestControllerService.getStudentResultAsposeReportUsingGet({
            studentId,
            resultConfigId,
            termId,
            templateId,
            traitGroupId,
            includeUnapproved,
          }),
        );
        setPdfURL(data);
        setLoading(false);
        setError(false);
      } catch (error) {
        setLoading(false);
        setError(true);
        setPdfURL('');
      }
    },
    [],
  );

  const singleClassLevelResult = useCallback(
    async (studentId, termId, resultConfigId, templateId, includeUnapproved, traitGroupId) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          StudentResultRestControllerService.getClassLevelStudentResultAsposeReportUsingGet({
            studentId,
            resultConfigId,
            termId,
            templateId,
            traitGroupId,
            includeUnapproved,
          }),
        );
        setPdfURL(data);
        setLoading(false);
        setError(false);
      } catch (error) {
        setLoading(false);
        setError(true);
        setPdfURL('');
      }
    },
    [],
  );

  const singleCumulativeResult = useCallback(
    async (studentId, termId, resultConfigId, templateId, includeUnapproved) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          StudentResultRestControllerService.getCumulativeStudentResultAsposeReportUsingGet({
            studentId,
            resultConfigId,
            termId,
            templateId,
            includeUnapproved,
          }),
        );
        setPdfURL(data);
        setLoading(false);
        setError(false);
      } catch (error) {
        setLoading(false);
        setError(true);
        setPdfURL('');
      }
    },
    [],
  );

  const singleClassLevelCumulativeResult = useCallback(
    async (studentId, termId, resultConfigId, templateId, includeUnapproved) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          StudentResultRestControllerService.getCumulativeClassLevelStudentResultAsposeReportUsingGet(
            {
              studentId,
              resultConfigId,
              termId,
              templateId,
              includeUnapproved,
            },
          ),
        );
        setPdfURL(data);
        setLoading(false);
        setError(false);
      } catch (error) {
        setLoading(false);
        setError(true);
        setPdfURL('');
      }
    },
    [],
  );

  const bulkResult = useCallback(
    async (armId, classLevelId, termId, resultConfigId, templateId, traitGroupId) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          StudentResultRestControllerService.getBulkAsposeReportsUsingGet({
            armId,
            classLevelId,
            resultConfigId,
            templateId,
            termId,
            traitGroupId,
            includeUnapproved: true,
          }),
        );
        setPdfURL(data);
        setLoading(false);
        setError(false);
      } catch (error) {
        setLoading(false);
        setError(true);
        setPdfURL('');
      }
    },
    [],
  );

  const bulkCumulativeResult = useCallback(
    async (armId, classLevelId, termId, resultConfigId, templateId) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          StudentResultRestControllerService.getBulkCumulativeStudentResultAsposeReportUsingGet({
            armId,
            classLevelId,
            resultConfigId,
            templateId,
            termId,
            includeUnapproved: true,
          }),
        );
        setPdfURL(data);
        setLoading(false);
        setError(false);
      } catch (error) {
        setLoading(false);
        setError(true);
        setPdfURL('');
      }
    },
    [],
  );

  const bulkClassLevelResult = useCallback(
    async (armId, classLevelId, termId, resultConfigId, templateId, traitGroupId) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          StudentResultRestControllerService.getClassLevelStudentResultBulkAsposeReportsUsingGet({
            armId,
            classLevelId,
            resultConfigId,
            templateId,
            termId,
            traitGroupId,
            includeUnapproved: true,
          }),
        );
        setPdfURL(data);
        setLoading(false);
        setError(false);
      } catch (error) {
        setLoading(false);
        setError(true);
        setPdfURL('');
      }
    },
    [],
  );

  const bulkClassLevelCumulativeResult = useCallback(
    async (armId, classLevelId, termId, resultConfigId, templateId) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          StudentResultRestControllerService.getCumulativeClassLevelStudentResultBulkAsposeReportsUsingGet(
            {
              classLevelId,
              resultConfigId,
              templateId,
              termId,
              includeUnapproved: true,
            },
          ),
        );
        setPdfURL(data);
        setLoading(false);
        setError(false);
      } catch (error) {
        setLoading(false);
        setError(true);
        setPdfURL('');
      }
    },
    [],
  );

  return {
    loadingResult,
    error,
    pdfURL,
    singleResult,
    singleCumulativeResult,
    bulkCumulativeResult,
    bulkResult,
    setPdfURL,
    singleClassLevelResult,
    bulkClassLevelResult,
    bulkClassLevelCumulativeResult,
    singleClassLevelCumulativeResult,
  };
};

export default useGenerateAsposeReport;
