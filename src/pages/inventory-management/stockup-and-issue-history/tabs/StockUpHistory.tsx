import {
  Box,
  Button,
  Checkbox,
  Datepicker,
  DropDown,
  FlexiPagination,
  Input,
  Loader,
  PageTitle,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import Currency from 'components/Currency';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { InventoryItemStockUpHistoryResponse } from 'generated';
import moment from 'moment';
import useDeleteStockEntry from 'pages/inventory-management/hooks/useDeleteStockEntry';
import useGetItemStockUpHistory from 'pages/inventory-management/hooks/useGetItemStockUpHistory';
import useMerchantsUnpagedGet from 'pages/inventory-management/hooks/useGetMerchantsUnpaged';
import DeleteStockEntryModal from 'pages/inventory-management/modals/DeleteStockEntry';
import EditStockUpEntryModal from 'pages/inventory-management/modals/EditStockupEntry';
import { PrintContainer } from 'pages/performance-report/components/PrintContainer';
import PrintHeader from 'pages/performance-report/components/printHeader';
import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { SelectOptionType } from 'utils/types';
import { handleError } from 'utils/utils';

const StockUpHistory = () => {
  const history = useNavigate();
  const { id } = useParams();

  const [openEditStockEntryModal, setOpenEditStockEntryModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);

  const [updateItem, setUpdateItem] = useState<InventoryItemStockUpHistoryResponse | null>(null);
  const [deleteItem, setDeleteItem] = useState<InventoryItemStockUpHistoryResponse | undefined>(
    undefined,
  );

  const [merchant, setMerchant] = useState<SelectOptionType>();

  const {
    fetchMerchants,
    loading: loadingMerchants,
    merchantData,
    refetch: refetchMerchants,
  } = useMerchantsUnpagedGet();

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
    stockUpData,
    totalElements,
    totalPages,
  } = useGetItemStockUpHistory({
    itemId: id as string,
    endDate,
    merchantId: merchant?.value as string,
    startDate,
  });

  const { deleteStockEntry, loading: loadingDeleteStockEntry } = useDeleteStockEntry();

  const handleDeleteItem = (item) => {
    setDeleteItem(item);
    setOpenDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deleteItem) return;

    try {
      const res = await deleteStockEntry(deleteItem?.transaction_id as string);
      if (res.success) {
        refetch();
      }
      setDeleteItem(undefined);
      setOpenDeleteModal(false);
    } catch (error) {
      handleError(error);
    }
  };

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
      title: 'Merchant',
      dataIndex: 'merchat',
      key: 'merchant',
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
    {
      title: 'Actions',
      dataIndex: '',
      key: 'operations',
    },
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
            gap: '8px',
          }}
        >
          <Box style={{ marginTop: '15px' }}>
            <Select
              placeholder="Select supplier/merchant"
              style={{ width: '230px' }}
              loading={loadingMerchants}
              options={merchantData?.map((item) => ({
                label: item?.name,
                value: item?.id,
              }))}
              value={merchant}
              onChange={(e) => {
                setMerchant(e);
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
                setMerchant(null);
                setStartDate('');
                setEndDate('');
              }}
            >
              Clear filters
            </Button>
          </Box>
        </Box>
        {loading ? (
          <Box pad="20px" display="flex">
            <Loader style={{ margin: 'auto' }} />
          </Box>
        ) : (
          <Box pad="10px 0">
            {stockUpData?.length && stockUpData?.length > 0 ? (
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
                        {stockUpData?.map((item, index) => {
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
                              <td style={{}}>{item?.merchant_name}</td>

                              <td key={index} style={{}}>
                                {item?.quantity}
                              </td>
                              <td key={index} style={{}}>
                                <Currency amount={item?.unit_price ?? 0} />
                              </td>
                              <td key={index} style={{}}>
                                <Currency amount={item?.total_amount ?? 0} />
                              </td>

                              <td key="action" data-label="action">
                                <DropDown
                                  label={
                                    <Button
                                      color={Theme.PrimaryFade}
                                      fontColor={Theme.PrimaryGrey}
                                      pad="0 10px"
                                      icon={<i className="saf-more" />}
                                    />
                                  }
                                  menuAlign="bottom right"
                                >
                                  <li
                                    onClick={() => {
                                      setUpdateItem(item);
                                      setOpenEditStockEntryModal(true);
                                    }}
                                  >
                                    <Button
                                      iconLeft={<span className="saf-edit-2" />}
                                      style={{
                                        color: '#383A3F',
                                        backgroundColor: 'white',
                                        fontWeight: '500',
                                      }}
                                    >
                                      Edit entry
                                    </Button>
                                  </li>
                                  <li onClick={() => handleDeleteItem(item)}>
                                    <Button
                                      iconLeft={<span className="saf-trash" />}
                                      style={{
                                        color: Theme.PrimaryRed,
                                        backgroundColor: 'white',
                                        fontWeight: '500',
                                      }}
                                    >
                                      Delete entry
                                    </Button>
                                  </li>
                                </DropDown>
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

      <EditStockUpEntryModal
        open={openEditStockEntryModal}
        close={() => setOpenEditStockEntryModal(false)}
        item={updateItem}
        setItem={setUpdateItem}
        refetch={refetch}
      />

      <DeleteStockEntryModal
        isOpen={openDeleteModal}
        onClose={() => {
          setDeleteItem(undefined);
          setOpenDeleteModal(false);
        }}
        isLoading={loadingDeleteStockEntry}
        onDelete={() => handleDelete()}
        deleteText="delete item"
        title={`Delete Item`}
        description={`This action would delete the below entry from the system but the deletion log would still be kept for transparency.`}
        item={deleteItem}
      />
    </>
  );
};

export default StockUpHistory;
