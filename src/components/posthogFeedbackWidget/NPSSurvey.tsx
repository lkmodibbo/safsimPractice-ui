import { useState } from 'react';
import { ModalClose, Box, Text, ModalBody, ModalFooter, Button } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';

type BaseSurveyProps = {
  question: string;
  onClose: () => void;
  onSubmit: (value: number) => void;
};

const NPSSurvey = ({ question, onClose, onSubmit }: BaseSurveyProps) => {
  const [selectedValue, setSelectedValue] = useState<number | null>(null);

  return (
    <ModalBody width="500px" align="center">
      <ModalClose onClick={onClose}>&times;</ModalClose>
      <Box pad="20px 30px 10px">
        <Text block size="18px" style={{ fontWeight: '500' }}>
          {question}
        </Text>
      </Box>
      <Box pad="20px">
        <div style={{ width: '100%' }}>
          {/* NPS Scale 0-10 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '8px',
              marginBottom: '16px',
            }}
          >
            {Array.from({ length: 11 }, (_, i) => (
              <Button
                key={i}
                onClick={() => setSelectedValue(i)}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '4px',
                  justifyContent: 'center',
                  border: `2px solid ${selectedValue === i ? '#0066F5' : '#E5E7EB'}`,
                  backgroundColor: selectedValue === i ? '#0066F5' : 'white',
                  color: selectedValue === i ? '#fff' : Theme.PrimaryGrey,
                  fontSize: '16px',
                }}
                onMouseEnter={(e: {
                  currentTarget: { style: { borderColor: string; backgroundColor: string } };
                }) => {
                  if (selectedValue !== i) {
                    e.currentTarget.style.borderColor = '#0066F5';
                    e.currentTarget.style.backgroundColor = '#F0F7FF';
                  }
                }}
                onMouseLeave={(e: {
                  currentTarget: { style: { borderColor: string; backgroundColor: string } };
                }) => {
                  if (selectedValue !== i) {
                    e.currentTarget.style.borderColor = '#E5E7EB';
                    e.currentTarget.style.backgroundColor = 'white';
                  }
                }}
              >
                {i}
              </Button>
            ))}
          </div>

          {/* Labels */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <span style={{ color: Theme.PrimaryGrey, fontSize: '12px' }}>Not at all likely</span>
            <span style={{ color: Theme.PrimaryGrey, fontSize: '12px' }}>Extremely likely</span>
          </div>
        </div>
      </Box>
      <ModalFooter>
        <Box pad="20px" align="right">
          <Button
            spaceLeft
            spaceRight
            disabled={selectedValue === null}
            onClick={() => onSubmit(selectedValue!)}
          >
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

export default NPSSurvey;
