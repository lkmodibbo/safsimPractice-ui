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
import { DuplicateAcademicProfileRequest } from 'generated';
import { useEffect, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import useAcademicProfileConfig from '../hooks/useAcademicProfileConfig';

interface IProps {
  open: string | boolean;
  onClose: () => void;
  targetClassLevel: string;
  currentSession: string;
  callback: () => void;
  sessionList: SelectOptionType[];
}

const ImportAcademicProfileConfigModal = ({
  open,
  onClose,
  currentSession,
  targetClassLevel,
  sessionList,
  callback,
}: IProps) => {
  const [selectedSession, setSelectedSession] = useState<SelectOptionType>({
    label: currentSession,
    value: currentSession,
  });

  const { loadingClassLevels, classLevels } = useClassLevelsFetch();
  const [selectedClassLevel, setSelectedClassLevel] = useState<SelectOptionType | null>(null);

  const [selectedTemplate, setSelectedTemplate] = useState<SelectOptionType | null>(null);
  const {
    loadingSave,
    postImportConfig,
    loadingFetch: loadingAcademicProfileTemplates,
    fetchClassLevelAcademicProfileConfig,
    allAcademicProfile,
  } = useAcademicProfileConfig();

  useEffect(() => {
    if (selectedSession?.value && selectedClassLevel?.value) {
      fetchClassLevelAcademicProfileConfig({
        classLevelId: selectedClassLevel?.value,
        sessionId: selectedSession?.value,
      });
    }
  }, [fetchClassLevelAcademicProfileConfig, selectedClassLevel?.value, selectedSession?.value]);

  useEffect(() => {
    if (selectedClassLevel?.value && open) {
      setSelectedTemplate(null);
    }
  }, [open, selectedClassLevel?.value]);

  const onSubmit = async () => {
    const payload: DuplicateAcademicProfileRequest = {
      source_id: selectedTemplate?.value,
      target_class_level_id: targetClassLevel,
    };

    const { success } = await postImportConfig(payload);
    if (success) {
      callback();
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="45vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box round pad="28px" background="#fff">
          <Text size="18px">Import Academic Profile Configuration </Text>
          <Spacer />
          <Text block size="12px">
            Please select the class level and template you'll like to import Academic Profile
            Configuration from:
          </Text>

          <Box pad="30px 0 0 0">
            <Grid default="repeat(3,1fr)" md="repeat(3,1fr)">
              <Box pad="10px">
                <Select
                  label="Source Session"
                  options={sessionList}
                  value={selectedSession}
                  onChange={(value) => setSelectedSession(value)}
                  block
                />
              </Box>
              <Box pad="10px">
                <Select
                  label="Source Level"
                  options={classLevels?.map((cl) => ({ label: cl?.name, value: cl?.id }))}
                  value={selectedClassLevel}
                  onChange={(value) => setSelectedClassLevel(value)}
                  isLoading={loadingClassLevels}
                  block
                />
              </Box>
              <Box pad="10px">
                <Select
                  label="Source Template"
                  options={allAcademicProfile?.map((s) => ({ label: s?.title, value: s?.id }))}
                  value={selectedTemplate}
                  onChange={(value) => setSelectedTemplate(value)}
                  isLoading={loadingAcademicProfileTemplates}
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

export default ImportAcademicProfileConfigModal;
