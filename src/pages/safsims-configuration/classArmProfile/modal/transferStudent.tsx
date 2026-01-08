import {
  Avatar,
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { IClassSetting } from 'pages/safsims-configuration/session-terms/session-initialization/modal/components/interfaces';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { IClassArm, IClassInfo } from '../interface';
import { IStudentData } from '../students';

const RemoveBtn = styled.div`
  height: 20px;
  width: 20px;
  cursor: pointer;
  background: ${Theme.PrimaryRed};
  border-radius: 50px;
  color: #fff;
  /* position: absolute; */
  display: flex;
  align-items: center;
  justify-content: center;
  /* top: -5px;
  left: 10px; */
  margin-left: 20px;
  font-size: 16px;

  & span {
    margin-top: -2px;
    margin-right: -1px;
  }
`;

interface TagProps {
  name: string;
  id: string;
  img: any;
  remove: () => void;
}

const capitalizeWords = (str) => {
  return str
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const StudentTAG = ({ name, id, img, remove }: TagProps) => {
  return (
    <Box
      display="flex"
      round
      pad="10px 10px"
      background={Theme.PrimaryFade}
      style={{
        border: `1px solid ${Theme.PrimaryBorderColor}`,
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <Box display="inline-flex" style={{ alignItems: 'center', position: 'relative' }}>
        <Avatar src={img} name={name} size="30px" round />
        <Box style={{ marginLeft: '10px', width: '80%' }}>
          <Text
            block
            size={Theme.Paragraph}
            style={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {capitalizeWords(name)}
          </Text>
          <Text size="10px" color={Theme.PrimaryColor}>
            {id}
          </Text>
        </Box>
      </Box>
      <Text
        color={Theme.PrimaryRed}
        size={Theme.Small}
        style={{ marginLeft: '10px', cursor: 'pointer' }}
        onClick={remove}
      >
        Remove
        {/* <span> &times; </span> */}
      </Text>
    </Box>
  );
};

interface IProps {
  open: boolean;
  close: () => void;
  multiTransfer: IStudentData[];
  handleSingleSelection: (e: any, id: any) => void;
  list: (IClassInfo & {
    frontendId?: string | undefined;
  })[];
  classLevel: IClassSetting;
  arm: IClassArm;
  termId: string;
  transferStudentsAnotherArm: (data: any, callback: any) => void;
  transferLoading: boolean;
  clearList: () => void;
}

const TransferStudent = ({
  open,
  close,
  multiTransfer,
  handleSingleSelection,
  list,
  classLevel,
  arm,
  termId,
  transferStudentsAnotherArm,
  transferLoading,
  clearList,
}: IProps) => {
  const [selectedLevel, setSelectedLevel] = useState('');
  const [selectedLevelName, setSelectedLevelName] = useState('');

  useEffect(() => {
    if (!multiTransfer.length) close();
  }, [multiTransfer, close]);

  const [note, setNote] = useState(false);

  const submitTransfer = () => {
    const data = {
      class_info_param: {
        class_level_id: classLevel.id,
        term_id: termId,
        arm_id: selectedLevel,
      },
      student_ids: multiTransfer.map((student) => student.id),
    };

    transferStudentsAnotherArm(data, clearList);
  };

  const handleSelectArm = (e) => {
    setSelectedLevelName(e.label);
    setSelectedLevel(e.value);
  };

  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="50vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box
          background="#F7F9FC"
          pad="40px"
          style={{
            borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
          }}
        >
          <Text size={Theme.H6}>Transfer Student</Text>
          <Box margin="50px 0 0">
            <Box margin="20px 0 0">
              <Grid default="repeat(3, 1fr)" gap="20px">
                {multiTransfer.map((student) => (
                  // <StudentTAG
                  //   img={student.profile_pic}
                  //   name={student.name}
                  //   id={student.student_id}
                  //   remove={() =>
                  //     handleSingleSelection(
                  //       {
                  //         stopPropagation: () => {},
                  //         target: { checked: false },
                  //       },
                  //       student.id,
                  //     )
                  //   }
                  // />
                  <Box display="inline-flex" style={{ alignItems: 'center', position: 'relative' }}>
                    <Avatar src={student.profile_pic} name={student.name} size="30px" round />
                    <Box style={{ marginLeft: '10px', width: '50%' }}>
                      <Text
                        block
                        size={Theme.Paragraph}
                        style={{
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {capitalizeWords(student.name)}
                      </Text>
                      <Text size="10px" color={Theme.PrimaryColor}>
                        {student.student_id}
                      </Text>
                    </Box>
                    <RemoveBtn
                      onClick={() =>
                        handleSingleSelection(
                          {
                            stopPropagation: () => {},
                            target: { checked: false },
                          },
                          student.id,
                        )
                      }
                    >
                      <span>&times;</span>
                    </RemoveBtn>
                  </Box>
                ))}
              </Grid>
            </Box>
          </Box>
        </Box>
        <ModalFooter>
          {note ? (
            <Box
              pad="40px"
              background="#fff"
              style={{
                borderRadius: `0 0 ${Theme.SecondaryRadius} ${Theme.SecondaryRadius}`,
              }}
            >
              <Text block color={Theme.PrimaryGrey}>
                Note:
              </Text>
              <Spacer />
              <Text size="12px" style={{ margin: '15px 0 0 0' }}>
                You are about to transfer the above students from{' '}
                <b>{`${classLevel.short_name} ${arm.name}`}</b> to{' '}
                <b style={{ color: `${Theme.PrimaryColor}` }}>{selectedLevelName}</b>, are you sure
                you want to continue with this process?
              </Text>
              <Box margin="20px 0 0">
                <Grid default="auto max-content" gap="30px">
                  <Box></Box>
                  <Box align="right" margin="17px 0 0">
                    <Button
                      onClick={() => setNote(!note)}
                      pale
                      color={Theme.PrimaryGrey}
                      fontColor={Theme.PrimaryGrey}
                      spaceRight
                    >
                      <Text>Go back</Text>
                    </Button>
                    <Button
                      progress={transferLoading}
                      onClick={() => submitTransfer()}
                      color={Theme.PrimaryGreen}
                    >
                      <Text>Yes, Transfer</Text>
                    </Button>
                  </Box>
                </Grid>
              </Box>
            </Box>
          ) : (
            <Box
              pad="40px"
              background="#fff"
              style={{
                borderRadius: `0 0 ${Theme.SecondaryRadius} ${Theme.SecondaryRadius}`,
              }}
            >
              {list.length ? (
                <>
                  <Text size={Theme.H6} color={Theme.PrimaryFontColor}>
                    Transferring to
                  </Text>
                  <Box margin="20px 0 0">
                    <Grid default="minmax(auto, 400px) auto" gap="30px" alignItems="center">
                      <Select
                        style={{ width: '100%' }}
                        options={list.map((classInformation) => {
                          return {
                            label: `${classInformation.class_level.short_name} ${classInformation.arm.name}`,
                            value: classInformation.arm.id,
                          };
                        })}
                        onChange={(e) => handleSelectArm(e)}
                        label={<Text size="9px">Select class</Text>}
                        spaceTop
                      />
                      <Box align="right" margin="17px 0 0">
                        <Button
                          pale
                          onClick={close}
                          color={Theme.PrimaryGrey}
                          fontColor={Theme.PrimaryGrey}
                          spaceRight
                        >
                          <Text>Cancel</Text>
                        </Button>
                        <Button disabled={!selectedLevel} onClick={() => setNote(!note)}>
                          <Text>Transfer</Text>
                        </Button>
                      </Box>
                    </Grid>
                  </Box>
                </>
              ) : (
                <Box margin="20px 0 0">
                  <Grid default="minmax(auto, 400px) auto" gap="30px">
                    <Text size="14px">
                      No other class arm exists for <b>{classLevel.short_name}</b> class level.
                    </Text>
                    <Box align="right">
                      <Button
                        pale
                        onClick={close}
                        color={Theme.PrimaryGrey}
                        fontColor={Theme.PrimaryGrey}
                        spaceRight
                      >
                        <Text>Cancel</Text>
                      </Button>
                    </Box>
                  </Grid>
                </Box>
              )}
            </Box>
          )}
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default TransferStudent;
