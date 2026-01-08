import { Box, Button, Modal, ModalBody, ModalClose } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { StudentLiteDto, TermDto } from 'generated';
import { AcademicProfileDisplay } from 'pages/safsims-configuration/classArmProfile/projection/report/AcademicProfileReport';
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';

type AcademicProfileModalProps = {
  open: boolean;
  onClose: () => void;
  student: StudentLiteDto;
  templateId: string;
  toggleStudent: (value: string) => any;
  term?: TermDto;
};

const AcademicProfileModal = ({
  open,
  onClose,
  student,
  templateId,
  toggleStudent,
  term,
}: AcademicProfileModalProps) => {
  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
  });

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
          <Button
            onClick={() => handlePrint()}
            style={{ marginLeft: 'auto', background: '#e8e8ef', color: Theme.PrimaryFontColor }}
          >
            <i className="saf-printer" /> Download
          </Button>
        </Box>
        <Box
          pad="20px 0"
          style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}`, background: '#FFF' }}
        >
          <Box ref={componentRef}>
            <AcademicProfileDisplay
              studentInfo={student}
              templateId={templateId}
              termId={term?.term_id}
            />
          </Box>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default AcademicProfileModal;
