import {
  Badge,
  Box,
  Button,
  Checkbox,
  DashCard,
  DropDown,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/folderEmpty.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { useMemo, useState } from 'react';

import PermissionChecker from 'components/permissionChecker';
import usePermissions from 'general-hooks/usePermissions';
import { PRIVILEGES } from 'utils/privileges';
import { useAssetCategoriesGet } from '../hooks/useAssetCategoriesGet';
import AddAccountModal from '../modals/AddAccountModal';
import AddAssetModal from '../modals/AddAssetModal';
import DeleteAssetModal from '../modals/DeleteAssetModal';
import DeleteCategoryModal from '../modals/DeleteCategoryModal';

const Assets = () => {
  const [openAddAssetModal, setOpenAddAssetModal] = useState<boolean>(false);
  const [openAddAccountModal, setOpenAddAccountModal] = useState<boolean>(false);
  const [openDeleteCategoryModal, setOpenDeleteCategoryModal] = useState<boolean>(false);
  const [openDeleteAssetModal, setOpenDeleteAssetModal] = useState<boolean>(false);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [editAccountMode, setEditAccountMode] = useState<boolean>(false);

  const [openRows, setOpenRows] = useState<{ [key: number]: boolean }>({});
  const [assetType, setAssetType] = useState<'CURRENT' | 'NON_CURRENT'>();
  const [assetCategoryData, setAssetCategoryData] = useState({});
  const [accountData, setAccountData] = useState({});

  const handleToggle = (index: number) => {
    setOpenRows((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const filterPayload = {
    type: assetType,
  };

  const {
    assetCategories,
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
  } = useAssetCategoriesGet(filterPayload);

  const handleEditCategory = (category) => {
    setAssetCategoryData(category);
    setEditMode(true);
    setOpenAddAssetModal(true);
  };

  const handleDeleteCategory = (category) => {
    setAssetCategoryData(category);
    setOpenDeleteCategoryModal(true);
  };

  const handleAddAccount = (category) => {
    setAssetCategoryData(category);
    setOpenAddAccountModal(true);
  };

  const { checkPermission } = usePermissions();

  const assetCategoryCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.ASSET_CATEGORY_CREATE),
    [checkPermission],
  );

  const assetCategoryEdit_P = useMemo(
    () => checkPermission(PRIVILEGES.ASSET_CATEGORY_UPDATE),
    [checkPermission],
  );

  const assetCategoryDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.ASSET_CATEGORY_DELETE),
    [checkPermission],
  );

  const handleMenuClick = (category) => {
    return [
      {
        onClick: () => {
          handleEditCategory(category);
        },
        label: 'Edit category',
        iconLeft: 'saf-edit-2',
        privilege: assetCategoryEdit_P,
      },
      {
        onClick: () => handleAddAccount(category),
        label: 'Add account',
        iconLeft: 'saf-add',
        privilege: assetCategoryEdit_P,
      },
      {
        label: 'Delete category',
        iconLeft: 'saf-trash',
        color: Theme.PrimaryRed,
        onClick: () => handleDeleteCategory(category),
        privilege: assetCategoryDelete_P,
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
                  Total Assets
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
        <Grid
          default="minmax(auto, 400px)  minmax(auto, 200px) auto max-content max-content"
          sm="1fr"
        >
          <Input
            name="search"
            placeholder="Search by name or ID"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <Box>
            <Select
              block
              placeholder="Select type"
              options={[
                { label: 'Current Asset', value: 'CURRENT' },
                { label: 'Non-current Asset', value: 'NON_CURRENT' },
              ]}
              isClearable
              onChange={(e) => setAssetType(e?.value)}
            />
          </Box>
          <Box />
          <PermissionChecker permission={assetCategoryCreate_P}>
            <Button onClick={() => setOpenAddAssetModal(true)}> Add category</Button>
          </PermissionChecker>
        </Grid>
      </div>

      {loading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : assetCategories?.length ? (
        <div>
          <div>
            <Table striped naked hasShadow cellPad="12px 15px">
              <table>
                <thead>
                  <tr>
                    <th>
                      <Checkbox size="15px" disabled />
                    </th>
                    <th></th>
                    <th>#</th>
                    <th>Name</th>
                    <th style={{ width: '30%' }}>Description</th>
                    <th>Type</th>
                    <th>No. of accounts</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {assetCategories?.map?.((category, index) => {
                    return (
                      <>
                        <tr key={index}>
                          <td>
                            <Checkbox size="15px" disabled />
                          </td>
                          <td>
                            {category?.asset_bank_account_dtos?.length ? (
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
                          <td>{category?.asset_number}</td>
                          <td>
                            <Text>{category?.name}</Text>
                          </td>
                          <td>
                            <Text>{category?.description}</Text>
                          </td>
                          <td>
                            <Badge
                              color={
                                category?.asset_type === 'CURRENT'
                                  ? Theme.TetiaryColor
                                  : Theme.PrimaryOrange
                              }
                              label={
                                category?.asset_type === 'CURRENT'
                                  ? 'Current Asset'
                                  : 'Non-current Asset'
                              }
                            />
                          </td>
                          <td>{category?.asset_bank_account_dtos?.length}</td>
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
                              <td colSpan={6}>
                                <Text bold>LIST OF ACCOUNTS</Text>
                              </td>
                            </tr>
                            {category?.asset_bank_account_dtos?.map((account, index) => (
                              <tr>
                                <td></td>
                                <td></td>
                                <td>
                                  <Text>{account?.account_number}</Text>
                                </td>
                                <td colSpan={4}>{account?.name}</td>
                                <td>
                                  <PermissionChecker permission={assetCategoryEdit_P}>
                                    <Box style={{ display: 'flex' }}>
                                      <Box
                                        margin="0 10px 0 0"
                                        style={{ cursor: 'pointer' }}
                                        onClick={() => {
                                          setOpenDeleteAssetModal(true);
                                          setAccountData(account);
                                        }}
                                      >
                                        <Text color={Theme.PrimaryRed}>Delete</Text>
                                      </Box>
                                      <Box
                                        style={{ cursor: 'pointer' }}
                                        onClick={() => {
                                          setEditAccountMode(true);
                                          setOpenAddAccountModal(true);
                                          setAssetCategoryData(category);
                                          setAccountData(account);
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
          </div>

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
              <PermissionChecker permission={assetCategoryCreate_P}>
                <Button
                  onClick={() => {
                    setOpenAddAssetModal(true);
                  }}
                  spaceRight
                >
                  Add category
                </Button>
              </PermissionChecker>
            </Box>
          }
        />
      )}
      <AddAssetModal
        open={openAddAssetModal}
        onClose={() => {
          setEditMode(false);
          setOpenAddAssetModal(false);
          setAssetCategoryData({});
        }}
        editMode={editMode}
        assetCategoryData={assetCategoryData}
        refetchCategories={refetch}
      />
      <DeleteCategoryModal
        open={openDeleteCategoryModal}
        close={() => setOpenDeleteCategoryModal(false)}
        assetCategoryData={assetCategoryData}
        refetchCategories={refetch}
      />
      <AddAccountModal
        open={openAddAccountModal}
        close={() => {
          setEditAccountMode(false);
          setOpenAddAccountModal(false);
          setAssetCategoryData({});
          setAccountData({});
        }}
        editMode={editAccountMode}
        assetCategoryData={assetCategoryData}
        refetchCategories={refetch}
        accountData={accountData}
      />
      <DeleteAssetModal
        open={openDeleteAssetModal}
        close={() => setOpenDeleteAssetModal(false)}
        assetCategoryData={assetCategoryData}
        refetchCategories={refetch}
        accountData={accountData}
      />
    </div>
  );
};

export default Assets;
