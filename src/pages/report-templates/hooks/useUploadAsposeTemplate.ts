import { Notify } from '@flexisaf/flexibull2';
import { ReportTemplateRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useUploadAsposeTemplate = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const uploadAsposeTemplate = async (file, name, callback) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ReportTemplateRestControllerService.saveAsposeReportTemplateUsingPost({
          templateType: 'RESULT',
          templateFile: file,
          name,
        }),
      );

      Notify('Template uploaded successfully.', { status: 'success' });
      setLoading(false);
      callback();
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    loading,
    uploadAsposeTemplate,
  };
};

export default useUploadAsposeTemplate;
