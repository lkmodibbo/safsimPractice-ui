import { Box, Button, Modal, ModalBody, ModalFooter, Spacer, Text } from '@flexisaf/flexibull2';
import Achievement from 'assets/achievement-1.svg';
import SimpleAccordion from 'components/Accordion/SimpleAccordion';
import { Theme } from 'config/theme';
import { useDispatch } from 'react-redux';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { ListItem } from '..';
import { useOnboarding } from '../hooks/useOnboarding';

const Steps = styled.div`
  width: 30px;
  height: 30px;
  margin-right: 15px;
  border: 1px solid ${Theme.PrimaryFontColor};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 100px;
  position: relative;

  &::before {
    height: 300px;
    width: 10px;
    border: 1px solid ${Theme.PrimaryFontColor};
    position: absolute;
  }
`;

const HalfwayModal = () => {
  const dispatch = useDispatch();

  const isHalfwayModalOpen = useAppSelector((state) => state.users.isHalfwayModalOpen);
  const { Steps, currentStep, onCloseHalfwayModal } = useOnboarding();

  const width = useBreakpointValue({ base: '90%', md: '40vw' });
  const padding = useBreakpointValue({ base: '10px', md: '10px 30px' });
  const accordionWidth = useBreakpointValue({ base: '95%', md: 'auto' });
  // isHalfwayModalOpen;

  return (
    <Modal open={isHalfwayModalOpen} onClose={onCloseHalfwayModal} center>
      <ModalBody width={width}>
        <Box pad={padding}>
          <Box align="center" pad="30px 0 15px">
            <img src={Achievement} height={140} />
          </Box>
          <Box>
            <Box margin="auto">
              <Box align="center">
                <Text block bold size="20px">
                  Onboarding
                </Text>
              </Box>
              <Box pad="10px 0" align="center" margin="auto" width="auto">
                <Text color={Theme.PrimaryGrey} style={{ lineHeight: '24px' }}>
                  Great job! You have finished setting up all essential configurations. Our wizard
                  which has lots of in-built templates will continue to guide you through with the
                  academic configurations.
                </Text>
              </Box>
              <Box pad="10px 0">
                <Box width={accordionWidth} margin="0 auto">
                  <SimpleAccordion title="Academic Configuration Steps" defaultOpened>
                    <ul style={{ marginLeft: '-15px' }}>
                      {Steps?.filter((step) => !step.required).map((item) => {
                        let status;
                        if (currentStep?.index === item.index) {
                          status = 'current';
                        } else if (item?.status) {
                          status = 'done';
                        } else status = 'pending';
                        return (
                          <ListItem
                            status={status}
                            fontSize="10px"
                            indicatorSize="12px"
                            key={item?.description}
                          >
                            {item?.description}
                          </ListItem>
                        );
                      })}
                    </ul>
                  </SimpleAccordion>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="15px 30px" display="flex" style={{ justifyContent: 'flex-end' }}>
            <Box>
              {/* <Button
                color={Theme.PrimaryColor}
                pale
                onClick={() => onCloseHalfwayModal(true)}
                spaceRight
              >
                <Text>Let's go a bit further</Text>
              </Button> */}
              <Button color={Theme.PrimaryColor} onClick={() => onCloseHalfwayModal(true)}>
                <Text>Continue</Text>
              </Button>
            </Box>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default HalfwayModal;
