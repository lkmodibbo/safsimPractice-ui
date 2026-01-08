import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import AddItemForm from 'pages/fees-management/student-profile-page/modals/components/addItemForm';
import { useEffect, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const AddItemModal = ({ term, open, close, addToInvoice, addingItem }) => {
  const [itemList, setItemList] = useState<any[]>([]);

  const [selectOptions, setSelectOptions] = useState<any[]>([]);

  useEffect(() => {
    setSelectOptions(term?.optional_items);
  }, [term]);

  const addItemToList = (items: any[]) => {
    setItemList([]);
    const list: any[] = [];
    items.forEach((item) => {
      const itemData = {
        id: item.id,
        payable_item_id: item.payable_item_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        name: item.name,
        payableItem: item.payable_item_id,
        assigned_by: 'SCHOOL',
        amount: item.unit_price * item.quantity,
      };
      list.push(itemData);
    });
    setItemList(list);
  };

  const removeItem = (item) => {
    const arr = itemList.filter(({ pid }) => pid !== item.pid);
    setItemList(arr);
  };

  const handleSaveItems = () => {
    if (itemList?.length === 0) {
      Notify('Please select items to add to the invoice. Be sure to fill in all fields.', {
        status: 'info',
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
        addToInvoice({
          items: payloadList,
        });
      } else {
        Notify('Please ensure all item(s) have a valid quantity', { status: 'info' });
      }
    }
  };

  const width = useBreakpointValue({ base: '90%', md: '40vw' });

  return (
    <Modal open={open} onClose={close} center>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="10px 30px">
          <h1>Add Item</h1>
        </Box>
        <Box pad="20px 30px">
          <AddItemForm
            removeItem={removeItem}
            addItemToList={addItemToList}
            selectOptions={selectOptions
              ?.map((x) => ({
                id: x.id,
                label: x.payable_item.name,
                name: x.payable_item.name,
                payable_item_id: x.payable_item.id,
                quantity: x.quantity,
                unit_price: x.unit_price,
                item_type: x.item_type,
                value: x.id,
              }))
              ?.filter((option) => !itemList.some((item) => item.id === option.id))}
            setSelectOptions={setSelectOptions}
            itemList={itemList}
          />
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
            <Button progress={addingItem} onClick={handleSaveItems} width="120">
              Save
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default AddItemModal;
