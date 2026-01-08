import { SchoolFeesPaymentsRestControllerService, SchoolFeesTransactionDto } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  studentId?: string;
  termId?: string | null;
}

const useTransactionsFetch = ({ studentId, termId }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [transactionLogs, setTransactionLogs] = useState<SchoolFeesTransactionDto[]>([]);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch(fetch + 1);

  const fetchLogs = async (studentId, termId) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        SchoolFeesPaymentsRestControllerService.transactionsUsingGet({
          studentId,
          termId,
        }),
      );
      setTransactionLogs(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  useEffect(() => {
    if (studentId && termId) {
      fetchLogs(studentId, termId);
    }
  }, [studentId, termId, fetch]);

  return {
    transactionLogs,
    loadingTransactions: loading,
    refetchTransactions: refetch,
  };
};

export default useTransactionsFetch;
