/* eslint-disable */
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
import { createForm } from 'rc-form';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const AddCollectibles = ({
  open,
  close,
  form,
  payableItemData,
  startEdit,
  createItem,
  buttonLoading,
}) => {
  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const onClose = () => {
    close();
    resetFields();
  };

  const handleSubmit = () => {
    let data;
    validateFields((err, values) => {
      if (!err) {
        if (payableItemData) {
          data = {
            ...payableItemData,
            name: values.name,
          };
          startEdit(data);
        } else {
          data = {
            name: values.name,
            collectible: true,
          };
          createItem(data);
        }
      }
    });
  };

  let errors;
  const width = useBreakpointValue({ base: '90%', md: '30vw' });
  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px">
          <Box>
            <Text size={Theme.H6}>
              {payableItemData ? 'Edit Collectibles' : 'Add Collectibles'}
            </Text>
          </Box>
          <Box pad="50px 0">
            <Input
              type="text"
              placeholder="Search collectibles"
              width="100%"
              label={<Text> Collectible Name </Text>}
              error={(errors = getFieldError('name') ? 'Item name is required' : null)}
              {...getFieldProps('name', {
                initialValue: payableItemData?.name || '',
                rules: [{ required: true }],
              })}
            />
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              spaceRight
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
              onClick={onClose}
            >
              <Text>Cancel</Text>
            </Button>
            <Button
              color={Theme.PrimaryColor}
              onClick={() => handleSubmit()}
              progress={buttonLoading}
            >
              <Text>Save collectibles</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(AddCollectibles);
