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
import { Theme } from 'config/theme';
import useAllSubjectsFetch from 'general-hooks/useAllSubjectsFetch';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import { DuplicateMadrasaExamRequest } from 'generated';
import { useEffect, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import useExaminationConfig from '../hooks/useExaminationConfig';

interface IProps {
  open: string | boolean;
  onClose: () => void;
  targetSubjectId: string;
  callback: () => void;
}

const ImportExamSubjectConfig = ({ open, onClose, targetSubjectId, callback }: IProps) => {
  const { loadingClassLevels, classLevels } = useClassLevelsFetch();
  const [selectedClassLevel, setSelectedClassLevel] = useState<SelectOptionType[]>([]);

  // #############  S T A R T   :   S U B J E C T   L O  G I C
  const { loading: loadingSubject, subjects } = useAllSubjectsFetch();
  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType | null>(null);
  // #############  E N D   :   S U B J E C T   L O G I  C

  // #############  S T A R T   :  E X A M I N A T I O N   T E M P L A T E
  const {
    loadingFetch: loadingExamTemplates,
    fetchExamsBySubjectId,
    examList,
  } = useExaminationConfig();
  useEffect(() => {
    if (selectedSubject?.value && open) {
      fetchExamsBySubjectId({ subjectId: selectedSubject?.value });
    }
  }, [fetchExamsBySubjectId, open, selectedSubject?.value]);

  const [selectedTemplate, setSelectedTemplate] = useState<SelectOptionType | null>(null);
  useEffect(() => {
    if (selectedSubject?.value && open) {
      setSelectedTemplate(null);
    }
  }, [open, selectedSubject?.value]);
  // #############  E N D   :  E X A M I N A T I O N   T E M P L A T E

  const { loadingSave, postImportExamExubjectConfig } = useExaminationConfig();
  const onSubmit = async () => {
    const payload: DuplicateMadrasaExamRequest = {
      source_id: selectedTemplate?.value,
      target_class_level_ids: selectedClassLevel?.map((x) => x?.value),
      target_subject_id: targetSubjectId,
    };

    if (
      !payload?.source_id ||
      !payload?.target_subject_id ||
      payload?.target_class_level_ids?.length < 1
    ) {
      Notify('All fields are required', { status: 'info' });
      return;
    }

    const { success } = await postImportExamExubjectConfig(payload);
    if (success) {
      callback();
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="45vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box round pad="28px" background="#fff">
          <Text size="18px">Import Subject Examination Template </Text>
          <Spacer />
          <Text block size="12px">
            Please select the subject and template you'll like to import subject examination
            template from:
          </Text>

          <Box pad="30px 0 0 0">
            <Grid default="repeat(2,1fr)" md="repeat(2,1fr)">
              <Box pad="10px">
                <Select
                  label="Source Subject"
                  options={subjects?.map((s) => ({ label: s?.subject_name, value: s?.id }))}
                  value={selectedSubject}
                  onChange={(value) => setSelectedSubject(value)}
                  isLoading={loadingSubject}
                  block
                />
              </Box>

              <Box pad="10px">
                <Select
                  label="Source Templates"
                  options={examList?.map((t) => ({ label: t?.title, value: t?.id }))}
                  value={selectedTemplate}
                  onChange={(value) => setSelectedTemplate(value)}
                  isLoading={loadingExamTemplates}
                  block
                />
              </Box>
            </Grid>
            <Box pad="20px 0">
              <Text block size="12px">
                Please select the class levels you'll want the new template to reach:
              </Text>
            </Box>
            <Box pad="20px 10px 10px 10px">
              <Select
                isMulti
                label="Target Levels"
                options={classLevels?.map((cl) => ({ label: cl?.name, value: cl?.id }))}
                value={selectedClassLevel}
                onChange={(value) => setSelectedClassLevel(value)}
                isLoading={loadingClassLevels}
                block
              />
            </Box>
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

export default ImportExamSubjectConfig;
