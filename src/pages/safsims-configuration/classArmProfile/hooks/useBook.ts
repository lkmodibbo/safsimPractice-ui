import { BookResponse, BookRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useBook = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [books, setBooks] = useState<BookResponse[]>([]);

  const fetchBooks = useCallback(async () => {
    setLoadingFetch(true);
    try {
      const response = await apiWrapper(() => BookRestControllerService.getAllBooksUsingGet());
      setLoadingFetch(false);
      setBooks(response);
      return { success: true, response };
    } catch (error) {
      setLoadingFetch(false);
      setBooks([]);
      handleError(error);
      return { success: false, response: [] };
    }
  }, []);

  return {
    loadingFetch,
    fetchBooks,
    books,
  };
};
