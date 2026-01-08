import { Box, Button, Grid, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
const I = styled.i`
  font-size: 36px;
  color: ${Theme.PrimaryRed};
  text-align: left;
  align-self: left;
`;

const SetInUseModal = ({
  onClose,
  open,
  activeConfig,
  createConfiguration,
  loading,
  title,
  classLevel,
}) => {
  const [payload, setPayload] = useState([]);
  const [config_name, setConfigName] = useState('');

  useEffect(() => {
    if (activeConfig) {
      setConfigName(activeConfig.config_name);

      if (!classLevel?.early_years) {
        const data = [];
        if (activeConfig?.assessment_configuration?.length > 0) {
          activeConfig?.assessment_configuration[0]?.assessment_configurations
            ?.map((x) => x.assessment_breakdowns)
            ?.flat()
            ?.forEach((item) => {
              if (item.assessment_id) {
                data.push({
                  id: item.assessment_id,
                  assessment_id: item.id,
                  assessment_breakdown_name: item.assessment_breakdown_name,
                  percentage: item.percentage,
                  assessment_order: item.assessment_order,
                });
              }
            });
        }
        setPayload([...data]);
      }
    }
  }, [activeConfig]);

  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Updating Configuration</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="max-content auto">
            <I className="saf-flag"></I>
            <p>
              This action would set <strong>{`${title}`}</strong> as the{' '}
              {activeConfig?.visible_to_parents ? 'inactive' : 'active'} configuration for parent
              result checking. Are you sure you want to carry on?
            </p>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={onClose} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              progress={loading}
              onClick={() =>
                createConfiguration(
                  {
                    payload,
                    config_name,
                    report_template: activeConfig.report_template_id,
                    type: activeConfig?.type,
                    trait_group_id: activeConfig?.trait_group?.id,
                    has_subject_scores: activeConfig?.has_subject_scores,
                    has_subject_traits: activeConfig?.has_subject_traits,
                  },
                  onClose,
                  activeConfig.id,
                  !activeConfig.visible_to_parents,
                )
              }
            >
              {activeConfig?.visible_to_parents
                ? 'Yes, remove from been in use '
                : 'Yes, Set in Use'}
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default SetInUseModal;
