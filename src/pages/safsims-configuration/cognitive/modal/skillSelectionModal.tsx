import {
  Box,
  Button,
  Checkbox,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  RadioButton,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { MouseEvent, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import SkillTemplate from './skillTemplate';

type SkillTemplateDataProps = {
  group_name: string;
  skills: string[];
};

const SkillTemplateData: SkillTemplateDataProps[] = [
  {
    group_name: 'Affective Skills',
    skills: [
      'Punctuality',
      'Attendance',
      'Reliability',
      'Neatness',
      'Politeness',
      'Honesty',
      'Relationship with students',
      'Self-control',
      'Attentiveness',
      'Perseverance',
    ],
  },
  {
    group_name: 'Psychomotor Skills',
    skills: [
      'Handwriting',
      'Games',
      'Sports',
      'Drawing & painting',
      'Crafts',
      'Music',
      'Drawing',
      'Painting',
    ],
  },
];

const SkillSelectionModal = ({ open, close, fetchCognitiveSkills }) => {
  const [selectedSkill, setSelectedSkill] = useState<SkillTemplateDataProps>(SkillTemplateData[0]);
  const [modal, setModal] = useState<boolean>(false);

  const onClose = () => {
    setSelectedSkill(SkillTemplateData[0]);
    close();
  };
  const handleGroupCheck = (data: SkillTemplateDataProps) => {
    setSelectedSkill(data);
  };

  const handleSkillCheck = (skill: string) => {
    if (isSkillChecked(skill)) {
      const current = selectedSkill.skills.slice();
      current.splice(current.indexOf(skill), 1);
      setSelectedSkill({ ...selectedSkill, skills: current });
    } else {
      setSelectedSkill((prev) => {
        return {
          ...prev,
          skills: [...prev.skills, skill],
        } as SkillTemplateDataProps;
      });
    }
  };

  const isGroupChecked = (id: string) => selectedSkill.group_name === id;
  const isSkillChecked = (id: string) =>
    selectedSkill.skills.findIndex((skill) => skill === id) !== -1;

  const width = useBreakpointValue({ base: '100%', md: '70vw', lg: '47vw' });

  return (
    <Modal open={open} onClose={() => onClose()} center={false}>
      <ModalBody width={width}>
        <ModalClose onClick={() => onClose()}>&times;</ModalClose>
        <Box pad="30px">
          <Text size="16px" bold>
            Select Skills.
          </Text>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="1fr">
            {SkillTemplateData.map((data, index) => {
              const { group_name, skills } = data;
              return (
                <Box pad="10px 0" key={index}>
                  <RadioButton
                    size="20px"
                    color={Theme.PrimaryGreen}
                    name="groupName"
                    checked={isGroupChecked(group_name)}
                    onClick={(e: MouseEvent<HTMLInputElement>) => {
                      e.stopPropagation();
                      handleGroupCheck(data);
                    }}
                    label={
                      <Text size="14px" bold>
                        {group_name}
                      </Text>
                    }
                  />
                  <Box display="flex" style={{ flexWrap: 'wrap' }}>
                    {skills.map((item, index) => {
                      return (
                        <Checkbox
                          key={index}
                          label={item}
                          size="20px"
                          elevate="high"
                          color={Theme.PrimaryGreen}
                          disabled={!isGroupChecked(group_name)}
                          checked={isSkillChecked(item)}
                          onClick={(e: MouseEvent<HTMLInputElement>) => {
                            e.stopPropagation();
                            if (!isGroupChecked(group_name)) {
                              return;
                            }
                            handleSkillCheck(item);
                          }}
                        />
                      );
                    })}
                  </Box>
                </Box>
              );
            })}
          </Grid>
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
              onClick={() => setModal(true)}
              color={Theme.PrimaryColor}
              fontColor={Theme.White}
              disabled={selectedSkill?.skills.length === 0}
            >
              Next
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
      <Box
        style={{
          zIndex: 10010,
        }}
      >
        <SkillTemplate
          open={modal}
          close={() => setModal(false)}
          closeParentModal={onClose}
          fetchCognitiveSkills={fetchCognitiveSkills}
          templateSkills={selectedSkill.skills}
          groupName={selectedSkill.group_name}
        />
      </Box>
    </Modal>
  );
};

export default SkillSelectionModal;
