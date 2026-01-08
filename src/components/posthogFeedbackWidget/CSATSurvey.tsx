import { useState } from 'react';
import { ModalClose, Box, Text, ModalBody, ModalFooter, Button } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';

type BaseSurveyProps = {
  question: string;
  onClose: () => void;
  onSubmit: (value: number) => void;
};

const CSATSurvey = ({ question, onClose, onSubmit }: BaseSurveyProps) => {
  const [selectedValue, setSelectedValue] = useState<number | null>(null);

  const ratings = [
    { value: 1, emoji: '😞' },
    { value: 2, emoji: '🙁' },
    { value: 3, emoji: '😐' },
    { value: 4, emoji: '🙂' },
    { value: 5, emoji: '😄' },
  ];

  const handleSelect = (value: number) => {
    setSelectedValue(value);
  };

  const handleSubmit = () => {
    if (selectedValue !== null) {
      onSubmit(selectedValue);
    }
  };

  return (
    <ModalBody width="350px" align="center">
      <ModalClose onClick={onClose}>&times;</ModalClose>
      <Box pad="20px 30px 10px">
        <Text block size="18px" style={{ fontWeight: '500' }}>
          {question}
        </Text>
      </Box>
      <Box pad="20px">
        <div style={{ width: '100%' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '12px',
              marginBottom: '8px',
            }}
          >
            {ratings.map(({ value, emoji }) => (
              <Button
                key={value}
                onClick={() => handleSelect(value)}
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  border: `2px solid ${selectedValue === value ? '#0066F5' : '#E5E7EB'}`,
                  backgroundColor: selectedValue === value ? '#0066F5' : 'white',
                  color: selectedValue === value ? '#fff' : Theme.PrimaryGrey,
                  transition: 'all 0.2s ease',
                  fontSize: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
                onMouseEnter={(e: {
                  currentTarget: { style: { borderColor: string; backgroundColor: string } };
                }) => {
                  if (selectedValue !== value) {
                    e.currentTarget.style.borderColor = '#0066F5';
                    e.currentTarget.style.backgroundColor = '#F0F7FF';
                  }
                }}
                onMouseLeave={(e: {
                  currentTarget: { style: { borderColor: string; backgroundColor: string } };
                }) => {
                  if (selectedValue !== value) {
                    e.currentTarget.style.borderColor = '#E5E7EB';
                    e.currentTarget.style.backgroundColor = 'white';
                  }
                }}
              >
                {emoji}
              </Button>
            ))}
          </div>

          {/* Labels container */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              width: '100%',
              paddingLeft: '20px',
              paddingRight: '20px',
            }}
          >
            <span
              style={{
                color: Theme.PrimaryGrey,
                fontSize: '12px',
                textAlign: 'left',
                maxWidth: '120px',
                marginLeft: '-12px',
              }}
            >
              Very Dissatisfied
            </span>
            <span
              style={{
                color: Theme.PrimaryGrey,
                fontSize: '12px',
                textAlign: 'right',
                maxWidth: '120px',
                marginRight: '-12px',
              }}
            >
              Very Satisfied
            </span>
          </div>
        </div>
      </Box>
      <ModalFooter>
        <Box pad="20px" align="right">
          <Button spaceLeft spaceRight disabled={selectedValue === null} onClick={handleSubmit}>
            Submit
          </Button>
          <Button
            pale
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            color={Theme.PrimaryGrey}
            fontColor={Theme.PrimaryGrey}
            spaceRight
          >
            Close
          </Button>
        </Box>
      </ModalFooter>
    </ModalBody>
  );
};

export default CSATSurvey;
