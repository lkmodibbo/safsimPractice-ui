import {
  Box,
  Button,
  DropDown,
  FlexiPagination,
  Input,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  Table,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { CustomEmptyState } from 'components/EmptyState';
import { Wrapper } from 'components/filterWrapper/wrapper';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import { InventoryItemCategoryDto } from 'generated';
import { useMemo, useState } from 'react';
import { PRIVILEGES } from 'utils/privileges';
import { handleError } from 'utils/utils';
import useDeleteInventoryItemCategory from '../hooks/useDeleteItemCategory';
import AddCategoryModal from './AddCategory';
import UpdateCategoryModal from './UpdateCategory';

interface ICategoryListModal {
  close: () => void;
  open: boolean;
  categories: InventoryItemCategoryDto[] | null;
  loadingCategories: boolean;
  refetch?: any;
  limit;
  page;
  pageOptions;
  searchText;
  setLimit;
  setOffset;
  setSearchText;
  totalElements;
}

const CategoryListModal = ({
  close,
  open,
  categories,
  loadingCategories,
  limit,
  page,
  pageOptions,
  searchText,
  setLimit,
  setOffset,
  setSearchText,
  totalElements,
  refetch,
}: ICategoryListModal) => {
  const [openAddCategoryModal, setOpenAddCategoryModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [openUpdateModal, setOpenUpdateModal] = useState(false);
  const [deleteItem, setDeleteItem] = useState<any | undefined>(undefined);
  const [updateItem, setUpdateItem] = useState<any | undefined>(undefined);

  const { deleteInventoryItemCategory, loading: deleteCategoryLoading } =
    useDeleteInventoryItemCategory();

  const handleDeleteItem = (item) => {
    setDeleteItem(item);
    setOpenDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deleteItem) return;

    try {
      const res = await deleteInventoryItemCategory(deleteItem?.id);
      if (res.success) {
        refetch();
      }
      setDeleteItem(undefined);
      setOpenDeleteModal(false);
    } catch (error) {
      handleError(error);
    }
  };

  const handleUpdateItem = (item) => {
    setUpdateItem(item);
    setOpenUpdateModal(true);
  };

  const handleClose = () => {
    close();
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
      title: 'Actions',
      dataIndex: '',
      key: 'operations',
    },
  ];

  const { checkPermission } = usePermissions();

  const inventoryCategoryCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.INVENTORY_CATEGORY_CREATE),
    [checkPermission],
  );

  const inventoryCategoryUpdate_P = useMemo(
    () => checkPermission(PRIVILEGES.INVENTORY_CATEGORY_UPDATE),
    [checkPermission],
  );

  const inventoryCategoryDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.INVENTORY_CATEGORY_DELETE),
    [checkPermission],
  );

  return (
    <>
      <Modal onClose={handleClose} open={open}>
        <ModalBody
          width="900px"
          style={{ backgroundColor: '#fff', overflowY: 'scroll', height: '560px' }}
        >
          <ModalClose onClick={handleClose}>&times;</ModalClose>
          <Wrapper
            render={(handlePagination, changePageSize, search, currentPage, pageSize) => {
              return (
                <Box pad="24px">
                  <Box>
                    <Box
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: '30px',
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
                      <PermissionChecker permission={inventoryCategoryCreate_P}>
                        <Box pad="10px 0">
                          <Button
                            onClick={() => {
                              setOpenAddCategoryModal(true);
                            }}
                          >
                            Add category
                          </Button>
                        </Box>
                      </PermissionChecker>
                    </Box>
                    {loadingCategories ? (
                      <Box pad="20px" display="flex">
                        <Loader style={{ margin: 'auto' }} />
                      </Box>
                    ) : (
                      <Box pad="10px 0">
                        {categories?.length && categories?.length > 0 ? (
                          <>
                            <Table naked striped cellPad="12px 15px" style={{}}>
                              <table>
                                <thead>
                                  <tr>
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
                                  {categories?.map((item, index) => {
                                    return (
                                      <tr key={index}>
                                        <td style={{}}>
                                          <p style={{}}>
                                            <span style={{ width: '200px' }}>
                                              {item?.name}
                                              <br />
                                            </span>
                                          </p>
                                        </td>
                                        <td style={{}}>{item?.description}</td>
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
                                            {inventoryCategoryUpdate_P ? (
                                              <li onClick={() => handleUpdateItem(item)}>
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
                                            {inventoryCategoryDelete_P ? (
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
                          </>
                        ) : (
                          <Box>
                            <CustomEmptyState
                              image={EmptyFolder}
                              title="Nothing to see here"
                              info="You have no data to display here, click on the Add category button to get started."
                            />
                          </Box>
                        )}
                      </Box>
                    )}

                    <Box
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Button onClick={handleClose} fontColor="black" color="#D8D8E3">
                        Cancel
                      </Button>
                      <Button color="#0066F5" onClick={handleClose}>
                        Done
                      </Button>
                    </Box>
                  </Box>
                </Box>
              );
            }}
          />
        </ModalBody>
      </Modal>

      <AddCategoryModal
        open={openAddCategoryModal}
        close={() => setOpenAddCategoryModal(false)}
        refetch={refetch}
      />

      <UpdateCategoryModal
        open={openUpdateModal}
        close={() => {
          setUpdateItem(undefined);
          setOpenUpdateModal(false);
        }}
        item={updateItem}
        refetch={refetch}
      />

      <DeleteModal
        isOpen={openDeleteModal}
        onClose={() => {
          setDeleteItem(undefined);
          setOpenDeleteModal(false);
        }}
        isLoading={deleteCategoryLoading}
        onDelete={() => handleDelete()}
        deleteText="delete item"
        title={`Delete Category`}
        description={`This action will delete ${deleteItem?.name}. Are you sure you want to carry on?`}
      />
    </>
  );
};

export default CategoryListModal;
