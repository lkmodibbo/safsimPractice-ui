import {
  Box,
  Button,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Spacer,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import NotSupported from 'assets/not-supported-mobile.svg';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { Theme } from 'config/theme';
import { Fragment, useEffect, useState } from 'react';
import Media from 'react-media';
import { connect } from 'react-redux';
import {
  addSingleDefinitionStart,
  addSingleTraitStart,
  deleteSingleDefinitionStart,
  deleteSingleTraitStart,
  editSingleDefinitionStart,
  editSingleTraitStart,
} from 'redux/early-years/actions';
import { selectDataLoader } from 'redux/early-years/selector';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { v4 as uuidv4 } from 'uuid';
import { useEditTraitGroup } from '../hooks/useEditTraitGroup';
import TraitForm from './components/traitForm';
import RatingsTemplateModal from './ratingsTemplateModal';

let errors;
let timeout;

const HandleBarWrapper = styled.span`
  width: 20px;
  position: relative;
  & span {
    display: block;
    position: absolute;
    height: 2px;
    background-color: ${Theme.PrimaryGrey};

    &:nth-child(1) {
      width: 14px;
      float: right;
      margin-left: 6px;
    }
    &:nth-child(2) {
      width: 20px;
      float: right;
      margin-top: 5px;
    }
    &:nth-child(3) {
      width: 10px;
      float: right;
      margin-top: 10px;
    }
  }
`;

const HandleBar = () => {
  return (
    <HandleBarWrapper>
      <span />
      <span />
      <span />
    </HandleBarWrapper>
  );
};

type DefaultTraitGroupProps = {
  pid?: string;
  traitName: string;
  subTraits: any[];
  sortOrder?: number;
};

type AddModalProp = {
  open: boolean;
  onClose: () => void;
  buttonLoader: boolean;
  traitEdit: any;
  fetchAllTraits: () => void;
  addTraitGroup: (data: any) => void;
  isEdit: boolean;
  addSingleTrait: (data: any) => void;
  editSingleTrait: (data: {
    id: string;
    trait_name: string;
    callback: (data: any) => void;
  }) => void;
  deleteSingleTrait: (data: { id: string; callback: (data: string) => void }) => void;
  addSingleDefinition: (data: any) => void;
  editSingleDefinition: (data: {
    id: string;
    definition: string;
    callback: (val: boolean) => void;
  }) => void;
  deleteSingleDefinition: (data: { id: string; callback: (id: string) => void }) => void;
};

const AddTraitModal = ({
  open,
  onClose,
  buttonLoader,
  traitEdit,
  fetchAllTraits,
  addTraitGroup,
  isEdit,
  addSingleTrait,
  editSingleTrait,
  deleteSingleTrait,
  addSingleDefinition,
  editSingleDefinition,
  deleteSingleDefinition,
}: AddModalProp) => {
  const formProps = {
    addSingleTrait,
    editSingleTrait,
    deleteSingleTrait,
    addSingleDefinition,
    editSingleDefinition,
    deleteSingleDefinition,
  };

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { isOpen, onClose: onTemplateClose, onOpen } = useDisclosure();
  const { EditTraitAssementGroupName } = useEditTraitGroup();

  const defaultGroupTraitsState = {
    pid: uuidv4(),
    traitName: '',
    subTraits: [],
    sortOrder: 0,
  };
  const defaultState = {
    groupName: '',
    groupTraits: [defaultGroupTraitsState],
  };
  const [isEditAssessmentName, setIsEditAssessmentName] = useState<boolean>(isEdit);
  const [preview, setPreview] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groudId, setGroupId] = useState<string>('');
  const [groupTraits, setGroupTraits] = useState<any>([defaultGroupTraitsState]);
  const [latest, setLatest] = useState(groupTraits[groupTraits.length - 1].pid);

  useEffect(() => {
    if (Object.keys(traitEdit).length > 0) {
      const trait = traitEdit ? traitEdit : defaultState;
      const group = trait?.groupTraits?.length > 0 ? trait?.groupTraits : [defaultGroupTraitsState];
      setGroupName(trait?.groupName);
      setGroupId(trait?.id);
      setGroupTraits(group);
      setLatest(group[group.length - 1].pid);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [traitEdit]);

  const close = () => {
    setGroupName('');
    setGroupTraits([defaultGroupTraitsState]);
    setLatest(groupTraits[groupTraits.length - 1].pid);
    setPreview(false);
    setIsEditAssessmentName(false);
    onClose();
  };

  const onTraitGroupNameEdited = () => {
    setIsLoading(false);
    setIsEditAssessmentName(false);
    fetchAllTraits();
  };

  const handleEditTraitGroupName = () => {
    setIsLoading(true);
    EditTraitAssementGroupName({
      trait_group_id: groudId,
      trait_group_name: groupName,
      callback: onTraitGroupNameEdited,
    });
  };

  const checkLastItem = () => {
    const item = groupTraits[groupTraits.length - 1];
    return !(item.traitName.length > 0 && item?.subTraits?.length > 0);
  };

  const handleSave = (item) => {
    const newArr = groupTraits.filter(({ pid }) => pid !== item.pid);
    setGroupTraits([...newArr, item]);
  };

  const handleDelete = (id) => {
    if (groupTraits.length > 1) {
      const newArr = groupTraits.filter((item) => item.pid !== id);
      const last = newArr.reduce((prev, current) =>
        prev.sortOrder > current.sortOrder ? prev.pid : current.pid,
      );
      setLatest(last);
      setGroupTraits(newArr);
    }
    if (isEdit && groupTraits.length === 1) {
      const item = defaultGroupTraitsState;
      setLatest(item.pid);
      setGroupTraits([item]);
    }
  };

  const addAnother = () => {
    const newItem = {
      ...defaultGroupTraitsState,
      sortOrder: groupTraits.length,
    };
    const newArr = [...groupTraits, newItem];
    setLatest(newItem.pid);
    setGroupTraits(newArr);
  };

  const { CheckIfFromOnboarding } = useOnboarding();

  const saveAndApply = () => {
    if (!groupName) Notify('Please enter a valid Group Name', { status: 'error' });
    else {
      const traits = groupTraits.map((trait) => {
        delete trait.sortOrder;
        delete trait.pid;
        const subT = trait.subTraits.map((item) => {
          delete item.pid;
          return item;
        });
        return {
          trait_name: trait.traitName,
          trait_definition_requests: subT,
        };
      });
      const obj = {
        group_name: groupName,
        trait_requests: traits,
      };
      addTraitGroup(obj);
    }
  };
  const width = useBreakpointValue({ base: '90%', md: '60vw' });
  const titleSize = useBreakpointValue({ base: Theme.H6, md: Theme.H5 });
  return (
    <>
      <Modal open={open} onClose={close} center={false}>
        <ModalBody width={width}>
          <ModalClose onClick={close}> &times; </ModalClose>

          <Box pad="30px">
            <Box>
              <Text bold size={titleSize}>
                {isEdit ? 'Edit' : 'Add'} Early Years Assessment
              </Text>
            </Box>
            <Media query="(max-width: 480px)">
              {(matches) => {
                return matches ? (
                  <Box align="center" pad="80px 20px">
                    <img src={NotSupported} height={110} />
                    <Box margin="20px 0">
                      <Text block size={Theme.H6} style={{ fontWeight: '600', padding: '10px 0' }}>
                        {' '}
                        Not supported{' '}
                      </Text>
                      <Text>
                        {' '}
                        Please switch to a tablet or desktop for best experience, this is not
                        supported on mobile{' '}
                      </Text>
                    </Box>
                  </Box>
                ) : (
                  <>
                    {!preview ? (
                      <Box margin="20px 0 0 0">
                        <Button
                          color={Theme.PrimaryYellow}
                          fontColor={Theme.PrimaryFontColor}
                          onClick={onOpen}
                        >
                          Use template
                        </Button>
                      </Box>
                    ) : null}

                    {!preview ? (
                      <>
                        <Box
                          margin="40px 0 0"
                          style={{ display: 'flex', alignItems: 'end', gap: '10px' }}
                        >
                          <Input
                            placeholder="e.g EY Assessment for Nursery 1"
                            label="EY Asssessment Name"
                            width={width === '90%' ? '100%' : '440px'}
                            required
                            value={groupName}
                            disabled={isEdit && !isEditAssessmentName}
                            onChange={(e) => setGroupName(e.target.value)}
                          />
                          {isEdit && !isEditAssessmentName && (
                            <Button
                              onClick={() => setIsEditAssessmentName(true)}
                              color="rgba(0,0,0,0)"
                              fontColor={Theme.PrimaryGrey}
                              style={{ padding: 0 }}
                              icon={
                                <Text size="18px" color={Theme.PrimaryColor}>
                                  <i className="saf-edit-2" />
                                </Text>
                              }
                            />
                          )}
                          {isEditAssessmentName && (
                            <>
                              <Button
                                height={35}
                                spaceRight
                                disabled={isLoading}
                                progress={isLoading}
                                onClick={handleEditTraitGroupName}
                              >
                                <Text size="11px">Update</Text>
                              </Button>
                              <Button
                                onClick={() => setIsEditAssessmentName(false)}
                                color="rgba(0,0,0,0)"
                                fontColor={Theme.PrimaryGrey}
                                style={{ padding: 0 }}
                                icon={
                                  <Text size="25px">
                                    <i className="saf-close-circle" />
                                  </Text>
                                }
                              />
                            </>
                          )}
                        </Box>

                        {groupTraits
                          .sort((a, b) => a.sortOrder - b.sortOrder)
                          .map((item) => (
                            <TraitForm
                              key={item.pid}
                              traitItem={item}
                              groupId={traitEdit.id}
                              isEdit={isEdit}
                              latest={latest}
                              save={handleSave}
                              deleteItem={handleDelete}
                              loading={buttonLoader}
                              {...formProps}
                            />
                          ))}

                        <Box margin="20px 0 0">
                          <Button
                            fontColor="#fff"
                            color={Theme.PrimaryFontColor}
                            height={33}
                            disabled={checkLastItem()}
                            onClick={addAnother}
                          >
                            Add Another Subject
                          </Button>
                        </Box>

                        <Spacer space="30px" />
                      </>
                    ) : (
                      <>
                        <Box pad="60px">
                          <Box>
                            <Text uppercase block>
                              EY Assessment name
                            </Text>
                            <Text size="10px"> The name of this early years assessment </Text>
                            <Text
                              bold
                              block
                              size="16px"
                              color={Theme.PrimaryColor}
                              style={{ marginTop: '10px' }}
                            >
                              {groupName}{' '}
                            </Text>
                          </Box>

                          <Box margin="50px 0 20px 0">
                            <Text block bold size="14px">
                              {' '}
                              EY Assessment Breakdown{' '}
                            </Text>
                            <Text size="10px"> Each subject has topics. </Text>

                            <Box margin="34px 0 13px 0">
                              <Table cellPad="20px">
                                <table>
                                  <thead style={{ border: 'none' }}>
                                    <tr>
                                      <th>S/N</th>
                                      <th>Subject</th>
                                      <th>Topics</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {groupTraits.map((item, index) => {
                                      return (
                                        <Fragment key={index}>
                                          <tr
                                            style={{
                                              background: Theme.PrimaryFade,
                                              border: 'none',
                                            }}
                                          >
                                            <td>
                                              <Text color={Theme.PrimaryColor}>{++index}</Text>
                                            </td>
                                            <td>
                                              <Text color={Theme.PrimaryColor}>
                                                {item.traitName}
                                              </Text>
                                            </td>
                                            <td></td>
                                            <td></td>
                                            <td></td>
                                          </tr>
                                          {item.subTraits.map((subtrait, idx) => {
                                            return (
                                              <Fragment key={idx}>
                                                <tr>
                                                  <td></td>
                                                  <td></td>
                                                  <td>- {subtrait.definition}</td>
                                                </tr>
                                              </Fragment>
                                            );
                                          })}
                                        </Fragment>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </Table>
                            </Box>
                          </Box>
                        </Box>
                      </>
                    )}
                  </>
                );
              }}
            </Media>
          </Box>
          <ModalFooter>
            <Box align="right" pad="30px">
              {width === '90%' ? (
                <Grid sm="1fr 1fr">
                  <Button
                    pale
                    color={Theme.PrimaryGrey}
                    fontColor={Theme.PrimaryGrey}
                    onClick={close}
                    spaceRight
                    style={{ width: '100%' }}
                  >
                    Cancel
                  </Button>
                  {!isEdit ? (
                    preview ? (
                      <>
                        <Button
                          pale
                          onClick={() => setPreview(!preview)}
                          spaceRight
                          style={{ width: '100%' }}
                        >
                          Previous
                        </Button>
                        <Button
                          disabled={checkLastItem() || !groupName}
                          progress={buttonLoader}
                          onClick={saveAndApply}
                          style={{ width: '100%' }}
                        >
                          Save
                        </Button>
                      </>
                    ) : (
                      <Button
                        disabled={checkLastItem() || !groupName}
                        progress={buttonLoader}
                        onClick={() => setPreview(!preview)}
                        style={{ width: '100%' }}
                      >
                        Preview
                      </Button>
                    )
                  ) : (
                    <></>
                  )}
                </Grid>
              ) : (
                <>
                  <Button
                    pale
                    color={Theme.PrimaryGrey}
                    fontColor={Theme.PrimaryGrey}
                    onClick={close}
                    spaceRight
                  >
                    Cancel
                  </Button>
                  {!isEdit ? (
                    preview ? (
                      <>
                        <Button pale onClick={() => setPreview(!preview)} spaceRight>
                          Previous
                        </Button>
                        <Button
                          disabled={checkLastItem() || !groupName}
                          progress={buttonLoader}
                          onClick={saveAndApply}
                        >
                          Save
                        </Button>
                      </>
                    ) : (
                      <Button
                        disabled={checkLastItem() || !groupName}
                        progress={buttonLoader}
                        onClick={() => setPreview(!preview)}
                      >
                        Preview
                      </Button>
                    )
                  ) : (
                    <></>
                  )}
                </>
              )}
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>

      <RatingsTemplateModal
        handleSave={(data: any[]) =>
          setGroupTraits((prev) => {
            if (prev.length === 1 && !prev[0]?.traitName) {
              return data;
            } else
              return [
                ...prev,
                ...data.map((item, index) => ({ ...item, sortOrder: index + prev.length })),
              ];
          })
        }
        isOpen={isOpen}
        onClose={onTemplateClose}
      />
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  dataLoader: selectDataLoader,
});

const mapDispatchToProps = (dispatch) => ({
  addSingleTrait: (data) => dispatch(addSingleTraitStart(data)),
  editSingleTrait: (data) => dispatch(editSingleTraitStart(data)),
  deleteSingleTrait: (data) => dispatch(deleteSingleTraitStart(data)),
  addSingleDefinition: (data) => dispatch(addSingleDefinitionStart(data)),
  editSingleDefinition: (data) => dispatch(editSingleDefinitionStart(data)),
  deleteSingleDefinition: (data) => dispatch(deleteSingleDefinitionStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(AddTraitModal);
