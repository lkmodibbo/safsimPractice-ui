import {
  Box,
  Button,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  RadioButton,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { Fragment, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

type ICreateUserProps = {
  open: boolean;
  close: () => void;
  form;
  refetchUsers?: () => void;
  editMode?: boolean;
  //   userData?: UserResponse;
};

const EditSubheadModal = (props: ICreateUserProps): JSX.Element => {
  const { close, open, form, editMode } = props;

  const [addAccounts, setAddAccounts] = useState(false);

  const { getFieldProps, getFieldError, validateFields } = form;

  //   const { createUser, loading } = useUserCreate();
  //   const { editUser, loading: editLoading } = useUserUpdate();
  //   const { roles } = useRolesGet();

  const onSuccess = () => {
    close();
  };

  //   const handleCreateUser = () => {
  //     validateFields((err, values) => {
  //       if (!err) {
  //         if (!phone) {
  //           return Notify('Please enter a valid phone number', { status: 'info' });
  //         }

  //         if (editMode) {
  //           const data = {
  //             id: userData?.id as string,
  //             firstName: values?.first_name,
  //             surname: values?.surname,
  //             email: values?.email,
  //             phone: phone,
  //             roleId: values?.role?.value,
  //           };

  //           editUser(data, onSuccess);
  //         } else {
  //           const data = {
  //             firstName: values?.first_name,
  //             surname: values?.surname,
  //             email: values?.email,
  //             phone: phone,
  //             roleId: values?.role?.value,
  //           };

  //           createUser(data, onSuccess);
  //         }
  //       }
  //     });
  //   };

  const width = useBreakpointValue({ base: '90%', md: '35vw' });

  return (
    <Fragment>
      <Modal onClose={close} open={open}>
        <ModalBody width={width} style={{ backgroundColor: '#fff', borderRadius: '10px' }}>
          <ModalClose onClick={close}>&times;</ModalClose>
          <Box pad="40px 20px 20px">
            <Text block bold size="16px">
              {editMode ? 'Edit Asset Account' : 'Edit Expense Subhead'}
            </Text>
          </Box>

          <Box>
            <Box
              style={{
                padding: '0 20px',
              }}
            >
              <Text block color={Theme.PrimaryGrey} style={{ marginBottom: '5px' }}>
                Category
              </Text>
              <Text bold>5200 - Administrative</Text>
              <Box
                margin="20px 0"
                // style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <Box margin="40px 0">
                  <Input
                    type="text"
                    width="100%"
                    spaceRight
                    placeholder="Enter name"
                    label="Name"
                    //   required
                    error={getFieldError('surname') ? 'Surname is required' : null}
                    {...getFieldProps('surname', {
                      // initialValue: editMode ? userData?.last_name : '',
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
                    label="Description"
                    //   required
                    error={getFieldError('surname') ? 'Surname is required' : null}
                    {...getFieldProps('surname', {
                      // initialValue: editMode ? userData?.last_name : '',
                      rules: [{ required: true }],
                    })}
                  />
                </Box>
                <Text bold block>
                  Status
                </Text>
                <RadioButton
                  //   onClick={() => setDiscountType('all_items')}
                  //   checked={discountType === 'all_items' ? true : false}
                  label="Active"
                  elevate="high"
                  name="discount_type"
                  size="15px"
                  style={{ padding: 0 }}
                  block
                />
                <RadioButton
                  //   onClick={() => setDiscountType('single_item')}
                  //   checked={discountType === 'single_item' ? true : false}
                  label="Inactive"
                  elevate="high"
                  name="discount_type"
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
                  //   pale
                  onClick={close}
                  color={Theme.PrimaryBackground}
                  fontColor={Theme.PrimaryGrey}
                  spaceRight
                >
                  {' '}
                  Cancel
                </Button>
              </Box>
              <Box>
                <Button
                // onClick={handleCreateUser}
                // progress={loading || editLoading}
                // disabled={loading || editLoading}
                >
                  {editMode ? 'Edit asset' : 'Save changes'}
                </Button>
              </Box>
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>
    </Fragment>
  );
};

export default createForm()(EditSubheadModal);
