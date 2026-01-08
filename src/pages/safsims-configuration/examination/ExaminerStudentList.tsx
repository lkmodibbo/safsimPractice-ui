import { Box, Button, FlexiPagination, Input, Loader, Select, Table } from '@flexisaf/flexibull2';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCurrentUser } from 'redux/users/selectors';

import EmptyFolder from 'assets/emptyFolder.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';
import useGetPaginatedExamStudent from './hooks/useGetPaginatedExamStudent';

const columns = [
  {
    title: 'Name',
    dataIndex: 'subject_name',
    key: 'subject_name',
  },
  {
    title: 'Class',
    dataIndex: 'class_level',
    key: 'class_level',
  },
  {
    title: 'Status',
    dataIndex: 'Status',
    key: 'Status',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const ExaminerStudentList = ({
  classList,
  termId,
}: {
  classList: SelectOptionType[];
  termId: string;
}) => {
  const history = useNavigate();
  const currentUser = useSelector(selectCurrentUser);

  const [selectedLevel, setSelectedLevel] = useState<SelectOptionType>();
  useEffect(() => {
    if (classList[0]?.value) {
      setSelectedLevel(() => classList[0]);
    }
  }, [classList]);

  // ######   S T A R T  :  S T U D E N T  L I S T   L O G I C
  const {
    students,
    pageOptions,
    totalElements,
    limit,
    offset,
    setOffset,
    setLimit,
    page,
    setPage,
    loading,
    searchText,
    setSearchText,
  } = useGetPaginatedExamStudent({
    examinerId: currentUser?.id,
    termId: termId,
    classLevelId: selectedLevel?.value,
  });
  // ######   E N D :  S T U D E N T   L I S T   L O G I C

  return (
    <div>
      <Box>
        <Box display="flex" pad="10px 0 " style={{ gap: '10px' }}>
          <Input
            name="search"
            placeholder="search by name..."
            value={searchText}
            onChange={(e) => setSearchText(e?.target?.value)}
          />
          <Select
            options={classList}
            value={selectedLevel}
            onChange={(e) => {
              setSelectedLevel(e);
            }}
          />
        </Box>
        {loading ? (
          <Box pad="20px 0" display="flex">
            <Loader style={{ margin: 'auto' }} />
          </Box>
        ) : (
          <>
            <Box pad="10px 0">
              {students?.length > 0 ? (
                <Table naked striped cellPad="12px 15px">
                  <table>
                    <thead>
                      <tr>
                        {columns &&
                          columns.map((elem, index) => {
                            return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                          })}
                      </tr>
                    </thead>
                    <tbody>
                      {students?.map((elem, index) => {
                        // Show list of students with their class and status information
                        const studentName = nameOrder({ data: elem?.student }) || '--';
                        const className = elem?.student?.class_level || '--';
                        const status = elem?.exam_status?.title || '--';

                        return (
                          <tr key={index}>
                            <td key="student_name" data-label="student_name">
                              {studentName}
                            </td>
                            <td key="class_level" data-label="class_level">
                              {className}
                            </td>
                            <td key="status" data-label="status">
                              {status}
                            </td>
                            <td key="action" data-label="action">
                              <Button
                                color="#000"
                                fontColor="#FFF"
                                onClick={() =>
                                  history(
                                    `/examiner/${elem?.exam_status?.id}/student/${elem?.student?.id}`,
                                  )
                                }
                              >
                                Take Exam
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </Table>
              ) : (
                <Box>
                  <CustomEmptyState
                    image={EmptyFolder}
                    title="No record found"
                    info="There are currently no records found."
                  />
                </Box>
              )}
            </Box>
          </>
        )}

        <FlexiPagination
          pageCounts={pageOptions}
          itemsDisplayed
          total={totalElements}
          pageSize={limit}
          onChange={(page) => {
            setOffset(page - 1);
          }}
          changePageSize={({ value }) => setLimit(value)}
          current={page}
        />
      </Box>
    </div>
  );
};

export default ExaminerStudentList;
