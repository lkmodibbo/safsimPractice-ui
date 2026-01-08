import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalFooter,
  Notify,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import PdfFile from 'assets/pdf_file.svg';
import { FileUploader } from 'components/fileUploader';
import { Theme } from 'config/theme';
import { StaffDto } from 'generated';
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
  documentUpload: (staff_id: string, id: string, data: FormData) => void;
  staff: StaffDto;
  onClose: (val: boolean) => void;
  isLoading: boolean;
}

const UploadDocumentModal = ({
  open,
  documentUpload,
  staff,
  onClose,
  isLoading,
}: IUploadDocumentModal) => {
  const [File, setFile] = useState<any>(null);

  const handleUpload = () => {
    const data = new FormData();
    data.append('document', File);
    documentUpload(staff?.staff_id || '', staff.id || '', data);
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
              <Text size="25px">Personal Document</Text>
            </Box>
            <Box>
              <Text block bold size="14px" style={{ margin: '5px 0' }}>
                Upload PDF File
              </Text>
              <Text block size="11px">
                {' '}
                Select your PDF file from your computer to upload it using that uploader provided
                for you below{' '}
              </Text>
              <Spacer />
              <Box style={{ borderBottom: '1px solid #d1d1d1' }} />

              <Box pad="25px 0">
                <Box>
                  {File === null ? (
                    <FileUploader
                      onChange={(e) => handleFile(e)}
                      label="Files supported: Pdf"
                      size="Maximum size 2.5mb"
                      accept="application/pdf"
                    />
                  ) : (
                    <FileToUpload>
                      <Grid default="2fr 1fr">
                        <Box display="flex" style={{ alignItems: 'center' }}>
                          <Box>
                            <img src={PdfFile} height="40px" />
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
                            <i className="saf-fi-rr-cross-small" />
                          </button>
                        </Box>
                      </Grid>
                    </FileToUpload>
                  )}

                  {/* {File ? (<p>File: {File.name}</p>) : null} */}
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
            <Button progress={isLoading} onClick={handleUpload} disabled={!File}>
              Upload Document
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default UploadDocumentModal;
