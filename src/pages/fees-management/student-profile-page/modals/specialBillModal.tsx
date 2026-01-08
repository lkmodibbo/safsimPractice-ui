import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import usePayableItemsGet from 'general-hooks/usePayableItemsGet';
import { StudentSpecialBillRequest } from 'generated';
import { ModInput, ModSelect } from 'pages/safsims-configuration/grading/styles';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { onlyNumbers, returnUpdatedList } from 'utils/utils';
import { v4 as uuidv4 } from 'uuid';
import useAddSpecialBill from '../hooks/useAddSpecialBill';

const SpecialBillTable = styled.div`
  width: 100%;
  margin: auto;
  border-radius: 3px;
  border: 1px solid #d1d1d1;

  & .item_name {
    width: 50%;
    border-right: 1px solid #d1d1d1;
  }

  & .price {
    width: 20%;
    border-right: 1px solid ${Theme.PrimaryBorderColor};
  }

  & .quantity {
    width: 20%;
    border-right: 1px solid ${Theme.PrimaryBorderColor};
  }
`;

const SpecialBillModal = ({
  open,
  close,
  form,
  studentId,
  termId,
  callback,
  isTermly,
  month,
  year,
}) => {
  const { payableItems } = usePayableItemsGet();
  const { addSpecialBill, loading } = useAddSpecialBill();

  const {
    getFieldProps,
    getFieldError,
    validateFields,
    getFieldValue,
    setFieldsValue,
    resetFields,
  } = form;

  const itemsList = payableItems?.filter((item) => !item.collectible);

  const [items, setItems] = useState<any[]>([{ id: uuidv4(), quantity: 1 }]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const newTotal = items?.reduce((accumulator, currentItem) => {
      return accumulator + (currentItem?.unit_price * currentItem?.quantity || 0);
    }, 0);
    setTotal(newTotal);
  }, [items]);

  const addItem = () => {
    validateFields((err, values) => {
      if (!err) {
        setItems([...items, { id: uuidv4(), quantity: 1 }]);
      }
    });
  };

  const handleRemoveItem = (id) => {
    if (items?.length > 1) {
      const list = items?.filter((item) => item.id !== id);
      setItems([...list]);
    }
  };

  const handleItem = (item_id, id) => {
    const invoiceItem = itemsList?.find((item) => item.id === item_id);
    const currentItem = items?.find((item) => item.id === id);
    currentItem.item = invoiceItem;
    const list = returnUpdatedList(currentItem, items, 'id');
    setItems([...list]);
  };

  const handleItemAmount = (e, id) => {
    e.stopPropagation();
    const value = e.target.value;
    const currentItem = items?.find((item) => item.id === id);

    // Allow empty input
    if (value === '') {
      currentItem.unit_price = value;
    }
    // Regex: only digits, optional decimal, max 2 decimal places.
    const currencyRegex = /^\d+(\.\d{0,2})?$/;
    if (currencyRegex.test(value)) {
      currentItem.unit_price = value;
    }

    const list = returnUpdatedList(currentItem, items, 'id');
    setItems([...list]);
  };

  const handleItemQuantity = (e, id) => {
    e.stopPropagation();
    e.target.value = Number(e.target.value.replace(/[^0-9]/gi, ''));

    const currentItem = items?.find((item) => item.id === id);
    currentItem.quantity = Number(e.target.value);

    const list = returnUpdatedList(currentItem, items, 'id');
    setItems([...list]);
  };

  const handleAddItemToInvoice = () => {
    validateFields((err, values) => {
      if (!err) {
        const data: StudentSpecialBillRequest[] = items?.map((item) => ({
          item_id: values[`item${item.id}`]?.value,
          price: item?.unit_price,
          student_id: studentId,
          student_bill_type: 'SPECIAL_BILL',
          quantity: item?.quantity,
          comment: values?.comment,
          term_id: !isTermly ? undefined : termId,
          month: isTermly ? undefined : month,
          year: isTermly ? undefined : year,
        }));

        addSpecialBill(data, onSuccess);
      }
    });
  };

  const onClose = () => {
    close();
    resetFields();
  };

  const onSuccess = () => {
    onClose();
    callback();
  };

  return (
    <Modal open={open} onClose={close} center color="#fff">
      <ModalBody width="40vw" bgColor="#fff">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="10px 30px">
          <Text bold size="20px">
            Special bill
          </Text>
          <p>Add items from previous terms or outstanding payments</p>
        </Box>
        <Box pad="0 30px 20px">
          <SpecialBillTable>
            <div style={{ display: 'flex', backgroundColor: `${Theme.PrimaryFade}` }}>
              <Box pad="0 15px" className="item_name">
                <p>Item Name</p>
              </Box>

              <Box align="right" pad="0 5px" className="price">
                <p>Price [&#8358;]</p>
              </Box>
              <Box align="right" pad="0 5px" className="quantity">
                <p>Qty</p>
              </Box>
              <div></div>
            </div>
            {items?.map((item) => {
              return (
                <div
                  style={{
                    display: 'flex',
                    borderTop: `1px solid #d1d1d1`,
                  }}
                >
                  <div className="item_name">
                    <ModSelect
                      placeholder="Select item"
                      pale={false}
                      style={{ width: '100%', border: '13px' }}
                      options={itemsList?.map((item) => {
                        return {
                          label: item.name,
                          value: item.id,
                        };
                      })}
                      error={getFieldError(`item${item.id}`) ? 'Item is required' : null}
                      {...getFieldProps(`item${item.id}`, {
                        name: `item${item.id}`,
                        initialValue: [],
                        onChange: (e) => handleItem(e.value, item.id),
                        rules: [{ required: true }],
                      })}
                    />
                  </div>

                  <Box align="right" className="price">
                    <ModInput
                      type="number"
                      name={`unit_price${item?.id}`}
                      // onKeyUp={(e) => validateCurrencyValue(e)}
                      style={{ width: '100%', height: '100%', textAlign: 'right' }}
                      error={getFieldError(`unit_price${item?.id}`) ? 'Price is required' : null}
                      {...getFieldProps(`unit_price${item?.id}`, {
                        name: `unit_price${item.id}`,
                        initialValue: '',
                        onChange: (e) => handleItemAmount(e, item?.id),
                        rules: [{ required: true }],
                      })}
                      value={item?.unit_price}
                    />
                  </Box>
                  <Box align="right" className="quantity">
                    <ModInput
                      type="number"
                      name={`quantity${item?.id}`}
                      onKeyUp={(e) => onlyNumbers(e)}
                      style={{ width: '100%', height: '100%', textAlign: 'right' }}
                      error={getFieldError(`quantity${item?.id}`) ? 'Quantity is required' : null}
                      {...getFieldProps(`quantity${item?.id}`, {
                        name: `quantity${item?.id}`,
                        initialValue: item?.quantity,
                        onChange: (e) => handleItemQuantity(e, item?.id),
                        rules: [{ required: true }],
                      })}
                    />
                  </Box>
                  <Box align="center" style={{ width: '10%' }}>
                    <p>
                      <i
                        className="saf-trash"
                        onClick={() => handleRemoveItem(item.id)}
                        style={{ color: `${Theme.PrimaryRed}`, fontSize: '14px' }}
                      />
                    </p>
                  </Box>
                </div>
              );
            })}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                borderTop: `1px solid #d1d1d1`,
                padding: '0 10px',
                backgroundColor: `${Theme.PrimaryFadedBlue}`,
                color: `${Theme.PrimaryColor}`,
                cursor: 'pointer',
              }}
              onClick={addItem}
            >
              <i className="saf-add" />
              <p>Add item</p>
            </div>
            <div
              style={{
                borderTop: `1px solid #d1d1d1`,
                display: 'flex',
                padding: '0 15px',
                justifyContent: 'space-between',
              }}
            >
              <p>Total</p>
              <p style={{ fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: '1%' }}>
                <Currency amount={total} />
              </p>
            </div>
          </SpecialBillTable>

          <Box margin="50px 0 0 0">
            <TextArea
              label="Comments"
              name="comment"
              width="100%"
              placeholder="Enter comments"
              height="100px"
              {...getFieldProps(`comment`, {
                name: `comment`,
                initialValue: '',
                rules: [{ required: false }],
              })}
            />
          </Box>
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
            <Button
              progress={loading}
              disabled={loading}
              onClick={handleAddItemToInvoice}
              width="120"
            >
              Add to invoice
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(SpecialBillModal);
