import { Box } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { IOptionParam } from 'pages/cbt/hooks/questions/useQuestionCreate';
import { useState } from 'react';
import styled from 'styled-components';

const OptionInput = styled.div`
  border-radius: ${Theme.PrimaryRadius};
  border: 1px solid ${Theme.PrimaryBorderColor};
  & input {
    border: none;
    outline: none;
    height: 38px;
    width: 700px;
    padding: 0 10px;
    border-radius: ${Theme.PrimaryRadius};
    font-size: 12px;
  }
  & button {
    border: none;
    border-radius: 0 ${Theme.PrimaryRadius} ${Theme.PrimaryRadius} 0;
    background-color: ${Theme.PrimaryFade};
    color: ${Theme.PrimaryGrey};
    cursor: pointer;
    height: 38px;
    width: 38px;
  }
`;

interface IProps {
  instruction: IOptionParam;
  editInstruction: (option: IOptionParam) => void;
  deleteInstruction: (id: string) => void;
  disableDelete: boolean;
  provided: any;
  snapshot: any;
}

const InstructionList = ({
  instruction,
  editInstruction,
  deleteInstruction,
  disableDelete,
  provided,
  snapshot,
}: IProps) => {
  const [description, setDescription] = useState<string>(instruction.text || '');

  return (
    <Box
      ref={provided.innerRef}
      {...provided.draggableProps}
      snapshot={snapshot}
      {...provided.dragHandleProps}
      display="flex"
      style={{
        alignItems: 'center',
        margin: '10px 0',
        ...provided.draggableProps.style,
      }}
    >
      <i className="saf-braille" style={{ color: Theme.PrimaryGrey }} />
      <OptionInput>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter instruction"
          onBlur={() => {
            editInstruction({
              ...instruction,
              text: description,
            });
          }}
        />
        <button disabled={disableDelete} onClick={() => deleteInstruction(instruction.id!)}>
          <i className="saf-close-square" style={{ fontSize: '15px' }} />
        </button>
      </OptionInput>
    </Box>
  );
};

export default InstructionList;
