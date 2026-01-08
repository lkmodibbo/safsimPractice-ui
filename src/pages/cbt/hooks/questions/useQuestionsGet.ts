import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { QuestionDto, QuestionRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  classLevelId: string;
  subjectId: string;
}

const useQuestionsGet = ({ classLevelId, subjectId }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [questions, setQuestions] = useState<QuestionDto[]>([]);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);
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
    searchText,
    debouncedSearchText,
    setSearchText,
  } = usePaginationWrapper();

  const fetchQuestionsByLevel = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        QuestionRestControllerService.getQuestionUsingGet1({
          classLevelId,
          subjectId,
          offset,
          limit,
          search: debouncedSearchText,
        }),
      );
      setLoading(false);
      setQuestions(data.content || []);
      setPageable(data);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [offset, limit, classLevelId, subjectId, setPageable, debouncedSearchText]);

  useEffect(() => {
    if (subjectId && classLevelId) {
      fetchQuestionsByLevel();
    }
  }, [fetchQuestionsByLevel, subjectId, classLevelId, fetch]);

  return {
    loadingQuestions: loading,
    questions,
    setOffset,
    setLimit,
    limit,
    totalElements,
    totalPages,
    numberOfElements,
    lastPage,
    firstPage,
    page,
    setPage,
    pageOptions,
    searchText,
    setSearchText,
    refetch,
  };
};

export default useQuestionsGet;
