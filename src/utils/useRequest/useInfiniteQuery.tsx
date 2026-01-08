import { Box, Loader } from '@flexisaf/flexibull2';
import React, { useCallback, useRef } from 'react';
import usePagination from './usePagination';

type method = 'get' | 'post' | 'put';

interface IProps {
  query: string;
  method?: method;
  hideLoading?: boolean;
  limit?: number;
}

const useInfiniteQuery = ({ query, method = 'get', hideLoading = false, limit = 10 }: IProps) => {
  const {
    loading,
    result: searchResult,
    last,
    setOffset,
  } = usePagination({
    query,
    method,
    limit,
  });
  const loader = useRef(null);
  const rootRef = useRef(null);
  const infiniteScrollRef = useRef({ loader, rootRef });

  const observer = useRef<any>();

  const lastElementRef = useCallback(
    (node) => {
      if (loading) return;
      if (observer.current) observer.current?.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !last) {
          setOffset((prev) => prev + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, last, setOffset],
  );

  interface IInfiniteScroll {
    children: React.ReactNode;
    length: number;
    index: number;
  }

  const ScrollItemWrapper = React.forwardRef((props: IInfiniteScroll, ref: any) => {
    const { children, length, index } = props;
    const isLastItem = length === index + 1;
    return (
      <>
        <div ref={isLastItem ? ref : undefined}>{children}</div>
        {!hideLoading && loading && isLastItem && (
          <Box
            style={{
              marginTop: '10px',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Loader />
          </Box>
        )}
      </>
    );
  });

  return {
    loading,
    infiniteScrollRef,
    searchResult,
    ScrollItemWrapper,
    // InfiniteScroll,
    lastElementRef,
  };
};

export default useInfiniteQuery;
