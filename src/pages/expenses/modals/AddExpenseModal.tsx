import {
  Box,
  Button,
  Datepicker,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  RadioButton,
  Select,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import ReceiptSVG from 'assets/emptyReceipt.svg';
import { Uploader } from 'components/fileUploader/Uploader';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { Theme } from 'config/theme';
import useCurrency from 'general-hooks/useCurrency';
import moment from 'moment';
import { useAllAssetCategoriesGet } from 'pages/safsims-configuration/chartofAccounts/hooks/useAssetCategoriesGet';
import useMerchantsGet from 'pages/safsims-configuration/chartofAccounts/hooks/useMerchantsGet';
import { useAllExpenseItemsGet } from 'pages/safsims-configuration/expenseItems/hooks/useExpenseItems';
import { createForm } from 'rc-form';
import { Fragment, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useExpenseCreate from '../hooks/useExpenseCreate';

type ICreateExpenseProps = {
  open: boolean;
  onClose: () => void;
  form;
  refetchExpenses: () => void;
};

const AddExpenseModal = (props: ICreateExpenseProps): JSX.Element => {
  const { onClose, open, form, refetchExpenses } = props;

  const [paymentMethod, setPaymentMethod] = useState<
    'CARD' | 'CASH' | 'CHEQUE' | 'TRANSFER' | undefined
  >();

  const [selectedExpenseItem, setSelectedExpenseItem] = useState<SelectOptionType>();
  const [dateData, setDateData] = useState('');
  const [amount, setAmount] = useState(0);
  const [selectedFile, setSelectedFile] = useState<any>();

  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const { createExpense, loading } = useExpenseCreate();
  const { expenseItems } = useAllExpenseItemsGet();
  const { assetCategories } = useAllAssetCategoriesGet();
  const { merchants } = useMerchantsGet();

  const subheadOptions =
    expenseItems
      ?.find((item) => item.id === selectedExpenseItem?.value)
      ?.expense_category?.subheads?.map((sub) => ({
        label: sub.name,
        value: sub.id,
      })) ?? [];

  const bankAccountsList = assetCategories?.flatMap((category) =>
    category?.asset_bank_account_dtos?.map((account) => ({
      label: account?.name,
      value: account?.id,
    })),
  );

  const onSuccess = () => {
    onClose();
    refetchExpenses();
    resetFields();
    setSelectedFile(null);
  };

  const handleAmount = (e) => {
    e.target.value = Number(e.target.value.replace(/[^0-9]/gi, ''));
    setAmount(e.target.value);
  };

  const handleFileUpload = (file) => {
    const isLt2M = file.size / 1024 / 1024 < 2.5;
    if (!isLt2M) {
      Notify('File must be smaller than 2.5MB!', { status: 'error' });
      return;
    }
    setSelectedFile(file.file);
  };

  const removeFile = () => {
    setSelectedFile(null);
  };

  const handleAddExpense = () => {
    validateFields((err, values) => {
      if (!err) {
        if (!paymentMethod) {
          return Notify('Please select a payment method', { status: 'info' });
        }
        if (amount === 0) {
          return Notify('Please enter an amount', { status: 'info' });
        }

        const data = {
          expense_item_id: values?.expense_item?.value,
          expense_category_subhead_id: values?.subhead?.value,
          date: moment(dateData).toISOString(),
          amount: Number(values?.amount),
          tax_amount: Number(values?.tax_amount),
          merchant_id: values?.merchant?.value,
          payment_method: paymentMethod,
          bank_account_id: values?.account?.value,
          narration: values?.narration,
        };

        const payload = new FormData();

        if (selectedFile) {
          payload.append('receipt', selectedFile); // file
        }

        payload.append('request', new Blob([JSON.stringify(data)], { type: 'application/json' }));

        createExpense(payload, onSuccess);
      }
    });
  };

  const currency = useCurrency();

  const width = useBreakpointValue({ base: '90%', md: '45vw' });

  return (
    <Fragment>
      <Modal onClose={onClose} open={open}>
        <ModalBody width={width} style={{ backgroundColor: '#fff', borderRadius: '10px' }}>
          <ModalClose onClick={onClose}>&times;</ModalClose>
          <Box
            pad="40px 20px 20px"
            style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
          >
            <Text block bold size="16px">
              Add New Expense
            </Text>
          </Box>

          <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Grid default="55% 45%" margin="0 10px 0 0">
              <Box pad="0 20px">
                <Box margin="40px 0 20px">
                  <Select
                    label="Expense Item"
                    placeholder="Select item"
                    width="100%"
                    style={{ width: '100%' }}
                    options={expenseItems?.map((category) => ({
                      label: category?.name,
                      value: category?.id,
                    }))}
                    error={getFieldError('expense_item') ? 'Expense item is required' : null}
                    {...getFieldProps('expense_item', {
                      initialValue: [],
                      rules: [{ required: true }],
                      onChange: (value) => {
                        setSelectedExpenseItem(value);
                      },
                    })}
                  />
                </Box>
                <Box margin="40px 0 20px">
                  <Select
                    label="Subhead"
                    placeholder="Select subhead"
                    width="100%"
                    style={{ width: '100%' }}
                    options={subheadOptions}
                    error={getFieldError('subhead') ? 'Subhead is required' : null}
                    {...getFieldProps('subhead', {
                      initialValue: [],
                      rules: [{ required: true }],
                    })}
                  />
                </Box>
                <Box>
                  <Text bold>Date</Text>
                  <Box margin="5px 0 20px">
                    <Datepicker
                      block
                      onChange={(val) => setDateData(val)}
                      value={dateData}
                      style={{ width: '50%' }}
                    />
                  </Box>
                </Box>
                <Grid default="70% 30%">
                  <Box>
                    <Text bold block>
                      Amount
                    </Text>
                    <PrimaryInput
                      currency={currency ?? 'NGN'}
                      type="currency"
                      hideCurrencyLabel
                      value={amount}
                      error={getFieldError('amount') ? 'Amount is required' : null}
                      {...getFieldProps('amount', {
                        initialValue: 0,
                        onChange: (e) => handleAmount(e),
                        rules: [{ required: true }],
                      })}
                      style={{ width: '100%', marginTop: '5px' }}
                    />
                  </Box>
                  <Box>
                    <Text bold block>
                      Tax (optional)
                    </Text>
                    <PrimaryInput
                      currency={currency ?? 'NGN'}
                      type="currency"
                      hideCurrencyLabel
                      value={amount}
                      {...getFieldProps('tax_amount', {
                        initialValue: 0,
                        onChange: (e) => handleAmount(e),
                        rules: [{ required: false }],
                      })}
                      style={{ marginTop: '5px' }}
                    />
                  </Box>
                </Grid>
                <Box margin="40px 0 20px">
                  <Select
                    label="Merchant"
                    placeholder="Select merchant"
                    width="100%"
                    style={{ width: '100%' }}
                    options={merchants?.map((merchant) => ({
                      label: merchant?.name,
                      value: merchant?.id,
                    }))}
                    error={getFieldError('merchant') ? 'Merchant is required' : null}
                    {...getFieldProps('merchant', {
                      initialValue: [],
                      rules: [{ required: true }],
                      onChange: (value) => {
                        setSelectedExpenseItem(value);
                      },
                    })}
                  />
                </Box>
                <Box>
                  <Text block bold>
                    Payment Method
                  </Text>
                  <RadioButton
                    onClick={() => setPaymentMethod('CARD')}
                    checked={paymentMethod === 'CARD' ? true : false}
                    spaceLeft="0px"
                    size="15px"
                    label="Card"
                    elevate="high"
                    name="payment_method"
                    style={{ padding: 0 }}
                  />
                  <RadioButton
                    onClick={() => setPaymentMethod('CASH')}
                    checked={paymentMethod === 'CASH' ? true : false}
                    size="15px"
                    label="Cash"
                    elevate="high"
                    name="payment_method"
                  />
                  <RadioButton
                    onClick={() => setPaymentMethod('CHEQUE')}
                    checked={paymentMethod === 'CHEQUE' ? true : false}
                    size="15px"
                    label="Cheque"
                    elevate="high"
                    name="payment_method"
                  />
                  <RadioButton
                    onClick={() => setPaymentMethod('TRANSFER')}
                    checked={paymentMethod === 'TRANSFER' ? true : false}
                    size="15px"
                    label="Transfer"
                    elevate="high"
                    name="payment_method"
                  />
                </Box>
                <Box margin="30px 0 20px">
                  <Select
                    label="Bank/Cash Account"
                    placeholder="Select bank"
                    width="100%"
                    style={{ width: '100%' }}
                    options={bankAccountsList}
                    error={getFieldError('account') ? 'Account is required' : null}
                    {...getFieldProps('account', {
                      initialValue: [],
                      rules: [{ required: true }],
                    })}
                  />
                </Box>
                <Box pad="20px 0 20px ">
                  <Input
                    type="text"
                    width="100%"
                    placeholder="Enter narration"
                    label="Narration"
                    error={getFieldError('narration') ? 'Narration is required' : null}
                    {...getFieldProps('narration', {
                      initialValue: '',
                      rules: [{ required: true }],
                    })}
                  />
                </Box>
              </Box>
              <Box
                style={{
                  backgroundColor: Theme.PrimaryBackground,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Uploader
                  height="80px"
                  callBack={handleFileUpload}
                  types={['image/png', 'image/jpeg', 'application/pdf']}
                  customBody={
                    <Box
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <img src={ReceiptSVG} alt="delete svg" />
                      <Box margin="10px 0 0" style={{ cursor: 'pointer' }}>
                        <Text>Add your receipt for more transparency</Text>
                      </Box>
                      <Box margin="30px 0" style={{ cursor: 'pointer' }}>
                        <Text color={Theme.PrimaryColor}>Upload receipt</Text>
                      </Box>
                    </Box>
                  }
                />
                {selectedFile && (
                  <Box pad="10px 0">
                    <Tag color={Theme.PrimaryGrey}>
                      <i
                        className="saf-document-text-1"
                        style={{ cursor: 'pointer', margin: '0 5px 0 0' }}
                      />
                      {selectedFile?.name}
                      <i
                        className="saf-trash"
                        style={{ cursor: 'pointer', margin: '0 0 0 5px' }}
                        onClick={() => removeFile()}
                      />{' '}
                    </Tag>
                  </Box>
                )}
              </Box>
            </Grid>
          </Box>

          <ModalFooter
            style={{
              backgroundColor: '#fff',
              borderRadius: '10px',
            }}
          >
            <Box
              pad="20px"
              align="right"
              style={{ display: 'flex', justifyContent: 'space-between' }}
            >
              <Box>
                <Button
                  onClick={onClose}
                  color={Theme.PrimaryBackground}
                  fontColor={Theme.PrimaryGrey}
                  spaceRight
                >
                  Cancel
                </Button>
              </Box>
              <Box>
                <Button onClick={handleAddExpense} progress={loading} disabled={loading}>
                  Submit
                </Button>
              </Box>
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>
    </Fragment>
  );
};

export default createForm()(AddExpenseModal);
