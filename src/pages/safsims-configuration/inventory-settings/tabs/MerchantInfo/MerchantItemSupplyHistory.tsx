import {
  Box,
  Button,
  Checkbox,
  Datepicker,
  FlexiPagination,
  Input,
  Loader,
  PageTitle,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import BreadCrumbs from 'components/breadcrumb';
import Currency from 'components/Currency';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { PrintContainer } from 'pages/performance-report/components/PrintContainer';
import PrintHeader from 'pages/performance-report/components/printHeader';
import { useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import useGetMerchantItemSupplyHistory from '../../hooks/Merchant/useGetMerchantItemSupplyHistory';

const MerchantItemSupplyHistory = () => {
  const { id, itemId } = useParams();

  const [startDate, setStartDate] = useState<Date | string>('');

  const [endDate, setEndDate] = useState<Date | string>('');

  const {
    debouncedSearchText,
    supplyHistory,
    fetchSupplyHistory,
    loadingSupplyHistory,
    firstPage,
    lastPage,
    limit,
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
  } = useGetMerchantItemSupplyHistory({ itemId: itemId as string, merchantId: id as string });

  const handleSelectAll = (e) => {
    e.stopPropagation();
  };

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
    documentTitle: `Inventory`,
  });

  const columns = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Qty',
      dataIndex: 'qty',
      key: 'qty',
    },
    {
      title: 'Unit Price',
      dataIndex: 'unit_price',
      key: 'unit_price',
    },
    {
      title: 'Total Amount',
      dataIndex: 'total_amount',
      key: 'total_amount',
    },
  ];

  return (
    <>
      <Box style={{ padding: '0px 16px' }}>
        <PageTitle>
          <Text bold size={Theme.H6}>
            Inventory Settings
          </Text>
        </PageTitle>
        <BreadCrumbs
          links={[
            { path: `/configurations`, text: 'Configurations' },
            { path: `/inventory-settings`, text: 'Inventory Settings' },
          ]}
          last={`${supplyHistory?.merchant_name || ''}`}
        />

        <Box>
          <Box style={{ display: 'flex', alignItems: 'center' }}>
            <Box>
              <Text block style={{ fontWeight: '400', fontSize: '14px' }}>
                Suppliers/Merchant
              </Text>
              <Text
                block
                style={{
                  fontWeight: '600',
                  fontSize: '14px',
                  marginTop: '4px',
                }}
              >
                {supplyHistory?.merchant_name || ''}
              </Text>
            </Box>
            <Box>
              <Text block style={{ fontWeight: '400', fontSize: '14px' }}>
                Item
              </Text>
              <Text
                block
                style={{
                  fontWeight: '600',
                  fontSize: '14px',
                  marginTop: '4px',
                }}
              >
                {supplyHistory?.item_name || ''}
              </Text>
            </Box>
          </Box>

          <Box>
            <Box pad="10px 0">
              <Input
                type="search"
                placeholder="Search by name or ID"
                value={searchText}
                onChange={(e) => setSearchText(e?.target?.value)}
              />
            </Box>
          </Box>

          <Box style={{ display: 'flex', alignItems: 'baseline' }}>
            <Datepicker
              label={
                <Text size="10px" uppercase>
                  Start Date
                </Text>
              }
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
              label={
                <Text size="10px" uppercase>
                  End Date
                </Text>
              }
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
                setStartDate('');
                setEndDate('');
              }}
            >
              Clear filters
            </Button>
          </Box>

          <Box pad="10px 0">
            {loadingSupplyHistory ? (
              <Box pad="20px" display="flex">
                <Loader style={{ margin: 'auto' }} />
              </Box>
            ) : supplyHistory &&
              supplyHistory?.transactions &&
              supplyHistory?.transactions?.content &&
              supplyHistory?.transactions?.content?.length > 0 ? (
              <PrintContainer ref={componentRef}>
                <PrintHeader className="test" />
                <Table naked striped cellPad="12px 15px">
                  <table>
                    <thead>
                      <tr>
                        <th key="checkbox">
                          <Checkbox onChange={handleSelectAll} size="15px" />
                        </th>
                        {columns.map((elem, index) => (
                          <th key={elem.key ?? `column_${index}`}>{elem.title}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {supplyHistory?.transactions?.content?.map((item, index) => (
                        <tr key={index}>
                          <td key="checkbox" data-label="checkbox" style={{ width: '80px' }}>
                            <Checkbox checked={false} onChange={() => {}} size="15px" />
                          </td>
                          <td>
                            <p>
                              <span style={{ width: '200px' }}>
                                {item?.date}
                                <br />
                              </span>
                            </p>
                          </td>
                          <td>{item?.quantity}</td>
                          <td>
                            <Currency amount={item?.unit_price ?? 0} />
                          </td>
                          <td>
                            <Currency amount={item?.total_amount ?? 0} />
                          </td>
                        </tr>
                      ))}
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
        </Box>
      </Box>
    </>
  );
};

export default MerchantItemSupplyHistory;
