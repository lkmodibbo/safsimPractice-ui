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
  comment: string;
};

type RatingTemplateDataProps = {
  groupName: string;
  ratings: RatingProps[];
};

const RatingTemplateData: RatingTemplateDataProps[] = [
  {
    groupName: 'Early Years Rating (1)',
    ratings: [
      {
        rating: 'A',
        comment: 'Excellent',
      },
      {
        rating: 'B',
        comment: 'Very Good',
      },
      {
        rating: 'C',
        comment: 'Good',
      },
      {
        rating: 'D',
        comment: 'Fair',
      },
      {
        rating: 'E',
        comment: 'Poor',
      },
    ],
  },
  {
    groupName: 'Early Years Rating (2)',
    ratings: [
      {
        rating: 'A',
        comment: 'Honor roll',
      },
      {
        rating: 'B',
        comment: 'Super Effort',
      },
      {
        rating: 'C',
        comment: 'Improving',
      },
      {
        rating: 'D',
        comment: 'Working at it',
      },
    ],
  },
  {
    groupName: 'Early Years Rating (3)',
    ratings: [
      {
        rating: '1',
        comment: 'Excellent',
      },
      {
        rating: '2',
        comment: 'Very Good',
      },
      {
        rating: '3',
        comment: 'Good',
      },
      {
        rating: '4',
        comment: 'Fair',
      },
      {
        rating: '5',
        comment: 'Poor',
      },
    ],
  },
  {
    groupName: 'Number Rating',
    ratings: [
      {
        rating: '1',
        comment: 'No Observable Trait',
      },
      {
        rating: '2',
        comment: 'Poor Level of Observable Trait',
      },
      {
        rating: '3',
        comment: 'Fair But Acceptable Level of Observable Trait',
      },
      {
        rating: '4',
        comment: 'Good Level of Observable Trait',
      },
      {
        rating: '5',
        comment: 'Excellence Degree of Observable Trait',
      },
    ],
  },
];

const RatingTemplate = ({ open, close, submit }) => {
  const [selectedRating, setSelectedRating] = useState<RatingTemplateDataProps | null>(
    RatingTemplateData[0],
  );
  const width = useBreakpointValue({ base: '90%', md: '40vw' });

  const handleCheck = (e, value) => {
    return setSelectedRating(value);
  };

  const onClose = () => {
    close();
    setSelectedRating(null);
    submit([]);
  };

  const isChecked = (id: string) => selectedRating?.groupName === id;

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
              const ratings = data.ratings;
              return (
                <Box pad="10px 0 20px" key={index}>
                  <RadioButton
                    size="20px"
                    color={Theme.PrimaryGreen}
                    name="templateType"
                    checked={isChecked(data.groupName)}
                    onClick={(e) => {
                      handleCheck(e, data);
                    }}
                    label={
                      <Text size="14px" bold>
                        {' '}
                        {data.groupName}{' '}
                      </Text>
                    }
                  />

                  {ratings.map((item, index) => {
                    return (
                      <Box display="block" pad="5px 30px" key={index}>
                        <Text size="14px"> {`${item.rating}- ${item.comment}`} </Text>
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
                submit(selectedRating?.ratings);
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

export default RatingTemplate;
