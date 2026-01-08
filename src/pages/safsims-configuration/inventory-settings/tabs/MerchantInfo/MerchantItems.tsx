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
import BreadCrumbs from 'components/breadcrumb';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { MerchantItemProjection } from 'generated';
import { PrintContainer } from 'pages/performance-report/components/PrintContainer';
import PrintHeader from 'pages/performance-report/components/printHeader';
import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { handleError } from 'utils/utils';
import useDeleteMerchantItem from '../../hooks/Merchant/useDeleteMerchantItem';
import useGetMerchant from '../../hooks/Merchant/useGetMerchantById';
import useGetMerchantItems from '../../hooks/Merchant/useGetMerchantItems';
import AddItemModal from '../../modals/AddItem';

const MerchantItems = () => {
  const history = useNavigate();
  const { id } = useParams();

  const {
    fetchMerchant,
    loading: loadingMerchantData,
    merchantData,
    refetch: refetchMerchantData,
  } = useGetMerchant(id as string);

  const [openAddItemModal, setOpenAddItemModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [deleteItem, setDeleteItem] = useState<MerchantItemProjection | undefined>(undefined);

  const { deleteMerchantItem, loading } = useDeleteMerchantItem();

  const {
    items,
    limit,
    loadingItems,
    page,
    pageOptions,
    refetch,
    searchText,
    setLimit,
    setOffset,
    setSearchText,
    totalElements,
  } = useGetMerchantItems(id as string);

  const handleDeleteItem = (item: MerchantItemProjection) => {
    setDeleteItem(item);
    setOpenDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deleteItem) return;

    try {
      const res = await deleteMerchantItem(deleteItem?.id as string, id as string);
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

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
    documentTitle: `Inventory`,
  });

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
          last={`${merchantData?.name || ''}`}
        />

        <Box>
          <Box style={{ width: '307px' }}>
            <Text block style={{ fontWeight: '400', fontSize: '14px' }}>
              Suppliers/Merchant
            </Text>
            <Text
              block
              style={{
                fontWeight: '600',
                fontSize: '14px',
                marginTop: '4px',
                marginBottom: '26px',
              }}
            >
              {merchantData?.name}
            </Text>
          </Box>

          <Box>
            <Text style={{ fontWeight: '700', fontSize: '12px' }}>{totalElements} </Text>
            <Text style={{ fontWeight: '400', fontSize: '12px' }}>Item(s) Found</Text>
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
              <Button onClick={() => setOpenAddItemModal(true)}>Add item</Button>
            </Box>
          </Box>

          <Box pad="10px 0">
            {loadingItems ? (
              <Box pad="20px" display="flex">
                <Loader style={{ margin: 'auto' }} />
              </Box>
            ) : items && items.length > 0 ? (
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
                      {items.map((item, index) => (
                        <tr key={index}>
                          <td key="checkbox" data-label="checkbox" style={{ width: '80px' }}>
                            <Checkbox checked={false} onChange={() => {}} size="15px" />
                          </td>
                          <td>
                            <p>
                              <span style={{ width: '200px' }}>
                                {item?.name}
                                <br />
                              </span>
                            </p>
                          </td>
                          <td>{item?.description}</td>
                          <td>{item?.category}</td>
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
                              <li>
                                <Button
                                  iconLeft={<span className="saf-note-2" />}
                                  style={{
                                    color: '#383A3F',
                                    backgroundColor: 'white',
                                    fontWeight: '500',
                                  }}
                                  onClick={() => {
                                    const url = `/merchants/merchant/${id}/item/${item?.id}/supply-history`;
                                    history(url);
                                  }}
                                >
                                  View supply history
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
                                  Delete item
                                </Button>
                              </li>
                            </DropDown>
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
                  <Button onClick={() => setOpenAddItemModal(true)}>Add item</Button>
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      <AddItemModal
        open={openAddItemModal}
        close={() => setOpenAddItemModal(false)}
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
        title="Delete Item"
        description={`This action will delete ${deleteItem?.name}. Are you sure you want to carry on?`}
      />
    </>
  );
};

export default MerchantItems;
