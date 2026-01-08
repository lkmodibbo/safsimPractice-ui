import { Notify } from '@flexisaf/flexibull2';
import { LessonPlanTemplateRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  callback: () => void;
}

const useDeleteConfigTemplate = ({ callback }: IProps) => {
  const [deleting, setLoading] = useState<boolean>(false);

  const deleteConfigTemplate = async (templateId: string) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        LessonPlanTemplateRestControllerService.deleteUsingDelete5({ templateId }),
      );
      setLoading(false);
      Notify('Configuration Template Deleted Successfully.', { status: 'success' });
      callback();
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    deleteConfigTemplate,
    deleting,
  };
};

export default useDeleteConfigTemplate;
