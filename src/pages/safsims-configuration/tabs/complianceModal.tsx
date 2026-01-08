import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useState } from 'react';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const InforBubble = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: ${(props) => props.bgColor};
  padding: 26px 22px;
  display: flex;
  justify-content: space-between;
  margin: ${(props) => props.margin};
`;

export const ComplianceInfo = () => {
  return (
    <InforBubble bgColor={Theme.PrimaryYellow} margin="0 0 20px 0">
      <Box display="flex" width="80%" style={{ alignItems: 'center' }}>
        <Box>
          <Text size={Theme.H3}>
            {' '}
            <i className="saf-shield-search" />{' '}
          </Text>
        </Box>
        <Box margin="0 0 0 15px">
          <Text uppercase bold block size={'16px'} style={{ fontWeight: '700' }}>
            {' '}
            Online Payment setup incomplete!!!
          </Text>
          <Spacer space={5} />
          <Text>Please contact your school admin for more information.</Text>
        </Box>
      </Box>
    </InforBubble>
  );
};

export const ComplianceWarning = () => {
  const [open, setOpen] = useState(false);

  const modalWidth = useBreakpointValue({ base: '90%', md: '65vw' });

  return (
    <>
      <InforBubble bgColor={Theme.PrimaryYellow} margin="0 0 20px 0">
        <Box display="flex" width="80%" style={{ alignItems: 'center' }}>
          <Box>
            <Text size={Theme.H3}>
              {' '}
              <i className="saf-sms-tracking" />{' '}
            </Text>
          </Box>
          <Box margin="0 0 0 15px">
            <Text uppercase bold block size={'16px'} style={{ fontWeight: '700' }}>
              {' '}
              Compliance Warning !!!
            </Text>
            <Spacer space={5} />
            <Text>
              In order to ensure compliance with Paystack, we require you to submit certain
              compliance documents (Ministry of Education Approval) to{' '}
              <a href="mailto:compliance@safsims.com">compliance@safsims.com</a> before receiving
              your online payment.{' '}
              <a href="javascript:void()" onClick={() => setOpen(true)}>
                Read More...
              </a>
            </Text>
          </Box>
        </Box>
      </InforBubble>

      <Modal onClose={() => setOpen(false)} open={open}>
        <ModalBody width={modalWidth}>
          <ModalClose onClick={() => setOpen(false)}>&times;</ModalClose>
          <Box pad="20px 30px 10px 30px">
            <h2>Compliance Document Submission Required</h2>
          </Box>
          <Box pad="10px 30px 20px 30px">
            <Text>
              <p>
                Dear Valued Customer,
                <br />
                <br />
                In order to ensure compliance with Online Payment Gatway, we require you to submit
                certain compliance documents before receiving your online payment. This is a
                standard procedure to safeguard both your interests and ours.
                <br />
                <br />
                Please submit the following documents:
              </p>
              <ul>
                <li>Ministry of Education Approval</li>
                <li>Any additional information or format requirements</li>
              </ul>
              <br />
              <b>Submission Process: </b> <br />
              <ol>
                <li>Scan or take clear photos of the required documents.</li>
                <li>Attach the documents to an email..</li>
                <li>
                  Send the email to{' '}
                  <b>
                    <a href="mailto:compliance@safsims.com">compliance@safsims.com</a>
                  </b>{' '}
                  with the subject line that includes your school name.
                </li>
              </ol>
              <b>Verification Process: </b> <br />
              <p>
                Our team will review your submitted documents promptly. You will receive an
                automated confirmation email upon successful submission. Please allow 2 working days
                for document verification.
              </p>
              <br />
              <b>Important Notes: </b> <br />
              <ul>
                <li>Ensure that the attached documents are clear and legible.</li>
                <li> Include your school name in the email subject for faster processing.</li>
              </ul>
              <b>Email Address for Document Submission:</b>
              <br />
              <b>
                <a href="mailto:compliance@safsims.com">compliance@safsims.com</a>
              </b>
              <br />
              <p>
                Thank you for your cooperation and understanding. If you have any questions or
                encounter issues during the submission process, feel free to reach out to our
                customer support at support@safsims.com.
              </p>
              <p>We appreciate your commitment to compliance and look forward to serving you.</p>
            </Text>
          </Box>
          <ModalFooter>
            <Box pad="20px" align="right">
              <Button
                pale
                onClick={() => setOpen(false)}
                color="rgba(0,0,0,0)"
                fontColor={Theme.PrimaryGrey}
                iconLeft={<i className="flexibull-angle-left" />}
              >
                Close
              </Button>
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>
    </>
  );
};
