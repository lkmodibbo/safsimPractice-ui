import { useState } from 'react';
import { SortOrderEnum } from 'utils/utils';

const useSortResults = (setSortResults, nameOrder) => {
  const [subjectSortOrders, setSubjectSortOrders] = useState({});
  const [nameSortOrder, setNameSortOrder] = useState(SortOrderEnum.ASCENDING);

  const sortResultsBySubject = (subjectId, order) => {
    setSortResults((prevResults) => {
      return [...prevResults].sort((a, b) => {
        const subjectA = a.subject_results.find((subj) => subj.subject_id === subjectId);
        const subjectB = b.subject_results.find((subj) => subj.subject_id === subjectId);
        const finalA = Number(subjectA?.result?.final_average) || 0;
        const finalB = Number(subjectB?.result?.final_average) || 0;
        return order === SortOrderEnum.ASCENDING ? finalA - finalB : finalB - finalA;
      });
    });
  };

  const sortResultsByName = (order) => {
    setSortResults((prevResults) => {
      return [...prevResults].sort((a, b) => {
        const nameA = nameOrder({ data: a?.student }).toLowerCase().replace(' ', '');
        const nameB = nameOrder({ data: b?.student }).toLowerCase().replace(' ', '');
        if (order === SortOrderEnum.ASCENDING) return nameA.localeCompare(nameB);
        return nameB.localeCompare(nameA);
      });
    });
  };

  const toggleNameSortOrder = () => {
    const newOrder =
      nameSortOrder === SortOrderEnum.ASCENDING
        ? SortOrderEnum.DESCENDING
        : SortOrderEnum.ASCENDING;
    setNameSortOrder(newOrder);
    sortResultsByName(newOrder);
  };

  const toggleSubjectSortOrder = (subjectId) => {
    setSubjectSortOrders((prevOrders) => {
      const newOrder =
        prevOrders[subjectId] === SortOrderEnum.ASCENDING
          ? SortOrderEnum.DESCENDING
          : SortOrderEnum.ASCENDING;
      sortResultsBySubject(subjectId, newOrder);
      return {
        ...prevOrders,
        [subjectId]: newOrder,
      };
    });
  };

  return {
    subjectSortOrders,
    nameSortOrder,
    toggleNameSortOrder,
    toggleSubjectSortOrder,
  };
};

export default useSortResults;
