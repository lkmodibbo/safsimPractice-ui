import { ReportTemplateDto, ReportTemplateRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useReportTemplateGet = () => {
  const [templateLoading, setTemplateLoading] = useState<boolean>(false);
  const [templates, setTemplates] = useState<ReportTemplateDto[]>([]);
  const [template, setTemplate] = useState<ReportTemplateDto | undefined>(undefined);

  const fetchAllReportTemplates = useCallback(async () => {
    setTemplateLoading(true);
    try {
      const payload = {
        offset: 0,
        limit: -1,
      };
      const data = await apiWrapper(() =>
        ReportTemplateRestControllerService.getAllReportTemplatesUsingGet(payload),
      );
      setTemplates(data?.content ?? []);
    } catch (error) {
      setTemplateLoading(false);
      handleError(error);
    } finally {
      setTemplateLoading(false);
    }
  }, []);

  const fetchReportTemplate = useCallback(async ({ id }: { id: string }) => {
    setTemplateLoading(true);
    try {
      const data = await apiWrapper(() =>
        ReportTemplateRestControllerService.getReportTemplateUsingGet({ id }),
      );
      setTemplate(data);
    } catch (error) {
      setTemplateLoading(false);
      handleError(error);
    } finally {
      setTemplateLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllReportTemplates();
  }, [fetchAllReportTemplates]);

  return {
    templateLoading,
    templates,
    template,
    fetchAllReportTemplates,
    fetchReportTemplate,
  };
};

export default useReportTemplateGet;
