import {
  Box,
  Button,
  DropDown,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import Chat from 'assets/Chat.svg';
import EmptyState from 'assets/evaluate_svg.svg';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { CustomEmptyState } from 'components/EmptyState';
import InforBubble from 'components/alert/InforBubble';
import { Theme } from 'config/theme';
import { EvaluationDto } from 'generated';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import GradeEvaluationModal from './gradeEvaluationModal';
import useEvaluation from './hooks/useEvaluation';
import { GradeItems } from './styles';

const TraitBox = styled(Box)`
  background: ${Theme.PrimaryWhite};
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: ${Theme.SecondaryRadius};
  overflow: hidden;

  &:hover {
    background-color: #fafafa;
    border: 1px solid ${Theme.PrimaryGrey};
    box-shadow: 0 5px 5px rgba(0, 0, 0, 0.1);
    transition: border-color 0.6s linear;
  }
`;

const GradingEvaluation = () => {
  const [evaluationModal, setEvaluationModal] = useState<boolean>(false);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [isDeleteModal, setIsDeleteModal] = useState<boolean>(false);
  const [deleteData, setDeleteData] = useState<EvaluationDto | null>(null);

  const {
    fetchAllEvaluation,
    loading,
    evaluationList,
    buttonLoading,
    createEvaluation,
    setSearchText,
    editLoading,
    getSingleEvaluation,
    singleEvaluation,
    deleteEvaluationItem,
    editEvaluation,
    setOffset,
    limit,
    setLimit,
    totalElements,
    page,
    pageOptions,
    setSingleEvaluation,
  } = useEvaluation();

  const toggleEvaluationModal = () => {
    setEvaluationModal(!evaluationModal);
  };

  const closeModal = () => {
    toggleEvaluationModal();
    setEditMode(false);
    setSingleEvaluation([]);
  };

  const handleMenu = (item) => {
    return [
      {
        onClick: () => {
          setEditMode(true);
          getSingleEvaluation(item.id);
          toggleEvaluationModal();
        },
        label: 'Edit evaluation',
        iconLeft: 'saf-edit-2',
      },
      {
        onClick: () => {
          setIsDeleteModal(true);
          setDeleteData(item);
        },
        label: 'Delete evaluation',
        iconLeft: 'saf-trash',
      },
    ];
  };

  useEffect(() => {
    fetchAllEvaluation();
  }, [fetchAllEvaluation]);

  return (
    <Box margin="20px 0" bgColor={Theme.PrimaryFade}>
      <InforBubble
        // icon="saf-information"
        img={Chat}
        header="Explainer"
        info="Grading Evaluators allows subject teachers to rate their students based on predefined traits,  it's about how they do in specific things like effort, homework attitude, and attentiveness. Here the Admin configures the traits as well as the ratings to be used by Subject teachers."
      />
      <Box bgColor={Theme.PrimaryFade} margin="20px 0">
        <Grid default="minmax(auto, 300px) auto max-content max-content">
          <Input
            placeholder="Search evaluation"
            iconLeft="saf-search-normal"
            onKeyUp={(e) => setSearchText(e.target.value)}
          />
          <Box />
          <Button onClick={toggleEvaluationModal}>Add evaluation</Button>
        </Grid>
        <Box>
          {loading ? (
            <Box pad="150px 0">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          ) : (
            <>
              {!evaluationList?.length ? (
                <CustomEmptyState
                  image={EmptyState}
                  title="No evaluation found"
                  info="Nothing to see here, click the button below to get started and create an evaluation."
                  action={
                    <Box align="center">
                      <Button onClick={toggleEvaluationModal}>Add evaluation</Button>
                    </Box>
                  }
                />
              ) : (
                <>
                  <Grid
                    default="1fr 1fr 1fr"
                    md="1fr 1fr"
                    sm="1fr"
                    gap="30px"
                    style={{ padding: '30px 0' }}
                  >
                    {evaluationList &&
                      evaluationList.map((item, index: number) => {
                        return (
                          <TraitBox pad="15px 20px 5px" key={index}>
                            <Box>
                              <Grid default="auto max-content" alignItems="center" gap="0">
                                <Grid default="auto max-content">
                                  <Box>
                                    <Text size={Theme.H6} style={{ fontWeight: '500' }}>
                                      {item.title}
                                    </Text>
                                    <Text style={{ display: 'block' }}>
                                      <span style={{ color: Theme.PrimaryGrey }}>
                                        Abbreviation:
                                      </span>{' '}
                                      {item.abbreviation}
                                    </Text>
                                  </Box>
                                  <Box>
                                    <DropDown
                                      label={
                                        <Button
                                          color={Theme.PrimaryFade}
                                          fontColor={Theme.PrimaryGrey}
                                          pad="0 10px"
                                          icon={<i className="saf-more" />}
                                        />
                                      }
                                      menuAlign="bottom right"
                                      className="second_step"
                                      trigger="click"
                                      menuList={handleMenu(item)}
                                    />
                                  </Box>
                                </Grid>
                              </Grid>
                            </Box>
                            <Box>
                              <Spacer space={10} />
                              <GradeItems>
                                {item.evaluation_items &&
                                  item.evaluation_items.map((item, itemIndex) => {
                                    return (
                                      <div className="trait-content" key={itemIndex}>
                                        <Grid
                                          default="max-content max-content max-content"
                                          alignItems="center"
                                        >
                                          <span className="bullet" />
                                          <Text>{item['key']}</Text>
                                          <Text>{item['value']}</Text>
                                        </Grid>
                                      </div>
                                    );
                                  })}
                              </GradeItems>
                            </Box>
                          </TraitBox>
                        );
                      })}
                  </Grid>
                  <FlexiPagination
                    pageCounts={pageOptions}
                    itemsDisplayed
                    total={totalElements}
                    pageSize={limit}
                    onChange={(page) => setOffset(page - 1)}
                    changePageSize={({ value }) => setLimit(value)}
                    current={page}
                  />
                </>
              )}
            </>
          )}
        </Box>
      </Box>

      <GradeEvaluationModal
        isOpen={evaluationModal}
        onClose={closeModal}
        buttonLoading={buttonLoading}
        createEvaluation={createEvaluation}
        fetchAllEvaluation={fetchAllEvaluation}
        editMode={editMode}
        singleEvaluation={singleEvaluation}
        editLoading={editLoading}
        editEvaluation={editEvaluation}
      />

      {isDeleteModal && (
        <DeleteModal
          isOpen={isDeleteModal}
          onClose={() => {
            setIsDeleteModal(false);
            setDeleteData(null);
          }}
          title="Delete Evaluation"
          description="This action will delete this grade evaluation permanently"
          isLoading={buttonLoading}
          onDelete={() => {
            deleteEvaluationItem(deleteData?.id, () => {
              fetchAllEvaluation();
              setIsDeleteModal(false);
              setDeleteData(null);
            });
          }}
        />
      )}
    </Box>
  );
};

export default GradingEvaluation;
