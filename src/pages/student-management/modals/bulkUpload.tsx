import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  Notify,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { FileUploader } from 'components/fileUploader';
import { Theme } from 'config/theme';
import { StepList } from 'pages/staff-management/styles';
import { useState } from 'react';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const P = styled.p`
  color: red;
`;

type Props = {
  open: boolean;
  onClose(): void;
  downloadXLSXTemplete(): Blob;
  bulkStudentUpload: (
    fileNAme: string,
    data: FormData,
    classLevelId?: string,
    armId?: string,
    termId?: string,
  ) => void;
  buttonProgress: boolean;
  downloading: boolean;
  currentTerm: string;
  listOfClasses: any[];
};

type ClassOptionsRecord = {
  label: string;
  armId: string;
  classLevelId: string;
};

const StudentBulkUpload = ({
  open,
  onClose,
  downloadXLSXTemplete,
  bulkStudentUpload,
  buttonProgress,
  downloading,
  currentTerm,
  listOfClasses,
}: Props) => {
  const options: ClassOptionsRecord[] = listOfClasses?.map((elem) => {
    return {
      label: `${elem.class_level.short_name} ${elem.arm.name}`,
      armId: elem.arm.id,
      classLevelId: elem.class_level.id,
    };
  });
  //add a placeholder class options
  options.unshift({
    label: 'Select Class',
    armId: '',
    classLevelId: '',
  });

  const [File, setFile] = useState<any>(null);
  const [classLevelId, setClassLevelId] = useState('');
  const [armId, setArmId] = useState('');
  const [className, setClassName] = useState('');

  const handleUpload = () => {
    const data = new FormData();
    data.append('file', File);
    if (armId) {
      if (window.confirm(`Are you sure you want to add all students to ${className}?`)) {
        bulkStudentUpload(File.name, data, classLevelId, armId, currentTerm);
      }
    } else {
      if (
        window.confirm(
          'This action would add students without classes to the system. Do you want to proceed?',
        )
      ) {
        bulkStudentUpload(File.name, data);
      }
    }
  };

  const handleFile = (e) => {
    e.stopPropagation();
    const file = e.target.files[0];

    const isLt2M = file?.size / 1024 / 1024 < 2.5;

    if (!isLt2M) {
      Notify('File must be smaller than 2.5MB!', { status: 'error' });
    }
    setFile(file);
  };

  const width = useBreakpointValue({ base: '90%', md: '40vw' });

  return (
    <Modal onClose={onClose} center={false} open={open}>
      <ModalBody width={width}>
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
                onChange={(e) => handleFile(e)}
                label="Select your Excel file"
                size="Maximum size 2.5mb"
                accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              />
              {File ? <p>File: {File.name}</p> : null}
              <Box pad="10px 0">
                <Select
                  label="Select class"
                  spaceTop
                  width={220}
                  required
                  options={options}
                  onChange={(e) => {
                    setClassLevelId(e.classLevelId);
                    setArmId(e.armId);
                    setClassName(e.label);
                  }}
                />
                <P> &#9888; This action adds all uploaded students to the selected class </P>
              </Box>
              <Button
                progress={buttonProgress}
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
                <p>
                  To add all the students in the file to a particular class, select a class above,
                  else skip to Step 7
                </p>
              </StepList>
              <StepList>
                <span className="step"> Step 7: </span>
                <p>Click on the 'Upload Excel File' button to upload</p>
              </StepList>
            </Box>
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale color="rgba(0,0,0,0)" onClick={onClose} fontColor={Theme.PrimaryFontColor}>
              Cancel
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default StudentBulkUpload;
