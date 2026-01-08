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
import { UserCard } from 'components/userCard';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { Fragment, useState } from 'react';
import { connect } from 'react-redux';
import { handleUnlinkParentModalAction, unlinkParentStart } from 'redux/student/action';
import {
  selectButtonProgress,
  selectLinkModal,
  selectParentUnlinkModal,
} from 'redux/student/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';
import { ProfileImg } from '../../staff-management/styles';
import { StudentBioType } from '../student-interfaces';
import UnlinkParentModal from './unlinkParent';

const Remove = styled.div`
  background-color: ${(props) => (props.add ? Theme.PrimaryGreen : Theme.PrimaryRed)};
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 25px;
  width: 25px;
  border-radius: 100px;
  font-size: 16px;
  margin: 4px 0 0 5px;

  & span {
    margin-top: -1px;
  }
`;

type Props = {
  close(): void;
  open: boolean;
  studentDetail: StudentBioType;
  form;
  linkParent: (data: any) => void;
  parentList: any[];
  buttonProgress: boolean;
  parentUnlinkModal: boolean;
  handleUnlinkModal: (val: boolean) => void;
  unlinkParent: (val: any) => void;
  linkModal?: boolean;
};

const LinkParentModal = ({
  close,
  open,
  studentDetail,
  form,
  linkParent,
  parentList,
  buttonProgress,
  parentUnlinkModal,
  handleUnlinkModal,
  unlinkParent,
}: Props) => {
  const [selectedParents, setSelectedParents] = useState<any[]>([]);
  const [parentData, setParentData] = useState({});

  const { getFieldProps, getFieldError, validateFields } = form;

  const parents = parentList.filter(
    ({ parent_id: id1 }) =>
      ![...selectedParents, ...(studentDetail?.parents || [])].some(
        ({ parent_id: id2 }) => id2 === id1,
      ),
  );

  const handleLinkChild = () => {
    validateFields((err, values) => {
      if (!err) {
        const { parent, relationship } = values;
        const parentObject = parentList.filter((item) => {
          return item.parent_id === parent.label.props.value;
        })[0];

        parentObject.relationship_type = relationship.value;
        setSelectedParents([...selectedParents, parentObject]);
      }
    });
  };

  const handleUnlinkParent = (id: string) => {
    const selectedParent = selectedParents.filter((item) => {
      return item.parent_id !== id;
    });
    setSelectedParents(selectedParent);
  };

  const submitLinkParent = () => {
    const data = selectedParents.map((parent) => {
      return {
        student_id: studentDetail.id,
        relationship_type: parent.relationship_type,
        parent_id: parent.parent_id,
      };
    });

    linkParent(data);
  };

  let errors;
  const width = useBreakpointValue({ base: '90%', md: '45vw' });
  return (
    <>
      <Modal onClose={close} open={open}>
        <ModalBody width={width}>
          <ModalClose onClick={close}>&times;</ModalClose>
          <Box pad="20px 30px 10px 30px">
            <Text size={Theme.H5}>Link Parent</Text>
          </Box>
          <Box pad="10px 30px">
            {studentDetail?.parents?.length ? (
              <Box>
                <Text block bold size="14px" style={{ margin: '5px 0' }}>
                  {`Parents Linked to ${nameOrder({ data: studentDetail })}`}
                </Text>
                <Grid default="repeat(2, 1fr)">
                  {studentDetail?.parents?.map((data, index) => {
                    const relationship = parentList
                      .find((p) => p.parent_id === data.parent_id)
                      ?.linked_students?.find(
                        ({ student }) => student.id === studentDetail.id,
                      )?.relationship_type;

                    return (
                      <Box
                        display="flex"
                        margin="20px 20px 0 0"
                        pad="10px"
                        style={{
                          alignItems: 'center',
                          borderRadius: Theme.PrimaryRadius,
                        }}
                        background={Theme.PrimaryFadedBlue}
                        key={index}
                      >
                        <Box margin="0 10px 0 0">
                          <Avatar src={data.profile_pic} round name={nameOrder({ data: data })} />
                        </Box>
                        <Box style={{ width: 'auto' }}>
                          <Text block>{nameOrder({ data: data })}</Text>
                          <Text block size="10px">
                            {data.email}
                          </Text>
                        </Box>
                        <Remove
                          onClick={() => {
                            handleUnlinkModal(!parentUnlinkModal);
                            setParentData({ ...data, relationship });
                          }}
                        >
                          <span>&times;</span>
                        </Remove>
                      </Box>
                    );
                  })}
                </Grid>
              </Box>
            ) : (
              <Box />
            )}
          </Box>
          <Box pad="20px 30px">
            <Box>
              <Text block bold size="14px" style={{ margin: '5px 0' }}>
                {nameOrder({ data: studentDetail })}
              </Text>
              <Text block size="11px">
                {' '}
                Select a parent and the relationship this parent has with this child.{' '}
              </Text>
              <Spacer />
              <Box style={{ borderBottom: '1px solid #d1d1d1' }} />
            </Box>

            <Box pad="25px 0" margin="30px 0 ">
              <Grid default="50% 35% 15%">
                <Select
                  width="100%"
                  spaceRight
                  spaceBottom
                  label="Search Parent"
                  elementOptions={
                    parents &&
                    parents.map((parent) => {
                      return {
                        label: nameOrder({ data: parent }),
                        value: parent.parent_id,
                      };
                    })
                  }
                  error={(errors = getFieldError('parent') ? 'Please select a parent first' : null)}
                  {...getFieldProps('parent', {
                    rules: [{ required: true }],
                  })}
                />
                <Select
                  width="100%"
                  spaceRight
                  spaceBottom
                  label="Select Relationship"
                  placeholder="select"
                  options={[
                    { label: 'Father', value: 'FATHER' },
                    { label: 'Mother', value: 'MOTHER' },
                    { label: 'Guardian', value: 'GUARDIAN' },
                  ]}
                  error={
                    (errors = getFieldError('relationship')
                      ? 'Please select parent relationship'
                      : null)
                  }
                  {...getFieldProps('relationship', {
                    rules: [{ required: true }],
                  })}
                />
                <Box align="right">
                  <Button onClick={handleLinkChild} spaceRight>
                    + Add to list
                  </Button>
                </Box>
              </Grid>
            </Box>

            <Box pad="0 0 15px 0">
              <Grid default="100%">
                <div style={{ overflowY: 'scroll' }}>
                  {selectedParents.length > 0 && (
                    <Fragment>
                      {' '}
                      {selectedParents.map((parent) => {
                        return (
                          <UserCard
                            dashedBorder
                            pad="40px"
                            remove
                            onClose={() => handleUnlinkParent(parent.parent_id)}
                          >
                            <ProfileImg src={parent?.profile_pic} height="110px" width="110px" />
                            <Spacer />
                            <Text block bold size="20px">
                              {nameOrder({ data: parent })}
                            </Text>
                            <Spacer />
                            <Text size="16px">{parent?.relationship_type}</Text>
                            <Spacer />
                            <Text size="12px"> {parent?.phone} </Text>
                          </UserCard>
                        );
                      })}
                    </Fragment>
                  )}
                </div>
              </Grid>
            </Box>
          </Box>

          <ModalFooter>
            <Box pad="20px" align="right">
              {width === '90%' ? (
                <Grid sm="1fr 1fr">
                  <Button
                    pale
                    onClick={close}
                    color={Theme.PrimaryGrey}
                    fontColor={Theme.PrimaryGrey}
                    c
                  >
                    Cancel
                  </Button>
                  <Button
                    progress={buttonProgress}
                    onClick={submitLinkParent}
                    disabled={!selectedParents?.length}
                    style={{ width: '100%' }}
                  >
                    Save Parent
                  </Button>
                </Grid>
              ) : (
                <>
                  <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
                    Cancel
                  </Button>
                  <Button
                    progress={buttonProgress}
                    onClick={submitLinkParent}
                    disabled={!selectedParents?.length}
                  >
                    Save Parent
                  </Button>
                </>
              )}
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>
      <UnlinkParentModal
        open={parentUnlinkModal}
        close={() => handleUnlinkModal(false)}
        student={studentDetail}
        unlinkParent={unlinkParent}
        isLoading={buttonProgress}
        parent={parentData}
      />
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  buttonProgress: selectButtonProgress,
  parentUnlinkModal: selectParentUnlinkModal,
  linkModal: selectLinkModal,
});

const mapDispatchToProps = (dispatch) => ({
  unlinkParent: (data) => dispatch(unlinkParentStart(data)),
  handleUnlinkModal: (parentUnlinkModal) =>
    dispatch(handleUnlinkParentModalAction(parentUnlinkModal)),
});
export default connect(mapStateToProps, mapDispatchToProps)(createForm()(LinkParentModal));
