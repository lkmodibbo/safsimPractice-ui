import { Box, Button, CardSelector, Loader, Select, Spacer, Text } from '@flexisaf/flexibull2';
import Empty_Filter from 'assets/filter.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useAllTermsGet from 'general-hooks/term-hooks/useAllTermsGet';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import useClassLevelsWithArmsFetch from 'general-hooks/useClassLevelsWithArmsFetch';
import { ArmDto, ClassLevelDto, StudentLiteDto } from 'generated';
import React, { useMemo, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import PromotionModal from '../modal/promotionModal';

interface IProps {
  currentTerm: any;
  defaultLevel: ClassLevelDto | undefined;
  selectedStudents: StudentLiteDto[];
  previousArm?: SelectOptionType;
  refetchClassMembers: () => void;
}

const PromotionLevelSide = ({
  selectedStudents,
  defaultLevel,
  previousArm,
  refetchClassMembers,
  currentTerm,
}: IProps) => {
  const [modal, setModal] = useState(false);
  const [selectedTerm, setSelectedTerm] = useState<SelectOptionType>();
  const [selectedLevel, setSelectedLevel] = useState<SelectOptionType>();
  const { terms, loading: loadingTerms } = useAllTermsGet({});
  const { classLevels, loadingClassLevels: loadingLevels } = useClassLevelsFetch();
  const { loadingClassLevels, classLevelsWithArms } = useClassLevelsWithArmsFetch({
    termId: selectedTerm?.value || '',
  });
  const [selectedArm, setSelectedArm] = useState<ArmDto>();

  const handleSelection = (val: string) => {
    setSelectedArm(JSON.parse(val));
  };

  const futureTerms = useMemo(
    () =>
      terms
        ?.filter(
          (term) =>
            parseInt(term?.session?.id?.split('-')[0] || '') >
              parseInt(currentTerm?.session.split('-')[0] || '0') &&
            term?.school_term_definition?.definition_order === 1,
        )
        .map((term) => ({
          label: `${term?.school_term_definition?.name} ${term?.session?.id}`,
          value: term.term_id,
        }))
        .reverse(),
    [terms, currentTerm],
  );

  const promotionLevel = classLevelsWithArms.find((level) => level.id === selectedLevel?.value);

  return (
    <>
      <div className="classList">
        <Box align="center" pad="20px">
          <Text block>
            Select the class level you wish to promote <br />
            the select student to
          </Text>
          <Spacer />
          <Select
            options={futureTerms}
            value={selectedTerm}
            onChange={(e) => setSelectedTerm(e)}
            placeholder="Select Term"
            height={40}
            width={160}
          />
          <Select
            spaceLeft
            options={classLevels
              .filter((level) => (level.class_order || 0) > (defaultLevel?.class_order || 0))
              .map((level) => ({
                label: level.name,
                value: level.id,
                extra: level.short_name,
              }))}
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e)}
            placeholder="Select class level"
            height={40}
            width={160}
          />
        </Box>

        <>
          {loadingClassLevels || loadingLevels || loadingTerms ? (
            <Box pad="50px 0">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          ) : promotionLevel?.arms?.length ? (
            <Box margin="auto" width="70%" align="center">
              {promotionLevel?.arms?.map((arm) => {
                return (
                  <React.Fragment key={arm.id}>
                    <CardSelector
                      name="select"
                      value={JSON.stringify(arm)}
                      checked={selectedArm?.id === arm.id}
                      onChange={(e) => handleSelection(e.target.value)}
                      view="label"
                      label={`${promotionLevel?.short_name} ${arm?.name}`}
                      type="radio"
                      description={`${promotionLevel?.name} - ${arm?.name}`}
                    />
                    <Spacer />
                  </React.Fragment>
                );
              })}

              <Spacer space={20} />
              <Button
                disabled={selectedStudents.length < 1 || !selectedArm}
                height={53}
                width={120}
                onClick={() => setModal(!modal)}
              >
                <Text>Proceed</Text>
              </Button>
            </Box>
          ) : (
            <Box margin="70px 0 0">
              <CustomEmptyState
                image={Empty_Filter}
                imgHeight="100px"
                title="No Arms"
                info="This level has no arms initialized for the selected term."
              />
            </Box>
          )}
        </>
      </div>
      <PromotionModal
        totalStudents={defaultLevel?.student_count || 0}
        selectedStudents={selectedStudents}
        open={modal}
        close={() => setModal(!modal)}
        previousArm={previousArm}
        selectedLevel={selectedLevel}
        selectedTerm={selectedTerm}
        defaultLevel={defaultLevel}
        selectedArm={selectedArm}
        currentTerm={currentTerm}
        refetchClassMembers={refetchClassMembers}
      />
    </>
  );
};

export default PromotionLevelSide;
