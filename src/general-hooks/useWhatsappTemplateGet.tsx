import { MessageRestControllerService, MessageTemplateResponse } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useWhatsappTemplateGet = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [templateList, setTemplateList] = useState<MessageTemplateResponse[]>([]);

  const fetchWhatsAppTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        MessageRestControllerService.getWhatsAppMessageTemplatesUsingGet({ xTenantId: school_id }),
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
    fetchWhatsAppTemplates();
  }, [fetchWhatsAppTemplates]);

  return {
    loadingWhatsAppTemplate: loading,
    fetchWhatsAppTemplates,
    whatsAppTemplateList: templateList,
  };
};

export default useWhatsappTemplateGet;
