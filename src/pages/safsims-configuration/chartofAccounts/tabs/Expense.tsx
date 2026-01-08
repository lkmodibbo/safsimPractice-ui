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
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/folderEmpty.svg';
import { CustomEmptyState } from 'components/EmptyState';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import { useMemo, useState } from 'react';
import { PRIVILEGES } from 'utils/privileges';
import { useExpenseCategoriesGet } from '../hooks/useExpenseCategory';
import AddExpenseCategoryModal from '../modals/AddExpenseCategoryModal';
import AddSubheadModal from '../modals/AddSubheadModal';
import DeleteExpenseCategoryModal from '../modals/DeleteExpenseCategoryModal';
import DeleteSubheadModal from '../modals/DeleteSubheadModal';
import EditSubheadModal from '../modals/EditSubheadModal';

const Expense = () => {
  const [openAddExpenseModal, setOpenAddExpenseModal] = useState<boolean>(false);
  const [openDeleteSubheadModal, setOpenDeleteSubheadModal] = useState<boolean>(false);
  const [openAddSubheadModal, setOpenAddSubheadModal] = useState<boolean>(false);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [editSubheadMode, setEditSubheadMode] = useState<boolean>(false);
  const [openEditSubheadModal, setOpenEditSubheadModal] = useState<boolean>(false);
  const [openDeleteExpenseCategoryModal, setOpenDeleteExpenseCategoryModal] =
    useState<boolean>(false);

  const [expenseCategoryData, setExpenseCategoryData] = useState({});
  const [subheadData, setSubheadData] = useState({});
  const [openRows, setOpenRows] = useState<{ [key: number]: boolean }>({});

  const handleToggle = (index: number) => {
    setOpenRows((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const {
    expenseCategories,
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
  } = useExpenseCategoriesGet();

  const handleEditCategory = (category) => {
    setExpenseCategoryData(category);
    setEditMode(true);
    setOpenAddExpenseModal(true);
  };

  const handleDeleteCategory = (category) => {
    setExpenseCategoryData(category);
    setOpenDeleteExpenseCategoryModal(true);
  };

  const handleAddSubhead = (category) => {
    setExpenseCategoryData(category);
    setOpenAddSubheadModal(true);
  };

  const { checkPermission } = usePermissions();

  const expenseCategoryCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.EXPENSE_CATEGORY_CREATE),
    [checkPermission],
  );

  const expenseCategoryEdit_P = useMemo(
    () => checkPermission(PRIVILEGES.EXPENSE_CATEGORY_UPDATE),
    [checkPermission],
  );

  const expenseCategoryDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.EXPENSE_CATEGORY_DELETE),
    [checkPermission],
  );

  const handleMenuClick = (category) => {
    return [
      {
        onClick: () => handleEditCategory(category),
        label: 'Edit category',
        iconLeft: 'saf-edit-2',
        privilege: expenseCategoryEdit_P,
      },
      {
        onClick: () => handleAddSubhead(category),
        label: 'Add subhead',
        iconLeft: 'saf-add',
        privilege: expenseCategoryEdit_P,
      },
      {
        label: 'Delete category',
        iconLeft: 'saf-trash',
        color: Theme.PrimaryRed,
        onClick: () => handleDeleteCategory(category),
        privilege: expenseCategoryDelete_P,
      },
    ].filter(({ privilege }) => privilege === true);
  };

  return (
    <div>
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
                  Total Categories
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
          <PermissionChecker permission={expenseCategoryCreate_P}>
            <Button onClick={() => setOpenAddExpenseModal(true)}> Add category</Button>
          </PermissionChecker>
        </Grid>
      </div>

      {loading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : expenseCategories?.length ? (
        <div>
          <Table striped naked hasShadow cellPad="12px 15px">
            <table>
              <thead>
                <tr>
                  <th>
                    <Checkbox disabled size="15px" />
                  </th>
                  <th></th>
                  <th>#</th>
                  <th>Name</th>
                  <th style={{ width: '30%' }}>Description</th>
                  <th>No. of subheads</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenseCategories.map?.((category, index) => {
                  return (
                    <>
                      <tr key={index}>
                        <td>
                          <Checkbox disabled size="15px" />
                        </td>
                        <td>
                          {category?.subheads?.length ? (
                            <>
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
                            </>
                          ) : null}
                        </td>
                        <td>{category?.category_id}</td>
                        <td>
                          <Text>{category?.name}</Text>
                        </td>
                        <td>
                          <Text>{category?.description}</Text>
                        </td>
                        <td>{category?.subheads?.length}</td>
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
                            menuList={handleMenuClick(category)}
                          />
                        </td>
                      </tr>
                      {openRows[index] && (
                        <>
                          <tr>
                            <td></td>
                            <td></td>
                            <td colSpan={5}>
                              <Text bold>LIST OF SUBHEADS</Text>
                            </td>
                          </tr>
                          {category?.subheads?.map((subhead, index) => (
                            <tr>
                              <td></td>
                              <td></td>
                              <td>
                                <Text>{subhead?.subhead_id}</Text>
                              </td>
                              <td>{subhead?.name}</td>
                              <td colSpan={2}>{subhead?.description}</td>
                              <td>
                                <PermissionChecker permission={expenseCategoryEdit_P}>
                                  <Box style={{ display: 'flex' }}>
                                    <Box
                                      margin="0 10px 0 0"
                                      style={{ cursor: 'pointer' }}
                                      onClick={() => {
                                        setOpenDeleteSubheadModal(true);
                                        setSubheadData(subhead);
                                      }}
                                    >
                                      <Text color={Theme.PrimaryRed}>Delete</Text>
                                    </Box>
                                    <Box
                                      style={{ cursor: 'pointer' }}
                                      onClick={() => {
                                        setOpenAddSubheadModal(true);
                                        setEditSubheadMode(true);
                                        setSubheadData(subhead);
                                        setExpenseCategoryData(category);
                                      }}
                                    >
                                      <Text color={Theme.PrimaryColor}>Edit</Text>
                                    </Box>
                                  </Box>
                                </PermissionChecker>
                              </td>
                            </tr>
                          ))}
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
            <PermissionChecker permission={expenseCategoryCreate_P}>
              <Box align="center">
                <Button
                  onClick={() => {
                    setOpenAddExpenseModal(true);
                  }}
                  spaceRight
                >
                  Add category
                </Button>
              </Box>
            </PermissionChecker>
          }
        />
      )}
      <AddExpenseCategoryModal
        open={openAddExpenseModal}
        onClose={() => {
          setEditMode(false);
          setOpenAddExpenseModal(false);
          setExpenseCategoryData({});
        }}
        editMode={editMode}
        expenseCategoryData={expenseCategoryData}
        refetchCategories={refetch}
      />
      <DeleteExpenseCategoryModal
        open={openDeleteExpenseCategoryModal}
        close={() => setOpenDeleteExpenseCategoryModal(false)}
        expenseCategoryData={expenseCategoryData}
        refetchCategories={refetch}
      />
      <AddSubheadModal
        open={openAddSubheadModal}
        close={() => {
          setOpenAddSubheadModal(false);
          setEditSubheadMode(false);
          setExpenseCategoryData({});
          setSubheadData({});
        }}
        editMode={editSubheadMode}
        expenseCategoryData={expenseCategoryData}
        refetchCategories={refetch}
        subheadData={subheadData}
      />
      <EditSubheadModal
        open={openEditSubheadModal}
        close={() => {
          // setEditAccountMode(false);
          setOpenEditSubheadModal(false);
        }}
        // editMode={editAccountMode}
      />
      <DeleteSubheadModal
        open={openDeleteSubheadModal}
        close={() => setOpenDeleteSubheadModal(false)}
        expenseCategoryData={expenseCategoryData}
        refetchCategories={refetch}
        subheadData={subheadData}
      />
    </div>
  );
};

export default Expense;
