import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { InvoiceTemplateDto, InvoiceTemplateRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { MonthType } from 'utils/types';
import { handleError } from 'utils/utils';

type useInvoiceTemplatesFetchProps = {
  month?: MonthType;
  year?: number;
  termId?: string;
};

const useInvoiceTemplatesFetch = (payload: useInvoiceTemplatesFetchProps) => {
  const isTermly = useIsTermlySetup();
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState<InvoiceTemplateDto[]>([]);
  const [count, setCount] = useState(0);

  const getInvoiceTemplate = useCallback(
    async (payload: useInvoiceTemplatesFetchProps) => {
      setLoading(true);
      try {
        if (isTermly) {
          if (payload.termId) {
            const termlyPayload = { termId: payload.termId };
            const termlyResponse = await apiWrapper(() =>
              InvoiceTemplateRestControllerService.getByTermIdUsingGet(termlyPayload),
            );
            setTemplates(termlyResponse);
          }
        } else {
          if (payload.month && payload.year) {
            const termlyPayload = { month: payload.month, year: payload.year };
            const monthlyResponse = await apiWrapper(() =>
              InvoiceTemplateRestControllerService.getByMonthAndYearUsingGet(termlyPayload),
            );
            setTemplates(monthlyResponse);
          }
        }
        setLoading(false);
      } catch (error) {
        setLoading(false);
        handleError(error);
        return { success: true, response: {} };
      }
    },
    [isTermly],
  );

  useEffect(() => {
    getInvoiceTemplate({ termId: payload?.termId, month: payload?.month, year: payload?.year });
  }, [count, getInvoiceTemplate, payload?.month, payload?.termId, payload?.year]);

  return {
    loading: loading,
    invoiceTemplates: templates,
    refetchTemplates: () => setCount((prev) => prev + 1),
  };
};

export default useInvoiceTemplatesFetch;
