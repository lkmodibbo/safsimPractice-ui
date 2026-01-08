import {
  Box,
  Button,
  Checkbox,
  Grid,
  Modal,
  ModalBody,
  ModalFooter,
  Select,
  Spacer,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { SubjectTraitDto } from 'generated';
import { createForm } from 'rc-form';
import { useState } from 'react';

type IProps = {
  isOpen: boolean;
  onClose: () => void;
  subjectId: string;
  subjectGroupId: string;
  form?: any;
  classLevelList: any[];
  createSubjectTrait: (payload, handleClose) => void;
  editSubjectTrait: (payload, handleClose) => void;
  buttonLoading: boolean;
  fetchSubjectTrait: (data) => void;
  editData: SubjectTraitDto;
};
const SubjectTraitModal = ({
  isOpen,
  onClose,
  subjectId,
  subjectGroupId,
  form,
  classLevelList,
  createSubjectTrait,
  editSubjectTrait,
  buttonLoading,
  fetchSubjectTrait,
  editData,
}: IProps) => {
  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const [checked, setChecked] = useState<boolean>(false);
  const handleCheck = (e) => {
    e.stopPropagation();
    setChecked(e.target.checked);
  };

  const handleClose = () => {
    const data = { subjectGroupId, subjectId };
    fetchSubjectTrait(data);
    resetFields();
    if (!checked) onClose();
  };

  const handleSubmit = () => {
    validateFields((err, values) => {
      if (!err) {
        const modClassId = values.class_levels.map((item) => item.value);
        const payload = {
          class_level_ids: modClassId,
          subject_id: subjectId,
          subject_trait_group_id: subjectGroupId,
          title: values.trait_title,
        };
        if (!editData) {
          createSubjectTrait(payload, handleClose);
        } else {
          const editPayload = { ...payload, subject_trait_id: editData.id };
          const { subject_trait_group_id, ...finalEditPayload } = editPayload;
          editSubjectTrait(finalEditPayload, handleClose);
        }
      }
    });
  };

  return (
    <Modal onClose={onClose} open={isOpen}>
      <ModalBody width="400px">
        <Box pad="20px">
          <Text bold size={Theme.H6} style={{ fontWeight: '500' }}>
            {editData ? 'Edit' : 'Add'} Trait
          </Text>

          <Spacer space={80} />
          <Box>
            <Grid default="1fr">
              <Box>
                <TextArea
                  label="Trait Title"
                  desc="Enter below the title of this trait as it should be shown"
                  placeholder="Enter trait title"
                  width="100%"
                  height="100px"
                  error={getFieldError('trait_title') ? 'Trait title is required' : null}
                  {...getFieldProps('trait_title', {
                    initialValue: editData ? editData.title : '',
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Spacer space={5} />
              <Select
                label="Select Level"
                placeholder="Select class level"
                spaceTop
                required
                isMulti
                width="100%"
                options={classLevelList?.map((level) => ({
                  label: level.short_name,
                  value: level.id,
                }))}
                error={getFieldError('class_levels') ? 'Class level is required' : null}
                {...getFieldProps('class_levels', {
                  initialValue: editData
                    ? editData.class_levels?.map((level) => ({
                        label: level.short_name,
                        value: level.class_level_id,
                      }))
                    : '',
                  rules: [{ required: true }],
                })}
              />
            </Grid>
          </Box>
        </Box>
        <Spacer space={30} />
        <ModalFooter>
          <Box pad="20px">
            <Grid default="1fr 1fr">
              {!editData ? (
                <Checkbox label="Add another" checked={checked} onChange={(e) => handleCheck(e)} />
              ) : (
                <Box />
              )}

              <Box align="right">
                <Button
                  pale
                  onClick={onClose}
                  spaceRight
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                >
                  Cancel
                </Button>

                <Button onClick={handleSubmit} progress={buttonLoading}>
                  {editData ? 'Edit' : 'Add'} Trait
                </Button>
              </Box>
            </Grid>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};
export default createForm()(SubjectTraitModal);
