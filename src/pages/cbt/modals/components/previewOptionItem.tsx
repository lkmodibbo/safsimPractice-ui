import { Box, Checkbox, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { IOptionParam } from 'pages/cbt/hooks/questions/useQuestionCreate';

interface IProps {
  option: IOptionParam;
  isCorrectOption: boolean;
}

const PreviewOptionItem = ({ option, isCorrectOption }: IProps) => {
  return (
    <>
      <Box
        display="flex"
        style={{
          alignItems: 'center',
        }}
      >
        <Checkbox disabled checked={isCorrectOption} />
        <Text style={{ marginRight: '20px' }}>{option.text}</Text>
        {isCorrectOption && (
          <Text size="10px" color={Theme.PrimaryGrey}>
            correct answer
          </Text>
        )}
      </Box>
    </>
  );
};

export default PreviewOptionItem;
