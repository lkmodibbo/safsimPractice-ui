import {
  Box,
  Button,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalFooter,
  Notify,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import DOCXFile from 'assets/docx_file.svg';
import { FileUploader } from 'components/fileUploader';
import { Theme } from 'config/theme';
import { transparentize } from 'polished';
import { useState } from 'react';
import styled from 'styled-components';

const FileToUpload = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  width: 100%;
  background-color: ${transparentize(0.6, Theme.PrimaryBorderColor)};
  padding: 20px;
  /* display: flex; */

  & .remove_btn {
    height: 30px;
    width: 30px;
    background-color: ${transparentize(0.8, Theme.PrimaryRed)};
    border-radius: 50px;
    border: none;
    color: ${Theme.PrimaryRed};
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;
interface IUploadDocumentModal {
  open: boolean;
  documentUpload: (data: FormData, templateName: string) => void;
  onClose: (val: boolean) => void;
  isLoading: boolean;
}

const UploadAsposeTemplateModal = ({
  open,
  documentUpload,

  onClose,
  isLoading,
}: IUploadDocumentModal) => {
  const [File, setFile] = useState<any>(null);
  const [templateName, setTemplateName] = useState('');

  const handleUpload = () => {
    documentUpload(File, templateName);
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
    <Modal center={false} open={open} onClose={onClose}>
      <ModalBody width="40vw">
        <Box>
          <Box pad="17px 30px">
            <Box margin="0 0 40px 0">
              <Text size="20px">Upload Aspose Template</Text>
            </Box>
            <Box>
              <Spacer />
              <Spacer />
              <Input
                required
                placeholder="Enter name"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                label="Template Name"
                width="50%"
              />
              <Spacer />
              <Box style={{ borderBottom: '1px solid #d1d1d1' }} />

              <Box pad="25px 0">
                <Box>
                  {File === null ? (
                    <FileUploader
                      onChange={(e) => handleFile(e)}
                      label="Files supported: docx"
                      size="Maximum size 2.5mb"
                      accept=".doc,.docx"
                    />
                  ) : (
                    <FileToUpload>
                      <Grid default="2fr 1fr">
                        <Box display="flex" style={{ alignItems: 'center' }}>
                          <Box>
                            <img src={DOCXFile} height="40px" />
                          </Box>
                          <Box margin="0 0 0 15px">
                            {File ? (
                              <>
                                <Text size="11px" color={Theme.PrimaryGrey}>
                                  File name:
                                </Text>
                                <Text block>{File.name}</Text>
                              </>
                            ) : null}
                          </Box>
                        </Box>
                        <Box
                          display="flex"
                          style={{ alignItems: 'center', justifyContent: 'flex-end' }}
                        >
                          <button className="remove_btn" onClick={() => setFile(null)}>
                            <i className="saf-close-circle" />
                          </button>
                        </Box>
                      </Grid>
                    </FileToUpload>
                  )}
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button onClick={onClose} pale color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button progress={isLoading} onClick={handleUpload} disabled={!File || !templateName}>
              Upload Template
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default UploadAsposeTemplateModal;
