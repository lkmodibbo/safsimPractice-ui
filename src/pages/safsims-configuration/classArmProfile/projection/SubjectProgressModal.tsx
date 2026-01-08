import { Box, Modal, ModalBody, ModalClose, Text } from '@flexisaf/flexibull2';
import { ProjectionConfigDto } from 'generated';
import { SelectOptionType } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import SubjectProjectionProgress from './components/SubjectProjectionProgress';

type SubjectProgressModalProps = {
  onClose: () => void;
  open: boolean;
  selectedSubject: SelectOptionType;
  projectionConfig: ProjectionConfigDto;
};

const SubjectProgressModal = ({
  onClose,
  open,
  selectedSubject,
  projectionConfig,
}: SubjectProgressModalProps) => {
  const width = useBreakpointValue({ base: '90%', md: '80%' });
  return (
    <div>
      <Modal onClose={onClose} open={open}>
        <ModalBody width={width} style={{ backgroundColor: '#fff' }}>
          <ModalClose onClick={onClose}>&times;</ModalClose>
          <Box pad="20px">
            <Text block bold size="24px">
              Subject Progress
            </Text>
          </Box>
          <Box pad="20px 30px 10px 30px">
            <Box>
              <SubjectProjectionProgress
                subject={selectedSubject?.extra}
                projectionConfig={projectionConfig}
              />
            </Box>
          </Box>
        </ModalBody>
      </Modal>
    </div>
  );
};

export default SubjectProgressModal;
