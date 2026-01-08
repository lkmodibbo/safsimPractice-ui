import {
  Box,
  Button,
  Checkbox,
  Datepicker,
  FlexiPagination,
  Input,
  Loader,
  PageTitle,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import moment from 'moment';
import useGetItemIssueOutHistory from 'pages/inventory-management/hooks/useGetItemIsssueOutHistory';
import { PrintContainer } from 'pages/performance-report/components/PrintContainer';
import PrintHeader from 'pages/performance-report/components/printHeader';
import { useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { SelectOptionType } from 'utils/types';

const IssueOutHistory = () => {
  const { id } = useParams();

  const [userType, setUserType] = useState<SelectOptionType>();

  const [startDate, setStartDate] = useState<string>('');

  const [endDate, setEndDate] = useState<string>('');

  const {
    debouncedSearchText,
    firstPage,
    lastPage,
    limit,
    loading,
    numberOfElements,
    offset,
    page,
    pageOptions,
    refetch,
    searchText,
    setLimit,
    setOffset,
    setPage,
    setPageable,
    setSearchText,
    totalElements,
    totalPages,
    issueOutData,
  } = useGetItemIssueOutHistory({
    itemId: id as string,
    endDate,
    startDate,
    userType: userType?.value,
  });

  const handleSelectAll = (e) => {
    e.stopPropagation();
  };

  const columns = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'User',
      dataIndex: 'user',
      key: 'user',
    },
    {
      title: 'User Type',
      dataIndex: 'user_type',
      key: 'user_type',
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      key: 'reason',
    },
    {
      title: 'Qty',
      dataIndex: 'qty',
      key: 'qty',
    },
  ];

  const userTypeOptions = [
    { label: 'PARENT', value: 'PARENT' },
    { label: 'STAFF', value: 'STAFF' },
    { label: 'STUDENT', value: 'STUDENT' },
  ];

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
    documentTitle: `Inventory`,
  });

  return (
    <>
      <Box style={{ padding: '0px 16px' }}>
        <PageTitle>
          <Text bold size={Theme.H6}>
            {' '}
            Inventory
          </Text>
        </PageTitle>
        <Box>
          <Input
            type="search"
            placeholder="Search by name or ID"
            value={searchText}
            onChange={(e) => setSearchText(e?.target?.value)}
          />
        </Box>
        <Box
          style={{
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Box pad="10px 0">
            <Box style={{ marginBottom: '8px' }}>
              <Select
                style={{ backgroundColor: '#F4F4F4' }}
                placeholder="User type"
                value={userType}
                options={userTypeOptions?.map((item) => ({
                  label: item?.label,
                  value: item?.value,
                }))}
                onChange={(e) => {
                  setUserType(e);
                }}
              />
            </Box>
            <Box style={{ display: 'flex', alignItems: 'baseline' }}>
              <Datepicker
                label={<Text size="10px">Start date</Text>}
                onChange={(val) => {
                  setStartDate(val);
                }}
                required
                value={startDate}
                spaceTop="40px"
                spaceRight
                spaceBottom
              />
              <Datepicker
                label={<Text size="10px">End date</Text>}
                onChange={(val) => {
                  setEndDate(val);
                }}
                required
                minDate={new Date(startDate)}
                value={endDate}
                spaceTop="40px"
                spaceRight
                spaceBottom
              />
              <Button
                pale
                style={{ color: '#9D9D9D', borderColor: 'white' }}
                onClick={() => {
                  setUserType(null);
                  setStartDate('');
                  setEndDate('');
                }}
              >
                Clear filters
              </Button>
            </Box>
          </Box>
        </Box>
        {loading ? (
          <Box pad="20px" display="flex">
            <Loader style={{ margin: 'auto' }} />
          </Box>
        ) : (
          <Box pad="10px 0">
            {issueOutData?.length && issueOutData?.length > 0 ? (
              <>
                <PrintContainer ref={componentRef}>
                  <PrintHeader className={'test'} />
                  <Table naked striped cellPad="12px 15px" style={{}}>
                    <table>
                      <thead>
                        <tr>
                          <th key="checkbox">
                            <Checkbox onChange={handleSelectAll} size="15px" />
                          </th>
                          {columns &&
                            columns.map((elem, index) => {
                              return (
                                <th key={elem.key ? elem.key : `column_${index}`}>{elem.title}</th>
                              );
                            })}
                        </tr>
                      </thead>
                      <tbody>
                        {issueOutData?.map((item, index) => {
                          return (
                            <tr key={index}>
                              <td key="checkbox" data-label="checkbox" style={{ width: '80px' }}>
                                <Checkbox checked={false} onChange={(e) => {}} size="15px" />
                              </td>
                              <td style={{}}>
                                <p style={{}}>
                                  <span style={{ width: '200px' }}>
                                    {moment(item?.date).format('DD/MM/YYYY') ?? ''}
                                    <br />
                                  </span>
                                </p>
                              </td>
                              <td style={{}}>{item?.user_name}</td>

                              <td
                                key={index}
                                style={{
                                  color:
                                    item?.user_type === 'STUDENT'
                                      ? '#BE7EFC'
                                      : item?.user_type === 'STAFF'
                                      ? '#EF7E23'
                                      : undefined,
                                }}
                              >
                                {item?.user_type}
                              </td>

                              <td key={index} style={{}}>
                                {item?.reason}
                              </td>
                              <td key={index} style={{}}>
                                {item?.quantity}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </Table>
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
                </PrintContainer>
              </>
            ) : (
              <Box>
                <CustomEmptyState
                  image={EmptyFolder}
                  title="Nothing to see here"
                  info="You have no data to display here, click the button below to get started."
                />
              </Box>
            )}
          </Box>
        )}
      </Box>
    </>
  );
};

export default IssueOutHistory;
