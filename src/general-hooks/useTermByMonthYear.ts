import { TermDto, TermRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { MonthType } from 'utils/types';
import { handleError } from 'utils/utils';

interface IProps {
  month: MonthType;
  year: number;
}

const useTermByMonthYear = ({ month, year }: IProps) => {
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<TermDto>();

  const fetchTermByMonthYear = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        TermRestControllerService.getTermsByMonthAndYearUsingGet({ month, year }),
      );
      setLoading(false);
      setContent(data);
    } catch (error) {
      setLoading(false);
      setContent(undefined);
      handleError(error);
    }
  }, [month, year]);

  useEffect(() => {
    if (month && year) {
      fetchTermByMonthYear();
    }
  }, [fetchTermByMonthYear, month, year]);

  return {
    loading,
    term: content,
  };
};

export default useTermByMonthYear;
