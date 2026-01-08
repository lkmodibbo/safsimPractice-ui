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

const TermAndConditions = ({ close, open }) => {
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
              Terms & Conditions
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
            <Text size={Theme.H6} bold>
              {' '}
              1. Introduction{' '}
            </Text>
            <Spacer />
            <Text size="14px" block style={{ lineHeight: '25px' }}>
              These Terms and Conditions ("Terms") govern your access to and use of the SAFSIMS
              platform ("Platform"), including its website, web application, and mobile applications
              for teachers and parents (collectively, "Applications"), provided by FlexiSAF Edusoft
              Limited ("FlexiSAF"). By accessing or using the Platform, you agree to be bound by
              these Terms. If you do not agree to all of the Terms, you are not authorized to use
              the Platform. <br />
              <br />
              By accessing or using SAFSIMS, you acknowledge that you have read, understood, and
              agree to be bound by these Terms.
            </Text>
            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              2. Definitions{' '}
            </Text>
            <Spacer />
            <ul>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  <b>Platform:</b> Refers to the SAFSIMS website, web application, and mobile
                  applications for teachers and parents.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  <b>User:</b> Refers to any individual or entity authorized to access and use the
                  Platform, including:
                  <ul style={{ listStyleType: 'circle', margin: '10px 0' }}>
                    <li style={{ marginBottom: '5px' }}>
                      <Text>
                        <b>School Owner:</b> The entity subscribing to SAFSIMS on behalf of the
                        school.
                      </Text>
                    </li>
                    <li style={{ marginBottom: '5px' }}>
                      <Text>
                        <b>School Administrator:</b> An individual authorized by the School Owner to
                        manage SAFSIMS within the school.
                      </Text>
                    </li>
                    <li style={{ marginBottom: '5px' }}>
                      <Text>
                        <b>Teacher:</b> An individual authorized by the School Administrator to
                        utilize SAFSIMS to manage their class activities.
                      </Text>
                    </li>
                    <li style={{ marginBottom: '5px' }}>
                      <Text>
                        <b>Parent:</b> An individual authorized by the School Administrator to
                        access their child's information and school activities through SAFSIMS.
                      </Text>
                    </li>
                    <li style={{ marginBottom: '5px' }}>
                      <Text>
                        <b>Student:</b> An individual authorized by the School Administrator to
                        access specific features of SAFSIMS for taking exams, assignments, and other
                        learning activities under the supervision of Teachers and Parents.
                      </Text>
                    </li>
                  </ul>
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  <b>Content:</b> Refers to any data, information, or materials uploaded, submitted,
                  or stored within the Platform by Users.
                </Text>
              </li>
            </ul>

            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              3. Access and Use{' '}
            </Text>
            <Spacer />
            <Text size="14px" bold>
              {' '}
              3.1 Eligibility:{' '}
            </Text>
            <Spacer />
            <ul>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  School Owners must be legally authorized representatives of the school.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  School Administrators, Teachers, and Parents must be at least 18 years old.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  Students must be of an age appropriate for using the Platform under the direct
                  supervision of Teachers and Parents.
                </Text>
              </li>
            </ul>
            <Spacer />
            <Text size="14px" bold>
              {' '}
              3.2 Account Creation:{' '}
            </Text>
            <Spacer />
            <ul>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">School Owners create an account to subscribe to SAFSIMS.</Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  School Administrators, Teachers, and Parents are required to create individual
                  accounts for access granted by the School Owner or Administrator.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  Users are responsible to provide accurate, current, and complete information when
                  creating their accounts, and to update the information promptly if it changes.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  Users are responsible for maintaining the confidentiality of their account
                  information and for all activities that occur under their accounts.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  Users are to notify their school or FlexiSAF immediately of any unauthorized use
                  of their account or any other breach of security
                </Text>
              </li>
            </ul>
            <Spacer />
            <Text size="14px" bold>
              {' '}
              3.3 Acceptable Use:{' '}
            </Text>
            <Spacer />
            <ul>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  You agree to use the Platform in a lawful manner and in accordance with all
                  applicable laws and regulations.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  You will not use the Platform for any purpose that is prohibited by these Terms or
                  that is harmful to the Platform or others.
                </Text>
              </li>
            </ul>

            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              4. Content{' '}
            </Text>
            <Spacer />
            <Text size="14px" bold>
              {' '}
              4.1 User Responsibility:{' '}
            </Text>
            <Spacer />
            <ul>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  Each User is solely responsible for all Content they upload, submit, or store
                  within the Platform.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  Users represent and warrant that they have all necessary rights and permissions to
                  use, distribute, and share such Content.
                </Text>
              </li>
            </ul>
            <Spacer />
            <Text size="14px" bold>
              {' '}
              4.2 Company Ownership:{' '}
            </Text>
            <Spacer />
            <ul>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  FlexiSAF claims no ownership rights over your Content, but you grant FlexiSAF a
                  non-exclusive, royalty-free license to use, reproduce, modify, publish,
                  distribute, and translate your Content solely for the purpose of providing and
                  improving the Platform.
                </Text>
              </li>
            </ul>
            <Spacer />
            <Text size="14px" bold>
              {' '}
              4.3 Prohibited Conduct:{' '}
            </Text>

            <Text size="14px">You agree not to:</Text>
            <Spacer />
            <ul>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  Use SAFSIMS for any unlawful purpose or in any way that violates these Terms;
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  Use SAFSIMS to impersonate any person or entity, or to falsely state or otherwise
                  misrepresent your affiliation with any person or entity;
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  Interfere with or disrupt the operation of SAFSIMS or the servers or networks used
                  to make SAFSIMS available;
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  Attempt to gain unauthorized access to SAFSIMS or any other user's account;
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  Transmit any viruses, worms, defects, Trojan horses, or any other items of a
                  destructive nature through SAFSIMS;
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  Use any robot, spider, scraper, or other automated means to access SAFSIMS for any
                  purpose without our express written permission.
                </Text>
              </li>
            </ul>
            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              5. Intellectual Property Rights{' '}
            </Text>
            <Spacer />
            <Text size="14px" block style={{ lineHeight: '25px' }}>
              The Platform and all intellectual property rights associated with it, including
              trademarks, copyrights, and patents, are the exclusive property of FlexiSAF. You are
              granted a non-exclusive, non-transferable license to use the Platform in accordance
              with these Terms. You may not modify, reproduce, distribute, create derivative works
              of, publicly display, publicly perform, republish, download, store, or transmit any
              content of SAFSIMS without the prior written consent of FlexiSAF.
            </Text>
            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              6. Fees and Payment{' '}
            </Text>
            <Spacer />
            <Spacer />
            <Text size="14px" bold>
              {' '}
              6.1 Subscription Fees:{' '}
            </Text>
            <Spacer />
            <ul>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  School Owners agree to pay the applicable subscription fees for their chosen plan.
                </Text>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  Parents agree to pay any transaction related charges while paying school fees
                  through our payment gateway partners.
                </Text>
              </li>
            </ul>
            <Spacer />
            <Text size="14px" bold>
              {' '}
              6.2 Payment Methods:{' '}
            </Text>
            <Spacer />
            <ul>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  FlexiSAF offers various payment methods, which may be subject to additional terms
                  and conditions.
                </Text>
              </li>
            </ul>
            <Spacer />
            <Text size="14px" bold>
              {' '}
              6.3 Refund Policy:{' '}
            </Text>
            <Spacer />
            <ul>
              <li style={{ marginBottom: '8px' }}>
                <Text size="14px">
                  FlexiSAF offers free trial for new subscribers, however, once the trial elapses,
                  FlexiSAF does not offer a refund once subscription has been paid.
                </Text>
              </li>
            </ul>
            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              7. Termination{' '}
            </Text>
            <Spacer />
            <Text size="14px" block style={{ lineHeight: '20px' }}>
              Users may terminate their access by contacting FlexiSAF. All provisions of these Terms
              which by their nature should survive termination shall survive termination.
            </Text>
            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              8. Limitation of Liability{' '}
            </Text>
            <Spacer />
            <Text size="14px" block style={{ lineHeight: '25px' }}>
              To the fullest extent permitted by applicable law, FlexiSAF shall not be liable for
              any direct, indirect, incidental, special, consequential, or exemplary damages,
              including but not limited to damages for loss of profits, goodwill, use, data, or
              other intangible losses arising out of or in connection with your use of or inability
              to use SAFSIMS.
            </Text>
            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              9. Disclaimer of Warranties{' '}
            </Text>
            <Spacer />
            <Text size="14px" block style={{ lineHeight: '25px' }}>
              The platform provided "as is" and "as available" without warranty of any kind, express
              or implied, including but not limited to the warranties of mechantability, fitness for
              a particular purpose, and non-infringement. FlexiSAF does not warrant that the
              platform will be uninterrupted, error-free, or virus-free.
            </Text>
            <Spacer space={20} />
            <Text size={Theme.H6} bold>
              {' '}
              10. Modifications to Terms{' '}
            </Text>
            <Spacer />
            <Text size="14px" block style={{ lineHeight: '25px' }}>
              FlexiSAF reserves the right to modify or update these Terms at any time, with or
              without prior notice. Any changes to these Terms will be effective immediately upon
              posting on the SAFSIMS website or within the SAFSIMS application.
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

export default TermAndConditions;
