import { MessageRestControllerService, MessageTemplateResponse } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useEmailTemplateGet = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [templateList, setTemplateList] = useState<MessageTemplateResponse[]>([]);

  const fetchEmailTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        MessageRestControllerService.getEmailTemplatesUsingGet({ xTenantId: school_id }),
      );
      setTemplateList(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      setTemplateList([]);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    fetchEmailTemplates();
  }, [fetchEmailTemplates]);

  return {
    loadingEmailTemplate: loading,
    fetchEmailTemplates,
    emailTemplates: templateList,
  };
};

export default useEmailTemplateGet;
