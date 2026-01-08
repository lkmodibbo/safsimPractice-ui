import { Box, Button, DropDown, Input, Notify, Spacer, Table, Text } from '@flexisaf/flexibull2';
import PaymentEmpty from 'assets/payment-empty.svg';
import { CustomEmptyState } from 'components/EmptyState';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import { useState } from 'react';
import { connect, useSelector } from 'react-redux';
import {
  deleteInvoiceDiscountStart,
  deleteInvoiceItemStart,
  handleAddInvoiceItemModal,
  handleDeleteItemModal,
  handleEditDiscountModal,
  setEditDiscountItem,
  setQuantityEdit,
} from 'redux/invoice/actions';
import {
  selectAddInvoiceItemModal,
  selectButtonLoading,
  selectDeleteButtonLoading,
  selectDeleteItemModal,
  selectEditDiscountModal,
  selectEditItemQuantities,
} from 'redux/invoice/selectors';
import {
  select_safsims_student_discount_create,
  select_safsims_student_invoice_edit,
} from 'redux/privileges/selectors';
import { createStructuredSelector } from 'reselect';
import { FIX_ANY, MonthType } from 'utils/types';
import { onlyNumbers } from 'utils/utils';
import AddItemsModal from '../modals/addItems';
import DeleteItemModal from '../modals/deleteItemModal';
import EditDiscount from '../modals/editDiscountModal';
import SendPaymentLinkSingleStudentModal from '../modals/singleStudentSendPaymentLink';
import useFetchCollectibleById from './../../../safsims-configuration/tabs/hooks/useFetchCollectibleById';

import Currency from 'components/Currency';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import usePermissions from 'general-hooks/usePermissions';
import { PRIVILEGES } from 'utils/privileges';
import IssueOut from '../modals/issueOut';
import SpecialBillModal from '../modals/specialBillModal';
import UndoIssueOut from '../modals/undoIssueOut';

const columns = [
  {
    title: 'Item Name',
    dataIndex: 'item_name',
    key: 'item_name',
  },
  {
    title: 'Amount',
    dataIndex: 'amount',
    key: 'amount',
  },
  {
    title: 'Discount',
    dataIndex: 'discount',
    key: 'discount',
  },
  {
    title: 'Quantity',
    dataIndex: 'Quantity',
    key: 'quantity',
  },
  {
    title: 'Type',
    dataIndex: 'item_type',
    key: 'item_type',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

type InvoiceProps = {
  invoices: FIX_ANY[];
  invoiceDiscount: FIX_ANY[];
  editDiscountModal: boolean;
  handleEditModal: (val: boolean) => void;
  handleItemModal: (val: boolean) => void;
  handleDeleteItemModal: (val: boolean) => void;
  setEditDiscountItem: (data: FIX_ANY) => void;
  addItemModal: boolean;
  deleteItemModal: boolean;
  buttonLoading: boolean;
  deleteInvoiceItem: (data: FIX_ANY) => void;
  student_id: string;
  session_id: string;
  term_id: string;
  studentDiscountCreate: boolean;
  studentInvoiceEdit: boolean;
  editInvoice: (data: FIX_ANY) => void;
  setQuantityEdit: (data: boolean) => void;
  isEdit: boolean;
  callback: (data: FIX_ANY) => void;
  class_level_id: string;
  invoiceTemplates: FIX_ANY[];
  outstanding: number;
  fullName: string;
  deleteInvoiceDiscount: (data: {
    'student-id': string;
    'session-id': string;
    'term-id'?: string;
    'payable-item-id': string;
    month?: MonthType;
    year?: number;
  }) => void;
  month?: MonthType;
  year?: number;
};

const Invoice = ({
  invoices,
  invoiceDiscount,
  editDiscountModal,
  handleEditModal,
  handleItemModal,
  handleDeleteItemModal,
  setEditDiscountItem,
  addItemModal,
  deleteItemModal,
  buttonLoading,
  deleteInvoiceItem,
  student_id,
  session_id,
  term_id,
  studentDiscountCreate,
  studentInvoiceEdit,
  editInvoice,
  setQuantityEdit,
  isEdit,
  callback,
  class_level_id,
  invoiceTemplates,
  outstanding,
  fullName,
  deleteInvoiceDiscount,
  month,
  year,
}: InvoiceProps) => {
  const showAddButton =
    invoiceTemplates
      ?.find((x) => {
        return x?.class_level?.class_level_id === class_level_id;
      })
      ?.invoice_items?.filter((y) => y.item_type === 'OPTIONAL').length > 0;

  const [deleteItem, setDeleteItem] = useState<any | undefined>(undefined);
  const [itemList, setItemList] = useState<any[]>([]);
  const [edit, setEdit] = useState(false);
  const [isDiscount, setIsDiscount] = useState(false);
  const [discountData, setDiscountData] = useState({});
  const [currentData, setCurrentData] = useState({});

  const [sendPaymentLinkModal, setSendPaymentLinkModal] = useState(false);
  const [specialBillModal, setSpecialBillModal] = useState(false);

  const [issueOut, setIssueOut] = useState(false);
  const [undoIssueOut, setUndoIssueOut] = useState(false);

  const [deleteDiscoutModalOpen, setDeleteDiscountModalOpen] = useState<boolean>(false);

  const deleteButtonLoading = useSelector(selectDeleteButtonLoading);

  const handleDelete = (item) => {
    setDeleteItem(item);
    handleDeleteItemModal(deleteItemModal);
  };

  const handleEdit = (id) => {
    const item = invoiceDiscount.find(({ payable_item_id }) => payable_item_id === id);
    setEditDiscountItem(item);
    handleEditModal(editDiscountModal);
  };

  const reset = () => {
    setEditDiscountItem({});
  };

  const handleItem = (data) => {
    const arr = itemList.filter(({ id }) => id !== data.id);
    const newArr = [...arr, data];
    setItemList(newArr);
  };

  const startEditInvoice = () => {
    const item_quantities: any[] = [];
    itemList.map((item) => {
      if (item.payable_item.school_fees_item === false) {
        item_quantities.push({
          invoice_item_id: item.id,
          quantity: item.quantity,
        });
      }
    });
    setItemList([]);
    const payload = {
      id: student_id,
      data: { session_id, term_id, item_quantities },
    };
    if (item_quantities.length) {
      editInvoice(payload);
    } else {
      Notify('Please enter a valid quantity to edit.', { status: 'error' });
    }
  };

  // const { loading, deleteDiscount } = useInvoiceDiscountDelete();

  const isTermly = useIsTermlySetup();

  const handleDeleteDiscount = (item) => {
    setDeleteItem(item);
    setDeleteDiscountModalOpen(true);
  };

  const startDeleteDiscount = (id) => {
    const data = {
      'student-id': student_id,
      'session-id': session_id,
      'term-id': isTermly ? term_id : undefined,
      'payable-item-id': id,
      month: !isTermly ? month : undefined,
      year: !isTermly ? year : undefined,
    };
    deleteInvoiceDiscount(data);
  };

  const handleDeletePaymentItem = (item) => {
    if (item?.discount) {
      setIsDiscount(true);
      const data = {
        'student-id': student_id,
        'session-id': session_id,
        'term-id': isTermly ? term_id : undefined,
        'payable-item-id': item.payable_item.id,
        month: !isTermly ? month : undefined,
        year: !isTermly ? year : undefined,
      };
      setDiscountData(data);
    }
    handleDelete(item);
  };

  const { checkPermission } = usePermissions();

  const handleMenu = (item) => {
    const menu = [
      {
        onClick: () => {
          handleDeleteDiscount(item);
        },
        label: 'Delete Discount',
        iconLeft: 'saf-trash',
        privilege: checkPermission(PRIVILEGES.STUDENT_DISCOUNT_CREATE) && item?.discount > 0,
      },

      {
        onClick: () => handleDeletePaymentItem(item),
        label: 'Delete Payment Item',
        iconLeft: 'saf-trash',
        privilege:
          item.item_type !== 'COMPULSORY' && checkPermission(PRIVILEGES.STUDENT_INVOICE_UPDATE),
        color: Theme.PrimaryRed,
      },
    ];

    if (item?.payable_item?.collectible)
      menu.unshift({
        onClick:
          item?.collectible_dto?.status === 'COLLECTED'
            ? () => {
                setUndoIssueOut(true);
                setCurrentData(item?.collectible_dto);
              }
            : () => {
                setIssueOut(true);
                setCurrentData(item?.collectible_dto);
              },
        label: item?.collectible_dto?.status === 'COLLECTED' ? 'Undo issue out' : 'Issue out',
        iconLeft: item?.collectible_dto?.status === 'COLLECTED' ? 'saf-back-square' : 'saf-flash-1',
        privilege: checkPermission(PRIVILEGES.STUDENT_INVOICE_UPDATE),
      });

    return menu.filter(({ privilege }) => privilege === true);
  };

  const { buttonLoading: updatingLoading, updateCollectible } = useFetchCollectibleById({});

  return (
    <Box pad="20px 0">
      <Box align="right">
        <PermissionChecker permission={checkPermission(PRIVILEGES.STUDENT_INVOICE_UPDATE)}>
          {isEdit ? (
            <>
              <Button
                color={Theme.PrimaryRed}
                spaceRight
                progress={buttonLoading}
                onClick={() => setQuantityEdit(isEdit)}
              >
                Cancel
              </Button>
              <Button
                color={Theme.PrimaryGreen}
                spaceRight
                progress={buttonLoading}
                onClick={() => startEditInvoice()}
              >
                Save edited quantity
              </Button>
            </>
          ) : (
            false && (
              <Button
                color={Theme.PrimaryYellow}
                fontColor="#1F2124"
                spaceRight
                onClick={() => setQuantityEdit(isEdit)}
              >
                Edit Quantity
              </Button>
            )
          )}
          <Button
            pale
            color="rgba(0,0,0,0)"
            onClick={() => setSendPaymentLinkModal(!sendPaymentLinkModal)}
            iconLeft={<i className="saf-sms-tracking" style={{ fontSize: '15px' }}></i>}
            style={{ border: 'none' }}
            disabled={!outstanding}
          >
            {' '}
            Send payment link
          </Button>

          <DropDown
            label={
              <Button
                iconRight={<i className="flexibull-angle-down" style={{ fontSize: '16px' }} />}
              >
                Add item
              </Button>
            }
            menuAlign="bottom right"
            menuList={[
              {
                onClick: () => {
                  handleItemModal(addItemModal);
                },
                label: 'Optional items',
                iconLeft: 'saf-flash-1',
                privilege: showAddButton,
              },
              {
                onClick: () => {
                  setSpecialBillModal(!specialBillModal);
                },
                label: 'Special bill',
                iconLeft: 'saf-back-square',
              },
            ]}
          ></DropDown>
        </PermissionChecker>
      </Box>
      {invoices.length > 0 ? (
        <Table naked hasShadow striped cellPad="12px 15px">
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
              {invoices.map((elem, index) => {
                const status = elem.status ? elem.status : 'incomplete';
                const name = elem.payable_item.name;
                const id = elem.payable_item.id;
                const quantity = elem.quantity;
                const discount = elem?.discount;
                const amount = elem?.unit_price * quantity;
                const item_type = elem.item_type;
                const payment_date = elem.payment_date ? elem.payment_date : 'N/A';
                const payment_method = elem.payment_method ? elem.payment_method : 'N/A';
                const paid = elem.paid ? elem.paid : '0';
                const obj = { name };

                return (
                  <tr key={id}>
                    <td key="title" data-label="title">
                      <Text block>{name} </Text>
                      {elem.payable_item.collectible && (
                        <>
                          <Spacer />
                          <Text block size="10px" color={Theme.PrimaryColor}>
                            Collectible
                          </Text>
                        </>
                      )}
                    </td>

                    <td key="status" data-label="amount">
                      <Currency amount={amount || 0} />
                    </td>

                    <td key="status" data-label="discount">
                      <Currency amount={discount || 0} />
                    </td>

                    <td key="status" data-label="status">
                      {isEdit ? (
                        <Input
                          type="number"
                          onKeyUp={(e) => onlyNumbers(e)}
                          placeholder={quantity}
                          disabled={item_type === 'Main Fees'}
                          onChange={(e) => handleItem({ ...elem, quantity: e.target.value })}
                        />
                      ) : (
                        quantity
                      )}
                    </td>

                    <td key="status" data-label="status">
                      {item_type}
                    </td>

                    {/* <td key="status" data-label="status">
                                            <Currency amount={paid} />
                                        </td> */}

                    <td key="action" data-label="action">
                      <PermissionChecker
                        permission={checkPermission([
                          PRIVILEGES.STUDENT_DISCOUNT_CREATE,
                          PRIVILEGES.STUDENT_INVOICE_UPDATE,
                        ])}
                      >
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
                          menuList={handleMenu(elem)}
                        >
                          {/* {studentDiscountCreate &&  <li key="text" onClick={() => handleEdit(id)}>
                                                        Edit Discount
                                                    </li>}
                                                    {studentInvoiceEdit && item_type !== "COMPULSORY" && <li key="link" onClick={() => handleDelete(elem)}>
                                                        <Text color={Theme.PrimaryRed}>Delete Payment Item</Text>
                                                    </li>} */}
                        </DropDown>
                      </PermissionChecker>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Spacer space="100px" />
        </Table>
      ) : (
        // <EmptyState type="users" title="There are currently no records." />
        <CustomEmptyState
          image={PaymentEmpty}
          title="No record found"
          info="There is currently no payment records."
        />
      )}

      <AddItemsModal
        open={addItemModal}
        invoices={invoices}
        student_id={student_id}
        session_id={session_id}
        class_level_id={class_level_id}
        invoiceTemplates={invoiceTemplates}
        term_id={term_id}
        callback={callback}
        month={month}
        year={year}
        isTermly={isTermly}
        close={() => handleItemModal(addItemModal)}
      />
      <SpecialBillModal
        open={specialBillModal}
        studentId={student_id}
        callback={callback}
        termId={term_id}
        month={month}
        year={year}
        isTermly={isTermly}
        close={() => setSpecialBillModal(!specialBillModal)}
      />

      <EditDiscount
        open={editDiscountModal}
        onClose={() => handleEditModal(editDiscountModal)}
        invoiceDiscount={invoiceDiscount}
        student_id={student_id}
        session_id={session_id}
        term_id={term_id}
        reset={reset}
        callback={callback}
      />

      <DeleteItemModal
        open={deleteItemModal}
        isLoading={buttonLoading}
        item={deleteItem}
        student_id={student_id}
        session_id={session_id}
        term_id={term_id}
        deleteItem={deleteInvoiceItem}
        deleteDiscount={deleteInvoiceDiscount}
        isDiscount={isDiscount}
        discountData={discountData}
        close={() => handleDeleteItemModal(deleteItemModal)}
      />
      <SendPaymentLinkSingleStudentModal
        open={sendPaymentLinkModal}
        fullName={fullName}
        student_id={student_id}
        term_id={term_id}
        month={month}
        year={year}
        close={() => setSendPaymentLinkModal(!sendPaymentLinkModal)}
      />
      <IssueOut
        open={issueOut}
        close={() => setIssueOut(false)}
        buttonLoading={updatingLoading}
        submit={() =>
          updateCollectible(
            { ...currentData, status: 'COLLECTED' },
            () => {
              setIssueOut(false);
              callback({});
            },
            true,
          )
        }
      />
      <UndoIssueOut
        open={undoIssueOut}
        close={() => setUndoIssueOut(false)}
        buttonLoading={updatingLoading}
        submit={() =>
          updateCollectible(
            { ...currentData, status: 'PENDING_COLLECTION' },
            () => {
              setUndoIssueOut(false);
              callback({});
            },
            true,
          )
        }
      />

      <DeleteModal
        isOpen={deleteDiscoutModalOpen}
        onClose={() => {
          setDeleteItem(undefined);
          setDeleteDiscountModalOpen(false);
        }}
        isLoading={deleteButtonLoading}
        onDelete={() => startDeleteDiscount(deleteItem?.payable_item.id)}
        deleteText="Delete"
        title={`Delete ${deleteItem?.payable_item?.name} Discount`}
        description={`This action will delete discount for ${deleteItem?.payable_item?.name}.`}
      />
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  addItemModal: selectAddInvoiceItemModal,
  editDiscountModal: selectEditDiscountModal,
  deleteItemModal: selectDeleteItemModal,
  buttonLoading: selectButtonLoading,
  studentDiscountCreate: select_safsims_student_discount_create,
  studentInvoiceEdit: select_safsims_student_invoice_edit,
  isEdit: selectEditItemQuantities,
});

const mapDispatchToProps = (dispatch) => ({
  handleItemModal: (data) => dispatch(handleAddInvoiceItemModal(data)),
  handleDeleteItemModal: (data) => dispatch(handleDeleteItemModal(data)),
  handleEditModal: (data) => dispatch(handleEditDiscountModal(data)),
  setEditDiscountItem: (data) => dispatch(setEditDiscountItem(data)),
  deleteInvoiceItem: (data) => dispatch(deleteInvoiceItemStart(data)),
  setQuantityEdit: (data) => dispatch(setQuantityEdit(data)),
  deleteInvoiceDiscount: (data) => dispatch(deleteInvoiceDiscountStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Invoice);
