import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import useSubjectsByClassLevelsFetch from 'general-hooks/useSubjectsByClassLevelFetch';
import { useWeeklyProjection } from 'pages/safsims-configuration/classArmProfile/hooks/useWeeklyProjection';
import { useEffect, useState } from 'react';
import { SelectOptionType } from 'utils/types';

interface IProps {
  open: string | boolean;
  onClose: () => void;
  targetClassLevel: string;
  targetSubject: SelectOptionType;
  callback: () => void;
  type: 'WEEKLY' | 'ASSESSMENT';
}

const ImportWeeksModal = ({
  open,
  onClose,
  targetSubject,
  targetClassLevel,
  callback,
  type,
}: IProps) => {
  const { loadingClassLevels, classLevels } = useClassLevelsFetch();
  const [selectedClassLevel, setSelectedClassLevel] = useState<SelectOptionType | null>(null);

  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType | null>(null);
  const { loadingSubjects, subjects } = useSubjectsByClassLevelsFetch({
    classLevelId: selectedClassLevel?.value,
  });

  useEffect(() => {
    if (selectedClassLevel?.value) {
      setSelectedSubject(null);
    }
  }, [selectedClassLevel?.value]);

  const { loadingSave, postImportWeeklyConfig, postImportAssessmentConfig } = useWeeklyProjection();
  const onSubmit = async () => {
    const payload = {
      source_class_level_id: selectedClassLevel?.value,
      source_subject_id: selectedSubject?.value,
      target_class_level_id: targetClassLevel,
      target_subject_id: targetSubject?.value,
    };

    if (type === 'WEEKLY') {
      const { success } = await postImportWeeklyConfig(payload);
      if (success) {
        callback();
      }
    }

    if (type === 'ASSESSMENT') {
      const { success } = await postImportAssessmentConfig(payload);
      if (success) {
        callback();
      }
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="45vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box round pad="28px" background="#fff">
          <Text size="18px">
            Import {type === 'WEEKLY' ? 'weekly' : 'assessment'} Configuration{' '}
          </Text>
          <Spacer />
          <Text block size="12px">
            Please select the class level and subject you'll like to import{' '}
            {type === 'WEEKLY' ? 'weekly' : 'assessment'} configuration from:
          </Text>

          <Box pad="30px 0 0 0">
            <Grid default="repeat(2,1fr)">
              <Box pad="10px">
                <Select
                  label="Source Level"
                  options={classLevels?.map((cl) => ({ label: cl?.name, value: cl?.id }))}
                  value={selectedClassLevel}
                  onChange={(value) => setSelectedClassLevel(value)}
                  block
                />
              </Box>
              <Box pad="10px">
                <Select
                  label="Source Subject"
                  options={subjects?.map((s) => ({ label: s?.subject_name, value: s?.id }))}
                  value={selectedSubject}
                  onChange={(value) => setSelectedSubject(value)}
                  block
                />
              </Box>
            </Grid>
          </Box>
        </Box>
        <ModalFooter>
          <Box align="right" margin="0px 0 0" pad="20px 30px" background="#fff">
            <Button
              pale
              onClick={onClose}
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              spaceRight
            >
              <Text>Cancel</Text>
            </Button>
            <Button progress={loadingSave} onClick={onSubmit}>
              <Text>Import Configuration</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default ImportWeeksModal;
