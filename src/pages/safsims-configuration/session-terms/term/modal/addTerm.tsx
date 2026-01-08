import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { Fragment, useEffect } from 'react';
import { FIX_ANY } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const arr = [4, 5];

const order = [
  { label: '1', value: 1 },
  { label: '2', value: 2 },
  { label: '3', value: 3 },
  { label: '4', value: 4 },
  { label: '5', value: 5 },
  { label: '6', value: 6 },
  { label: '7', value: 7 },
];

interface IProps {
  open: boolean;
  close: () => void;
  form: any;
  createTerm: (data: any) => void;
  modal: boolean;
  loading: boolean;
  termData: FIX_ANY;
  edit: boolean;
  editTerm: (data: any) => void;
  allTerms: any[];
}

const AddTerm = ({
  open,
  close,
  form,
  createTerm,
  modal,
  loading,
  termData,
  edit,
  editTerm,
  allTerms,
}: IProps) => {
  let errors;
  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const onClose = () => {
    close();
    resetFields();
  };
  useEffect(() => {
    if (modal === false) {
      resetFields();
    }
  }, [modal, resetFields]);

  const handleCreateTerm = () => {
    validateFields((err, values) => {
      if (!err) {
        if (allTerms.find(({ name }) => name.toLowerCase() === values.name.toLowerCase())) {
          Notify(`A Term already exists with the name ${values.name}`, {
            status: 'error',
          });
        }
        if (edit) {
          termData.name = values.name;
          editTerm(termData);
        } else if (arr.includes(values.definition_order.value) === false) {
          return Notify('You can only pick number 4 and 5', {
            status: 'error',
          });
        } else {
          const data = {
            name: values.name,
            definition_order: Number(values.definition_order.value),
          };
          createTerm(data);
        }
      }
    });
  };
  const width = useBreakpointValue({ base: '90%', md: '30vw' });
  const padding = useBreakpointValue({ base: '20px', md: '40px' });
  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad={padding}>
          <Text size={Theme.H4}> {edit ? 'Edit Term' : 'Add Term'} </Text>

          <Box pad="60px 0 40px">
            <PrimaryInput
              label="Term name"
              placeholder="enter term name"
              desc="The name this term would be called"
              spaceBottom
              style={{ width: '100%' }}
              name="name"
              error={(errors = getFieldError('name') ? 'Term name is required' : null)}
              {...getFieldProps('name', {
                initialValue: termData.name || '',
                rules: [{ required: true }],
              })}
            />
            <Select
              label={<Text block>Term Order</Text>}
              placeholder="Select term order e.g 4, 5"
              disable={edit}
              options={order}
              spaceTop
              spaceBottom
              style={{ width: '100%' }}
              name="definition_order"
              desc="In what order would this term be active"
              error={(errors = getFieldError('definition_order') ? 'Term order is required' : null)}
              {...getFieldProps('definition_order', {
                initialValue:
                  [
                    {
                      label: termData.definition_order,
                      value: termData.definition_order,
                    },
                  ] || '',
                rules: [{ required: true }],
              })}
            />

            <Spacer space="30px" />
          </Box>
        </Box>
        <ModalFooter>
          {width === '90%' ? (
            <Box pad={padding} align="right">
              <Grid sm="1fr 1fr">
                <Button
                  pale
                  color={Theme.PrimaryGrey}
                  fontColor={Theme.PrimaryGrey}
                  spaceRight
                  onClick={onClose}
                  style={{ width: '100%' }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleCreateTerm()}
                  progress={loading}
                  style={{ width: '100%' }}
                >
                  {edit ? 'Save Changes' : 'Save'}
                </Button>
              </Grid>
            </Box>
          ) : (
            <Fragment>
              <Box pad={padding} align="right">
                <Button
                  pale
                  color={Theme.PrimaryGrey}
                  fontColor={Theme.PrimaryGrey}
                  spaceRight
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button onClick={() => handleCreateTerm()} progress={loading}>
                  {edit ? 'Save Changes' : 'Save'}
                </Button>
              </Box>
            </Fragment>
          )}
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(AddTerm);
