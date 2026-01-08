import {
  StudentInvoiceSummaryRestControllerService,
  StudentTermInvoiceSummaryDto,
} from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  studentId?: string;
  termId?: string;
}

const useSingleChildSummaryGet = ({ studentId, termId }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [invoiceSummaries, setInvoiceSummaries] = useState<StudentTermInvoiceSummaryDto[]>([]);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch(fetch + 1);

  const fetchSummaries = async (studentId: string) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        StudentInvoiceSummaryRestControllerService.getStudentInvoiceSummaryUsingGet({
          studentId,
        }),
      );
      setInvoiceSummaries(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  useEffect(() => {
    if (studentId) {
      fetchSummaries(studentId);
    }
  }, [fetch, studentId]);

  return {
    invoiceSummaries,
    termSummary: invoiceSummaries.find((item) => item.term?.term_id === termId),
    loading,
  };
};

export default useSingleChildSummaryGet;
