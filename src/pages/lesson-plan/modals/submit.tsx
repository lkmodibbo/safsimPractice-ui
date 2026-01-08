import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { StaffDto } from 'generated';
import { createForm } from 'rc-form';
import styled from 'styled-components';
import { nameOrder } from 'utils/utils';

interface IProps {
  open: boolean;
  close: () => void;
  importLessonPlan?: boolean;
  title: string;
  form: any;
  createAction: (id: StaffDto) => void;
  loading: boolean;
  reviewList: StaffDto[];
}

const ResponsiveModalBody = styled(ModalBody)`
  width: 80vw;
  max-width: 100%;
  @media (min-width: 768px) {
    width: 40vw;
  }
`;

const SubmitModal = ({ open, close, title, form, createAction, loading, reviewList }: IProps) => {
  const { getFieldError, getFieldProps, validateFields } = form;

  const onSubmit = () => {
    validateFields((error, values) => {
      if (!error) {
        createAction(values?.approval_id?.extra);
      }
    });
  };

  return (
    <>
      <Modal open={open} onClose={close}>
        <ResponsiveModalBody>
          <ModalClose onClick={close}> &times; </ModalClose>
          <Box round pad="28px" background="#fff">
            <Box margin="0 0 20px 0">
              <Text block size={Theme.H6}>
                {title}
              </Text>
              <Spacer space={30} />
              <Text color={Theme.PrimaryGrey} size={Theme.Paragraph}>
                Please select a staff to review the lesson plan.
              </Text>
              <Spacer space={5} />
              <Text color={Theme.PrimaryGrey} size="10px">
                If the staff member is not visible in the list, kindly enter the name to search for
                the staff.
              </Text>
            </Box>
            <Box pad="10px 0">
              <Select
                label="Reviewer"
                block
                placeholder="Select Reviewer"
                isSearchable
                isClearable
                options={reviewList?.map((item) => ({
                  label: nameOrder({ data: item }),
                  value: item.id,
                  extra: item,
                }))}
                error={getFieldError('approval_id') ? 'Reviewer is required' : null}
                {...getFieldProps('approval_id', {
                  initialValue: null,
                  rules: [{ required: true }],
                })}
              />
            </Box>
          </Box>
          <ModalFooter>
            <Box align="right" pad="28px">
              <Button
                spaceLeft
                spaceRight
                loading={loading}
                disabled={loading}
                onClick={() => onSubmit()}
              >
                Submit
              </Button>
              <Button
                pale
                spaceRight
                color={Theme.PrimaryFontColor}
                fontColor={Theme.PrimaryFontColor}
                onClick={close}
              >
                Cancel
              </Button>
            </Box>
          </ModalFooter>
        </ResponsiveModalBody>
      </Modal>
    </>
  );
};

export default createForm()(SubmitModal);
