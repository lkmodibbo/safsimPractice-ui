import { Box, RadioButton } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { IOptionParam } from 'pages/cbt/hooks/questions/useQuestionCreate';
import { useRef, useState } from 'react';
import styled from 'styled-components';

const OptionInput = styled.div`
  border-radius: ${Theme.PrimaryRadius};
  border: 1px solid ${Theme.PrimaryBorderColor};
  & input {
    border: none;
    outline: none;
    height: 38px;
    width: 200px;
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
  option: IOptionParam;
  editOption: (option: IOptionParam) => void;
  deleteOption: (id: string) => void;
  disableDelete: boolean;
  setCorrectOption: () => void;
  isCorrectOption?: boolean;
  provided: any;
  snapshot: any;
}

const OptionItem = ({
  option,
  editOption,
  deleteOption,
  disableDelete,
  setCorrectOption,
  isCorrectOption,
  provided,
  snapshot,
}: IProps) => {
  const [description, setDescription] = useState<string>(option.text || '');

  const editorRef: any = useRef(null);

  return (
    <Box
      ref={provided.innerRef}
      {...provided.draggableProps}
      snapshot={snapshot}
      {...provided.dragHandleProps}
      display="flex"
      style={{ alignItems: 'center', margin: '10px 0', ...provided.draggableProps.style }}
    >
      <i className="saf-braille" style={{ color: Theme.PrimaryGrey }} />
      <OptionInput>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter option"
          onBlur={() => {
            editOption({
              ...option,
              text: description,
            });
          }}
        />
        <button disabled={disableDelete} onClick={() => deleteOption(option.id!)}>
          <i className="saf-trash" style={{ fontSize: '18px' }} />
        </button>
      </OptionInput>
      <RadioButton
        checked={isCorrectOption}
        onChange={(e) => {
          if (e.target.checked) {
            setCorrectOption();
          }
        }}
        spaceLeft
        label="Correct answer"
      />
    </Box>
  );
};

export default OptionItem;
