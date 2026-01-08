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
import { AssetBankAccountDto, AssetCategoryDto } from 'generated';
import { createForm } from 'rc-form';
import { Fragment } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { useAssetAccountCreate, useAssetAccountUpdate } from '../hooks/useAssetAccount';

type IAddAccountProps = {
  open: boolean;
  close: () => void;
  form;
  refetchCategories: () => void;
  editMode?: boolean;
  assetCategoryData?: AssetCategoryDto;
  accountData?: AssetBankAccountDto;
};

const AddAccountModal = (props: IAddAccountProps): JSX.Element => {
  const { close, open, form, editMode, refetchCategories, assetCategoryData, accountData } = props;

  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const { addAssetAccount, loading } = useAssetAccountCreate();
  const { editAssetAccount, loading: editLoading } = useAssetAccountUpdate();

  const onSuccess = () => {
    refetchCategories();
    close();
    resetFields();
  };

  const handleAddAssetAccount = () => {
    validateFields((err, values) => {
      if (!err) {
        if (editMode) {
          const data = {
            name: values?.name,
          };
          editAssetAccount(accountData?.id as string, data, onSuccess);
        } else {
          const data = {
            name: values?.name,
          };

          addAssetAccount(assetCategoryData?.id as string, data, onSuccess);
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
              {editMode ? 'Edit Asset Account' : 'Add Asset Account'}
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
                {assetCategoryData?.asset_number} - {assetCategoryData?.name}
              </Text>
              <Box
                margin="20px 0"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <Input
                  type="text"
                  width="100%"
                  spaceRight
                  placeholder="Enter account title"
                  required
                  error={getFieldError('name') ? 'Account name is required' : null}
                  {...getFieldProps('name', {
                    initialValue: editMode ? accountData?.name : '',
                    rules: [{ required: true }],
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
                  onClick={handleAddAssetAccount}
                  progress={loading || editLoading}
                  disabled={loading || editLoading}
                >
                  {editMode ? 'Edit asset' : 'Submit'}
                </Button>
              </Box>
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>
    </Fragment>
  );
};

export default createForm()(AddAccountModal);
