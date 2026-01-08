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
import { nameOrder } from 'utils/utils';
import { useLessonPlanPut } from '../hooks/useLessonPlan.service';

interface IProps {
  open: boolean;
  close: () => void;
  form: any;
  reviewList: StaffDto[];
  lessonPlanId: string;
}

const ChangeReviwerModal = ({ open, close, form, reviewList, lessonPlanId }: IProps) => {
  const { getFieldError, getFieldProps, validateFields } = form;
  const { loadingEdit, editLessonPlanReviwer } = useLessonPlanPut();

  const onSubmit = () => {
    validateFields(async (error, values) => {
      if (!error) {
        const payload = {
          newReviewerId: values?.approval_id?.value,
          id: lessonPlanId,
        };
        const { success } = await editLessonPlanReviwer(payload);
        if (success) {
          // callback?();
          close();
        }
      }
    });
  };

  return (
    <>
      <Modal open={open} onClose={close}>
        <ModalBody width="40vw">
          <ModalClose onClick={close}> &times; </ModalClose>
          <Box round pad="28px" background="#fff">
            <Box margin="0 0 20px 0">
              <Text block size={Theme.H6}>
                Change Reviwer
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
                loading={loadingEdit}
                disabled={loadingEdit}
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
        </ModalBody>
      </Modal>
    </>
  );
};

export default createForm()(ChangeReviwerModal);
