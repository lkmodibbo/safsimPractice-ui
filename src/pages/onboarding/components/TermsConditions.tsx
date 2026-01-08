import { Box, Button, Checkbox, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import ClassLevelModal from '../modals/ClassLevelModal';
import { Props } from './interfaces';

const TermsConditions = ({ handleNextClick, handlePrevClick }: Props) => {
  const width = useBreakpointValue({ base: '97%', md: '45%' });
  const [modal, setModal] = useState<boolean>(false);
  return (
    <Box maxHeight="90vh" height="90vh">
      <Box pad="20px 0">
        <Text block bold size="17px">
          Terms & Conditions
        </Text>
      </Box>

      <Box width={width} margin="0 auto">
        <Spacer space={20} />
        <Box pad="15px 10px" style={{ textAlign: 'left' }}>
          <Button
            spaceRight
            pale
            round
            height={30}
            width={80}
            pad="0 20px"
            color="grey"
            fontColor="grey"
            iconLeft={<i className="flexibull-left" />}
            onClick={() => {
              handlePrevClick();
            }}
          >
            <Text size={Theme.Paragraph}>Back</Text>
          </Button>
        </Box>
        <Box
          pad="15px 30px 20px 30px"
          style={{
            border: '1px solid #D8D8E3',
            textAlign: 'left',
            overflowY: 'scroll',
            height: '500px',
          }}
        >
          <Text block bold color={Theme.PrimaryColor} size="24px">
            SAFSIMS Terms and Conditions
          </Text>
          <Spacer space={10} />
          <Text bold size="18px">
            Your Agreement
          </Text>
          <Spacer space={10} />
          <Box>
            <Text>
              <p>
                FlexiSAF Edusoft Limited ("FlexiSAF") is committed to protecting the privacy of our
                users ("Users") in accordance with the NDPR and GDPR regulations. This Privacy
                Policy ("Policy") explains how we collect, use, and disclose information in
                connection with the SAFSIMS platform ("Platform"), including its website, web
                application, and mobile applications for teachers and parents (collectively,
                "Applications").
              </p>
              <p>
                <b>1. Information We Collect </b> <br />
                We collect the following types of information from Users:
                <ul>
                  <li>
                    School Information: School name, address, contact information, and other
                    relevant details provided by the School Owner during the subscription process.
                  </li>
                  <li>
                    User Information: Name, email address, phone number, and other information
                    provided by Users during account creation or as authorized by the School
                    Owner/Administrator.
                  </li>
                  <li>
                    Student Information: Name, identification number, grade level, and other
                    information provided by the School Owner/Administrator with. This information
                    may also include academic performance data, attendance records, and disciplinary
                    reports, as authorized by the school.
                  </li>
                  <li>
                    Usage Data: Information about how Users interact with the Platform, such as IP
                    address, device information, browsing activity, and access times.
                  </li>
                </ul>
              </p>
              <p>
                <b>2. How We Use Your Information </b> <br />
                We use the information we collect for the following purposes:
                <ul>
                  <li>To provide and maintain the Platform and its features.</li>
                  <li>
                    To communicate with Users regarding their accounts, subscriptions, and platform
                    updates.
                  </li>
                  <li>
                    To personalize the user experience and content based on user preferences and
                    activity.
                  </li>
                  <li>
                    To fulfill requests from School Owners/Administrators, such as providing student
                    reports or facilitating communication between parents and teachers.
                  </li>
                  <li>To improve the Platform and develop new features and services.</li>
                  <li>To comply with legal and regulatory requirements.</li>
                </ul>
              </p>
              <p>
                <b>3. Sharing Your Information </b> <br />
                We share your information with the following entities:
                <ul>
                  <li>
                    School Owners/Administrators: We share User information, including student
                    information, with School Owners/Administrators who have authorized access to
                    manage the Platform for their schools.
                  </li>
                  <li>
                    Service Providers: We may share your information with third-party service
                    providers who help us operate and maintain the Platform, such as data storage
                    providers or communication platforms. These service providers are contractually
                    obligated to keep your information confidential and secure.
                  </li>
                </ul>
              </p>
              <p>
                <b>4. Data Retention </b> <br />
                We retain your information for as long as necessary to fulfill the purposes
                described in this Policy, unless a longer retention period is required or permitted
                by law.
              </p>
              <p>
                <b>5. Your Choices and Rights </b> <br />
                You have certain choices and rights regarding your information:
                <ul>
                  <li>
                    Access: You may request access to your personal information by contacting
                    FlexiSAF.
                  </li>
                  <li>
                    Correction: You may request to correct inaccurate or incomplete personal
                    information.
                  </li>
                  <li>
                    Deletion: You may request to delete your personal information, subject to
                    certain exceptions.
                  </li>
                  <li>
                    Withdrawal of Consent: You may withdraw your consent to our processing of your
                    personal information at any time.
                  </li>
                </ul>
              </p>
              <p>
                <b> 6. Security </b> <br />
                We take appropriate technical and organizational measures to protect your
                information against unauthorized access, disclosure, alteration, or destruction.
                However, no internet transmission or electronic storage is completely secure, so we
                cannot guarantee the absolute security of your information.
              </p>
              <p>
                <b>7. Children's Privacy </b> <br />
                The Platform is used for school management and may collect personal information of
                children under the age of 13 as part of its functionality through the School
                Administrators/Owners. We are committed to protecting the privacy of all users,
                including children as required by applicable laws and regulations.
              </p>
              <p>
                <b>8.Changes to this Policy </b> <br />
                We may update this Policy from time to time. We will notify you of any changes by
                posting the new Policy on the Platform and may send you an email notification (if
                you have provided us with your email address).
              </p>
              <p>
                <b>9. Contact Us </b> <br />
                If you have any questions about this Policy, please contact us at{' '}
                <a href="mailto:info@flexisaf.com">info@flexisaf.com</a> <br />
                This Privacy Policy is incorporated into and subject to the SAFSIMS Terms and
                Conditions.
              </p>
            </Text>
          </Box>
        </Box>
        <Spacer space={30} />

        <Box display="flex" style={{ justifyContent: 'space-between' }}>
          <Checkbox label="I have read and accepted all terms and conditions" size="15px" />
          <Box>
            <Button
              height={40}
              width={100}
              pad="0 20px"
              onClick={() => {
                handleNextClick();
              }}
            >
              <Text size={Theme.H6}>Accept</Text>
            </Button>
          </Box>
        </Box>

        <Spacer space={20} />
      </Box>
      <ClassLevelModal open={modal} close={() => setModal(false)} />
    </Box>
  );
};

export default TermsConditions;
