import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  RadioButton,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

type RatingProps = {
  rating: string;
  remark: string;
  rating_order: number;
};
type RatingTemplateDataProps = {
  group_name: string;
  rating_definition: RatingProps[];
};
const RatingTemplateData: RatingTemplateDataProps[] = [
  {
    group_name: 'Number Rating',
    rating_definition: [
      {
        rating: '1',
        remark: 'No Observable Trait',
        rating_order: 1,
      },
      {
        rating: '2',
        remark: 'Poor Level of Observable Trait',
        rating_order: 2,
      },
      {
        rating: '3',
        remark: 'Fair But Acceptable Level of Observable Trait',
        rating_order: 3,
      },
      {
        rating: '4',
        remark: 'Good Level of Observable Trait',
        rating_order: 4,
      },
      {
        rating: '5',
        remark: 'Excellence Degree of Observable Trait',
        rating_order: 5,
      },
    ],
  },
  {
    group_name: 'Letter Rating',
    rating_definition: [
      {
        rating: 'A',
        remark: 'Distinction',
        rating_order: 1,
      },
      {
        rating: 'B',
        remark: 'Excellent',
        rating_order: 2,
      },
      {
        rating: 'C',
        remark: 'Very Good',
        rating_order: 3,
      },
      {
        rating: 'D',
        remark: 'Good',
        rating_order: 4,
      },
      {
        rating: 'E',
        remark: 'Fair',
        rating_order: 5,
      },
    ],
  },
];

const SkillRatingTemplate = ({ open, close, submit }) => {
  const [selectedRating, setSelectedRating] = useState<RatingTemplateDataProps | null>(
    RatingTemplateData[0],
  );
  const handleCheck = (e, value) => {
    return setSelectedRating(value);
  };

  const onClose = () => {
    setSelectedRating(null);
    close();
  };
  const width = useBreakpointValue({ base: '100%', md: '70vw', lg: '40vw' });

  const isChecked = (id: string) => selectedRating?.group_name === id;
  return (
    <Modal open={open} onClose={() => onClose()} center={false}>
      <ModalBody width={width}>
        <ModalClose onClick={() => onClose()}>&times;</ModalClose>
        <Box pad="30px">
          <Text size="16px" bold>
            Select Rating.
          </Text>
        </Box>
        <Box pad="10px 30px 20px 30px">
          {RatingTemplateData &&
            RatingTemplateData.map((data, index) => {
              const ratings = data.rating_definition;
              return (
                <Box pad="10px 0 20px" key={index}>
                  <RadioButton
                    size="20px"
                    color={Theme.PrimaryGreen}
                    name="templateType"
                    checked={isChecked(data.group_name)}
                    onClick={(e) => {
                      handleCheck(e, data);
                    }}
                    label={
                      <Text size="14px" bold>
                        {' '}
                        {data.group_name}{' '}
                      </Text>
                    }
                  />

                  {ratings.map((item, index) => {
                    return (
                      <Box display="block" pad="5px 30px" key={index}>
                        <Text size="14px"> {`${item.rating}- ${item.remark}`} </Text>
                      </Box>
                    );
                  })}
                </Box>
              );
            })}
        </Box>
        <ModalFooter>
          <Box pad="20px 30px" align="right">
            <Button
              pale
              onClick={() => onClose()}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
            >
              Cancel
            </Button>
            <Button
              color={Theme.PrimaryColor}
              onClick={() => {
                submit(selectedRating?.rating_definition);
                close();
              }}
            >
              Use rating
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default SkillRatingTemplate;
