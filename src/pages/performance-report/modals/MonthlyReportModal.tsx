import { Box, Button, Modal, ModalBody, ModalClose } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { StudentLiteDto, SubjectDto } from 'generated';

import { SummaryReportDisplay } from 'pages/safsims-configuration/classArmProfile/projection/report/SummaryReport';
import { SelectOptionType } from 'utils/types';

type MonthlyReportModalProps = {
  open: boolean;
  onClose: () => void;
  data: {
    id: string;
    student: StudentLiteDto;
    selectedClass: SelectOptionType;
    selectedSubject: SelectOptionType & { extra?: SubjectDto };
    selectedDate: string;
    comment: string;
    status: string;
  };
  toggleStudent: (value: string) => any;
};

const MonthlyReportModal = ({ open, onClose, data, toggleStudent }: MonthlyReportModalProps) => {
  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="90vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="20px" style={{ display: 'flex', gap: '10px' }}>
          <Button
            xs
            pale
            onClick={() => toggleStudent('PREVIOUS')}
            style={{ borderRadius: '100%', height: '48px' }}
          >
            <i className="saf-arrow-left-2" />
          </Button>
          <Button
            xs
            pale
            onClick={() => toggleStudent('NEXT')}
            style={{ borderRadius: '100%', height: '48px' }}
          >
            <i className="saf-arrow-right-3" />
          </Button>
        </Box>
        <Box
          pad="60px 30px 30px 30px"
          style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}
        >
          <div>
            <SummaryReportDisplay
              studentInfo={data?.student}
              selectedSubject={data.selectedSubject}
              selectedDate={data.selectedDate}
            />
          </div>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default MonthlyReportModal;
