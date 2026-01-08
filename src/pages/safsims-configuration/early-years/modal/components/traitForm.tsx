import { Box, Button, Input, Spacer, Text } from '@flexisaf/flexibull2';
import TraitGroup from 'components/traitCollapsible';
import { Theme } from 'config/theme';
import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { v4 as uuidv4 } from 'uuid';
import SubTraitForm from './subTraitForm';

const CloseBtn = styled.div`
  padding: 5px 4px;
  color: #fff;
  cursor: pointer;
  background-color: ${Theme.PrimaryRed};
  border-radius: 50px;
`;

type TraitItemProps = {
  id: string;
  traitName: string;
  subTraits?: any;
  sortOrder: number;
  definition?: string;
};

type TraitFormProps = {
  latest: string;
  traitItem: TraitItemProps;
  save: (data: any) => void;
  deleteItem: (id: string) => void;
  isEdit: boolean;
  loading: boolean;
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
  groupId: string;
};

const TraitForm = ({
  latest,
  traitItem,
  save,
  deleteItem,
  isEdit,
  loading,
  addSingleTrait,
  editSingleTrait,
  deleteSingleTrait,
  addSingleDefinition,
  editSingleDefinition,
  deleteSingleDefinition,
  groupId,
}: TraitFormProps) => {
  const formProps = {
    addSingleDefinition,
    editSingleDefinition,
    deleteSingleDefinition,
  };

  const [traitName, setTraitName] = useState(traitItem ? traitItem.traitName : '');
  const [subTraits, setSubTraits] = useState(traitItem ? traitItem.subTraits : []);
  const [definition, setDefinition] = useState(traitItem ? traitItem.definition : '');
  const [showButton, setShowButton] = useState(false);

  const reset = () => {
    setTraitName(traitItem.traitName);
    setShowButton(false);
  };

  const handleAddSub = () => {
    if (definition) {
      const len = subTraits.length > 0 ? subTraits.length : 1;
      const obj = { pid: uuidv4(), definition, td_order: len };
      if (isEdit && traitItem.id) {
        const callback = (id) => {
          setSubTraits([...subTraits, { ...obj, id }]);
          setDefinition('');
        };
        addSingleDefinition({
          trait_id: traitItem.id,
          definition,
          td_order: obj.td_order,
          callback,
        });
      } else {
        setSubTraits([...subTraits, obj]);
        setDefinition('');
      }
    }
  };

  const handleSubChange = (id, val) => {
    const item = subTraits.find((data) => data.pid === id);
    item.definition = val;
    const arr = subTraits.filter(({ pid }) => pid !== item.pid);
    setSubTraits([...arr, item]);
  };

  const deleteSub = (id) => {
    const newArr = subTraits.filter(({ pid }) => pid !== id);
    setSubTraits(newArr);
  };

  const editTrait = () => {
    const obj = { ...traitItem, traitName, subTraits };
    save(obj);
  };

  const onSave = () => {
    editSingleTrait({
      id: traitItem.id,
      trait_name: traitName,
      callback: () => {
        editTrait();
        setShowButton(false);
      },
    });
  };

  const handleDelete = () => {
    if (isEdit && traitItem.id) {
      deleteSingleTrait({
        id: traitItem.id,
        callback: () => deleteItem(traitItem.id),
      });
    } else deleteItem(traitItem.id);
  };

  const onAddNew = () => {
    const obj = {
      trait_group_id: groupId,
      trait_name: traitName,
      trait_definition_requests: subTraits.map((item) => {
        delete item.pid;
        return item;
      }),
      callback: (payload) => {
        traitItem.id = payload.trait.id;
        const newSub = payload.trait_definitions.map((data) => ({
          ...data,
          pid: uuidv4(),
        }));
        setShowButton(false);
        setSubTraits(newSub);
        const newItem = { ...traitItem, traitName, subTraits: newSub };
        save(newItem);
      },
    };
    addSingleTrait(obj);
  };

  useEffect(() => {
    if (traitName && subTraits.length > 0) {
      if (!isEdit) {
        editTrait();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [traitName, subTraits]);
  const width = useBreakpointValue({ base: '90%', md: '60vw' });
  return (
    <div>
      <TraitGroup
        open={true}
        title={
          <React.Fragment>
            <Input
              placeholder="e.g Numeracy"
              height="32px"
              width={width === '90%' ? '200px' : '320px'}
              label={<Text style={{ textTransform: 'capitalize' }}>Subject Name</Text>}
              required
              spaceTop
              value={traitName}
              onClick={() => {
                if (isEdit) setShowButton(true);
              }}
              onChange={(e) => setTraitName(e.target.value)}
            />
            {showButton && traitItem.id && (
              <Box style={{ margin: '10px 0' }}>
                <Button
                  color={Theme.PrimaryGreen}
                  progress={loading}
                  onClick={() => onSave()}
                  disabled={!traitName}
                >
                  Save
                </Button>
                <Button
                  pale
                  width={100}
                  color="rgba(0,0,0,0)"
                  fontColor={Theme.PrimaryRed}
                  onClick={() => reset()}
                >
                  Cancel
                </Button>
              </Box>
            )}
          </React.Fragment>
        }
        remove={
          (latest === traitItem.id || isEdit) && (
            <CloseBtn
              disabled={isEdit && subTraits.length > 0}
              title={
                isEdit && subTraits.length > 0 ? 'Only traits without subtraits can be deleted' : ''
              }
              onClick={() => handleDelete()}
            >
              {' '}
              <i className="saf-close-square" style={{ fontSize: '15px' }} />{' '}
            </CloseBtn>
          )
        }
      >
        <Box>
          <Text bold block>
            Topics
          </Text>
          <Text size="10px">Create topics which will be used to grade the subject</Text>
          <Spacer space="20px" />
          {subTraits
            .sort((a, b) => a.td_order - b.td_order)
            .map((sub, index) => {
              return (
                <SubTraitForm
                  key={index}
                  sub={sub}
                  handleSubChange={handleSubChange}
                  deleteSub={deleteSub}
                  isEdit={isEdit}
                  loading={loading}
                  {...formProps}
                />
              );
            })}
          <Box margin="15px 0">
            <Input
              placeholder="e.g Can count 1 -10"
              height="33px"
              width={width === '90%' ? '100%' : '400px'}
              spaceRight
              value={definition}
              onChange={(e) => setDefinition(e.target.value)}
            />
            <Button
              style={{ marginTop: width === '90%' ? '15px' : '0' }}
              height={33}
              onClick={handleAddSub}
              progress={loading}
            >
              Add Topic
            </Button>
          </Box>
          {isEdit && !traitItem.id && (
            <Button
              color={Theme.PrimaryGreen}
              progress={loading}
              onClick={() => onAddNew()}
              disabled={subTraits.length < 1 || !traitName}
            >
              Save New Subject
            </Button>
          )}
        </Box>
      </TraitGroup>
    </div>
  );
};

export default TraitForm;
