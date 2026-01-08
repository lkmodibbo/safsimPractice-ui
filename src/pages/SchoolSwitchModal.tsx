import {
  Avatar,
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { User } from 'generated';
import localforage from 'localforage';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import { selectCurrentUser } from 'redux/users/selectors';
import config from 'utils/config';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const { API_BASE_URL } = config;

type Props = {
  open: boolean;
  close: () => void;
  schoolList: User[];
};

const SchoolSwitchModal = ({ open, close, schoolList }: Props) => {
  const width = useBreakpointValue({ base: '90%', md: '400px' });

  const currentUser = useSelector(selectCurrentUser);
  const currentSchoolInfo = useSelector(selectSchoolInfo);

  const [selectedSchool, setSelectedSchool] = useState<User>({});

  const onSwitch = async () => {
    const school_id = selectedSchool?.basic_school_information_dto?.school_id;
    const access_token: any = await localforage.getItem('access_token');
    window.location.href = `${API_BASE_URL?.replace('api', school_id)}/switch/${access_token}/${
      currentUser?.email
    }/`;
  };

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width} style={{ background: '#FFF' }}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h2>Switch School</h2>
          <p>Select the school you want to switch to.</p>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Box display="flex">
            <Box style={{ width: '100%' }}>
              <Box style={{ maxHeight: '55vh', overflowY: 'scroll' }}>
                {schoolList?.map((school) => {
                  if (!school?.basic_school_information_dto?.school_id) {
                    return null;
                  }
                  const currentSchool =
                    currentSchoolInfo?.basic_school_information_dto?.school_id ===
                    school?.basic_school_information_dto?.school_id;
                  const isActive =
                    selectedSchool?.basic_school_information_dto?.school_id ===
                    school?.basic_school_information_dto?.school_id;
                  return (
                    <Box
                      key={school?.basic_school_information_dto?.school_id}
                      pad="20px 15px"
                      margin="2px 0"
                      style={{
                        borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}`,
                        alignItems: 'center',
                        cursor: 'pointer',
                        opacity: currentSchool ? 0.8 : 1,
                      }}
                      onClick={
                        currentSchool || isActive ? () => {} : () => setSelectedSchool(school)
                      }
                    >
                      <Grid default="50px auto 30px" md="50px auto 30px" sm="50px auto 30px">
                        {school?.basic_school_information_dto?.logo ? (
                          <Avatar
                            src={school?.basic_school_information_dto?.logo}
                            size="45px"
                            style={{ borderRadius: Theme.PrimaryRadius }}
                          />
                        ) : (
                          <div />
                        )}
                        <Box pad="5px">
                          <Text
                            block
                            bold
                            color={isActive ? Theme.PrimaryColor : Theme.PrimaryFontColor}
                          >
                            {school?.basic_school_information_dto?.school_name}
                          </Text>
                          <Text>{school?.basic_school_information_dto?.motto}</Text>
                        </Box>
                        {isActive && (
                          <Box pad="5px" style={{ alignContent: 'center' }}>
                            <i
                              className="saf-shield-tick"
                              style={{ color: Theme.PrimaryColor, fontSize: '25px' }}
                            />
                          </Box>
                        )}
                      </Grid>
                    </Box>
                  );
                })}
              </Box>
              <Box pad="10px 0">
                <Button
                  disabled={!selectedSchool?.basic_school_information_dto?.school_id}
                  onClick={() => onSwitch()}
                  block
                >
                  Continue
                </Button>
              </Box>
            </Box>
          </Box>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default SchoolSwitchModal;
