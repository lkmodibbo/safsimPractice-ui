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
  RadioButton,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useCallback, useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { addInvoiceDiscountStart, fetchInvoiceDiscountStart } from 'redux/invoice/actions';
import { selectButtonLoading, selectInvoiceDiscount } from 'redux/invoice/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { FIX_ANY } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { returnUpdatedList } from 'utils/utils';
import DiscountItem from './discountItem';

const CustomInput = styled(Input)`
  border: none;
  background: transparent;
  outline: none;
  /* .flexi-input {
    
} */
`;

const Div = styled.div`
  height: ${(props) => (props.discountType === 'all_items' ? '60vh' : '60vh')};
  overflow: scroll;
`;

type DiscountModalProps = {
  open: boolean;
  close(): void;
  loading: boolean;
  invoiceDiscount: FIX_ANY;
  student_id: string;
  session_id: string;
  term_id: string;
  isTermly: boolean;
  month?: string;
  year?: number;
  addInvoiceDiscount: (data: FIX_ANY) => void;
  callback(): void;
  fetchInvoiceDiscount: (data: FIX_ANY) => void;
};

const MangeDiscountModal = ({
  open,
  close,
  loading,
  invoiceDiscount,
  student_id,
  session_id,
  term_id,
  isTermly,
  month,
  year,
  addInvoiceDiscount,
  callback,
  fetchInvoiceDiscount,
}: DiscountModalProps) => {
  useEffect(() => {
    const data = {
      'session-id': session_id,
      student_id,
    };
    if (isTermly) {
      data['term-id'] = term_id;
    } else {
      data['month'] = month;
      data['year'] = year;
    }
    if (open && session_id && student_id && (term_id || (month && year))) {
      fetchInvoiceDiscount(data);
    }
  }, [open, fetchInvoiceDiscount, session_id, student_id, term_id, isTermly, month, year]);

  const [discountType, setDiscountType] = useState('all_items');
  const [discountOption, setDiscountOption] = useState('fixed');
  const [amount, setAmount] = useState(0);
  const [comments, setComments] = useState('');
  const [discountItemsList, setDiscountItemsList] = useState(invoiceDiscount);

  useEffect(() => {
    setDiscountItemsList(invoiceDiscount);
  }, [invoiceDiscount]);

  useEffect(() => {
    if (discountOption === 'percentage' && parseInt(`${amount}`) > 100) {
      setAmount(100);
    }
  }, [amount, discountOption]);

  const reset = () => {
    setAmount(0);
    setComments('');
    setDiscountOption('fixed');
    setDiscountItemsList(invoiceDiscount);
  };

  const itemsToDisplay = invoiceDiscount;

  const handleDiscountItem = useCallback(
    (data) => {
      const newList = returnUpdatedList(data, discountItemsList, 'payable_item_id');
      setDiscountItemsList(newList);
    },
    [discountItemsList],
  );

  const applyToAll = () => {
    const newList = discountItemsList.map((x) => ({
      ...x,
      discount_type: discountOption.toUpperCase(),
      amount: discountOption === 'fixed' ? amount : '0',
      percentage: discountOption === 'percentage' ? amount : '0',
      comments,
    }));
    setDiscountItemsList([...newList]);
  };

  const startDiscount = () => {
    let create_discount_item_requests: any[] = [];
    if (discountType === 'all_items') {
      invoiceDiscount.map((item) => {
        create_discount_item_requests.push({
          ...item,
          discount_type: discountOption.toUpperCase(),
          amount: discountOption === 'fixed' ? amount : '0',
          percentage: discountOption === 'percentage' ? amount : '0',
          comments,
        });
      });
    } else {
      create_discount_item_requests = discountItemsList;
    }

    const data = {
      student_id,
      session_id,
      create_discount_item_requests,
      callback: () => {
        callback();
        reset();
      },
    };

    if (isTermly) {
      data['term_id'] = term_id;
    } else {
      data['month'] = month;
      data['year'] = year;
    }
    addInvoiceDiscount(data);
  };

  const width = useBreakpointValue({ base: '100%', md: '80vw' });

  const onClose = () => {
    reset();
    close();
  };

  const lowestInvoiceItemPrice: number = discountItemsList?.sort(
    (a, b) => a?.invoice_item_total_amount - b?.invoice_item_total_amount,
  )[0]?.invoice_item_total_amount;

  const checkDiscount = (e) => {
    e?.stopPropagation();
    const value = e?.target?.value;

    if (Number(value) > lowestInvoiceItemPrice && discountOption !== 'percentage') {
      Notify(`Discount amount cannot be more than ${lowestInvoiceItemPrice}`, {
        status: 'warning',
      });
      return;
    } else {
      // Allow empty input
      if (value === '') {
        setAmount(value);
      }
      // Regex: only digits, optional decimal, max 2 decimal places.
      const currencyRegex = /^\d+(\.\d{0,2})?$/;
      if (currencyRegex.test(value)) {
        setAmount(value);
      }
    }
  };

  return (
    <Modal open={open} onClose={onClose} center>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="10px 30px">
          <h1>Manage Discount</h1>
        </Box>
        <Box
          pad="30px"
          style={{ borderTop: '1px solid #D8D8E3', borderBottom: '1px solid #D8D8E3' }}
        >
          <Grid default="40% 43% 16%">
            <Box display="flex">
              <Box margin="0 40px 0 0">
                <Text block bold uppercase size="0.9em">
                  Discount Type
                </Text>
                <RadioButton
                  onClick={() => setDiscountType('all_items')}
                  checked={discountType === 'all_items' ? true : false}
                  label="All Items"
                  elevate="high"
                  name="discount_type"
                />
                <RadioButton
                  onClick={() => setDiscountType('single_item')}
                  checked={discountType === 'single_item' ? true : false}
                  label="Single Item"
                  elevate="high"
                  name="discount_type"
                />
              </Box>
              {discountType === 'all_items' && (
                <Box>
                  <Text block bold uppercase size="0.9em">
                    Discount Options
                  </Text>
                  <RadioButton
                    onClick={() => setDiscountOption('percentage')}
                    checked={discountOption === 'percentage' ? true : false}
                    label="Percentage"
                    elevate="high"
                    name="discountOption"
                  />
                  <RadioButton
                    onClick={() => setDiscountOption('fixed')}
                    checked={discountOption === 'fixed' ? true : false}
                    label="Fixed"
                    elevate="high"
                    name="discountOption"
                  />
                </Box>
              )}
            </Box>
            {discountType === 'all_items' && (
              <>
                <Box display="flex" margin="0 20px 0 0">
                  <Box margin="20px 20px 0 0" width="50%">
                    <Input
                      label={discountOption === 'fixed' ? 'Amount' : 'Percentage %'}
                      placeholder="Enter amount"
                      type="number"
                      // onKeyUp={(e) => onlyNumbers(e)}
                      value={amount}
                      onChange={(e) => checkDiscount(e)}
                      style={{ width: '100%' }}
                    />
                  </Box>
                  <Box margin="20px 0 0 0" width="50%">
                    <Input
                      label="Comment"
                      placeholder="Enter comment"
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                      style={{ width: '100%' }}
                    />
                  </Box>
                </Box>
                <Box align="right">
                  <Box margin="20px 0 0 0">
                    <Button spaceRight pale color={Theme.PrimaryColor} onClick={applyToAll}>
                      {' '}
                      Preview
                    </Button>
                    <Button
                      spaceRight
                      pale
                      color={Theme.PrimaryGrey}
                      onClick={reset}
                      fontColor={Theme.PrimaryGrey}
                    >
                      {' '}
                      Reset
                    </Button>
                  </Box>
                </Box>
              </>
            )}
          </Grid>
        </Box>
        <Div discountType={discountType}>
          <Box pad="30px">
            <Table naked hasShadow striped cellPad="12px 15px">
              <table>
                <thead>
                  <tr>
                    <th>Item Name</th>
                    <th>Item Type</th>
                    <th>Item Amount</th>
                    <th>Discount Type</th>
                    <th>Discount Amount</th>
                    <th>Comment</th>
                  </tr>
                </thead>
                <tbody>
                  {discountItemsList?.length &&
                    discountItemsList?.map((item, index) => (
                      <DiscountItem
                        editMode={discountType}
                        handleItem={handleDiscountItem}
                        key={index}
                        item={item}
                      />
                    ))}
                </tbody>
              </table>
            </Table>
          </Box>
        </Div>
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
            <Button width="120" onClick={startDiscount} progress={loading}>
              Save
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

const mapStateToProps = createStructuredSelector({
  invoiceDiscount: selectInvoiceDiscount,
  loading: selectButtonLoading,
});

const mapDispatchToProps = (dispatch) => ({
  fetchInvoiceDiscount: (data) => dispatch(fetchInvoiceDiscountStart(data)),
  addInvoiceDiscount: (data) => dispatch(addInvoiceDiscountStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(MangeDiscountModal);
