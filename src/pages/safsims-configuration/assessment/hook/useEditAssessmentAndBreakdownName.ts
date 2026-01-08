import { Notify } from '@flexisaf/flexibull2';
import {
  AssessmentConfigurationRestControllerService,
  UpdateAssessmentBreakdownNameRequest,
  UpdateAssessmentNameRequest,
} from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useEditAssessmentAndBreakdownName = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const [refresh, setRefresh] = useState(false);

  const editAssessmentName = async (updateAssessmentNameRequest: UpdateAssessmentNameRequest) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        AssessmentConfigurationRestControllerService.updateAssessmentNameUsingPut({
          updateAssessmentNameRequest,
        }),
      );
      stopLoading();
      setRefresh(true);
      Notify('Assessment Name Updated successfully', { status: 'success' });
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  const editBreakdownName = async (
    updateAssessmentBreakdownNameRequest: UpdateAssessmentBreakdownNameRequest,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        AssessmentConfigurationRestControllerService.updateAssessmentBreakdownNameUsingPut({
          updateAssessmentBreakdownNameRequest,
        }),
      );
      stopLoading();
      setRefresh(true);
      Notify('Assessment Breakdown Name updated successfully', { status: 'success' });
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    loading,
    refresh,
    editAssessmentName,
    editBreakdownName,
  };
};

export default useEditAssessmentAndBreakdownName;
