import {
  Box,
  Button,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import httpClient from 'utils/http-client';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const SkillTemplate = ({
  open,
  close,
  templateSkills,
  fetchCognitiveSkills,
  closeParentModal,
  form,
  groupName,
}) => {
  const [skills, setSkills] = useState<string[]>([]);
  const [addSkill, setAddSkill] = useState(false);
  const [newSkillText, setAddSkillText] = useState('');
  const [group_name, setSkillGroupName] = useState<string>(groupName);

  const { loading, startLoading, stopLoading } = useLoading();
  const { CheckIfFromOnboarding } = useOnboarding();

  const { getFieldProps, getFieldError } = form;

  const handleDelete = (val) => {
    const index = skills?.findIndex((skill) => skill === val);
    const _skills = skills.slice();
    _skills.splice(index, 1);
    setSkills(_skills);
  };

  useEffect(() => {
    setSkills(templateSkills);
    setSkillGroupName(groupName);
  }, [templateSkills, groupName]);

  const handleSubmit = async (skills) => {
    try {
      startLoading();
      const data = await httpClient.post('/cognitive-skill-config/skill-groups', {
        group_name,
      });
      if (data.data.id) {
        const promises = skills.map((skill) =>
          httpClient.post('/cognitive-skill-config/skill-groups/skills', {
            skill_group_id: data.data.id,
            skill_name: skill,
          }),
        );
        const saved = await Promise.all(promises);
      }
      CheckIfFromOnboarding('SKILL');
      stopLoading();
      setSkillGroupName('');
      setAddSkillText('');
      Notify(`${group_name} created successfully.`, { status: 'success' });
      fetchCognitiveSkills();
      closeParentModal();
      close();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  let errors;

  const width = useBreakpointValue({ base: '100%', md: '70vw', lg: '40vw' });

  return (
    <Modal open={open} onClose={close} center={false}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="30px">
          <Text size="16px" bold>
            Select Skills.
          </Text>
        </Box>
        <Box
          width="92%"
          style={{
            height: 'fit-content',
            margin: '0 30px 20px',
          }}
        >
          <Box pad="20px 0px" style={{ alignItems: 'center' }}>
            <Input
              placeholder="e.g Physical skills"
              height="38px"
              required
              spaceRight
              label="Add Skill Group Name"
              width="350px"
              disabled={loading}
              spaceTop
              error={(errors = getFieldError('group_name') ? 'Skill group name is required' : null)}
              {...getFieldProps('group_name', {
                onChange: (e) => setSkillGroupName(e.target.value),
                initialValue: group_name,
                rules: [{ required: true }],
              })}
            />
          </Box>
          <Table
            noBackground
            style={{ border: 'none', margin: 0, borderRadius: '0 0 5px 5px' }}
            cellPad="8px 20px"
          >
            <table>
              <thead>
                <tr>
                  <th>
                    <Text color={Theme.PrimaryGrey}>S/N</Text>
                  </th>
                  <th colSpan={2}>
                    <Text color={Theme.PrimaryGrey}>Skill</Text>
                  </th>
                </tr>
              </thead>
              <tbody>
                {skills.map((elem, index) => (
                  <tr key={index}>
                    <td>{++index}</td>
                    <td style={{ width: '70%' }}>{elem}</td>
                    <td>
                      <Box align="right" width="10%">
                        <Button
                          color={Theme.PrimaryRed}
                          pad="0 10px"
                          icon={<i className="saf-trash" />}
                          onClick={() => handleDelete(elem)}
                        />
                      </Box>
                    </td>
                  </tr>
                ))}
                <tr></tr>
              </tbody>
            </table>
          </Table>
          <Box
            align="left"
            pad="20px 10px"
            margin="15px 0"
            display={addSkill ? 'none' : 'block'}
            style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}
          >
            <Button
              pale
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
              onClick={() => setAddSkill(true)}
              style={{ width: '100%' }}
            >
              Add Skill
            </Button>
          </Box>
          <Box pad="15px 20px" display={addSkill ? 'block' : 'none'}>
            <Input
              placeholder="name of skill e.g leadership"
              spaceRight
              height="32px"
              width="250px"
              onChange={(e) => setAddSkillText(e.target.value)}
            />
            <Button
              height={32}
              width={32}
              spaceLeft
              color={Theme.PrimaryColor}
              style={{ justifyContent: 'center', verticalAlign: 'baseline' }}
              icon={
                <Text size="10px">
                  <i className="saf-add" />
                </Text>
              }
              onClick={() => {
                setSkills([...skills, newSkillText]);
                setAddSkill(false);
              }}
            />
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="20px 30px" align="right">
            <Button
              onClick={() => handleSubmit(skills)}
              color={Theme.PrimaryColor}
              fontColor={Theme.PrimaryWhite}
              progress={loading}
              disabled={!group_name.length}
              {...(!group_name.length && {
                title: 'Add a Skill group name',
              })}
            >
              Use Template
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(SkillTemplate);
