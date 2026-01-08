import {
  Box,
  Button,
  Checkbox,
  Modal,
  ModalBody,
  ModalFooter,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';

const PrivacyPolicy = ({ close, open }) => {
  return (
    <Modal onClose={close} open={open} style={{ height: '100vh', overflow: 'hidden' }}>
      <ModalBody width="50vw" style={{ maxHeight: '90vh' }}>
        <Box
          background={Theme.PrimaryWhite}
          style={{ borderRadius: Theme.PrimaryRadius, maxHeight: '80vh' }}
        >
          <Box
            pad="20px"
            display="flex"
            style={{
              borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text size={Theme.H6} style={{ fontWeight: '600' }}>
              Privacy Policy
            </Text>
            <Button
              pale
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
              onClick={close}
            >
              <Text>close</Text>
            </Button>
          </Box>
          <Box pad="20px" style={{ overflow: 'auto', maxHeight: '70vh' }}>
            <Text size="14px" block style={{ lineHeight: '25px' }}>
              FlexiSAF Edusoft Limited ("FlexiSAF") is committed to protecting the privacy of our
              users ("Users") in accordance with the NDPR and GDPR regulations. This Privacy Policy
              ("Policy") explains how we collect, use, and disclose information in connection with
              the SAFSIMS platform ("Platform"), including its website, web application, and mobile
              applications for teachers and parents (collectively, "Applications").
            </Text>
            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              1. Information We Collect{' '}
            </Text>
            <Text size="14px">We collect the following types of information from Users:</Text>
            <Spacer />
            <ul>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  <b>School Information:</b> School name, address, contact information, and other
                  relevant details provided by the School Owner during the subscription process..
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  <b>User Information:</b> Name, email address, phone number, and other information
                  provided by Users during account creation or as authorized by the School
                  Owner/Administrator.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  <b>Student Information:</b> Name, identification number, grade level, and other
                  information provided by the School Owner/Administrator with. This information may
                  also include academic performance data, attendance records, and disciplinary
                  reports, as authorized by the school.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  <b>Usage Data:</b> Information about how Users interact with the Platform, such as
                  IP address, device information, browsing activity, and access times.
                </Text>
              </li>
            </ul>
            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              2. How We Use Your Information{' '}
            </Text>
            <Text size="14px">We use the information we collect for the following purposes:</Text>
            <Spacer />
            <ul>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">To provide and maintain the Platform and its features.</Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  To communicate with Users regarding their accounts, subscriptions, and platform
                  updates.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  To personalize the user experience and content based on user preferences and
                  activity.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  To fulfill requests from School Owners/Administrators, such as providing student
                  reports or facilitating communication between parents and teachers.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  To improve the Platform and develop new features and services.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">To comply with legal and regulatory requirements.</Text>
              </li>
            </ul>

            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              3. Sharing Your Information{' '}
            </Text>
            <Text size="14px">We share your information with the following entities:</Text>
            <Spacer />
            <ul>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  <b>School Owners/Administrators:</b> We share User information, including student
                  information, with School Owners/Administrators who have authorized access to
                  manage the Platform for their schools.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  <b>Service Providers:</b> We may share your information with third-party service
                  providers who help us operate and maintain the Platform, such as data storage
                  providers or communication platforms. These service providers are contractually
                  obligated to keep your information confidential and secure.
                </Text>
              </li>
            </ul>

            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              4. Data Retention{' '}
            </Text>
            <Spacer />
            <Text size="14px" block style={{ lineHeight: '25px' }}>
              We retain your information for as long as necessary to fulfill the purposes described
              in this Policy, unless a longer retention period is required or permitted by law.
            </Text>

            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              5. Your Choices and Rights{' '}
            </Text>
            <Text size="14px">You have certain choices and rights regarding your information:</Text>
            <Spacer />
            <ul>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  <b>Access:</b> You may request access to your personal information by contacting
                  FlexiSAF.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  <b>Correction:</b> You may request to correct inaccurate or incomplete personal
                  information.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  <b>Deletion:</b> You may request to delete your personal information, subject to
                  certain exceptions.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  <b>Withdrawal of Consent:</b> You may withdraw your consent to our processing of
                  your personal information at any time.
                </Text>
              </li>
            </ul>
            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              6. Security{' '}
            </Text>
            <Spacer />
            <Text size="14px" block style={{ lineHeight: '20px' }}>
              We take appropriate technical and organizational measures to protect your information
              against unauthorized access, disclosure, alteration, or destruction. However, no
              internet transmission or electronic storage is completely secure, so we cannot
              guarantee the absolute security of your information.
            </Text>

            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              7. Children's Privacy{' '}
            </Text>
            <Spacer />
            <Text size="14px" block style={{ lineHeight: '20px' }}>
              The Platform is used for school management and may collect personal information of
              children under the age of 13 as part of its functionality through the School
              Administrators/Owners. We are committed to protecting the privacy of all users,
              including children as required by applicable laws and regulations.
            </Text>
            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              8. Changes to this Policy{' '}
            </Text>
            <Spacer />
            <Text size="14px" block style={{ lineHeight: '25px' }}>
              We may update this Policy from time to time. We will notify you of any changes by
              posting the new Policy on the Platform and may send you an email notification (if you
              have provided us with your email address).
            </Text>
            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              9. Contact Us{' '}
            </Text>
            <Spacer />
            <Text size="14px" block style={{ lineHeight: '25px' }}>
              If you have any questions about this Policy, please contact us at{' '}
              <a href="mailto:info@flexisaf.com">info@flexisaf.com</a> <br /> <br />
              This Privacy Policy is incorporated into and subject to the SAFSIMS Terms and
              Conditions.
            </Text>
          </Box>
        </Box>
        <ModalFooter>
          <Box
            pad="20px"
            display="flex"
            style={{
              borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: `${Theme.PrimaryWhite}`,
            }}
          >
            <Checkbox
              size="18px"
              label="I have read and accepted all terms and conditions"
              elevate="high"
            />
            <Button color={Theme.PrimaryColor}>
              <Text>Accept</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default PrivacyPolicy;
