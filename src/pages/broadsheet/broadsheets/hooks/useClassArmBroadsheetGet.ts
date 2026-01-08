import {
  ClassStudentsCumulativeResultLiteDto,
  ClassStudentsTermResultDto,
  StudentResultRestControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

interface IProps {
  armId: string;
  classLevelId: string;
  termId: string;
  resultConfigId?: string;
}
const armBroad: any = {};

const useClassArmBroadsheetGet = () => {
  const { startLoading, stopLoading, loading } = useLoading();
  const [armBroadSheet, setBroadsheetData] = useState<ClassStudentsTermResultDto>(armBroad);
  const [cummulativeSheet, setCummulativeSheet] = useState<ClassStudentsCumulativeResultLiteDto>(
    {},
  );

  const fetchClassArmBroadsheet = async ({
    armId,
    classLevelId,
    termId,
    resultConfigId,
  }: IProps) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        StudentResultRestControllerService.generateBroadSheetUsingGet({
          armId,
          classLevelId,
          termId,
          resultConfigId,
        }),
      );
      setBroadsheetData(data);
      stopLoading();
    } catch (error) {
      stopLoading();
      setBroadsheetData({});
      handleError(error);
    }
  };

  const fetchClassArmCumulativeBroadSheet = useCallback(
    async ({ armId, classLevelId, termId, resultConfigId }: IProps) => {
      startLoading();
      try {
        const response = await apiWrapper(() =>
          StudentResultRestControllerService.generateClassCumulativeBroadSheetUsingGet({
            armId,
            classLevelId,
            termId,
            resultConfigId,
          }),
        );
        setCummulativeSheet(response);
        stopLoading();
      } catch (error) {
        stopLoading();
        setCummulativeSheet({});
        handleError(error);
      }
    },
    [startLoading, stopLoading],
  );

  const fetchClassArmAssessmentBroadsheet = async ({
    armId,
    classLevelId,
    termId,
    resultConfigId,
    assessmentId,
  }: {
    armId: string;
    classLevelId: string;
    termId: string;
    resultConfigId?: string;
    assessmentId: string;
  }) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        StudentResultRestControllerService.generateAssessmentBroadSheetUsingGet({
          armId,
          classLevelId,
          termId,
          resultConfigId,
          assessmentId,
        }),
      );
      setBroadsheetData(data);
      stopLoading();
      return { success: true, response: data };
    } catch (error) {
      stopLoading();
      handleError(error);
      return { success: false, response: {} };
    }
  };

  return {
    fetchClassArmBroadsheet,
    loading,
    armBroadSheet,
    cummulativeSheet,
    fetchClassArmAssessmentBroadsheet,
    fetchClassArmCumulativeBroadSheet,
  };
};

export default useClassArmBroadsheetGet;
