import { Box, Button, Modal, ModalBody, ModalClose, Spacer, Text } from '@flexisaf/flexibull2';
import DocUpload from 'assets/document-upload.svg';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  selectAllExistingTerms,
  selectCurrentTerm,
  selectTermSetupLoading,
} from 'redux/configuration/selector';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { IAllExistingTerm } from '..';
import DataImportStageOne from './components/dataImportStageOne';
import DataImportStageThree from './components/dataImportStageThree';
import DataImportStageTwo from './components/dataImportStageTwo';
import DataImportStageZero from './components/dataimportStageZero';
import DataImportStepper from './components/dataImportStepper';
import { TermContextActions, useTermContext } from './components/hooks/termContext';

const SettingUpInfo = () => (
  <Box align="center" pad="20px 0 0 0">
    <img src={DocUpload} alt="document upload image" width={80} height={80} />
    <Spacer />
    <Text bold block size="20px">
      Setting up
    </Text>
    <Spacer />
    <Text>The status of each term configuration would be displayed below</Text>
    <Spacer space="20px" />
  </Box>
);

const InitalizeTerm = ({ open, onClose }) => {
  const [isNewSession, setIsNewSession] = useState<boolean>(false);
  const {
    activeState,
    dateRangeSettings,
    isCurrentTermDataImport,
    resetContext,
    importPreviousSettings,
    goToNext,
    showNextStageButton,
  } = useTermContext();

  const allExistingTerms: any[] = useSelector(selectAllExistingTerms);
  const previousSettingsLoading = useSelector(selectTermSetupLoading);
  const currentTerm = useSelector(selectCurrentTerm);

  useEffect(() => {
    const sessionGroups = allExistingTerms?.reduce((total, term) => {
      if (total[term.session.id]) total[term.session.id] = [...total[term.session.id], term];
      else total[term.session.id] = [term];
      return total;
    }, {});

    const newTermSessionGroup: IAllExistingTerm[] = sessionGroups[dateRangeSettings.session.id];
    const newSession = !!newTermSessionGroup.find(({ initialized }) => initialized === true);

    setIsNewSession(newSession);
  }, [allExistingTerms, dateRangeSettings.session.id]);

  const selectTermOptions = useMemo(() => {
    return allExistingTerms
      ?.filter((x) => x.initialized)
      .map((x) => ({
        term_id: x.term_id,
        name: x.school_term_definition.name,
        session: x.session.id,
        label: `${x.session.id} ${x.school_term_definition.name}`,
        term: x,
      }));
  }, [allExistingTerms]);

  const close = () => {
    resetContext();
    onClose();
  };

  const width = useBreakpointValue({ base: '90%', md: '80vw' });

  return (
    <Modal open={open} onClose={close} center={false}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="30px">
          <Text size="20px">Initialise Term</Text>

          <DataImportStepper>
            {/* Configuration Import */}

            {/* Stage Zero Data Import */}
            <DataImportStageZero
              stageName="Stage 1"
              iconName="saf-element-4"
              contentHeader={<SettingUpInfo />}
              permission={isCurrentTermDataImport}
            />

            {/* Stage One Data Import */}
            <DataImportStageOne
              stageName="Stage 2"
              iconName="saf-element-4"
              contentHeader={<SettingUpInfo />}
              permission={isCurrentTermDataImport}
            />

            {/* Stage Two Data Import */}
            <DataImportStageTwo
              stageName="Stage 3"
              iconName="saf-security-user"
              contentHeader={<SettingUpInfo />}
              permission={isCurrentTermDataImport}
            />

            {/* Stage Three Data Import */}
            <DataImportStageThree
              stageName="Stage 4"
              iconName="saf-user"
              contentHeader={<SettingUpInfo />}
              permission={isNewSession ? isCurrentTermDataImport : false}
            />
          </DataImportStepper>

          <Box margin="30px 0" alignItems="center" style={{ textAlign: 'center' }}>
            {activeState === TermContextActions.TERM_DATE &&
              !showNextStageButton &&
              currentTerm && (
                <Button onClick={() => importPreviousSettings()}>
                  Import Configurations From Current Term
                </Button>
              )}
          </Box>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default InitalizeTerm;
