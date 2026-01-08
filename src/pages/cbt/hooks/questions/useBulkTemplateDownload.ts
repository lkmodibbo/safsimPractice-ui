import { school_id } from 'utils/constants';
import httpClient from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useBulkTemplateDownload = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const downloadTemplate = async () => {
    startLoading();
    try {
      const { data } = await httpClient.get('/cbt/questions/downloads/template', {
        responseType: 'blob',
        headers: {
          'Content-Type': 'multipart/form-data',
          'X-TENANT-ID': `${school_id}`,
        },
      });

      stopLoading();
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'question-upload-template.xlsx');
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    loading,
    downloadTemplate,
  };
};

export default useBulkTemplateDownload;
