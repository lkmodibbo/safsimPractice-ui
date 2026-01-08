import {
  CumulativeResultAndAssessmentDef,
  StudentResultRestControllerService,
  TermResultAndAssessmentDef,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

type IProps = {
  studentId: string;
  termId: string;
  includeUnapproved?: boolean;
  resultConfigId?: string;
};

const useChildResultGet = () => {
  const [loadingChildResult, setLoading] = useState<boolean>(false);
  const [childResult, setChildResult] = useState<TermResultAndAssessmentDef>();
  const [cumulativeResult, setCumulativeResult] = useState<CumulativeResultAndAssessmentDef>({});

  const [childLevelResult, setChildLevelResult] = useState<TermResultAndAssessmentDef>();
  const [cumulativeLevelResult, setCumulativeLevelResult] =
    useState<CumulativeResultAndAssessmentDef>();

  const fetchChildResult = useCallback(
    async ({ studentId, termId, includeUnapproved = false, resultConfigId }: IProps) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          StudentResultRestControllerService.generateStudentResultUsingGet({
            studentId,
            termId,
            includeUnapproved,
            resultConfigId,
          }),
        );

        setChildResult(response);

        return { success: true, response };
      } catch (error) {
        handleError(error);

        return { success: true, response: [] };
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const fetchChildLevelResult = useCallback(
    async ({
      studentId,
      termId,
      includeUnapproved = false,
      resultConfigId,
    }: {
      resultConfigId: string;
      studentId: string;
      termId: string;
      includeUnapproved?: boolean;
      traitGroupId?: string;
    }) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          StudentResultRestControllerService.getStudentClassLevelReportUsingGet({
            studentId,
            termId,
            includeUnapproved,
            resultConfigId,
          }),
        );
        setChildLevelResult(response?.term_result);

        return { success: true, response: response?.term_result };
      } catch (error) {
        handleError(error);
        setChildLevelResult(undefined);
        return { success: true, response: [] };
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const fetchChildCumulativeResult = useCallback(
    async ({ studentId, termId, includeUnapproved = false, resultConfigId }: IProps) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          StudentResultRestControllerService.generateStudentCumulativeResultUsingGet({
            studentId,
            termId,
            includeUnapproved,
            resultConfigId,
          }),
        );
        setCumulativeResult(response);
        return { success: true, response };
      } catch (error) {
        handleError(error);
        setCumulativeResult({});
        return { success: true, response: [] };
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const fetchChildLevelCumulativeResult = useCallback(
    async ({
      studentId,
      termId,
      includeUnapproved = false,
      resultConfigId,
    }: {
      resultConfigId: string;
      studentId: string;
      termId: string;
      includeUnapproved?: boolean;
      traitGroupId?: string;
    }) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          StudentResultRestControllerService.getClassLevelCumulativeStudentReportUsingGet({
            studentId,
            termId,
            includeUnapproved,
            resultConfigId,
          }),
        );
        setCumulativeLevelResult(response?.result);
        return { success: true, response: response?.result };
      } catch (error) {
        handleError(error);
        setCumulativeLevelResult(undefined);
        return { success: true, response: [] };
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    loadingChildResult,
    childResult,
    fetchChildResult,
    cumulativeResult,
    fetchChildCumulativeResult,
    childLevelResult,
    fetchChildLevelResult,
    cumulativeLevelResult,
    fetchChildLevelCumulativeResult,
  };
};

export default useChildResultGet;
