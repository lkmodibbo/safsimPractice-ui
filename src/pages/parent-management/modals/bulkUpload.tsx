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
import { useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

interface IParentBulkProps {
  open: boolean;
  downloadXLSXTemplete: () => void;
  isLoading: boolean;
  onClose: () => void;
  bulkParentUpload: (fileName: string, data: FormData) => void;
  downloading: boolean;
}

const ParentBulkUpload = ({
  open,
  downloadXLSXTemplete,
  isLoading,
  onClose,
  bulkParentUpload,
  downloading,
}: IParentBulkProps) => {
  const [File, setFile] = useState<any>(null);

  const handleUpload = () => {
    const data = new FormData();
    data.append('file', File);
    bulkParentUpload(File.name, data);
  };

  const handleFile = (e) => {
    e.stopPropagation();

    const file = e.target.files[0];
    const isLt2M = file?.size / 1024 / 1024 < 2.5;

    if (!isLt2M) {
      Notify('File must be smaller than 2.5MB!', { status: 'error' });
      return;
    }
    setFile(file);
  };

  const width = useBreakpointValue({ base: '90%', md: '40vw' });
  return (
    <Modal center={false} open={open}>
      <ModalBody width={width}>
        <Box pad="30px">
          <Box>
            <Text size="28px">Bulk Upload Parent</Text>
          </Box>
          <Box pad="30px 0 0 0">
            <Text block bold size="14px" style={{ margin: '10px 0' }}>
              Upload xlsx File
            </Text>
            <Text block size="11px" style={{ margin: '0 0 10px 0' }}>
              {' '}
              Select your xlsx file from your computer to upload it using that uploader provided for
              you below{' '}
            </Text>
            <Spacer />
            <Box style={{ borderBottom: '1px solid #d1d1d1' }} />

            <Box pad="25px 0">
              <FileUploader
                onChange={(e) => handleFile(e)}
                label="Select your Excel file"
                size="Maximum size 2.5mb"
                accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              />
              {File ? <p>File: {File.name}</p> : null}
              <Button
                progress={isLoading}
                disabled={!File}
                onClick={() => handleUpload()}
                color={Theme.PrimaryGreen}
              >
                {' '}
                Upload Excel File{' '}
              </Button>
            </Box>
          </Box>
          <Box pad="30px 0 0 0">
            <Text block bold size="14px" style={{ margin: '10px 0' }}>
              Download xlsx file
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
                  {' '}
                  {downloading ? 'Downloading' : 'Download XLSX File'}{' '}
                </Button>
              </StepList>
              <StepList>
                <span className="step"> Step 2: </span>
                <p>Open the file on your computer</p>
              </StepList>
              <StepList>
                <span className="step"> Step 3: </span>
                <p>Skip sample data and start filling from the next line</p>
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
            <Button onClick={onClose} pale color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default ParentBulkUpload;
