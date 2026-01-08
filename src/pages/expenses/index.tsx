import {
  Box,
  Button,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  PageTitle,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/folderEmpty.svg';
import Currency from 'components/Currency';
import { CustomEmptyState } from 'components/EmptyState';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import moment from 'moment';
import { useAllExpenseCategoriesGet } from 'pages/safsims-configuration/chartofAccounts/hooks/useExpenseCategory';
import useMerchantsGet from 'pages/safsims-configuration/chartofAccounts/hooks/useMerchantsGet';
import { useAllExpenseItemsGet } from 'pages/safsims-configuration/expenseItems/hooks/useExpenseItems';
import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { PRIVILEGES } from 'utils/privileges';
import { SelectOptionType } from 'utils/types';
import AmountDropdown from './components/AmountDropdown';
import useExpensesGet from './hooks/useExpensesGet';
import AddExpenseModal from './modals/AddExpenseModal';
import ExpenseReceiptModal from './modals/ExpenseReceiptModal';

export const ModSelect = styled(Select)`
  &.flexi-select {
    outline: none;
    & .flexi__control {
      /* border-radius: 0px; */
      background-color: ${Theme.PrimaryFade};
      border: 0px solid transparent;
      outline: none;
    }
  }
`;

const Expenses = () => {
  const [openAddExpenseModal, setOpenAddExpenseModal] = useState<boolean>(false);
  const [openReceiptModal, setOpenReceiptModal] = useState<boolean>(false);
  const [selectedReceipt, setSelectedReceipt] = useState({});
  const [selectedMerchant, setSelectedMerchant] = useState<SelectOptionType>();
  const [selectedCategory, setSelectedCategory] = useState<SelectOptionType>();
  const [selectedItem, setSelectedItem] = useState<SelectOptionType>();
  const [selectedSubhead, setSelectedSubhead] = useState<SelectOptionType>();
  const [withReceipt, setWithReceipt] = useState();
  const [selectedDateFilter, setSelectedDateFilter] = useState<SelectOptionType>();
  const [openRows, setOpenRows] = useState<{ [key: number]: boolean }>({});

  const [minAmount, setMinAmount] = useState<number | undefined>(undefined);
  const [maxAmount, setMaxAmount] = useState<number | undefined>(undefined);

  const { expenseCategories } = useAllExpenseCategoriesGet();
  const { merchants } = useMerchantsGet();
  const { expenseItems } = useAllExpenseItemsGet();

  const handleToggle = (index: number) => {
    setOpenRows((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const subheadList = expenseCategories?.flatMap((category) =>
    category?.subheads?.map((subhead) => ({
      label: subhead?.name,
      value: subhead?.id,
    })),
  );

  const dateSelectOptions = [
    { label: 'Today', value: 'today' },
    { label: 'Last 7 Days', value: 'last7days' },
    { label: 'This Month', value: 'thisMonth' },
    { label: 'This Quarter', value: 'thisQuarter' },
    { label: 'This Year', value: 'thisYear' },
    { label: 'Last 30 Days', value: 'last30days' },
    { label: 'Last Month', value: 'lastMonth' },
    { label: 'Last Quarter', value: 'lastQuarter' },
    { label: 'Last Year', value: 'lastYear' },
  ];

  const getDateRange = (filter: string) => {
    const today = moment().endOf('day');
    switch (filter) {
      case 'today':
        return { startDate: moment().startOf('day'), endDate: today };
      case 'last7days':
        return { startDate: moment().subtract(6, 'days').startOf('day'), endDate: today };
      case 'thisMonth':
        return { startDate: moment().startOf('month'), endDate: today };
      case 'lastMonth':
        return {
          startDate: moment().subtract(1, 'month').startOf('month'),
          endDate: moment().subtract(1, 'month').endOf('month'),
        };
      case 'thisQuarter':
        return { startDate: moment().startOf('quarter'), endDate: today };
      case 'lastQuarter': {
        const startOfLastQuarter = moment().subtract(1, 'quarter').startOf('quarter');
        const endOfLastQuarter = moment().subtract(1, 'quarter').endOf('quarter');
        return { startDate: startOfLastQuarter, endDate: endOfLastQuarter };
      }
      case 'thisYear':
        return { startDate: moment().startOf('year'), endDate: today };
      case 'lastYear':
        return {
          startDate: moment().subtract(1, 'year').startOf('year'),
          endDate: moment().subtract(1, 'year').endOf('year'),
        };
      case 'last30days':
        return { startDate: moment().subtract(29, 'days').startOf('day'), endDate: today };
      default:
        return { startDate: null, endDate: null };
    }
  };

  const { startDate, endDate } = getDateRange(selectedDateFilter?.value);

  const filterPayload = {
    startDate: startDate ? startDate.toISOString() : undefined,
    endDate: endDate ? endDate.toISOString() : undefined,
    merchantId: selectedMerchant?.value,
    withReceipt,
    subheadId: selectedSubhead?.value,
    expenseItemId: selectedItem?.value,
    minAmount,
    maxAmount,
  };

  const {
    expenses,
    refetch,
    loading,
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    pageOptions,
    searchText,
    setSearchText,
    debouncedSearchText,
  } = useExpensesGet(filterPayload);

  const clearFilters = () => {
    setSelectedDateFilter(null);
    setSelectedMerchant(null);
    setSelectedCategory(null);
    setSelectedSubhead(null);
    setWithReceipt(undefined);
    setSelectedItem(null);
    setMinAmount(undefined);
    setMaxAmount(undefined);
  };

  const { checkPermission } = usePermissions();

  const expenseCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.EXPENSES_CREATE),
    [checkPermission],
  );

  return (
    <div>
      <Box pad="20px 36px">
        <PageTitle>
          <Text size={Theme.H6}>Expenses</Text>
        </PageTitle>

        <div style={{ margin: '20px 0' }}>
          <Grid default="minmax(auto, 400px)  auto max-content max-content" sm="1fr">
            <Input
              name="search"
              placeholder="Search by name or ID"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <Box />
            <Box>
              <Button
                pale
                color={Theme.PrimaryBorderColor}
                fontColor={Theme.PrimaryFontColor}
                spaceRight
              >
                Export report
              </Button>
              <PermissionChecker permission={expenseCreate_P}>
                <Button onClick={() => setOpenAddExpenseModal(true)}>New expense</Button>
              </PermissionChecker>
            </Box>
          </Grid>
        </div>

        <div style={{ margin: '20px 0' }}>
          <Grid
            default="minmax(auto, 120px) minmax(auto, 120px) minmax(auto, 120px) minmax(auto, 120px) minmax(auto, 120px) minmax(auto, 150px) minmax(auto, 120px) max-content"
            sm="1fr"
            gap="5px"
            style={{ alignItems: 'center' }}
          >
            <ModSelect
              placeholder="Date"
              spaceRight
              width="300px"
              isClearable
              value={selectedDateFilter}
              options={dateSelectOptions}
              onChange={(e) => setSelectedDateFilter(e)}
            />
            <ModSelect
              placeholder="Category"
              spaceRight
              width="10px"
              isClearable
              value={selectedCategory}
              options={expenseCategories?.map((category) => ({
                label: category?.name,
                value: category?.id,
              }))}
              onChange={(e) => setSelectedCategory(e)}
            />
            <ModSelect
              placeholder="Subhead"
              spaceRight
              width="10px"
              isClearable
              value={selectedSubhead}
              options={subheadList}
              onChange={(e) => setSelectedSubhead(e)}
            />
            <ModSelect
              placeholder="Item"
              spaceRight
              width="100%"
              isClearable
              value={selectedItem}
              options={expenseItems?.map((item) => ({
                label: item?.name,
                value: item?.id,
              }))}
              onChange={(e) => setSelectedItem(e)}
            />
            <ModSelect
              placeholder="Merchant"
              spaceRight
              width="100%"
              isClearable
              value={selectedMerchant}
              options={merchants?.map((merchant) => ({
                label: merchant?.name,
                value: merchant?.id,
              }))}
              onChange={(e) => setSelectedMerchant(e)}
            />
            <ModSelect
              placeholder="Receipt"
              spaceRight
              width="100%"
              isClearable
              value={
                withReceipt === undefined
                  ? null
                  : { label: withReceipt ? 'With receipt' : 'Without receipt', value: withReceipt }
              }
              options={[
                { label: 'With receipt', value: true },
                { label: 'Without receipt', value: false },
              ]}
              onChange={(e) => setWithReceipt(e?.value)}
            />
            <AmountDropdown
              minAmount={minAmount}
              maxAmount={maxAmount}
              setMinAmount={setMinAmount}
              setMaxAmount={setMaxAmount}
            />
            <Text
              color={Theme.PrimaryGrey}
              style={{ cursor: 'pointer', textDecoration: 'underline' }}
              onClick={() => clearFilters()}
            >
              Clear filters
            </Text>
          </Grid>
        </div>

        {loading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : expenses?.length ? (
          <div>
            <Table striped naked hasShadow cellPad="12px 15px">
              <table>
                <thead>
                  <tr>
                    <th></th>
                    <th>Date</th>
                    <th style={{ width: '20%' }}>Merchant</th>
                    <th>Item</th>
                    <th>Category</th>
                    <th style={{ width: '20%' }}>Subhead</th>
                    <th>Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses?.map?.((expense, index) => {
                    return (
                      <>
                        <tr key={index}>
                          <td>
                            {openRows[index] ? (
                              <i
                                className="saf-arrow-down-1"
                                onClick={() => handleToggle(index)}
                                style={{ cursor: 'pointer' }}
                              />
                            ) : (
                              <i
                                className="saf-arrow-right-3"
                                onClick={() => handleToggle(index)}
                                style={{ cursor: 'pointer' }}
                              />
                            )}
                          </td>
                          <td>
                            <Text>{moment(expense?.date).format('DD/MM/YYYY')}</Text>
                          </td>
                          <td>
                            <Text>{expense?.merchant?.name}</Text>
                          </td>
                          <td>
                            <Text>{expense?.expense_item?.name}</Text>
                          </td>
                          <td>{expense?.invoice_category_subhead?.expense_category?.name}</td>
                          <td>{expense?.invoice_category_subhead?.name}</td>
                          <td>
                            <Currency amount={expense?.amount} />
                          </td>
                          <td>
                            {expense?.receipt ? (
                              <Box
                                onClick={() => {
                                  setSelectedReceipt(expense);
                                  setOpenReceiptModal(true);
                                }}
                                style={{ cursor: 'pointer' }}
                              >
                                <Text color={Theme.PrimaryColor}>
                                  <i className="saf-receipt-item" style={{ marginRight: '5px' }} />
                                  View receipt
                                </Text>
                              </Box>
                            ) : (
                              '--/--'
                            )}
                          </td>
                        </tr>
                        {openRows[index] && (
                          <>
                            <tr>
                              <td></td>
                              <td colSpan={4}>
                                <Text bold>Narration</Text>
                              </td>
                              <td colSpan={2}>
                                <Text bold>Bank</Text>
                              </td>
                            </tr>
                            <tr>
                              <td></td>
                              <td colSpan={4}>
                                <Text>{expense?.narration}</Text>
                              </td>
                              <td colSpan={2}>
                                <Text>
                                  {expense?.asset_bank_account?.name} -{' '}
                                  {expense?.asset_bank_account?.account_number}
                                </Text>
                              </td>
                            </tr>
                          </>
                        )}
                      </>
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
              onChange={(page) => setOffset(page - 1)}
              changePageSize={({ value }) => setLimit(value)}
              current={page}
            />
          </div>
        ) : (
          <CustomEmptyState
            image={EmptyFolder}
            title="Nothing to see here"
            info="You have no data to display here, click the button below to get started"
            action={
              <Box align="center">
                <Button
                  onClick={() => {
                    setOpenAddExpenseModal(true);
                  }}
                  spaceRight
                >
                  New expense
                </Button>
              </Box>
            }
          />
        )}

        <AddExpenseModal
          open={openAddExpenseModal}
          onClose={() => setOpenAddExpenseModal(false)}
          refetchExpenses={refetch}
        />
        <ExpenseReceiptModal
          open={openReceiptModal}
          onClose={() => {
            setOpenReceiptModal(false);
            setSelectedReceipt({});
          }}
          expense={selectedReceipt}
        />
      </Box>
    </div>
  );
};

export default Expenses;
