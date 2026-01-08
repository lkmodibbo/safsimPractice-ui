import {
  Box,
  Button,
  Checkbox,
  DropDown,
  FlexiPagination,
  Input,
  Loader,
  PageTitle,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { CustomEmptyState } from 'components/EmptyState';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import { InventoryItemDto } from 'generated';
import { PrintContainer } from 'pages/performance-report/components/PrintContainer';
import PrintHeader from 'pages/performance-report/components/printHeader';
import { useMemo, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { PRIVILEGES } from 'utils/privileges';
import { handleError } from 'utils/utils';
import CategoryCard from '../components/CategoryCard';
import InfoCard from '../components/InfoCard';
import useDeleteInventoryItem from '../hooks/useDeleteItem';
import useGetInventoryItemCategories from '../hooks/useGetItemCategories';
import useGetInventoryItems from '../hooks/useGetItems';
import AddCategoryModal from '../modals/AddCategory';
import AddItemModal from '../modals/AddItem';
import CategoryListModal from '../modals/CategoryList';
import UpdateItemModal from '../modals/UpdateItem';
import UpdateItemCategoryModal from '../modals/UpdateItemCategory';

const InventoryItems = () => {
  const [openAddItemModal, setOpenAddItemModal] = useState(false);
  const [openAddCategoryModal, setOpenAddCategoryModal] = useState(false);
  const [openUpdateItemCategoryModal, setOpenUpdateItemCategoryModal] = useState(false);
  const [openUpdateItemModal, setOpenUpdateItemModal] = useState(false);
  const [openCategoryListModal, setOpenCategoryListModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);

  const [updateItem, setUpdateItem] = useState<InventoryItemDto | null>(null);
  const [deleteItem, setDeleteItem] = useState<any | undefined>(undefined);

  const {
    categories,
    limit: categoriesLimit,
    loadingCategories,
    page: categoriesPage,
    pageOptions: categoriesPageOptions,
    refetch: categoriesRefetch,
    searchText: categoriesSearchText,
    setLimit: categoriesSetLimit,
    setOffset: categoriesSetOffset,
    setSearchText: categoriesSetSearchText,
    totalElements: categoriesTotalElements,
    numberOfElements: categoriesNumberOfElements,
  } = useGetInventoryItemCategories();

  const {
    items,
    fetchInventoryItems,
    debouncedSearchText,
    firstPage,
    lastPage,
    limit,
    loadingItems,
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
  } = useGetInventoryItems();

  const { deleteInventoryItem, loading: deleteItemLoading } = useDeleteInventoryItem();

  const handleDeleteItem = (item) => {
    setDeleteItem(item);
    setOpenDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deleteItem) return;

    try {
      const res = await deleteInventoryItem(deleteItem?.id);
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
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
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

  const { checkPermission } = usePermissions();

  const inventoryCategoryCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.INVENTORY_CATEGORY_CREATE),
    [checkPermission],
  );

  const inventoryItemUpdate_P = useMemo(
    () => checkPermission(PRIVILEGES.INVENTORY_ITEM_UPDATE),
    [checkPermission],
  );

  const inventoryItemCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.INVENTORY_ITEM_CREATE),
    [checkPermission],
  );

  const inventoryItemDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.INVENTORY_ITEM_DELETE),
    [checkPermission],
  );

  return (
    <>
      <Box style={{ padding: '0px 16px' }}>
        <PageTitle>
          <Text bold size={Theme.H6}>
            {' '}
            Inventory Settings
          </Text>
        </PageTitle>
        <Box>
          <Box style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <InfoCard label="Total Items" amount={totalElements} />
            <CategoryCard
              label="Total Categories"
              amount={categoriesTotalElements}
              setOpenCategoryListModal={setOpenCategoryListModal}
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
            <Box
              pad="10px 0"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <PermissionChecker permission={inventoryCategoryCreate_P}>
                <Button
                  onClick={() => {
                    setOpenAddCategoryModal(true);
                  }}
                  style={{
                    backgroundColor: 'white',
                    color: 'black',
                    border: '1px solid #D8D8E3',
                  }}
                >
                  Add category
                </Button>
              </PermissionChecker>
              <PermissionChecker permission={inventoryItemCreate_P}>
                <Button
                  onClick={() => {
                    setOpenAddItemModal(true);
                  }}
                >
                  Add item
                </Button>
              </PermissionChecker>
            </Box>
          </Box>
          {loadingItems ? (
            <Box pad="20px" display="flex">
              <Loader style={{ margin: 'auto' }} />
            </Box>
          ) : (
            <Box pad="10px 0">
              {items?.length && items?.length > 0 ? (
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
                          {items?.map((item, index) => {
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
                                <td style={{}}>{item?.description}</td>

                                <td key={index} style={{}}>
                                  {item?.category_name}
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
                                    {inventoryItemUpdate_P ? (
                                      <li
                                        onClick={() => {
                                          setUpdateItem(item);
                                          setOpenUpdateItemModal(true);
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
                                          Edit Item
                                        </Button>
                                      </li>
                                    ) : null}
                                    {inventoryItemUpdate_P ? (
                                      <li
                                        onClick={() => {
                                          setUpdateItem(item);
                                          setOpenUpdateItemCategoryModal(true);
                                        }}
                                      >
                                        <Button
                                          iconLeft={<span className="saf-sticker" />}
                                          style={{
                                            color: '#383A3F',
                                            backgroundColor: 'white',
                                            fontWeight: '500',
                                          }}
                                        >
                                          Update Category
                                        </Button>
                                      </li>
                                    ) : null}
                                    {inventoryItemDelete_P ? (
                                      <li onClick={() => handleDeleteItem(item)}>
                                        <Button
                                          iconLeft={<span className="saf-trash" />}
                                          style={{
                                            color: Theme.PrimaryRed,
                                            backgroundColor: 'white',
                                            fontWeight: '500',
                                          }}
                                        >
                                          Delete item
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
                <Box
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexDirection: 'column',
                  }}
                >
                  <CustomEmptyState
                    image={EmptyFolder}
                    title="Nothing to see here"
                    info="You have no data to display here, click the button below to get started."
                  />
                  <Box
                    pad="10px 0"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <Button
                      onClick={() => {
                        setOpenAddCategoryModal(true);
                      }}
                    >
                      Add category
                    </Button>
                    <Button
                      onClick={() => {
                        setOpenAddItemModal(true);
                      }}
                    >
                      Add item
                    </Button>
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Box>

      <AddItemModal
        open={openAddItemModal}
        close={() => setOpenAddItemModal(false)}
        refetch={refetch}
      />

      <UpdateItemModal
        open={openUpdateItemModal}
        close={() => setOpenUpdateItemModal(false)}
        refetch={refetch}
        item={updateItem}
      />

      <AddCategoryModal
        open={openAddCategoryModal}
        close={() => setOpenAddCategoryModal(false)}
        refetch={categoriesRefetch}
      />

      <UpdateItemCategoryModal
        open={openUpdateItemCategoryModal}
        close={() => setOpenUpdateItemCategoryModal(false)}
        item={updateItem}
        refetch={refetch}
      />

      <CategoryListModal
        categories={categories}
        loadingCategories={loadingCategories}
        open={openCategoryListModal}
        close={() => setOpenCategoryListModal(false)}
        limit={categoriesLimit}
        page={categoriesPage}
        pageOptions={categoriesPageOptions}
        searchText={categoriesSearchText}
        setLimit={categoriesSetLimit}
        setOffset={categoriesSetOffset}
        setSearchText={categoriesSetSearchText}
        totalElements={categoriesTotalElements}
        refetch={categoriesRefetch}
      />

      <DeleteModal
        isOpen={openDeleteModal}
        onClose={() => {
          setDeleteItem(undefined);
          setOpenDeleteModal(false);
        }}
        isLoading={deleteItemLoading}
        onDelete={() => handleDelete()}
        deleteText="delete item"
        title={`Delete Item`}
        description={`This action will delete ${deleteItem?.name}. Are you sure you want to carry on?`}
      />
    </>
  );
};

export default InventoryItems;
