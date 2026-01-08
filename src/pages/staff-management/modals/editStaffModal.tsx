import {
  Box,
  Button,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Spacer,
  Tabs,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import DOCX from 'assets/doc_icon.svg';
import PDF from 'assets/pdf_icon.svg';
import { FileUploader, ImgUploader } from 'components/fileUploader';
import { Theme } from 'config/theme';
import { EditFileType, ProfileImg } from './../styles';

const BioData = () => {
  return (
    <Box pad="10px 60px">
      <Grid default="30% 70%">
        <Box>
          <Box>
            <ProfileImg src="https://picsum.photos/235/235" square />
            <ImgUploader noBorder size="Maximum size 2.5mb" />
          </Box>
        </Box>
        <Box>
          <Grid default="49% 49%">
            <Box pad="22px 0">
              <Input width="100%" placeholder="Enter first name" label="First Name" />
            </Box>
            <Box pad="22px 0">
              <Input width="100%" placeholder="Enter Surname" label="Surname" />
            </Box>
            <Box pad="22px 0">
              <Input width="100%" placeholder="Enter Other name" label="Other Name" />
            </Box>
            <Box pad="22px 0">
              <Input width="100%" placeholder="Enter email address" label="Email Address" />
            </Box>
            <Box pad="22px 0">
              <Input width="100%" placeholder="Enter phone number" label="Phone Number" />
            </Box>
            <Box pad="22px 0">
              <Input
                width="100%"
                placeholder="Enter email address"
                label="Date of Birth"
                type="date"
              />
            </Box>
            <Box pad="22px 0">
              <Select
                block
                placeholder="Select marital status"
                label="Marital Status"
                options={[
                  { label: 'My value', value: 'My value' },
                  { label: 'My value2', value: 'My value2' },
                  { label: 'My value3', value: 'My value3' },
                ]}
              />
            </Box>
            <Box pad="22px 0">
              <Select
                block
                placeholder="Select country"
                label="Country"
                options={[
                  { label: 'My value', value: 'My value' },
                  { label: 'My value2', value: 'My value2' },
                  { label: 'My value3', value: 'My value3' },
                ]}
              />
            </Box>
            <Box pad="22px 0">
              <Select
                block
                placeholder="Select state of origin"
                label="State of Origin"
                options={[
                  { label: 'My value', value: 'My value' },
                  { label: 'My value2', value: 'My value2' },
                  { label: 'My value3', value: 'My value3' },
                ]}
              />
            </Box>
            <Box pad="22px 0">
              <Select
                block
                placeholder="Select local government area"
                label="Local Government Area"
                options={[
                  { label: 'My value', value: 'My value' },
                  { label: 'My value2', value: 'My value2' },
                  { label: 'My value3', value: 'My value3' },
                ]}
              />
            </Box>
          </Grid>
          <Grid default="100%">
            <Box pad="22px 0">
              <TextArea
                name="Enter home/contact address"
                label="Home Address"
                width="100%"
                height="200px"
              />
            </Box>
          </Grid>
        </Box>
      </Grid>
    </Box>
  );
};

const OtherInformation = () => {
  return (
    <Box pad="10px 60px">
      <Text block bold size="14px" style={{ margin: '5px 0' }}>
        Next of Kin Information
      </Text>
      <Text block size="11px">
        {' '}
        Fill the field below to provide your next of kin information.{' '}
      </Text>
      <Spacer />
      <Box style={{ borderBottom: '1px solid #d1d1d1' }} />

      <Box pad="25px 0">
        <Grid default="33% 33% 32%">
          <Box pad="22px 0">
            <Input
              width="100%"
              placeholder="Enter next of kin first name"
              label="Next of Kin First Name"
            />
          </Box>
          <Box pad="22px 0">
            <Input
              width="100%"
              placeholder="Enter next of kin surname"
              label="Next of Kin Surname"
            />
          </Box>
          <Box pad="22px 0">
            <Input
              width="100%"
              placeholder="Enter next of kin other name"
              label="Next of Kin Other Name"
            />
          </Box>
          <Box pad="22px 0">
            <Input
              width="100%"
              placeholder="Enter next of kin relationship"
              label="Next of Kin Relationship"
            />
          </Box>
          <Box pad="22px 0">
            <Input
              width="100%"
              placeholder="Enter next of kin email address"
              label="Next of Kin Email Address"
            />
          </Box>
          <Box pad="22px 0">
            <Input
              width="100%"
              placeholder="Enter next of kin phone number"
              label="Next of Kin Phone Number"
            />
          </Box>
        </Grid>
        <Grid default="100%">
          <Box pad="22px 0">
            <TextArea
              name="Enter next of kin address"
              label="Next of Kin Address"
              width="100%"
              height="200px"
            />
          </Box>
        </Grid>
      </Box>
    </Box>
  );
};

const PersonalDocs = () => {
  return (
    <Box pad="10px 0" width="70%" centered>
      <Box pad="22px 0">
        <FileUploader label="Files supported: Pdf, Docx, Png" />
      </Box>
      <Box margin="20px 0 0 0">
        <EditFileType>
          <img src={PDF} alt="pdf" />
          <Text size="16px">Name of file</Text>
          <i className="saf-trash" />
        </EditFileType>
        <br />
        <EditFileType>
          <img src={DOCX} alt="docx" />
          <Text size="16px">Name of file</Text>
          <i className="saf-trash" />
        </EditFileType>
      </Box>
    </Box>
  );
};

export default function EditStaffModal({ open, close }) {
  return (
    <Modal onClose={close} open={open} center={false}>
      <ModalBody width="70vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="10px 30px">
          <h1>Edit Staff</h1>
        </Box>
        <Box pad="10px 30px">
          <Tabs padContent="35px 0 0 0" bgColor={Theme.PrimaryWhite}>
            <div
              // @ts-ignore
              label="Bio-Data"
              persist={false}
            >
              <BioData />
            </div>
            <div
              // @ts-ignore
              label="Other Information"
              persist={false}
            >
              <OtherInformation />
            </div>
            <div
              // @ts-ignore
              label="Personal Documents"
              persist={false}
            >
              <PersonalDocs />
            </div>
          </Tabs>
        </Box>
        <ModalFooter>
          <Box pad="15px 30px" align="right">
            <Button
              pale
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              iconfontColor={Theme.PrimaryGrey}
            >
              Cancel
            </Button>
            <Button iconRight={<i className="flexibull-right" />}>Request Edit</Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
}
