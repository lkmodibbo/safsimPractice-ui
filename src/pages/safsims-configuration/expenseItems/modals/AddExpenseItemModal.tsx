import {
  Box,
  Button,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  RadioButton,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ExpenseItemDto } from 'generated';
import { useAllExpenseCategoriesGet } from 'pages/safsims-configuration/chartofAccounts/hooks/useExpenseCategory';
import { createForm } from 'rc-form';
import { Fragment, useEffect, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { useExpenseItemCreate, useExpenseItemUpdate } from '../hooks/useExpenseItems';

type ICreateExpenseItemProps = {
  open: boolean;
  close: () => void;
  form;
  refetchExpenseItems: () => void;
  editMode?: boolean;
  expenseItemData?: ExpenseItemDto;
};

const AddExpenseItemModal = (props: ICreateExpenseItemProps): JSX.Element => {
  const { close, open, form, editMode, refetchExpenseItems, expenseItemData } = props;

  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE' | undefined>();

  const { createExpenseItem, loading } = useExpenseItemCreate();
  const { editExpenseItem, loading: editLoading } = useExpenseItemUpdate();
  const { expenseCategories } = useAllExpenseCategoriesGet();

  useEffect(() => {
    if (editMode) {
      setStatus(expenseItemData?.status);
    } else {
      setStatus(undefined);
    }
    resetFields();
  }, [editMode, expenseItemData, resetFields]);

  const onSuccess = () => {
    close();
    refetchExpenseItems();
    resetFields();
  };

  const handleAddExpenseItem = () => {
    validateFields((err, values) => {
      if (!err) {
        if (!status) {
          return Notify('Please select status', { status: 'info' });
        }

        if (editMode) {
          const data = {
            name: values?.name,
            description: values?.description,
            status: status as 'ACTIVE' | 'INACTIVE',
          };

          editExpenseItem(expenseItemData?.id as string, data, onSuccess);
        } else {
          const data = {
            name: values?.name,
            description: values?.description,
            expense_category_id: values?.expense_category?.value,
            status: status as 'ACTIVE' | 'INACTIVE',
          };

          createExpenseItem(data, onSuccess);
        }
      }
    });
  };

  const width = useBreakpointValue({ base: '90%', md: '35vw' });

  return (
    <Fragment>
      <Modal onClose={close} open={open}>
        <ModalBody width={width} style={{ backgroundColor: '#fff', borderRadius: '10px' }}>
          <ModalClose onClick={close}>&times;</ModalClose>
          <Box pad="40px 20px 20px">
            <Text block bold size="16px">
              {editMode ? 'Edit Expense Item' : 'Add Expense Item'}
            </Text>
          </Box>

          <Box>
            <Box
              style={{
                padding: '0 20px',
              }}
            >
              <Box margin="20px 0">
                <Box margin="40px 0">
                  <Input
                    type="text"
                    width="100%"
                    spaceRight
                    placeholder="Enter name"
                    label="Item Name"
                    required
                    error={getFieldError('name') ? 'Expense item name is required' : null}
                    {...getFieldProps('name', {
                      initialValue: editMode ? expenseItemData?.name : '',
                      rules: [{ required: true }],
                    })}
                  />
                </Box>
                <Box margin="20px 0">
                  <Input
                    type="text"
                    width="100%"
                    spaceRight
                    placeholder="Enter description"
                    label="Item Description"
                    {...getFieldProps('description', {
                      initialValue: editMode ? expenseItemData?.description : '',
                      rules: [{ required: false }],
                    })}
                  />
                </Box>
                <Box margin="40px 0 20px">
                  <Select
                    label="Category"
                    placeholder="Select subhead"
                    width="100%"
                    style={{ width: '100%' }}
                    disable={editMode ? true : false}
                    options={expenseCategories?.map((category) => ({
                      label: category?.name,
                      value: category?.id,
                    }))}
                    required
                    error={
                      getFieldError('expense_category') ? 'Expense category is required' : null
                    }
                    {...getFieldProps('expense_category', {
                      initialValue: editMode
                        ? {
                            label: expenseItemData?.expense_category?.name,
                            value: expenseItemData?.expense_category?.id,
                          }
                        : [],
                      rules: [{ required: true }],
                    })}
                  />
                </Box>
                <Text bold block>
                  Status
                </Text>
                <RadioButton
                  onClick={() => setStatus('ACTIVE')}
                  checked={status === 'ACTIVE' ? true : false}
                  label="Active"
                  elevate="high"
                  name="status"
                  size="15px"
                  style={{ padding: 0 }}
                  block
                />
                <RadioButton
                  onClick={() => setStatus('INACTIVE')}
                  checked={status === 'INACTIVE' ? true : false}
                  label="Inactive"
                  elevate="high"
                  name="status"
                  size="15px"
                  style={{ padding: 0 }}
                />
              </Box>
            </Box>
          </Box>

          <ModalFooter style={{ backgroundColor: '#fff' }}>
            <Box
              pad="20px"
              align="right"
              style={{ display: 'flex', justifyContent: 'space-between' }}
            >
              <Box>
                <Button
                  onClick={close}
                  color={Theme.PrimaryBackground}
                  fontColor={Theme.PrimaryGrey}
                  spaceRight
                >
                  Cancel
                </Button>
              </Box>
              <Box>
                <Button
                  onClick={handleAddExpenseItem}
                  progress={loading || editLoading}
                  disabled={loading || editLoading}
                >
                  {editMode ? 'Save changes' : 'Submit'}
                </Button>
              </Box>
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>
    </Fragment>
  );
};

export default createForm()(AddExpenseItemModal);
