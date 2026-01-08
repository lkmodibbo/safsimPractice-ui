import { Avatar, Box, Checkbox, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ArmDto, ClassLevelDto, StudentLiteDto } from 'generated';
import { PromotionData } from 'generated/models/PromotionData';
import { SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';

interface IProps {
  student: StudentLiteDto | undefined;
  arm: SelectOptionType | undefined;
  addStudent: () => void;
  removeStudent: () => void;
  checked: boolean;
  promotionData: PromotionData | undefined;
  classLevels: ClassLevelDto[];
  allArms: ArmDto[];
}

const StudentRow = ({
  student,
  arm,
  checked,
  removeStudent,
  addStudent,
  promotionData,
  classLevels,
  allArms,
}: IProps) => {
  const name = nameOrder({ data: student });

  const promotionLevel = classLevels.find((level) => level.id === promotionData?.class_level_id);
  const promotionArm = allArms.find((arm) => arm.id === promotionData?.arm_id);
  const promotionText =
    promotionLevel && promotionArm ? `${promotionLevel.short_name} ${promotionArm.name}` : '-';

  const handleCheck = (e) => {
    const val = e.target.checked;
    if (val) addStudent();
    else removeStudent();
  };

  return (
    <>
      <tr>
        <td>
          <Checkbox
            checked={checked}
            disabled={!!promotionData}
            onChange={(e) => handleCheck(e)}
            size="18px"
            thickness="1px"
          />
        </td>
        <td>
          <Box display="flex" style={{ alignItems: 'center' }}>
            <Avatar round size="30px" name={name} src={student?.profile_pic} />
            <Box margin="0 0 0 10px">
              <Text block>{name}</Text>
              <Text size="11px" color={Theme.PrimaryGrey}>
                {student?.student_id}
              </Text>
            </Box>
          </Box>
        </td>
        <td>
          <Text>{arm?.label}</Text>
        </td>
        {/* <td>
                              {student?.status === 'Promoted' ? (
                                <Badge label={student?.status} color={Theme.PrimaryGreen} />
                              ) : (
                                <Badge label={student?.status} color={Theme.PrimaryRed} />
                              )}
                            </td> */}
        <td>
          <Text>{promotionText}</Text>
        </td>
        <td style={{ textAlign: 'right' }}>
          {/* <Button
            height={30}
            color={Theme.PrimaryYellow}
            fontColor={Theme.PrimaryFontColor}
            iconLeft={<i className="saf-fi-rr-undo" />}
          >
            <Text size="11px">Undo</Text>
          </Button> */}
        </td>
      </tr>
    </>
  );
};

export default StudentRow;
