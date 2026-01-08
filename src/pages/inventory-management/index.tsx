import {
  Box,
  Button,
  Checkbox,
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
import { Badge } from 'components/Badge';
import Currency from 'components/Currency';
import { CustomEmptyState } from 'components/EmptyState';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import { InventoryItemStockCountAndValueResponse } from 'generated';
import { PrintContainer } from 'pages/performance-report/components/PrintContainer';
import PrintHeader from 'pages/performance-report/components/printHeader';
import useInventoryCategoriesUnpagedGet from 'pages/safsims-configuration/inventory-settings/hooks/useGetItemCategoriesUnpaged';
import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { PRIVILEGES } from 'utils/privileges';
import { SelectOptionType } from 'utils/types';
import InfoCard from './components/InfoCard';
import StockCard from './components/StockCard';
import useInventoryItemCountsGet from './hooks/useGetInventoryItemsCount';
import useGetInventoryStockAndValueDetails from './hooks/useGetItemsStockAndValue';
import useGetItemsTotalValue from './hooks/useGetItemsTotalValue';
import IssueOutModal from './modals/IssueOut';
import StockUpModal from './modals/Stockup';

const InventoryManagement = () => {
  const history = useNavigate();

  const [openStockUpModal, setOpenStockUpModal] = useState(false);
  const [openIssueOutModal, setOpenIssueOutModal] = useState(false);

  const [stockUpItem, setStockUpItem] = useState<InventoryItemStockCountAndValueResponse | null>(
    null,
  );

  const [issueOutItem, setIssueOutItem] = useState<InventoryItemStockCountAndValueResponse | null>(
    null,
  );

  const [selectedCategory, setSelectedCategory] = useState<SelectOptionType>();
  const [selectedStatus, setSelectedStatus] = useState<SelectOptionType>();

  const { getItemsTotalValue, loading, totalValue } = useGetItemsTotalValue();

  const {
    debouncedSearchText,
    fetchStockItems,
    firstPage,
    lastPage,
    limit,
    loadingStockItems,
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
    stockItems,
    totalElements,
    totalPages,
  } = useGetInventoryStockAndValueDetails({
    categoryId: selectedCategory?.value,
    status: selectedStatus?.value,
  });

  const {
    categoryData,
    fetchCategories,
    loading: categoriesLoading,
    refetch: categoriesRefetch,
  } = useInventoryCategoriesUnpagedGet();

  const {
    itemCounts,
    fetchItemCounts,
    loading: itemCountsLoading,
    refetch: itemCountsRefetch,
  } = useInventoryItemCountsGet();

  const totalCount =
    (itemCounts?.in_stock_count ?? 0) +
    (itemCounts?.low_stock_count ?? 0) +
    (itemCounts?.out_of_stock_count ?? 0);

  const handleSelectAll = (e) => {
    e.stopPropagation();
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
    },
    {
      title: 'Qty. in stock',
      dataIndex: 'qty. in stock',
      key: 'qty. in stock',
    },
    {
      title: 'Total Value',
      dataIndex: 'total value',
      key: 'total value',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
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

  const statusOptions = [
    { label: 'IN STOCK', value: 'IN_STOCK' },
    { label: 'LOW STOCK', value: 'LOW_STOCK' },
    { label: 'OUT OF STOCK', value: 'OUT_OF_STOCK' },
  ];

  const { checkPermission } = usePermissions();

  const inventoryUpdate_P = useMemo(
    () => checkPermission(PRIVILEGES.INVENTORY_MANAGE),
    [checkPermission],
  );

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
          <InfoCard value={totalValue ?? 0} />
          <Box style={{ display: 'flex', alignItems: 'center', gap: '22px', marginTop: '8px' }}>
            <StockCard label="Total Items" amount={totalCount} color="#9D9DB7" />
            <StockCard
              label="Items In Stock"
              amount={itemCounts?.in_stock_count ?? 0}
              color="#2CDA9D"
            />
            <StockCard
              label="Items Low on Stock"
              amount={itemCounts?.low_stock_count ?? 0}
              color="#EF7E23"
            />
            <StockCard
              label="Items Out of Stock"
              amount={itemCounts?.out_of_stock_count ?? 0}
              color="#D81E5B"
            />
          </Box>
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box pad="10px 0">
              <Input
                type="search"
                placeholder="Search by name or ID"
                value={searchText}
                onChange={(e) => setSearchText(e?.target?.value)}
              />
            </Box>
            <Box pad="10px 0">
              <DropDown
                label={
                  <Button
                    color="#FFFFFF"
                    fontColor="#383A3F"
                    iconRight={<i className="flexibull-angle-down" />}
                  >
                    Export
                  </Button>
                }
                menuAlign="bottom right"
              >
                <li onClick={handlePrint} key="text">
                  PDF
                </li>

                <li onClick={() => {}} key="text">
                  Excel sheet
                </li>
              </DropDown>
            </Box>
          </Box>
          <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Box>
              <Select
                style={{ backgroundColor: '#F4F4F4' }}
                loading={categoriesLoading}
                placeholder="Category"
                value={selectedCategory}
                options={categoryData?.map((item) => ({
                  label: item?.name,
                  value: item?.id,
                }))}
                onChange={(e) => {
                  setSelectedCategory(e);
                }}
              />
            </Box>
            <Box>
              <Select
                style={{ backgroundColor: '#F4F4F4' }}
                placeholder="Status"
                value={selectedStatus}
                options={statusOptions?.map((item) => ({
                  label: item?.label,
                  value: item?.value,
                }))}
                onChange={(e) => {
                  setSelectedStatus(e);
                }}
              />
            </Box>
            <Box>
              <Button
                pale
                style={{ color: '#9D9D9D', borderColor: 'white' }}
                onClick={() => {
                  setSelectedCategory(null);
                  setSelectedStatus(null);
                }}
              >
                Clear filters
              </Button>
            </Box>
          </Box>
          {loadingStockItems ? (
            <Box pad="20px" display="flex">
              <Loader style={{ margin: 'auto' }} />
            </Box>
          ) : (
            <Box pad="10px 0">
              {stockItems?.length && stockItems?.length > 0 ? (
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
                                  <th key={elem.key ? elem.key : `column_${index}`}>
                                    {elem.title}
                                  </th>
                                );
                              })}
                          </tr>
                        </thead>
                        <tbody>
                          {stockItems?.map((item, index) => {
                            return (
                              <tr key={index}>
                                <td key="checkbox" data-label="checkbox" style={{ width: '80px' }}>
                                  <Checkbox checked={false} onChange={(e) => {}} size="15px" />
                                </td>
                                <td style={{}}>
                                  <p style={{}}>
                                    <span style={{ width: '200px' }}>
                                      {item?.name}
                                      <br />
                                    </span>
                                  </p>
                                </td>
                                <td style={{}}>{item?.category}</td>

                                <td key={index} style={{}}>
                                  {item?.quantity}
                                </td>
                                <td key={index} style={{}}>
                                  <Currency amount={item?.total_value ?? 0} />
                                </td>
                                <td key="status" data-label="status">
                                  {item?.status === 'IN_STOCK' ? (
                                    <Badge color={Theme.PrimaryGreen} label="in stock" />
                                  ) : item?.status === 'LOW_STOCK' ? (
                                    <Badge color={Theme.PrimaryOrange} label="low stock" />
                                  ) : item?.status === 'OUT_OF_STOCK' ? (
                                    <Badge color={Theme.PrimaryRed} label="out of stock" />
                                  ) : null}
                                </td>
                                <td
                                  key="action"
                                  data-label="action"
                                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                                >
                                  <PermissionChecker permission={inventoryUpdate_P}>
                                    <Button
                                      pale
                                      style={{
                                        backgroundColor: 'white',
                                        color: '#383A3F',
                                        borderColor: '#D8D8E3',
                                      }}
                                      iconLeft={
                                        <i
                                          className="saf-hashtag-up"
                                          style={{ fontSize: '20px' }}
                                        />
                                      }
                                      onClick={() => {
                                        setStockUpItem(item);
                                        setOpenStockUpModal(true);
                                      }}
                                    >
                                      Stock-up
                                    </Button>
                                  </PermissionChecker>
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
                                        const url = `/inventory-items/${item?.id}/history`;
                                        history(url);
                                      }}
                                    >
                                      <Button
                                        iconLeft={<span className="saf-notification-status" />}
                                        style={{
                                          color: '#383A3F',
                                          backgroundColor: 'white',
                                          fontWeight: '500',
                                        }}
                                      >
                                        View history
                                      </Button>
                                    </li>
                                    {inventoryUpdate_P ? (
                                      <li
                                        onClick={() => {
                                          setIssueOutItem(item);
                                          setOpenIssueOutModal(true);
                                        }}
                                      >
                                        <Button
                                          iconLeft={<span className="saf-send" />}
                                          style={{
                                            color: '#383A3F',
                                            backgroundColor: 'white',
                                            fontWeight: '500',
                                          }}
                                        >
                                          Issue-out
                                        </Button>
                                      </li>
                                    ) : null}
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
                    title="No record found"
                    info="There are currently no records found."
                  />
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Box>

      <StockUpModal
        open={openStockUpModal}
        close={() => setOpenStockUpModal(false)}
        item={stockUpItem}
        setItem={setStockUpItem}
        refetch={refetch}
      />

      <IssueOutModal
        open={openIssueOutModal}
        close={() => setOpenIssueOutModal(false)}
        item={issueOutItem}
        setItem={setIssueOutItem}
        refetch={refetch}
      />
    </>
  );
};

export default InventoryManagement;
