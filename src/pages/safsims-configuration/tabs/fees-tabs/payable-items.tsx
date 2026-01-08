import { Box, Button, DropDown, Grid, Input, Loader, Table, Tag, Text } from '@flexisaf/flexibull2';
import EmptyState from 'assets/academics.svg';
import { CustomEmptyState } from 'components/EmptyState';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import moment from 'moment';
import CreatePayableItemModal from 'pages/safsims-configuration/modals/createPayableItemModal';
import DeleteItemModal from 'pages/safsims-configuration/modals/deletePayableItemModal';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  addPayableItemStart,
  deletePayableItemStart,
  editPayableItemStart,
  fetchPayableItemsStart,
  filterPayableItemsStart,
  handleDeletePayableItem,
  handlePayableItem,
  handlePayableItemModal,
} from 'redux/configuration/actions';
import {
  selectButtonLoading,
  selectDataLoading,
  selectDeletePayableItemModal,
  selectEditPayableItem,
  selectPayableItemData,
  selectPayableItemModal,
  selectPayableItemsList,
} from 'redux/configuration/selector';
import {
  select_safsims_payable_item_create,
  select_safsims_payable_item_delete,
  select_safsims_payable_item_edit,
  select_safsims_payable_item_view,
} from 'redux/privileges/selectors';
import { selectFeesActiveTab } from 'redux/users/selectors';
import { PRIVILEGES } from 'utils/privileges';

const columns = [
  {
    title: 'Items',
    dataIndex: 'items',
    key: 'items',
  },
  {
    title: 'Date Created',
    dataIndex: 'date_created',
    key: 'date_created',
  },
  {
    title: 'Action',
    dataIndex: '',
    key: 'operations',
  },
];

const step1 = [
  {
    target: '.payable_first_step',
    content: 'Click on this button to add a new invoice item',
    disableBeacon: true,
  },
  {
    target: '.payable_second_step',
    content: 'Click on this action button to see options to edit or delete an invoice item',
    disableBeacon: true,
  },
];

const step2 = [
  {
    target: '.payable_first_step',
    content: 'Click on this button to add a new invoice item',
    disableBeacon: true,
  },
  {
    target: '.payable_third_step',
    content: 'You can also click on this button to add a new invoice item',
    disableBeacon: true,
  },
];

const PayableItems = () => {
  const dispatch = useDispatch();
  const payableItemsList = useSelector(selectPayableItemsList);
  const isLoading = useSelector(selectButtonLoading);
  const loading = useSelector(selectDataLoading);
  const payableItemModal = useSelector(selectPayableItemModal);
  const editPayableItem = useSelector(selectEditPayableItem);
  const payableItemData = useSelector(selectPayableItemData);
  const deletePayableItemModal = useSelector(selectDeletePayableItemModal);
  const payableItemView = useSelector(select_safsims_payable_item_view);
  const payableItemEdit = useSelector(select_safsims_payable_item_edit);
  const payableItemDelete = useSelector(select_safsims_payable_item_delete);
  const payableItemCreate = useSelector(select_safsims_payable_item_create);
  const feesActiveTab = useSelector(selectFeesActiveTab);

  const fetchPayableItems = useCallback(
    (data?: any) => dispatch(fetchPayableItemsStart(data)),
    [dispatch],
  );
  const handlePayItem = (data) => dispatch(handlePayableItem(data));
  const handleItemModal = (data) => dispatch(handlePayableItemModal(data));
  const filterItems = (data) => dispatch(filterPayableItemsStart(data));
  const createItem = (data) => dispatch(addPayableItemStart(data));
  const editItem = (data) => dispatch(editPayableItemStart(data));
  const deleteItem = (id) => dispatch(deletePayableItemStart(id));
  const handleDeleteModal = (data) => dispatch(handleDeletePayableItem(data));

  const [visibleItems, setVisibleItems] = useState(payableItemsList);

  useEffect(() => {
    fetchPayableItems();
  }, [fetchPayableItems]);

  useEffect(() => {
    setVisibleItems(payableItemsList);
  }, [payableItemsList]);

  const viewPayableItem = (id) => {
    const requestItem = payableItemsList.filter((item) => {
      return item.id === id;
    })[0];
    handlePayItem(requestItem);
  };

  const [currentItem, setCurrentItem] = useState<any>({});

  const handleDelete = (item) => {
    setCurrentItem(item);
    handleDeleteModal(deletePayableItemModal);
  };

  const handleClose = () => {
    setCurrentItem({});
    handleDeleteModal(deletePayableItemModal);
  };

  const handleMenu = (item) => {
    return [
      {
        onClick: () => viewPayableItem(item.id),
        label: 'Edit Item',
        iconLeft: 'saf-eye',
        privilege: checkPermission(PRIVILEGES.PAYABLE_ITEM_EDIT),
      },
      {
        onClick: () => {
          handleDelete(item);
        },
        label: 'Delete Item',
        iconLeft: 'saf-trash',
        privilege: checkPermission(PRIVILEGES.PAYABLE_ITEM_DELETE),
        color: Theme.PrimaryRed,
      },
    ].filter(({ privilege }) => privilege === true);
  };

  const [filterText, setFilterText] = useState('none');

  const filter = (status) => {
    return payableItemsList
      .filter((item) => {
        const stat = status === 'true' ? true : false;
        return item.school_fees_item === stat;
      })
      .sort(function (a, b) {
        if (a.name < b.name) {
          return -1;
        }
        if (a.name > b.name) {
          return 1;
        }
        return 0;
      });
  };

  const handleFilter = (status) => {
    setFilterText(status);
    if (status === 'none') fetchPayableItems();
    else setVisibleItems(filter(status));
  };

  const [typeTagValue, setTypeTagValue] = useState({
    label: 'Select item type',
    value: '',
  });

  const step1_ref = useRef(null);
  const step2_ref = useRef(null);
  const step3_ref = useRef(null);

  const ref_status = step1_ref.current && step2_ref.current && step3_ref.current;

  const { checkPermission } = usePermissions();

  return (
    <Fragment>
      <Box>
        <Box margin="20px 0">
          <Grid default="minmax(auto, 300px) auto max-content">
            <Input
              name="search"
              placeholder="Search"
              onKeyUp={(e) => fetchPayableItems({ search: e.target.value })}
            />
            <Box>
              {/* <Select
                                block placeholder="Select Item Type"
                                value={typeTagValue}
                                options={[
                                    { label: "Main Fees", value: 'true' },
                                    { label: "Other Fees", value: 'false' },
                                ]}
                                onChange={(e) => {handleFilter(e.value); setTypeTagValue(e)}}
                            /> */}
            </Box>
            <PermissionChecker permission={checkPermission(PRIVILEGES.PAYABLE_ITEM_CREATE)}>
              <Button
                className="payable_first_step"
                onClick={() => {
                  handleItemModal(payableItemModal);
                }}
              >
                Add Item
              </Button>
            </PermissionChecker>
          </Grid>
        </Box>
        {filterText === 'none' ? (
          <></>
        ) : (
          <Box pad="30px 0px 10px 0px">
            <Tag
              onClose={() => {
                handleFilter('none');
                setTypeTagValue({ label: 'Select item type', value: '' });
              }}
              round
              spaceRight
            >
              {filterText === 'true' ? 'Main Fees' : 'Other Fees'}
            </Tag>
          </Box>
        )}

        <Box>
          {loading ? (
            <Box pad="150px 0">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          ) : (
            <Fragment>
              {payableItemsList?.length ? (
                <>
                  <Table naked striped cellPad="12px 15px">
                    <table>
                      <thead>
                        <tr>
                          {columns &&
                            columns.map((elem, index) => {
                              return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                            })}
                        </tr>
                      </thead>
                      <tbody>
                        {visibleItems &&
                          visibleItems
                            .sort(function (a, b) {
                              if (a.name < b.name) {
                                return -1;
                              }
                              if (a.name > b.name) {
                                return 1;
                              }
                              return 0;
                            })
                            .filter((item) => !item.collectible)
                            .map((elem, index) => {
                              const item_id = elem.id;
                              const name = elem.name;
                              const type = elem.school_fees_item ? 'Main Fees' : 'Other Fees';
                              const created_at = moment(elem.date_created).format('YYYY-MM-DD');

                              return (
                                <tr key={index}>
                                  <td key="items" data-label="items">
                                    <Box display="inline-flex" style={{ alignItems: 'center' }}>
                                      <Box style={{ marginLeft: '10px' }}>
                                        <Text block>{name}</Text>
                                      </Box>
                                    </Box>
                                  </td>

                                  {/* <td key="item_type" data-label="item type">
                                                                        <Text block>{type}</Text>
                                                                    </td> */}

                                  <td key="date" data-label="date created">
                                    <Text block>{created_at}</Text>
                                  </td>

                                  <td key="action" data-label="action">
                                    {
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
                                        ref={step2_ref}
                                        menuList={handleMenu(elem)}
                                      />
                                    }
                                  </td>
                                </tr>
                              );
                            })}
                      </tbody>
                    </table>
                  </Table>
                </>
              ) : (
                <CustomEmptyState
                  image={EmptyState}
                  title="There are currently no records."
                  // @ts-ignore
                  ref={step3_ref}
                />
              )}
            </Fragment>
          )}
        </Box>
        <CreatePayableItemModal
          editPayableItem={editPayableItem}
          buttonLoading={isLoading}
          close={() => handleItemModal(payableItemModal)}
          open={payableItemModal}
          payableItemData={payableItemData}
          createItem={createItem}
          startEdit={editItem}
        />

        <DeleteItemModal
          open={deletePayableItemModal}
          close={() => handleClose()}
          isLoading={isLoading}
          item={currentItem}
          deleteItem={() => deleteItem(currentItem.id)}
        />
      </Box>
    </Fragment>
  );
};

export default PayableItems;
