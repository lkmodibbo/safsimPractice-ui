import { Notify } from '@flexisaf/flexibull2';
import { school_id } from 'utils/constants';
import httpClient from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useBulkQuestionsUpload = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const uploadTemplate = async (formData, callback) => {
    startLoading();
    try {
      await httpClient.post(`/cbt/questions/uploads/template`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'X-TENANT-ID': `${school_id}`,
        },
      });

      stopLoading();
      Notify('Questions uploaded successfully', { status: 'success' });
      callback?.();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    uploading: loading,
    uploadTemplate,
  };
};

export default useBulkQuestionsUpload;
