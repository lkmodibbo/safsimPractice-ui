import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  Notify,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { FileUploader } from 'components/fileUploader';
import { Theme } from 'config/theme';
import { StepList } from 'pages/staff-management/styles';
import { useEffect, useState } from 'react';

interface IProps {
  open: boolean;
  close: () => void;
  loading: boolean;
  downloading: boolean;
  downloadXLSXTemplete: () => void;
  bulkStudentUpload: (
    filename: any,
    data: any,
    classLevelId: string,
    armId: string,
    termId: string,
  ) => void;
  currentTerm: string;
  classLevelId: string;
  armId: string;
  bulkModal: boolean;
}

const StudentBulkUpload = ({
  open,
  close,
  downloadXLSXTemplete,
  downloading,
  bulkStudentUpload,
  loading,
  currentTerm,
  classLevelId,
  armId,
  bulkModal,
}: IProps) => {
  const [File, setFile] = useState<any>(null);
  useEffect(() => {
    if (!bulkModal) {
      setFile(null);
    }
  }, [bulkModal]);

  const handleUpload = () => {
    const data = new FormData();
    data.append('file', File);
    bulkStudentUpload(File.name, data, classLevelId, armId, currentTerm);
  };

  const handleFile = (e) => {
    e.stopPropagation();
    const file = e.target.files[0];
    const isLt2M = file.size / 1024 / 1024 < 2.5;

    if (!isLt2M) {
      Notify('File must be smaller than 2.5MB!', { status: 'error' });
    }
    setFile(file);
  };

  return (
    <Modal onClose={close} center={false} open={open}>
      <ModalBody width="40vw">
        <Box pad="30px">
          <Box>
            <Text size="28px">Bulk Upload Student</Text>
          </Box>
          <Box pad="30px 0 0 0">
            <Text block bold size="14px" style={{ margin: '10px 0' }}>
              Upload XLSX File
            </Text>
            <Text block size="11px" style={{ margin: '0 0 10px 0' }}>
              {' '}
              Select your XLSX file from your computer to upload it using that uploader provided for
              you below{' '}
            </Text>
            <Spacer />
            <Box style={{ borderBottom: '1px solid #d1d1d1' }} />

            <Box pad="25px 0">
              <FileUploader
                label="Select your Excel file"
                size="Maximum size 2.5mb"
                accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={(e) => handleFile(e)}
              />
              {File ? <p>File: {File.name}</p> : null}
              <Button
                color={Theme.PrimaryGreen}
                progress={loading}
                disabled={!File}
                onClick={() => handleUpload()}
              >
                Upload Excel File
              </Button>
            </Box>
          </Box>
          <Box pad="30px 0 0 0">
            <Text block bold size="14px" style={{ margin: '10px 0' }}>
              Download XLSX file
            </Text>
            <Text block size="11px" style={{ margin: '0 0 10px 0' }}>
              {' '}
              Follow the steps below to download and use the excel file effectively{' '}
            </Text>
            <Spacer />
            <Box style={{ borderBottom: '1px solid #d1d1d1' }} />

            <Box pad="25px 0">
              <StepList>
                <span className="step"> Step 1: </span>
                <p>Click the button below to download the student bulk create excel file</p>
                <br />
                <Button
                  onClick={() => downloadXLSXTemplete()}
                  progress={downloading}
                  disabled={downloading}
                >
                  {downloading ? 'Downloading' : 'Download XLSX File'}
                </Button>
              </StepList>
              <StepList>
                <span className="step"> Step 2: </span>
                <p>Open the file on your computer</p>
              </StepList>
              <StepList>
                <span className="step"> Step 3: </span>
                <p>Skip sample Data and start filling from the next line</p>
              </StepList>
              <StepList>
                <span className="step"> Step 4: </span>
                <p>
                  Fill all sections provided in the specified format using the sample provided as a
                  guide, then save
                </p>
              </StepList>
              <StepList>
                <span className="step"> Step 5: </span>
                <p>
                  Click on the 'Browse File' button to select the filled template saved on your
                  computer
                </p>
              </StepList>
              <StepList>
                <span className="step"> Step 6: </span>
                <p>Click on the 'Upload Excel File' button to upload</p>
              </StepList>
            </Box>
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale color="rgba(0,0,0,0)" onClick={close} fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default StudentBulkUpload;
