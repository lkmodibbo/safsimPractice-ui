import { Notify } from '@flexisaf/flexibull2';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { InvoiceTemplateRestControllerService } from 'generated';
import moment from 'moment';
import { useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { MonthType } from 'utils/types';
import { handleError } from 'utils/utils';
import useInvoiceTemplatesFetch from './useInvoiceTemplatesFetch';

interface Props {
  callback?: (val?: any) => void;
  termId?: string;
  previousTermId?: string;
  includeDiscount?: boolean;
  presentDate?: string; // moment ISO string
  previousDate?: string; // moment ISO string
}

const useImportPreviousInvoice = ({
  callback,
  termId,
  previousTermId,
  previousDate,
  presentDate,
  includeDiscount,
}: Props) => {
  const isTermly = useIsTermlySetup();
  const { invoiceTemplates, loading: previousLoading } = useInvoiceTemplatesFetch({
    termId: previousTermId,
    month: isTermly ? undefined : (moment(previousDate).format('MMMM').toUpperCase() as MonthType),
    year: isTermly ? undefined : parseInt(moment(previousDate).format('YYYY')),
  });

  const [loading, setLoading] = useState<boolean>(false);

  const importSettings = async () => {
    setLoading(true);
    try {
      const payload = invoiceTemplates.map((template) => ({
        apply: template.apply,
        class_level_ids: [template.class_level?.class_level_id || ''],
        items: template.invoice_items?.map((item) => ({
          item_id: item.payable_item?.id || '',
          item_type: item.item_type!,
          quantity: item.quantity || 1,
          unit_price: item.unit_price!,
        })),
        notes: template.notes,
        term_id: isTermly ? termId : undefined,
        month: isTermly
          ? undefined
          : (moment(presentDate).format('MMMM').toUpperCase() as MonthType),
        year: isTermly ? undefined : parseInt(moment(presentDate).format('YYYY')),
        discount_from_term_id: includeDiscount && isTermly ? previousTermId : undefined,
        discount_from_year:
          includeDiscount && !isTermly ? parseInt(moment(previousDate)?.format('YYYY')) : undefined,
        discount_from:
          includeDiscount && !isTermly
            ? (moment(previousDate)?.format('MMMM')?.toUpperCase() as MonthType)
            : undefined,
      }));

      await apiWrapper(() =>
        InvoiceTemplateRestControllerService.createTemplatesUsingPost({
          request: {
            items: payload,
          },
          xTenantId: school_id,
        }),
      );
      Notify('Invoice templates created successfully.', { status: 'success' });
      callback?.();
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    isImportingSettings: loading,
    importSettings,
    previousTemplates: invoiceTemplates,
    previousLoading,
  };
};

export default useImportPreviousInvoice;
