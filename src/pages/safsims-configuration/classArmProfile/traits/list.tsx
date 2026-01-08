import {
  Box,
  Button,
  EmptyState,
  Grid,
  Loader,
  Modal,
  ModalBody,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import useClassLevelTraitsGet from 'general-hooks/useClassLevelTraitsGet';
import { ClassInformationDto, TraitAndDefinitions } from 'generated';
import { SimpleTable } from 'pages/safsims-configuration/classArmProfile/styles/table';
import { ITraitDefinition } from 'pages/safsims-configuration/session-terms/session-initialization/modal/components/interfaces';
import { Fragment, useState } from 'react';
import Media from 'react-media';
import { useSelector } from 'react-redux';
import { selectCurrentStaffSupervisor } from 'redux/users/selectors';
import { IClassMember } from '../interface';
import AssessTrait from './assesstrait';
import AssessTraitMobile from './mobileVersion/assesstrait';

interface IProps {
  classLevelTraits: TraitAndDefinitions[];
  classLevelTraitsRating: any;
  traits: ITraitDefinition[];
  classMembers: IClassMember[];
  classInfo?: ClassInformationDto;
  gettingAssessment: boolean;
  currentStudentAssessment: any;
  getStudentTraitAssessment: (data: any) => void;
  saveStudentTraitAssessment: (data: any) => void;
  buttonLoading: boolean;
  formTeacherClasses: ClassInformationDto[];
  levelId: string;
  armId: string;
  termId: string;
}

const TraitList = (props: IProps) => {
  const {
    classMembers,
    classInfo,
    gettingAssessment,
    currentStudentAssessment,
    getStudentTraitAssessment,
    saveStudentTraitAssessment,
    buttonLoading,
    traits,
    formTeacherClasses,
    levelId,
    armId,
    termId,
  } = props;

  const supervisorClasses = useSelector(selectCurrentStaffSupervisor);

  const {
    fetchClassLevelTraits,
    classLevelTraitsGroups,
    classLevelTraits,
    classLevelTraitsRating,
    traitGroup,
    setTraitGroup,
    loadingClassLevelTraits,
  } = useClassLevelTraitsGet({ classLevelId: levelId, armId, termId }, true);

  const assessTraitProps = {
    classLevelTraits,
    classLevelTraitsRating,
    classMembers,
    classInfo,
    gettingAssessment,
    currentStudentAssessment,
    getStudentTraitAssessment,
    saveStudentTraitAssessment,
    buttonLoading,
    traits,
  };

  const isClassSupervisor = !!supervisorClasses?.find(
    (item) => item?.class_level_id === classInfo?.class_level?.id,
  );

  const isClassFormTeacher = !!formTeacherClasses?.find(
    (item) =>
      item?.class_level?.id === classInfo?.class_level?.id && item?.arm?.id === classInfo?.arm?.id,
  );

  const [modal, setModal] = useState(false);

  return (
    <Box>
      {classLevelTraits.length ? (
        <Fragment>
          <Box margin="20px 0">
            <Grid default="max-content auto max-content" alignItems="center">
              <Select
                value={traitGroup}
                label="Trait groups"
                options={classLevelTraitsGroups.map((item) => {
                  return {
                    label: item.group_name,
                    value: item.id,
                  };
                })}
                onChange={(e) => {
                  fetchClassLevelTraits(e?.value);
                  setTraitGroup(e);
                }}
                width={250}
              />
              <Box />
              <PermissionChecker permission={isClassFormTeacher || isClassSupervisor}>
                <Box align="right">
                  <Button
                    iconLeft={<i className="saf-award" style={{ fontSize: '16px' }} />}
                    onClick={() => setModal(!modal)}
                  >
                    Assess Students
                  </Button>
                </Box>
              </PermissionChecker>
            </Grid>
          </Box>
          {loadingClassLevelTraits ? (
            <Box pad="150px 0">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          ) : (
            <Box style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} round="high" background="#fff">
              <Box pad="20px">
                <Text block size="18px">
                  Trait List
                </Text>
              </Box>
              <SimpleTable>
                <thead>
                  <tr>
                    <th></th>
                    <th>Traits</th>
                    <th>Sub Traits</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {classLevelTraits.map((elem, id) => {
                    return (
                      <tr key={`traits_${elem.trait?.trait_name}_${id}`}>
                        <td className="ct" width="40">
                          {id + 1}
                        </td>
                        <td>
                          <Text bold block>
                            {elem.trait?.trait_name}
                          </Text>
                        </td>
                        <td className="pd-0">
                          {elem.trait_definitions &&
                            elem.trait_definitions.map((li, index) => {
                              return <li>{li.definition}</li>;
                            })}
                        </td>
                        <td></td>
                      </tr>
                    );
                  })}
                </tbody>
              </SimpleTable>
            </Box>
          )}
        </Fragment>
      ) : (
        <EmptyState
          type="users"
          title="There is no early years assessment configured for this class"
        />
      )}
      {modal ? (
        <Modal open={modal} center={false}>
          <Media query="(max-width: 480px)">
            {(matches) => {
              return matches ? (
                <ModalBody bgColor="#fff" width="100vw">
                  <AssessTraitMobile {...assessTraitProps} onClose={setModal} />
                </ModalBody>
              ) : (
                <ModalBody bgColor="#fff" width="90vw">
                  <AssessTrait {...assessTraitProps} onClose={setModal} />
                </ModalBody>
              );
            }}
          </Media>
        </Modal>
      ) : null}
    </Box>
  );
};

export default TraitList;
