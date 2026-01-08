import {
  Box,
  Button,
  Checkbox,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ExpenseCategoryDto } from 'generated';
import { createForm } from 'rc-form';
import { Fragment, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { useExpenseCategoryCreate, useExpenseCategoryUpdate } from '../hooks/useExpenseCategory';

type ICreateExpenseCategoryProps = {
  open: boolean;
  onClose: () => void;
  form;
  refetchCategories: () => void;
  editMode?: boolean;
  expenseCategoryData?: ExpenseCategoryDto;
};

const AddExpenseCategoryModal = (props: ICreateExpenseCategoryProps): JSX.Element => {
  const { onClose, open, form, editMode, refetchCategories, expenseCategoryData } = props;

  const [addSubheads, setAddSubheads] = useState(false);
  const [subheads, setSubheads] = useState([{ name: '', description: '' }]);

  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const { createExpenseCategory, loading } = useExpenseCategoryCreate();
  const { editExpenseCategory, loading: editLoading } = useExpenseCategoryUpdate();

  const onSuccess = () => {
    onClose();
    setSubheads([]);
    refetchCategories();
    resetFields();
    setAddSubheads(false);
  };

  const handleAddSubhead = () => {
    const last = subheads[subheads.length - 1];
    if (!last.name.trim()) {
      Notify('Please fill in the current subhead before adding another', { status: 'info' });
      return;
    }
    setSubheads([...subheads, { name: '', description: '' }]);
  };

  const handleRemoveSubhead = (index: number) => {
    const updated = [...subheads];
    updated.splice(index, 1);
    setSubheads(updated.length > 0 ? updated : [{ name: '', description: '' }]);
  };

  const handleChangeSubhead = (index: number, field: any, value: string) => {
    const updated = [...subheads];
    updated[index][field] = value;
    setSubheads(updated);
  };

  const handleAddExpenseCategory = () => {
    validateFields((err, values) => {
      if (!err) {
        if (editMode) {
          const data = {
            name: values?.name,
            description: values?.description,
          };

          editExpenseCategory(expenseCategoryData?.id as string, data, onSuccess);
        } else {
          const filteredSubheads = subheads.filter(
            (s) => s.name.trim() !== '' || s.description.trim() !== '',
          );

          const data = {
            name: values?.name,
            description: values?.description,
            subheads: filteredSubheads,
          };

          createExpenseCategory(data, onSuccess);
        }
      }
    });
  };

  const width = useBreakpointValue({ base: '90%', md: '35vw' });

  return (
    <Fragment>
      <Modal onClose={onClose} open={open}>
        <ModalBody width={width} style={{ backgroundColor: '#fff', borderRadius: '10px' }}>
          <ModalClose onClick={onClose}>&times;</ModalClose>
          <Box pad="40px 20px 20px">
            <Text block bold size="16px">
              {editMode ? 'Edit Expense Category' : 'Add Expense Category'}
            </Text>
          </Box>

          <Box>
            <Box pad="0 20px">
              <Box pad="30px 0 20px ">
                <Input
                  type="text"
                  width="100%"
                  placeholder="Enter name"
                  label="Category Name"
                  required
                  error={getFieldError('name') ? 'Category name is required' : null}
                  {...getFieldProps('name', {
                    initialValue: editMode ? expenseCategoryData?.name : '',
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box pad="20px 0 10px">
                <Input
                  type="text"
                  width="100%"
                  placeholder="Enter description"
                  label="Category Description"
                  {...getFieldProps('description', {
                    initialValue: editMode ? expenseCategoryData?.description : '',
                    rules: [{ required: false }],
                  })}
                />
              </Box>
              {!editMode && (
                <Box>
                  <Checkbox
                    label="Add subheads"
                    size="15px"
                    style={{ padding: 0 }}
                    checked={addSubheads}
                    onChange={(e) => {
                      e.stopPropagation();
                      setAddSubheads(e.target.checked);
                    }}
                    elevate="high"
                  />
                </Box>
              )}
            </Box>
            {!editMode && addSubheads && (
              <Box
                style={{
                  borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                  borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                  margin: '10px 0 0',
                  padding: '20px',
                }}
              >
                <Text>Subheads</Text>
                {subheads.map((subhead, index) => (
                  <Box
                    margin="20px 0"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Input
                      type="text"
                      width="40%"
                      spaceRight
                      placeholder="Enter name"
                      value={subhead.name}
                      onChange={(e) => handleChangeSubhead(index, 'name', e.target.value)}
                    />
                    <Input
                      type="text"
                      width="50%"
                      spaceRight
                      placeholder="Enter description"
                      value={subhead.description}
                      onChange={(e) => handleChangeSubhead(index, 'description', e.target.value)}
                    />
                    <Text
                      size="18px"
                      color={Theme.PrimaryGrey}
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleRemoveSubhead(index)}
                    >
                      <i className="saf-trash" />
                    </Text>
                  </Box>
                ))}
                <Box style={{ cursor: 'pointer' }} onClick={handleAddSubhead}>
                  <i className="saf-add" style={{ marginRight: '5px' }} />
                  <Text style={{ fontWeight: 500 }}>Add another</Text>
                </Box>
              </Box>
            )}
          </Box>

          <ModalFooter style={{ backgroundColor: '#fff' }}>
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
                <Button
                  onClick={handleAddExpenseCategory}
                  progress={loading || editLoading}
                  disabled={loading || editLoading}
                >
                  {editMode ? 'Edit category' : 'Submit'}
                </Button>
              </Box>
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>
    </Fragment>
  );
};

export default createForm()(AddExpenseCategoryModal);
