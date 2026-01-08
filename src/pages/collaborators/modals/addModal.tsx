import {
  Box,
  Button,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { FlexiColor } from 'components/colorpicker';
import { Theme } from 'config/theme';
import { CreateSubCollaboratorRequest, SubCollaboratorDto } from 'generated';
import { useAllStaffGet } from 'pages/lesson-plan/hooks/useLessonPlan.service';
import { createForm } from 'rc-form';
import { useEffect, useMemo, useState } from 'react';
import { nameOrder } from 'utils/utils';
import { useSubCollaborator } from '../hooks/useCollaborator';

type AddModalPropsI = {
  open: boolean;
  close: () => any;
  collaborator: { id: string; title: string };
  form: any;
  callBack: () => any;
  editData: SubCollaboratorDto;
};

const AddModal = ({ open, close, collaborator, form, callBack, editData }: AddModalPropsI) => {
  const { getFieldError, getFieldProps, validateFields, resetFields } = form;
  const isEditMode = editData?.id ? true : false;

  const [color, setColor] = useState<string>(editData?.color ?? Theme.PrimaryBorderColor);
  useEffect(() => {
    if (editData?.id && editData?.color) {
      setColor(editData?.color);
    }
  }, [editData]);

  const { saveSubCollaboratorPost, editSubCollaboratorPost, loadingSave } = useSubCollaborator();

  const colors = [
    '#383A3F',
    '#0066F5',
    '#2CDA9D',
    '#D81E5B',
    '#EF7E23',
    '#F2C02E',
    '#5D4C46',
    '#6600CC',
    '#FF85CB',
    '#6F3662',
    '#FF1493',
    '#2F7F9E',
    Theme.PrimaryBorderColor,
  ];

  const { setSearchText, staffContent, loadingStaff } = useAllStaffGet({
    paginated: false,
  });

  const staffOptions = useMemo(
    () =>
      staffContent?.map((item) => ({
        value: item?.id,
        label: nameOrder({ data: item }),
        extra: item,
      })),
    [staffContent],
  );

  const onSubmit = () => {
    validateFields(async (error, values) => {
      if (!error) {
        const payload = {
          main_teacher_id: values?.mainTeacher?.value,
          assistant_teacher_one_id: values?.assistantTeacher?.value ?? '',
          assistant_teacher_two_id: values?.subAssistantTeacher?.value ?? '',
          collaborator_id: collaborator?.id,
          color: color,
          title: values?.title ? values?.title?.trim() : '',
        } as CreateSubCollaboratorRequest;

        if (isEditMode) {
          const { success } = await editSubCollaboratorPost({ id: editData?.id, ...payload });
          if (success) {
            resetFields();
            setColor(Theme.PrimaryBorderColor);
            callBack();
          }
        } else {
          const { success } = await saveSubCollaboratorPost(payload);
          if (success) {
            resetFields();
            setColor(Theme.PrimaryBorderColor);
            callBack();
          }
        }
      }
    });
  };

  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="40%">
        <ModalClose onClick={close}> &times; </ModalClose>
        <Box>
          <Box pad="30px">
            <Text size={Theme.H6} style={{ fontWeight: '600' }}>
              {' '}
              {isEditMode ? `Edit` : `Add`} {collaborator?.title}{' '}
            </Text>
          </Box>
          <Box pad="30px">
            <Input
              spaceBottom
              placeholder={`Enter ${collaborator?.title} Title...`}
              label={`${collaborator?.title} Title`}
              width="100%"
              error={getFieldError('title') ? 'Main Teacher is required' : null}
              {...getFieldProps('title', {
                initialValue: isEditMode ? editData?.title : null,
                rules: [{ required: true }],
              })}
            />
            <Grid default="1fr 1fr" tablet="repeat(1, 1fr)" sm="repeat(1, 1fr)" gap="30px">
              <Select
                spaceTop
                placeholder={`Search by name...`}
                label={`Main master`}
                width="100%"
                options={staffOptions}
                isLoading={loadingStaff}
                error={getFieldError('mainTeacher') ? 'Main Teacher is required' : null}
                {...getFieldProps('mainTeacher', {
                  initialValue: isEditMode
                    ? {
                        value: editData?.main_teacher?.id,
                        label: editData?.main_teacher?.full_name,
                      }
                    : null,
                  rules: [{ required: true }],
                })}
              />
              <Select
                spaceTop
                placeholder={`Search by name...`}
                label={`Assistant master 1`}
                width="100%"
                options={staffOptions}
                isLoading={loadingStaff}
                onClick={() => setSearchText('')}
                error={getFieldError('assistantTeacher') ? 'Assistant Teacher is required' : null}
                {...getFieldProps('assistantTeacher', {
                  initialValue: isEditMode
                    ? {
                        value: editData?.assistant_teacher_one?.id,
                        label: editData?.assistant_teacher_one?.full_name,
                      }
                    : null,
                  rules: [],
                })}
              />
              <Select
                spaceTop
                placeholder={`Search by name...`}
                label={`Assistant master 2`}
                width="100%"
                options={staffOptions}
                isLoading={loadingStaff}
                onClick={() => setSearchText('')}
                error={
                  getFieldError('subAssistantTeacher') ? 'Sub assistant teacher is required' : null
                }
                {...getFieldProps('subAssistantTeacher', {
                  initialValue: isEditMode
                    ? {
                        value: editData?.assistant_teacher_two?.id,
                        label: editData?.assistant_teacher_two?.full_name,
                      }
                    : null,
                  rules: [],
                })}
              />
            </Grid>
          </Box>
          <Box pad="30px" style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Text block size="14px" style={{ fontWeight: '500' }}>
              {' '}
              Pick house colour <Text color={Theme.PrimaryGrey}>(optional)</Text>{' '}
            </Text>
            <Spacer />
            <FlexiColor color={color} colors={colors} handleChange={(val) => setColor(val)} />
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="15px 30px">
            <Grid default="max-content max-content" style={{ justifyContent: 'flex-end' }}>
              <Button
                pale
                onClick={close}
                color={Theme.PrimaryBorderColor}
                fontColor={Theme.PrimaryFontColor}
              >
                Cancel
              </Button>
              <Button progress={loadingSave} disabled={loadingSave} onClick={onSubmit}>
                {isEditMode ? 'Save Changes' : `Add ${collaborator?.title}`}
              </Button>
            </Grid>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(AddModal);
