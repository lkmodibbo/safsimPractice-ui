import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { ExamRestControllerService, StudentPaperResultResponse } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  paperId: string;
}

const usePaperResults = ({ paperId }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<StudentPaperResultResponse[]>([]);

  const {
    limit,
    offset,
    setOffset,
    setLimit,
    lastPage,
    firstPage,
    totalElements,
    totalPages,
    numberOfElements,
    setPageable,
    page,
    setPage,
    pageOptions,
  } = usePaginationWrapper();

  const fetchPapersResults = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ExamRestControllerService.getPaperResultsUsingGet({
          paperId,
          limit,
          offset,
        }),
      );
      setResults(data.content || []);
      setLoading(false);
      setPageable(data);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [paperId, offset, limit, setPageable]);

  useEffect(() => {
    if (paperId) fetchPapersResults();
  }, [fetchPapersResults, paperId]);

  return {
    loadingResults: loading,
    fetchPapersResults,
    results,
    limit,
    offset,
    setOffset,
    setLimit,
    lastPage,
    firstPage,
    totalElements,
    totalPages,
    numberOfElements,
    setPageable,
    page,
    setPage,
    pageOptions,
  };
};

export default usePaperResults;
