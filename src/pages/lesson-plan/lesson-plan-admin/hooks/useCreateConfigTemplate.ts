import { Notify } from '@flexisaf/flexibull2';
import {
  EditLessonPlanTemplateRequest,
  LessonPlanTemplateRequest,
  LessonPlanTemplateRestControllerService,
} from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  callback?: () => void;
}

const useCreateConfigTemplate = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const createConfigTemplate = async (request: LessonPlanTemplateRequest) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        LessonPlanTemplateRestControllerService.createTemplateUsingPost1({
          request,
        }),
      );
      setLoading(false);
      Notify('Configuration Template Created Successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };
  const editConfigTemplate = async (payload: EditLessonPlanTemplateRequest) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        LessonPlanTemplateRestControllerService.updateUsingPut3({
          request: payload,
        }),
      );
      setLoading(false);
      Notify('Configuration Template Edited Successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    createConfigTemplate,
    editConfigTemplate,
    loading,
  };
};

export default useCreateConfigTemplate;
