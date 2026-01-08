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
import Complete_takeoff from 'assets/take-off-complete.svg';
import Start_takeoff from 'assets/take-off-ready.svg';
import { Theme } from 'config/theme';
import { ArmDto, ClassLevelDto, ManualPromotionRequest, StudentLiteDto } from 'generated';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTerm } from 'redux/configuration/selector';
import styled from 'styled-components';
import { SelectOptionType } from 'utils/types';
import usePromoteStudents from '../hooks/usePromoteStudent';

const Panel = styled(Box)`
  margin-top: 38px;
  border-radius: ${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0;
  border: 1px solid ${Theme.PrimaryBorderColor};
  position: sticky;
  bottom: 0;
  height: 120px;
  background-color: #fff;
  display: flex;

  .studentList {
    width: 50%;
    border-right: 1px solid ${Theme.PrimaryBorderColor};
    height: 100%;
    position: relative;

    & .flexi-select {
      height: 60px;
      border-right: 1px solid ${Theme.PrimaryBorderColor};
      & .flexi__control {
        border: none;
        /* border-right: 1px solid ${Theme.PrimaryBorderColor}; */
      }
    }

    & .flexi-input {
      height: 60px;
      width: 220px;
      border: none;
    }

    &::after {
      content: '→';
      border-radius: 100px;
      color: #fff;
      height: 48px;
      width: 48px;
      font-size: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: ${Theme.PrimaryFontColor};
      position: absolute;
      top: 30%;
      right: -24px;
      z-index: 10;
    }
  }
  .classList {
    width: 50%;
    background-color: #fafafa;
    height: 100%;
    border-radius: 0 ${Theme.SecondaryRadius} 0 0;
  }
`;

type currentTermType = {
  id: string;
};

interface IProps {
  open: boolean;
  close: () => void;
  defaultLevel: ClassLevelDto | undefined;
  totalStudents: number;
  selectedStudents: StudentLiteDto[];
  previousArm?: SelectOptionType;
  selectedLevel?: SelectOptionType;
  selectedTerm?: SelectOptionType;
  selectedArm: ArmDto | undefined;
  currentTerm: currentTermType;
  refetchClassMembers: () => void;
}

const PromotionModal = ({
  open,
  close,
  totalStudents,
  selectedStudents,
  selectedLevel,
  defaultLevel,
  previousArm,
  selectedArm,
  selectedTerm,
  currentTerm,
  refetchClassMembers,
}: IProps) => {
  const [complete, setComplete] = useState(false);

  const term_id = useSelector(selectCurrentTerm);
  const { loading, promoteStudents } = usePromoteStudents({
    callback: () => {
      setComplete(true);
      refetchClassMembers();
    },
  });

  const request: ManualPromotionRequest = {
    from_class_info_param: {
      class_level_id: defaultLevel?.id,
      arm_id: previousArm?.value,
      term_id: currentTerm.id,
    },
    to_class_info_param: {
      class_level_id: selectedLevel?.value,
      arm_id: selectedArm?.id,
      term_id: selectedTerm?.value,
    },
    student_ids: selectedStudents.map((student) => student.id!),
  };

  return (
    <Modal open={open} onClose={close} center>
      <ModalBody width="50vw">
        {!complete ? (
          <>
            <ModalClose onClick={close}>&times;</ModalClose>
            <Box>
              <Box width="60%" margin="50px auto" align="center">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <img src={Start_takeoff} />
                </div>
                <Box margin="20px 0">
                  <Text bold block uppercase>
                    Promotions!!!!
                  </Text>
                  <Spacer />
                  <Text>
                    You are about to promote <b>{selectedStudents.length}</b> of{' '}
                    {totalStudents + ' '}
                    students, are you sure you want to proceed with this action. If yes click the
                    Promote button, if no click the cancel button below
                  </Text>
                </Box>
                <Box align="left">
                  <Panel>
                    <div className="studentList">
                      <Box pad="20px">
                        <Text uppercase block size="10px">
                          from
                        </Text>
                        <Text block bold size="16px">
                          {defaultLevel?.short_name} {previousArm?.label}
                        </Text>
                        <Spacer space={30} />
                        <Text>{defaultLevel?.name}</Text>
                      </Box>
                    </div>
                    <div className="classList">
                      <Box pad="20px 20px 20px 50px">
                        <Text uppercase block size="10px">
                          to
                        </Text>
                        <Text block bold size="16px">
                          {selectedLevel?.extra} {selectedArm?.name}
                        </Text>
                        <Spacer space={30} />
                        <Text>{selectedLevel?.label}</Text>
                      </Box>
                    </div>
                  </Panel>
                </Box>
                <Spacer space={40} />
                {/* <Button pale color={Theme.PrimaryFontColor} fontColor={Theme.PrimaryFontColor}>
                  View promotion list
                </Button> */}
              </Box>
            </Box>
            <ModalFooter>
              <Box pad="20px 30px" display="flex">
                <Box width="50%">
                  <Button
                    pale
                    iconLeft={<i className="flexibull-left" />}
                    color="rgba(0,0,0,0)"
                    fontColor={Theme.PrimaryGrey}
                    onClick={close}
                  >
                    Cancel
                  </Button>
                </Box>

                <Box width="50%" align="right">
                  <Button onClick={() => promoteStudents(request)} progress={loading}>
                    Promote
                  </Button>
                </Box>
              </Box>
            </ModalFooter>
          </>
        ) : (
          <>
            <ModalClose onClick={close}>&times;</ModalClose>
            <Box>
              <Box width="60%" margin="50px auto" align="center">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <img src={Complete_takeoff} />
                </div>
                <Box margin="20px 0">
                  <Text bold block uppercase>
                    We have lift off
                  </Text>
                  <Spacer />
                  <Text>
                    All <b>{selectedStudents.length}</b> students have been promoted successfully
                  </Text>
                </Box>
                <Box align="left">
                  <Panel>
                    <div className="studentList">
                      <Box pad="20px">
                        <Text uppercase block size="10px">
                          from
                        </Text>
                        <Text block bold size="16px">
                          {defaultLevel?.short_name} {previousArm?.label}
                        </Text>
                        <Spacer space={30} />
                        <Text>{defaultLevel?.name}</Text>
                      </Box>
                    </div>
                    <div className="classList">
                      <Box pad="20px 20px 20px 50px">
                        <Text uppercase block size="10px">
                          to
                        </Text>
                        <Text block bold size="16px">
                          {selectedLevel?.extra} {selectedArm?.name}
                        </Text>
                        <Spacer space={30} />
                        <Text>{selectedLevel?.label}</Text>
                      </Box>
                    </div>
                  </Panel>
                </Box>
                <Spacer space={40} />
                <Button
                  onClick={() => {
                    close();
                    setComplete(false);
                  }}
                  color={Theme.PrimaryFontColor}
                  fontColor="#fff"
                >
                  Close
                </Button>
              </Box>
            </Box>
          </>
        )}
      </ModalBody>
    </Modal>
  );
};

export default PromotionModal;
