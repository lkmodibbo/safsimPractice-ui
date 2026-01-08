import {
  Box,
  Button,
  Checkbox,
  DashCard,
  DropDown,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  PageTitle,
  Spacer,
  Switch,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/folderEmpty.svg';
import BreadCrumbs from 'components/breadcrumb';
import { CustomEmptyState } from 'components/EmptyState';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import { useMemo, useState } from 'react';
import { PRIVILEGES } from 'utils/privileges';
import { useExpenseItemsGet } from './hooks/useExpenseItems';
import AddExpenseItemModal from './modals/AddExpenseItemModal';
import DeleteExpenseItemModal from './modals/DeleteExpenseItemModal';

const ExpenseItems = () => {
  const [openAddExpenseItemModal, setOpenAddExpenseItemModal] = useState<boolean>(false);
  const [openDeleteExpenseItemModal, setOpenDeleteExpenseItemModal] = useState<boolean>(false);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [expenseItemData, setExpenseItemData] = useState({});

  const {
    expenseItems,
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
    refetch,
  } = useExpenseItemsGet();

  const handleEditItem = (item) => {
    setExpenseItemData(item);
    setEditMode(true);
    setOpenAddExpenseItemModal(true);
  };

  const handleDeleteItem = (item) => {
    setExpenseItemData(item);
    setOpenDeleteExpenseItemModal(true);
  };

  const { checkPermission } = usePermissions();

  const expenseItemCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.EXPENSE_ITEM_CREATE),
    [checkPermission],
  );

  const expenseItemEdit_P = useMemo(
    () => checkPermission(PRIVILEGES.EXPENSE_ITEM_UPDATE),
    [checkPermission],
  );

  const expenseItemDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.EXPENSE_ITEM_DELETE),
    [checkPermission],
  );

  const handleMenuClick = (item) => {
    return [
      {
        onClick: () => handleEditItem(item),
        label: 'Edit item',
        iconLeft: 'saf-edit-2',
        privilege: expenseItemEdit_P,
      },
      {
        label: 'Delete item',
        iconLeft: 'saf-trash',
        color: Theme.PrimaryRed,
        onClick: () => handleDeleteItem(item),
        privilege: expenseItemDelete_P,
      },
    ].filter(({ privilege }) => privilege === true);
  };

  return (
    <div>
      <Box pad="20px 36px">
        <PageTitle>
          <Text size={Theme.H6}>Expense Items</Text>
        </PageTitle>
        <BreadCrumbs
          links={[{ path: `/configurations`, text: 'Configurations' }]}
          last={`Expense Items`}
        />
        <Spacer space={10} />

        <div>
          <Grid default="1fr 1fr 1fr 1fr" sm="1fr">
            <DashCard
              iconColor={Theme.PrimaryColor}
              elevate="low"
              style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
            >
              <div>
                <Box>
                  <Text block size={Theme.Paragraph}>
                    Total Items
                  </Text>
                  <Text block bold size="22px" style={{ marginTop: '10px' }}>
                    {totalElements}
                  </Text>
                </Box>
              </div>
            </DashCard>
          </Grid>
        </div>

        <div style={{ margin: '20px 0' }}>
          <Grid default="minmax(auto, 400px)  auto max-content max-content" sm="1fr">
            <Input
              name="search"
              placeholder="Search by name or ID"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <Box />
            <PermissionChecker permission={expenseItemCreate_P}>
              <Button onClick={() => setOpenAddExpenseItemModal(true)}>Add Item</Button>
            </PermissionChecker>
          </Grid>
        </div>

        {loading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : expenseItems?.length ? (
          <div>
            <Table striped naked hasShadow cellPad="12px 15px">
              <table>
                <thead>
                  <tr>
                    <th>
                      <Checkbox disabled size="15px" />
                    </th>
                    <th>Name</th>
                    <th style={{ width: '50%' }}>Description</th>
                    <th></th>
                    <th>Category</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {expenseItems.map?.((item, index) => {
                    return (
                      <tr key={index}>
                        <td>
                          <Checkbox disabled size="15px" />
                        </td>
                        <td>
                          <Text>{item?.name}</Text>
                        </td>
                        <td>
                          <Text>{item?.description}</Text>
                        </td>
                        <td>
                          <Switch
                            diabled
                            block
                            size={10}
                            checked={item?.status === 'ACTIVE' ? true : false}
                          />
                        </td>
                        <td>{item?.expense_category?.name}</td>
                        <td>
                          <DropDown
                            label={
                              <Box
                                round
                                background={Theme.PrimaryFade}
                                fontColor={Theme.PrimaryGrey}
                                pad="2px 5px"
                              >
                                <i className="saf-more" />
                              </Box>
                            }
                            menuAlign="bottom right"
                            menuList={handleMenuClick(item)}
                          />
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
              <PermissionChecker permission={expenseItemCreate_P}>
                <Box align="center">
                  <Button
                    onClick={() => {
                      setOpenAddExpenseItemModal(true);
                    }}
                    spaceRight
                  >
                    Add item
                  </Button>
                </Box>
              </PermissionChecker>
            }
          />
        )}
        <AddExpenseItemModal
          open={openAddExpenseItemModal}
          close={() => {
            setOpenAddExpenseItemModal(false);
            setEditMode(false);
            setExpenseItemData({});
          }}
          editMode={editMode}
          expenseItemData={expenseItemData}
          refetchExpenseItems={refetch}
        />
        <DeleteExpenseItemModal
          open={openDeleteExpenseItemModal}
          close={() => setOpenDeleteExpenseItemModal(false)}
          expenseItemData={expenseItemData}
          refetchExpenseItems={refetch}
        />
      </Box>
    </div>
  );
};

export default ExpenseItems;
