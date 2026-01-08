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
import { SubjectDto } from 'generated';
import { StepList } from 'pages/staff-management/styles';
import { useState } from 'react';
import { SelectOptionType } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useBulkQuestionsUpload from '../hooks/questions/useBulkQuestionsUpload';
import useBulkTemplateDownload from '../hooks/questions/useBulkTemplateDownload';
import { SubjectAccessListDto } from '../tabs/questionBank';

type Props = {
  open: boolean;
  onClose(): void;
  subjects: SubjectDto[];
  level?: SelectOptionType;
  subject?: SubjectDto;
  subjectAccessList?: SubjectAccessListDto[];
  isAdmin?: boolean;
};

const QuestionBulkUpload = ({ open, onClose, level, subject, subjects }: Props) => {
  const width = useBreakpointValue({ base: '90%', md: '40vw' });
  const { loading, downloadTemplate } = useBulkTemplateDownload();
  const { uploading, uploadTemplate } = useBulkQuestionsUpload();

  const [selectedLevel, setSelectedLevel] = useState<SelectOptionType>(level || null);
  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType>(null);

  const [File, setFile] = useState<any>(null);

  const handleUpload = () => {
    const data = new FormData();
    data.append('file', File);
    data.append('subject-id', subject?.id || selectedSubject?.value?.id);
    data.append('class-level-id', selectedLevel?.value);
    uploadTemplate(data, onClose);
  };

  const handleFile = (e) => {
    e.stopPropagation();

    const file = e.target.files[0];
    const isLt2M = file.size / 1024 / 1024 < 2.5;

    if (!isLt2M) {
      Notify('File must be smaller than 2.5MB!', { status: 'error' });
      return;
    }
    setFile(file);
  };

  return (
    <Modal onClose={onClose} center={false} open={open}>
      <ModalBody width={width}>
        <Box pad="30px">
          <Box>
            <Text size={Theme.H6}>Bulk Upload Question</Text>
          </Box>
          <Box pad="30px 0 0 0">
            <Text block bold size="14px" style={{ margin: '10px 0' }}>
              Upload XLSX File {subject && ` for ${subject?.subject_name}`}
            </Text>
            <Text block size="11px" style={{ margin: '0 0 10px 0' }}>
              {' '}
              Select your XLSX file from your computer to upload it using that uploader provided for
              you below{' '}
            </Text>
            <Spacer />
            <Box style={{ borderBottom: '1px solid #d1d1d1' }} />

            <Box margin="15px 0 0" pad="10px 0 0" display="flex">
              {!subject && (
                <Select
                  label="Select subject"
                  value={selectedSubject}
                  options={subjects.map((item) => ({
                    label: item.subject_name,
                    value: item,
                  }))}
                  onChange={(val) => {
                    setSelectedSubject(val);
                    setSelectedLevel(null);
                  }}
                  spaceTop
                  spaceRight
                  width={220}
                  required
                />
              )}
              <Select
                label="Select class"
                value={selectedLevel}
                options={
                  subject
                    ? subject.class_levels?.map((item) => ({
                        label: item.short_name,
                        value: item.class_level_id,
                      }))
                    : selectedSubject
                    ? selectedSubject.value.class_levels?.map((item) => ({
                        label: item.short_name,
                        value: item.class_level_id,
                      }))
                    : []
                }
                onChange={setSelectedLevel}
                spaceTop
                width={220}
                required
              />
            </Box>

            <Box pad="25px 0">
              <FileUploader
                onChange={(e) => handleFile(e)}
                label="Select your Excel file"
                size="Maximum size 2.5mb"
                accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              />
              {File ? <p>File: {File.name}</p> : null}
              <Button
                progress={uploading}
                disabled={!File || !selectedLevel}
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
                <Button progress={loading} disabled={loading} onClick={downloadTemplate}>
                  Download XLSX File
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
            <Button pale color="rgba(0,0,0,0)" onClick={onClose} fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default QuestionBulkUpload;
