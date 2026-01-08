import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
} from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { PrimaryTextArea } from 'components/Input/PrimaryTextArea';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const CreatePayableItemModal = ({
  close,
  buttonLoading,
  open,
  startEdit,
  form,
  editPayableItem,
  createItem,
  payableItemData,
}) => {
  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  let errors;

  const onClose = () => {
    close();
    resetFields();
  };

  const { CheckIfFromOnboarding } = useOnboarding();

  const handleSubmit = () => {
    let data;
    validateFields((err, values) => {
      if (!err) {
        if (editPayableItem) {
          data = {
            ...payableItemData,
            name: values.name,
            description: values.description,
            // school_fees_item: schoolFeesItem,
          };
          startEdit(data);
          resetFields();
        } else {
          data = {
            name: values.name,
            description: values.description,
          };
          createItem(data);
          resetFields();
        }
      } else {
        Notify('Fill All Fields', { position: 'top-right' });
      }
    });
  };

  const [schoolFeesItem, setSchoolFeesItem] = useState(true);

  // useEffect(() => {
  //     if (editPayableItem) {
  //         setSchoolFeesItem(payableItemData.school_fees_item)
  //     }
  // }, [payableItemData])
  const width = useBreakpointValue({ base: '90%', md: '30vw' });
  return (
    <Modal open={open} onClose={onClose} center>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="10px 30px" error={errors}>
          {editPayableItem ? <h1>Edit Item</h1> : <h1>Add Item</h1>}
        </Box>
        <Box pad="10px 30px">
          <Box pad="22px 0">
            <PrimaryInput
              width="100%"
              placeholder="Enter item name"
              label="Item Name"
              error={(errors = getFieldError('name') ? 'Item name is required' : null)}
              {...getFieldProps('name', {
                initialValue: payableItemData.name || '',
                rules: [{ required: true }],
              })}
            />
          </Box>
          <Box pad="22px 0">
            <PrimaryTextArea
              width="100%"
              placeholder="Enter item description"
              label="Item Description"
              error={
                (errors = getFieldError('description') ? 'Item description is required' : null)
              }
              {...getFieldProps('description', {
                initialValue: payableItemData.description || '',
                rules: [{ required: false }],
              })}
            />
          </Box>
          {/* <Box pad="22px 0">
                        <RadioButton
                            label="Main Fees"
                            elevate="high"
                            name='school_fees_item'
                            checked={schoolFeesItem === true ? true : false}
                            onClick={() => setSchoolFeesItem(true)}
                        />

                        <RadioButton
                            label="Other Fees"
                            elevate="high"
                            name='school_fees_item'
                            checked={schoolFeesItem === false ? true : false}
                            onClick={() => setSchoolFeesItem(false)}
                        />
                    </Box> */}
        </Box>
        <ModalFooter>
          <Box pad="15px 30px" align="right">
            <Button
              pale
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              iconfontColor={Theme.PrimaryGrey}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button onClick={() => handleSubmit()} progress={buttonLoading}>
              Save
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(CreatePayableItemModal);
