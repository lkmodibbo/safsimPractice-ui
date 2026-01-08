import React, { useState, useEffect } from 'react';
import { connect } from 'react-redux';
import {
  Box,
  Modal,
  ModalBody,
  ModalFooter,
  Text,
  RadioButton,
  Input,
  Grid,
  Button,
  ModalClose,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { createStructuredSelector } from 'reselect';
import {
  selectButtonLoading,
  selectDeleteButtonLoading,
  selectEditDiscountItem,
} from 'redux/invoice/selectors';
import { addInvoiceDiscountStart, deleteInvoiceDiscountStart } from 'redux/invoice/actions';
import { FIX_ANY } from 'utils/types';

type EditDiscountProps = {
  open: boolean;
  onClose(): void;
  reset(): void;
  editDiscountItem: FIX_ANY;
  invoiceDiscount: FIX_ANY[];
  student_id: string;
  session_id: string;
  term_id: string;
  loading: boolean;
  deleteLoading: boolean;
  addInvoiceDiscount: (data: FIX_ANY) => void;
  deleteInvoiceDiscount: (data: FIX_ANY) => void;
  callback: (data: FIX_ANY) => void;
};

const EditDiscount = ({
  open,
  onClose,
  reset,
  editDiscountItem,
  invoiceDiscount,
  student_id,
  session_id,
  term_id,
  loading,
  deleteLoading,
  addInvoiceDiscount,
  deleteInvoiceDiscount,
  callback,
}: EditDiscountProps) => {
  const [discountOption, setDiscountOption] = useState('fixed');
  const [amount, setAmount] = useState(
    editDiscountItem.discount_type
      ? editDiscountItem.discount_type.toLowerCase() === 'fixed'
        ? editDiscountItem.amount
        : editDiscountItem.percentage
      : 0,
  );
  const [comments, setComments] = useState(
    editDiscountItem.comments ? editDiscountItem.comments : '',
  );

  useEffect(() => {
    if (editDiscountItem.discount_type) {
      setDiscountOption(editDiscountItem.discount_type);
    }
  }, [editDiscountItem]);

  const close = () => {
    reset();
    onClose();
  };

  const startEdit = () => {
    const obj = {
      ...editDiscountItem,
      discount_type: discountOption.toUpperCase(),
      amount: discountOption === 'fixed' ? amount : '0',
      percentage: discountOption === 'percentage' ? amount : '0',
      comments,
    };
    const arr = invoiceDiscount.filter(
      ({ payable_item_id }) => payable_item_id !== editDiscountItem.payable_item_id,
    );
    const create_discount_item_requests = [...arr, obj];
    const data = { student_id, session_id, term_id, create_discount_item_requests, callback };
    addInvoiceDiscount(data);
  };

  const startDelete = () => {
    const obj = {
      'student-id': student_id,
      'session-id': session_id,
      'term-id': term_id,
      'payable-item-id': editDiscountItem.payable_item_id,
    };
    deleteInvoiceDiscount(obj);
  };

  return (
    <Modal open={open} onClose={close} center>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="30px">
          <Text size="18px" bold>
            Edit Discount
          </Text>
        </Box>
        <Box pad="30px 30px 10px" display="flex">
          <Box width="50%">
            <Text size="1.1em" bold block style={{ marginBottom: '10px' }}>
              {' '}
              Fee Item
            </Text>
            <Text size="16px"> {editDiscountItem.payable_item_name} </Text>
          </Box>
          <Box width="50%" margin=" 0 0 0 10px">
            <Text size="1.1em" bold block style={{ marginBottom: '10px' }}>
              {' '}
              Fee Amount
            </Text>
            <Text size="16px">
              {' '}
              {editDiscountItem.discount_type === 'FIXED'
                ? editDiscountItem.amount
                : editDiscountItem.percentage}{' '}
            </Text>
          </Box>
        </Box>
        <Box pad="30px 30px 10px">
          <Text block bold size="1.1em">
            Discount Options
          </Text>
          <RadioButton
            onClick={() => setDiscountOption('fixed')}
            checked={discountOption.toLowerCase() === 'fixed' ? true : false}
            label="Fixed"
            elevate="high"
            name="discount_option"
          />
          <RadioButton
            onClick={() => setDiscountOption('percentage')}
            checked={discountOption.toLowerCase() === 'percentage' ? true : false}
            label="Percentage"
            elevate="high"
            name="discount_option"
          />
        </Box>
        <Box pad="30px 30px 10px">
          <Grid default="1fr 1fr">
            <Box>
              <Input
                placeholder="Enter discount amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                label="Discount Amount"
                width="100%"
                spaceBottom
                spaceTop
                spaceRight
              />
            </Box>
            <Box>
              <Input
                placeholder="Enter discount comment"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                label="Discount Comment"
                width="100%"
                spaceBottom
                spaceTop
              />
            </Box>
          </Grid>
        </Box>

        <ModalFooter>
          <Box align="right" pad="30px">
            <Button
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              onClick={() => close()}
            >
              Cancel
            </Button>
            <Button
              color={Theme.PrimaryRed}
              spaceRight
              onClick={startDelete}
              progress={deleteLoading}
            >
              Delete Discount
            </Button>
            <Button onClick={startEdit} progress={loading}>
              Save Changes
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

const mapStateToProps = createStructuredSelector({
  editDiscountItem: selectEditDiscountItem,
  loading: selectButtonLoading,
  deleteLoading: selectDeleteButtonLoading,
});

const mapDispatchToProps = (dispatch) => ({
  addInvoiceDiscount: (data) => dispatch(addInvoiceDiscountStart(data)),
  deleteInvoiceDiscount: (data) => dispatch(deleteInvoiceDiscountStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(EditDiscount);
