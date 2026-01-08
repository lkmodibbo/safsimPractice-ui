import {
  Box,
  Button,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ExpenseCategoryDto, ExpenseCategorySubheadDto } from 'generated';
import { createForm } from 'rc-form';
import { Fragment } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { useExpenseSubheadCreate, useExpenseSubheadUpdate } from '../hooks/useExpenseSubheads';

type IAddSubheadProps = {
  open: boolean;
  close: () => void;
  form;
  refetchCategories: () => void;
  editMode?: boolean;
  expenseCategoryData?: ExpenseCategoryDto;
  subheadData?: ExpenseCategorySubheadDto;
};

const AddSubheadModal = (props: IAddSubheadProps): JSX.Element => {
  const { close, open, form, editMode, refetchCategories, expenseCategoryData, subheadData } =
    props;

  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const { addExpenseSubhead, loading } = useExpenseSubheadCreate();
  const { editExpenseSubhead, loading: editLoading } = useExpenseSubheadUpdate();

  const onSuccess = () => {
    refetchCategories();
    close();
    resetFields();
  };

  const handleAddExpenseSubhead = () => {
    validateFields((err, values) => {
      if (!err) {
        if (editMode) {
          const data = {
            name: values?.name,
            description: values?.description,
          };
          editExpenseSubhead(data, subheadData?.id as string, onSuccess);
        } else {
          const data = {
            name: values?.name,
            description: values?.description,
          };
          addExpenseSubhead(expenseCategoryData?.id as string, data, onSuccess);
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
              {editMode ? 'Edit Asset Account' : 'Add Expense Subhead'}
            </Text>
          </Box>

          <Box>
            <Box
              style={{
                padding: '0 20px 20px',
              }}
            >
              <Text block color={Theme.PrimaryGrey} style={{ marginBottom: '5px' }}>
                Category
              </Text>
              <Text bold>
                {expenseCategoryData?.category_id} - {expenseCategoryData?.name}
              </Text>
              <Box
                margin="20px 0"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <Input
                  type="text"
                  width="40%"
                  spaceRight
                  placeholder="Enter name"
                  required
                  error={getFieldError('name') ? 'Subhead name is required' : null}
                  {...getFieldProps('name', {
                    initialValue: editMode ? subheadData?.name : '',
                    rules: [{ required: true }],
                  })}
                />
                <Input
                  type="text"
                  width="50%"
                  spaceRight
                  placeholder="Enter description"
                  {...getFieldProps('description', {
                    initialValue: editMode ? subheadData?.description : '',
                    rules: [{ required: false }],
                  })}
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
                  onClick={handleAddExpenseSubhead}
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

export default createForm()(AddSubheadModal);
