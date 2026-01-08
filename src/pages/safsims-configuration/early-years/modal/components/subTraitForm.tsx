import { Box, Button, Input } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { transparentize } from 'polished';
import { useState } from 'react';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { ISubTraitItem } from '../../interfaces';

const HandleBarWrapper = styled.span`
  width: 20px;
  position: relative;
  & span {
    display: block;
    position: absolute;
    height: 2px;
    background-color: ${transparentize(0.5, Theme.PrimaryGrey)};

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

type SubTraitProps = {
  sub: ISubTraitItem;
  handleSubChange: (id: string, val: string) => void;
  deleteSub: (id: string) => void;
  isEdit: boolean;
  loading: boolean;
  editSingleDefinition: (data: {
    id: string;
    definition: string;
    callback: (val: boolean) => void;
  }) => void;
  deleteSingleDefinition: (data: { id: string; callback: (id: string) => void }) => void;
};

const SubTraitForm = ({
  sub,
  handleSubChange,
  deleteSub,
  isEdit,
  loading,
  editSingleDefinition,
  deleteSingleDefinition,
}: SubTraitProps) => {
  const [definition, setDefinition] = useState(sub.definition);
  const [showButton, setShowButton] = useState(false);

  const handleChange = (val) => {
    setDefinition(val);
    if (!isEdit) handleSubChange(sub.pid, val);
  };

  const handleDelete = (id) => {
    if (isEdit && sub.pid) {
      deleteSingleDefinition({ id: sub.pid, callback: () => deleteSub(id) });
    } else deleteSub(id);
  };

  const onSave = () => {
    if (definition) {
      editSingleDefinition({ id: sub.pid, definition, callback: () => setShowButton(false) });
    }
  };

  const reset = () => {
    setShowButton(false);
    setDefinition(sub.definition);
  };
  const width = useBreakpointValue({ base: '90%', md: '60vw' });
  return (
    <Box display="flex" style={{ alignItems: 'center', marginBottom: '5px' }} key={sub.pid}>
      {width === '90%' ? null : (
        <Box margin="-15px 25px 0 0">
          <HandleBar />
        </Box>
      )}
      <Box margin="0 10px">
        <Input
          value={definition}
          onClick={() => setShowButton(true)}
          onChange={(e) => handleChange(e.target.value)}
          pad="5px 0"
          height="32px"
          width={width === '90%' ? '100%' : '320px'}
        />
      </Box>
      <Box margin="0 10px">
        {showButton && isEdit ? (
          <>
            <Button
              color={Theme.PrimaryGreen}
              progress={loading}
              onClick={() => onSave()}
              disabled={!definition}
            >
              Save
            </Button>
            <Button pale color="rgba(0,0,0,0)" fontColor={Theme.PrimaryRed} onClick={() => reset()}>
              Cancel
            </Button>
          </>
        ) : (
          <Button
            pale
            color="rgba(0,0,0,0)"
            fontColor={Theme.PrimaryRed}
            iconLeft={<i className="saf-trash" />}
            onClick={() => handleDelete(sub.pid)}
          >
            Delete
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default SubTraitForm;
