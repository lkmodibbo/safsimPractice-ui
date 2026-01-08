import httpClient, { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError, nameOrder } from 'utils/utils';

type TransactionLogRequestParams = {
  start_date: string;
  end_date: string;
  payment_status?: string;
  payment_method?: string;
  search_text?: string;
};

export const useTransactionLogs = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const fetchAllTransactionLogs = async (requestData: TransactionLogRequestParams) => {
    try {
      startLoading();

      // Create a request to fetch all logs without pagination limits
      const allLogsRequest = {
        start_date: requestData.start_date,
        end_date: requestData.end_date,
        page_param: {
          limit: 10000,
          offset: 0,
        },
        ...(requestData.payment_status && { payment_status: requestData.payment_status }),
        ...(requestData.payment_method && { payment_method: requestData.payment_method }),
        ...(requestData.search_text && { search_text: requestData.search_text }),
      };

      // Fetch all logs
      const response = await apiWrapper(() =>
        httpClient.post(`/payments/transactions`, allLogsRequest),
      );

      const allTransactionLogs = response.data?.content || [];

      // Process all logs
      const allLogs =
        allTransactionLogs.map((log) => {
          const { transaction, invoice_items } = log;
          const {
            id,
            student,
            amount,
            date_created,
            payment_method,
            payment_status,
            term,
            approved_by,
            safsims_transaction_ref,
          } = transaction ?? {};
          return {
            id,
            student_id: student?.student_id || '',
            class: student ? `${student?.class_level_name || ''} ${student?.arm_name || ''}` : '',
            profile_picture: student?.profile_picture || '',
            child: student ? nameOrder({ data: student }) : '',
            session: term?.session_id || '',
            term: term?.term_name || '',
            date_created,
            amount,
            payment_method,
            payment_status,
            invoice_items,
            approved_by,
            safsims_transaction_ref,
            student,
          };
        }) || [];

      stopLoading();
      return allLogs;
    } catch (error) {
      stopLoading();
      handleError(error);
      return [];
    }
  };

  return {
    fetchAllTransactionLogs,
    isLoading: loading,
  };
};

export default useTransactionLogs;
