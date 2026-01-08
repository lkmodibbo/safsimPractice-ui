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
import { MerchantDto } from 'generated';
import { PrintContainer } from 'pages/performance-report/components/PrintContainer';
import PrintHeader from 'pages/performance-report/components/printHeader';
import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { PRIVILEGES } from 'utils/privileges';
import { handleError } from 'utils/utils';
import InfoCard from '../../components/InfoCard';
import useDeleteMerchant from '../../hooks/Merchant/useDeleteMerchant';
import useGetMerchants from '../../hooks/Merchant/useGetMerchant';
import AddCategoryModal from '../../modals/AddCategory';
import AddMerchantModal from '../../modals/AddMerchant';
import UpdateMerchantModal from '../../modals/UpdateMerchant';

const Merchant = () => {
  const history = useNavigate();
  const [openAddMerchantModal, setOpenAddMerchantModal] = useState(false);
  const [openUpdateMerchantModal, setOpenUpdateMerchantModal] = useState(false);
  const [openAddCategoryModal, setOpenAddCategoryModal] = useState(false);

  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [updateItem, setUpdateItem] = useState<MerchantDto | null>(null);
  const [deleteItem, setDeleteItem] = useState<MerchantDto | undefined>(undefined);
  const handleDeleteItem = (item) => {
    setDeleteItem(item);
    setOpenDeleteModal(true);
  };

  const { deleteMerchant, loading } = useDeleteMerchant();

  const handleDelete = async () => {
    if (!deleteItem) return;

    try {
      const res = await deleteMerchant(deleteItem?.id as string);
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

  const {
    merchants,
    limit,
    loadingMerchants,
    page,
    pageOptions,
    refetch,
    searchText,
    setLimit,
    setOffset,
    setSearchText,
    totalElements,
  } = useGetMerchants();

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Phone Number',
      dataIndex: 'phone_number',
      key: 'phone_number',
    },
    {
      title: 'Tax ID',
      dataIndex: 'tax_id',
      key: 'tax_id',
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

  const merchantCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.MERCHANT_CREATE),
    [checkPermission],
  );

  const merchantUpdate_P = useMemo(
    () => checkPermission(PRIVILEGES.MERCHANT_UPDATE),
    [checkPermission],
  );

  const merchantDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.MERCHANT_DELETE),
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
          <Box style={{ width: '307px' }}>
            <InfoCard label="Total Merchant" amount={totalElements} />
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
              <PermissionChecker permission={merchantCreate_P}>
                <Button
                  onClick={() => {
                    setOpenAddMerchantModal(true);
                  }}
                >
                  Add merchant
                </Button>
              </PermissionChecker>
            </Box>
          </Box>
          {loadingMerchants ? (
            <Box pad="20px" display="flex">
              <Loader style={{ margin: 'auto' }} />
            </Box>
          ) : (
            <Box pad="10px 0">
              {merchants?.length && merchants?.length > 0 ? (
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
                          {merchants?.map((item, index) => {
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
                                <td style={{}}>{item?.email}</td>

                                <td key={index} style={{}}>
                                  {item?.phone_number}
                                </td>
                                <td key={index} style={{}}>
                                  {item?.tax_id}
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
                                    {merchantUpdate_P ? (
                                      <li
                                        onClick={() => {
                                          setUpdateItem(item);
                                          setOpenUpdateMerchantModal(true);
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
                                          Edit merchant
                                        </Button>
                                      </li>
                                    ) : null}
                                    {merchantUpdate_P ? (
                                      <li
                                        onClick={() => {
                                          const url = `/merchant/${item?.id}/items`;
                                          history(url);
                                        }}
                                      >
                                        <Button
                                          iconLeft={<span className="saf-note-2" />}
                                          style={{
                                            color: '#383A3F',
                                            backgroundColor: 'white',
                                            fontWeight: '500',
                                          }}
                                        >
                                          View supply items
                                        </Button>
                                      </li>
                                    ) : null}
                                    {merchantDelete_P ? (
                                      <li onClick={() => handleDeleteItem(item)}>
                                        <Button
                                          iconLeft={<span className="saf-trash" />}
                                          style={{
                                            color: Theme.PrimaryRed,
                                            backgroundColor: 'white',
                                            fontWeight: '500',
                                          }}
                                        >
                                          Delete merchant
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
                  <Box pad="10px 0">
                    <Button
                      onClick={() => {
                        setOpenAddMerchantModal(true);
                      }}
                    >
                      Add Merchant
                    </Button>
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Box>

      <AddCategoryModal open={openAddCategoryModal} close={() => setOpenAddCategoryModal(false)} />

      <AddMerchantModal
        open={openAddMerchantModal}
        close={() => setOpenAddMerchantModal(false)}
        refetch={refetch}
      />

      <UpdateMerchantModal
        open={openUpdateMerchantModal}
        close={() => setOpenUpdateMerchantModal(false)}
        item={updateItem}
        refetch={refetch}
      />

      <DeleteModal
        isOpen={openDeleteModal}
        onClose={() => {
          setDeleteItem(undefined);
          setOpenDeleteModal(false);
        }}
        isLoading={loading}
        onDelete={() => handleDelete()}
        deleteText="delete item"
        title={`Delete Item`}
        description={`This action will delete ${deleteItem?.name}. Are you sure you want to carry on?`}
      />
    </>
  );
};

export default Merchant;
