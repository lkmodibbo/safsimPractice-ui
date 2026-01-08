import {
  Box,
  Button,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { connect } from 'react-redux';
import { fetchPayableItemsStart } from 'redux/configuration/actions';
import { selectCurrentTerm, selectPayableItemsList } from 'redux/configuration/selector';
import { addItemToInvoiceStart } from 'redux/invoice/actions';
import { selectButtonLoading, selectListOfInvoices } from 'redux/invoice/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { FIX_ANY, MonthType } from 'utils/types';
import AddItemForm from './components/addItemForm';

const CustomInput = styled(Input)`
  border: none;
  background: transparent;
  outline: none;
  /* .flexi-input {
    
} */
`;

type AddItemsProps = {
  open: boolean;
  close: (val: boolean) => void;
  fetchPayableItems: (data: FIX_ANY) => void;
  payableItemsList: FIX_ANY[];
  invoices: FIX_ANY[];
  addItemToInvoice: (data: FIX_ANY) => void;
  student_id: string;
  loading: boolean;
  session_id: string;
  term_id?: string;
  class_level_id: string;
  invoiceTemplates: FIX_ANY[];
  month?: MonthType;
  year?: number;
  isTermly: boolean;
  callback: (data: any) => any;
};

const AddItemsModal = ({
  open,
  close,
  fetchPayableItems,
  payableItemsList,
  invoices,
  addItemToInvoice,
  student_id,
  loading,
  session_id,
  term_id,
  class_level_id,
  invoiceTemplates,
  month,
  year,
  isTermly,
  callback,
}: AddItemsProps) => {
  const invoiceItems = useMemo(() => {
    return invoiceTemplates
      .find((x) => {
        return x?.class_level?.class_level_id === class_level_id;
      })
      ?.invoice_items?.filter((y) => y.item_type === 'OPTIONAL')
      .map((x) => ({
        id: x.id,
        label: x.payable_item.name,
        name: x.payable_item.name,
        payable_item_id: x.payable_item.id,
        quantity: x.quantity,
        unit_price: x.unit_price,
        item_type: x.item_type,
        value: x.id,
      }));
  }, [invoiceTemplates, class_level_id]);

  const [itemList, setItemList] = useState<any[]>([]);

  const itemsInStudentInvoice = useCallback(() => {
    const arr: any[] = [];
    invoices.map((item) => {
      arr.push(item?.payable_item);
    });
    return arr;
  }, [invoices]);

  const [selectOptions, setSelectOptions] = useState<any[]>([]);

  useEffect(() => {
    const newList = invoiceItems?.filter(
      ({ payable_item_id }) =>
        !itemsInStudentInvoice().some((item) => item && item.id === payable_item_id),
    );
    setSelectOptions(newList);
  }, [invoices, invoiceItems, itemsInStudentInvoice]);

  const doesNotExist = (data) => {
    if (itemsInStudentInvoice().find(({ id }) => String(id) === String(data))) {
      return false;
    } else {
      return true;
    }
  };

  const addItemToList = (items: any[]) => {
    setItemList([]);
    const list: any[] = [];
    items.forEach((item) => {
      const itemData = {
        id: item.id,
        student_id,
        session_id,
        term_id,
        payable_item_id: item.payable_item_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        name: item.name,
        payableItem: item.payable_item_id,
        assigned_by: 'SCHOOL',
        amount: item.unit_price * item.quantity,
      };
      if (doesNotExist(item.payable_item_id)) {
        list.push(itemData);
      } else {
        Notify(`The item "${item.name}" already exists in the invoice.`, { status: 'error' });
      }
    });
    setItemList(list);
  };

  const removeItem = (item) => {
    const arr = itemList.filter(({ pid }) => pid !== item.pid);
    const data = payableItemsList.find(({ id }) => id === item.payableItem);
    if (data) {
      setSelectOptions([...selectOptions, data]);
    }
    setItemList(arr);
  };

  const addToInvoice = () => {
    const status = itemList.find(
      (item) => !item.payable_item_id || !item.quantity || !item.unit_price || !item.payableItem,
    );
    if (itemList.length === 0 && status) {
      Notify('Please select items to add to the invoice. Be sure to fill in all fields.', {
        status: 'error',
      });
    } else {
      let quantityCheck = true;
      const payloadList: any[] = [];

      itemList.forEach((item) => {
        if (item?.quantity > 0 && item?.quantity !== '') {
          payloadList.push({
            invoice_item_id: item?.id,
            quantity: item?.quantity,
          });
        } else {
          quantityCheck = false;
        }
      });

      if (quantityCheck) {
        const data = { student_id, data: payloadList, session_id, term_id, month, year, callback };
        addItemToInvoice(data);
      } else {
        Notify('Please ensure all item(s) have a valid quantity', { status: 'info' });
      }
    }
  };

  return (
    <Modal open={open} onClose={close} center>
      <ModalBody width="40vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="10px 30px">
          <h1>Add Item</h1>
        </Box>
        <Box pad="20px 30px">
          <AddItemForm
            removeItem={removeItem}
            addItemToList={addItemToList}
            selectOptions={invoiceItems?.filter(
              ({ payable_item_id }) =>
                !itemsInStudentInvoice().some((item) => item && item.id === payable_item_id),
            )}
            setSelectOptions={setSelectOptions}
            itemList={itemList}
          />

          {/* <Button
                        onClick={addAnother}
                        color={Theme.PrimaryFontColor}
                        fontColor="#fff"
                        height={30}
                        style={{ marginTop: '20px' }}>
                        <Text size="12px">Add Another</Text>
                    </Button> */}
        </Box>
        <ModalFooter>
          <Box pad="15px 30px" align="right">
            <Button
              pale
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              spaceRight
              onClick={close}
            >
              Cancel
            </Button>
            <Button progress={loading} onClick={addToInvoice} width="120">
              Save
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

const mapStateToProps = createStructuredSelector({
  payableItemsList: selectPayableItemsList,
  loading: selectButtonLoading,
  listOfInvoices: selectListOfInvoices,
  currentTerm: selectCurrentTerm,
});

const mapDispatchToProps = (dispatch) => ({
  fetchPayableItems: (data) => dispatch(fetchPayableItemsStart(data)),
  addItemToInvoice: (data) => dispatch(addItemToInvoiceStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(AddItemsModal);
