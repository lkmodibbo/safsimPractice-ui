import { Box, Button, Text } from '@flexisaf/flexibull2';

type IProps = {
  name?: string;
  uuid?: string;
  onAssmentNavigation?: any;
};

export default function StudentSnippetInfo({ name, uuid, onAssmentNavigation }: IProps) {
  const abbreviatedName = name
    ?.split(' ')
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();

  return (
    <Box className="p_student">
      <Box className="p_info">
        <Box className="p_info_icon">{abbreviatedName}</Box>
        <Text className="p_info_text">{name}</Text>
      </Box>
      <Button
        className="sp_progress_btn"
        iconRight={<i className="flexibull-angle-right" />}
        onClick={() => onAssmentNavigation()}
      >
        Assessment
      </Button>
    </Box>
  );
}
