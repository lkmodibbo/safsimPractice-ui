import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { useState } from 'react';
import styled from 'styled-components';
import { onlyNumbers } from 'utils/utils';

const TagInput = styled.div`
  margin-top: 10px;
  padding: 10px 10px 5px;
  min-height: 30px;
  width: 100%;
  background: #fff;
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: ${Theme.PrimaryRadius};

  & .tags {
    margin: 0 0 10px 5px;
    padding: 0;
    height: auto;
    display: block;
  }

  & .taginput {
    border: none;
    outline: none;
    height: 15px;
    width: 100%;
  }
`;

const StyledBox = styled(Box)`
  overflow-y: auto;
  height: ${(props) => (props.height ? props.height : '750px')};
`;

const CreateSubject = ({
  open,
  onClose,
  form,
  buttonLoading,
  createSubject,
  editing,
  subjectData,
  editSubject,
  levelOptions,
  isLevelAssign,
  setIsLevelAssign,
  getAllSubjects,
}) => {
  const { getFieldProps, getFieldError, validateFields } = form;
  const defaultTagState =
    subjectData?.tags && subjectData?.tags.length > 0
      ? subjectData?.tags.split(',').map((tag) => {
          return { label: tag, value: tag };
        })
      : [];
  const defaultLevelState =
    subjectData?.class_levels && subjectData?.class_levels?.length > 0
      ? subjectData?.class_levels.map((level) => ({
          label: level.short_name,
          value: level.class_level_id,
        }))
      : [];
  const [tags, setTags] = useState(defaultTagState);
  const [levels, setLevels] = useState(defaultLevelState);

  const tagOptions = [
    { label: 'art', value: 'art' },
    { label: 'science', value: 'science' },
    { label: 'commercial', value: 'commercial' },
    { label: 'vocational', value: 'vocational' },
    { label: 'core', value: 'core' },
    { label: 'general', value: 'general' },
    { label: 'language', value: 'language' },
    { label: 'other', value: 'other' },
  ];

  const { CheckIfFromOnboarding } = useOnboarding();

  const handleSave = () => {
    validateFields((err, values) => {
      if (!err) {
        let data;
        const tagList = tags?.length ? tags?.map((tag) => tag.value).join(', ') : null;
        const class_level_ids = levels?.map((level) => level.value);
        const callback = () => {
          setIsLevelAssign(false);
          getAllSubjects();
        };
        if (editing) {
          data = isLevelAssign
            ? { subject: subjectData, class_level_ids, callback }
            : {
                subject: {
                  ...subjectData,
                  ...values,
                  subject_order: Number(values.subject_order),
                  units: values.units ? Number(values.units) : null,
                  short_name: values.abbreviation,
                  tags: tagList,
                },
                class_level_ids,
                callback,
              };
          editSubject(data);
        } else {
          const data = {
            ...values,
            units: values.units ? Number(values.units) : null,
            subject_order: Number(values.subject_order),
            short_name: values.abbreviation,
            tags: tagList,
            class_level_ids,
            callback,
          };
          createSubject(data);
        }
      }
    });
  };

  let errors;
  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="650px">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="30px 36px">
          <Box pad="0 0 50px 0">
            <Text bold size="16px">
              {' '}
              {editing ? 'Edit Subject' : 'Create Subject'}
            </Text>
          </Box>

          {!isLevelAssign && (
            <>
              <PrimaryInput
                label="Name"
                placeholder="Subject full name for example, English Language, Wood Craft and Carpentry Practice"
                spaceTop
                spaceBottom
                required
                style={{ width: '100%' }}
                error={(errors = getFieldError('subject_name') ? 'Subject Name is required' : null)}
                {...getFieldProps('subject_name', {
                  initialValue: subjectData.subject_name || '',
                  rules: [{ required: true }],
                })}
              />

              <Grid default="1fr">
                <PrimaryInput
                  label="Abbreviation"
                  placeholder="eg: Eng, Wdk"
                  spaceTop="20px"
                  spaceBottom
                  required
                  style={{ width: '100%' }}
                  error={
                    (errors = getFieldError('abbreviation') ? 'Abbreviation is required' : null)
                  }
                  {...getFieldProps('abbreviation', {
                    initialValue: subjectData.abbreviation || '',
                    rules: [{ required: true }],
                  })}
                />
              </Grid>

              <Grid default="1fr">
                <PrimaryInput
                  label="Order"
                  type="number"
                  onKeyUp={(e) => onlyNumbers(e)}
                  placeholder="Order used in sorting subjects"
                  spaceTop="20px"
                  spaceBottom
                  required
                  style={{ width: '100%' }}
                  error={
                    (errors = getFieldError('subject_order') ? 'Subject Order is required' : null)
                  }
                  {...getFieldProps('subject_order', {
                    initialValue: subjectData.subject_order || '',
                    rules: [{ required: true }],
                  })}
                />
              </Grid>
            </>
          )}

          <Text block uppercase>
            {' '}
            Subject Level(s){' '}
          </Text>
          <Text size="10px">Select levels that offer this subject</Text>
          <Box margin="10px 0" width="100%">
            <Select
              defaultValue={levels}
              style={{ width: '100%' }}
              isMulti
              closeMenuOnSelect={false}
              options={levelOptions}
              onChange={(e) => {
                if (e) setLevels(e);
                else setLevels([]);
              }}
            />
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="30px" align="right">
            <Button
              pale
              onClick={onClose}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              width={80}
            >
              Cancel
            </Button>
            <Button onClick={handleSave} width={80} progress={buttonLoading}>
              Save
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(CreateSubject);
