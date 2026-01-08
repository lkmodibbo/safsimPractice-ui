import { Notify } from '@flexisaf/flexibull2';
import {
  AssessmentConfigurationDto,
  AssessmentConfigurationRestControllerService,
} from 'generated';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useDeleteAssessment = (
  callback: () => void,
  fetchAssessmentFunc: () => AssessmentConfigurationDto[],
) => {
  const { loading, startLoading, stopLoading } = useLoading();

  const deleteAssessmentConfig = async (assessmentFormatId: string) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        AssessmentConfigurationRestControllerService.deleteAssessmentConfigUsingDelete({
          assessmentFormatId,
        }),
      );
      stopLoading();
      fetchAssessmentFunc();
      Notify('Assesment Deleted successfully', { status: 'success' });
      callback();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    deleteloading: loading,
    deleteAssessmentConfig,
  };
};

export default useDeleteAssessment;
