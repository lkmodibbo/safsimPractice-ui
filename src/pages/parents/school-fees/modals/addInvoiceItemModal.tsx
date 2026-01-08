import {
  Box,
  Button,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useEffect, useMemo, useState } from 'react';
import { connect } from 'react-redux';
import { fetchPayableItemsStart } from 'redux/configuration/actions';
import { selectPayableItemsList } from 'redux/configuration/selector';
import { getCheckoutStart } from 'redux/invoice/actions';
import { selectButtonLoading, selectCheckout } from 'redux/invoice/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { FIX_ANY } from 'utils/types';
import { v4 as uuidv4 } from 'uuid';
import AddItemForm from './components/addItemForm';

const CustomInput = styled(Input)`
  border: none;
  background: transparent;
  outline: none;
  /* .flexi-input {
    
} */
`;

type AddInvoiceItemProps = {
  open: boolean;
  close: (val: boolean) => void;
  fetchPayableItems(): void;
  payableItemsList: FIX_ANY[];
  addItemToInvoice: (data: FIX_ANY) => void;
  student_id: string;
  loading: boolean;
  session_id: string;
  term_id: string;
  getCheckoutDetails: (data: FIX_ANY) => void;
  checkout: FIX_ANY;
};

const AddInvoiceItemModal = ({
  open,
  close,
  fetchPayableItems,
  payableItemsList,
  addItemToInvoice,
  student_id,
  loading,
  session_id,
  term_id,
  getCheckoutDetails,
  checkout,
}: AddInvoiceItemProps) => {
  useEffect(() => {
    fetchPayableItems();
  }, [fetchPayableItems]);

  const invoiceList = useMemo(() => (checkout ? checkout.optional_items : []), [checkout]);

  const [invoices, setInvoices] = useState(invoiceList);
  const [itemList, setItemList] = useState<any>([{ pid: uuidv4() }]);

  useEffect(() => {
    setInvoices(invoiceList);
  }, [invoiceList]);

  const options = invoices?.filter(({ quantity }) => parseInt(quantity) === 0);
  const select_options = options?.filter(
    ({ invoice_item_id }) =>
      !itemList.some((item) => item && item.invoice_item_id === invoice_item_id),
  );
  const [selectOptions, setSelectOptions] = useState(select_options);

  const addAnother = () => {
    const newArray = [...itemList, { pid: uuidv4() }];
    setItemList(newArray);
  };

  const addItemToList = (item) => {
    const itemData = {
      invoice_item_id: item.payableItem,
      quantity: item.quantity,
      unit_price: item.price,
      pid: item.pid,
    };
    const newList = itemList.filter(({ pid }) => pid !== item.pid);
    const newArray = [...newList, itemData];
    setItemList(newArray);
  };

  const removeItem = (item) => {
    const arr = itemList.filter(({ pid }) => pid !== item.pid);
    const data = invoices.find(({ invoice_item_id }) => invoice_item_id === item.invoice_item_id);
    if (data) {
      setSelectOptions([...selectOptions, data]);
    }
    setItemList(arr);
  };

  const addToInvoice = () => {
    if (itemList.length) {
      const item_quantities = itemList.map((item) => {
        return {
          invoice_item_id: item.invoice_item_id,
          quantity: item.quantity,
        };
      });
      const payload = { id: student_id, data: { session_id, term_id, item_quantities } };
      addItemToInvoice(payload);
    } else {
      Notify('Please select some items to add to the invoice.', { status: 'error' });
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
          <Grid default="35% 15% 30% 15%">
            <Text uppercase bold size="11px" style={{ padding: '10px 0' }}>
              Item
            </Text>
            <Text uppercase bold size="11px" style={{ padding: '10px 0' }}>
              Qty
            </Text>
            <Text uppercase bold size="11px" style={{ padding: '10px 0' }}>
              Price
            </Text>
            <Text />
          </Grid>

          {itemList?.map((item) => (
            <AddItemForm
              item={item}
              key={item.pid}
              removeItem={removeItem}
              addItemToList={addItemToList}
              selectOptions={selectOptions}
              setSelectOptions={setSelectOptions}
              itemList={itemList}
            />
          ))}

          {itemList.length < options?.length && (
            <Button
              onClick={addAnother}
              color={Theme.PrimaryFontColor}
              fontColor="#fff"
              height={30}
              style={{ marginTop: '20px' }}
            >
              <Text size="12px">Add Another</Text>
            </Button>
          )}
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
              Save & Apply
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
  checkout: selectCheckout,
});

const mapDispatchToProps = (dispatch) => ({
  fetchPayableItems: (data) => dispatch(fetchPayableItemsStart(data)),
  getCheckoutDetails: (data) => dispatch(getCheckoutStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(AddInvoiceItemModal);
