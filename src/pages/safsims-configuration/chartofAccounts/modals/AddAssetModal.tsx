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
  RadioButton,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { AssetCategoryDto } from 'generated';
import { createForm } from 'rc-form';
import { Fragment, useEffect, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useAssetCategoryUpdate from '../hooks/useAssetCategoriesUpdate';
import useAssetCategoryCreate from '../hooks/useAssetCategoryCreate';

type ICreateAssetCategoryProps = {
  open: boolean;
  onClose: () => void;
  form;
  refetchCategories: () => void;
  editMode?: boolean;
  assetCategoryData?: AssetCategoryDto;
};

const AddAssetModal = (props: ICreateAssetCategoryProps): JSX.Element => {
  const { onClose, open, form, editMode, refetchCategories, assetCategoryData } = props;

  const [accounts, setAccounts] = useState<string[]>(['']);
  const [addAccounts, setAddAccounts] = useState(false);
  const [assetType, setAssetType] = useState<'CURRENT' | 'NON_CURRENT' | undefined>();

  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const { createAssetCategory, loading } = useAssetCategoryCreate();
  const { editAssetCategory, loading: editLoading } = useAssetCategoryUpdate();

  const onSuccess = () => {
    onClose();
    refetchCategories();
    resetFields();
    setAccounts([]);
    setAddAccounts(false);
  };

  useEffect(() => {
    if (editMode) {
      setAssetType(assetCategoryData?.asset_type);
    } else {
      setAssetType(undefined);
    }
    resetFields();
  }, [editMode, assetCategoryData, resetFields]);

  const handleAddAccount = () => {
    if (accounts.length > 0 && accounts[accounts.length - 1].trim() === '') {
      Notify('Please fill in the current account before adding another', { status: 'info' });
      return;
    }

    setAccounts([...accounts, '']);
  };

  const handleRemoveAccount = (index: number) => {
    const updatedAccounts = accounts.filter((_, i) => i !== index);
    setAccounts(updatedAccounts);
  };

  const handleAccountChange = (index: number, value: string) => {
    const updatedAccounts = [...accounts];
    updatedAccounts[index] = value;
    setAccounts(updatedAccounts);
  };

  const handleAddAssetCategory = () => {
    validateFields((err, values) => {
      if (!err) {
        if (!assetType) {
          return Notify('Please select an asset type', { status: 'info' });
        }

        if (editMode) {
          const data = {
            asset_type: assetType as 'CURRENT' | 'NON_CURRENT',
            name: values?.name,
            description: values?.description,
          };

          editAssetCategory(assetCategoryData?.id as string, data, onSuccess);
        } else {
          const filteredAccounts = accounts?.map((acc) => acc.trim()).filter((acc) => acc !== '');

          const data = {
            asset_type: assetType as 'CURRENT' | 'NON_CURRENT',
            name: values?.name,
            description: values?.description,
            bank_account_name: filteredAccounts,
          };

          createAssetCategory(data, onSuccess);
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
              {editMode ? 'Edit Asset Category' : 'Add Asset Category'}
            </Text>
          </Box>

          <Box>
            <Box pad="0 20px">
              <Box>
                <Text block bold>
                  Asset Type
                </Text>
                <RadioButton
                  onClick={() => setAssetType('CURRENT')}
                  checked={assetType === 'CURRENT' ? true : false}
                  spaceLeft="0px"
                  size="15px"
                  label="Current asset"
                  elevate="high"
                  name="asset_type"
                  style={{ padding: 0 }}
                />
                <RadioButton
                  onClick={() => setAssetType('NON_CURRENT')}
                  checked={assetType === 'NON_CURRENT' ? true : false}
                  size="15px"
                  label="Non-current asset"
                  elevate="high"
                  name="asset_type"
                />
              </Box>
              <Box pad="30px 0 20px ">
                <Input
                  type="text"
                  width="100%"
                  placeholder="Enter name"
                  label="Category Name"
                  required
                  error={getFieldError('name') ? 'Category name is required' : null}
                  {...getFieldProps('name', {
                    initialValue: editMode ? assetCategoryData?.name : '',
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
                    initialValue: editMode ? assetCategoryData?.description : '',
                    rules: [{ required: false }],
                  })}
                />
              </Box>
              {!editMode && (
                <Box>
                  <Checkbox
                    label="Add account"
                    size="15px"
                    style={{ padding: 0 }}
                    checked={addAccounts}
                    onChange={(e) => {
                      e.stopPropagation();
                      setAddAccounts(e.target.checked);
                    }}
                    elevate="high"
                  />
                </Box>
              )}
            </Box>
            {!editMode && addAccounts && (
              <Box
                style={{
                  borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                  borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                  margin: '10px 0 0',
                  padding: '20px',
                }}
              >
                <Text>Accounts</Text>
                {accounts.map((account, index) => (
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
                      width="100%"
                      spaceRight
                      placeholder="Enter account title"
                      value={account}
                      onChange={(e) => handleAccountChange(index, e.target.value)}
                    />
                    {accounts?.length > 1 && (
                      <Text
                        size="18px"
                        color={Theme.PrimaryGrey}
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleRemoveAccount(index)}
                      >
                        <i className="saf-trash" />
                      </Text>
                    )}
                  </Box>
                ))}
                <Box style={{ cursor: 'pointer' }} onClick={handleAddAccount}>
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
                  onClick={handleAddAssetCategory}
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

export default createForm()(AddAssetModal);
