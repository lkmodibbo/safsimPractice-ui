import { Box, Button, DropDown, Grid, Loader, Spacer, Text } from '@flexisaf/flexibull2';
import EmptyState from 'assets/academics.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import {
  addGradeFormatsStart,
  deleteGradeFormatsStart,
  fetchGradeFormatsStart,
  handleDeleteGradeFormatsModal,
  handleGradeFormatsModal,
  updateGradeFormatsStart,
} from 'redux/grades/actions';
import {
  selectButtonLoading,
  selectDeleteGradeFormatModal,
  selectGradeFormatModal,
  selectGradeFormats,
  selectIsLoading,
} from 'redux/grades/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
// import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import Chat from 'assets/Chat.svg';
import InforBubble from 'components/alert/InforBubble';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import { useNavigate } from 'react-router-dom';
import DeleteGradeFormatModal from './modal/deleteFormatModal';

const Grade = styled(Box)`
  /* padding: 5px 0; */
  display: flex;
  margin-bottom: 20px;
`;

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

const step1 = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new grade format',
    disableBeacon: true,
  },
  {
    target: '.second_step',
    content: 'Click on this action button to see options to edit or delete grade format',
    disableBeacon: true,
  },
];

const step2 = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new grade format',
    disableBeacon: true,
  },
  {
    target: '.third_step',
    content: 'You can also click on this button to add a new grade format',
    disableBeacon: true,
  },
];

const GradingFormat = ({
  buttonLoading,
  gradeFormatModal,
  handleGradeFormatsModal,
  gradeFormats,
  isLoading,
  fetchGradeFormats,
  addGradeFormat,
  updateGradeFormat,
  deleteGradeFormat,
  handleDeleteGradeFormatsModal,
  deleteGradeFormatModal,
}) => {
  useEffect(() => {
    fetchGradeFormats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // const [format, setFormat] = useState({});
  const [deleteFormat, setDeleteFormat] = useState({});
  // const [isEdit, setIsEdit] = useState(false);
  const navigate = useNavigate();

  // const onClose = () => {
  //   setFormat({});
  //   setIsEdit(false);
  //   handleGradeFormatsModal(gradeFormatModal);
  // };

  const editFormat = (item) => {
    navigate(`/grading-format/edit/${item.id}`);
  };

  const onDeleteFormat = (item) => {
    setDeleteFormat(item);
    handleDeleteGradeFormatsModal(deleteGradeFormatModal);
  };

  const handleMenu = (item) => {
    return [
      {
        onClick: () => {
          editFormat(item);
        },
        label: 'Edit Format',
        iconLeft: 'saf-edit-2',
      },
      {
        onClick: () => {
          onDeleteFormat(item);
        },
        label: 'Delete Format',
        iconLeft: 'saf-trash',
      },
    ];
  };

  const goToCreateFormat = () => {
    navigate('/grading-format/create');
  };

  const { currentTerm, loading } = useCurrentTermGet();

  const history = useNavigate();

  // const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px', lg: '30px 36px' });

  return (
    <Box margin="20px 0">
      <InforBubble
        // icon="saf-information"
        img={Chat}
        header="Explainer"
        info="Grading let teachers create multiple systems of grading/scoring students performance"
      />
      <Spacer space={30} />
      <Box
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'right',
          gap: '10px',
          margin: '10px 0px',
        }}
      >
        <Button onClick={() => history(`/term-profile/${currentTerm?.term_id}?activeTab=1`)} plain>
          Assign to Classes
        </Button>
        <Button className="first_step" onClick={goToCreateFormat}>
          Add Grade Format
        </Button>
      </Box>

      {isLoading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : gradeFormats.length ? (
        <Grid default="1fr 1fr 1fr" lr="1fr 1fr 1fr" sm="1fr" gap="40px">
          {gradeFormats?.map((item, index) => (
            <TraitBox
              key={item.id}
              // pad="10px"
            >
              <Box
                pad="10px 20px"
                background="#FFF"
                style={{
                  borderRadius: `${Theme.PrimaryRadius} ${Theme.PrimaryRadius} 0 0`,
                }}
              >
                <Box
                  display="flex"
                  style={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Text size={Theme.H6} style={{ fontWeight: '500' }}>
                    {item?.group_name}
                  </Text>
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
              </Box>
              <Box pad="30px 20px">
                <Grid default="1fr 1fr" sm="1fr 1fr" alignItems="center">
                  {item?.grades.map((grade, index) => (
                    <Grade key={grade?.id} style={{ display: 'flex', alignItems: 'center' }}>
                      <Box
                        width="35px"
                        height="35px"
                        display="flex"
                        margin="0 10px 0 0"
                        style={{
                          border: `1px solid ${grade.color || Theme.PrimaryGreen}`,
                          borderRadius: '100px',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text bold color={grade.color || Theme.PrimaryGreen}>
                          {grade?.letter_grade}
                        </Text>
                      </Box>
                      <Box>
                        <Text block size={Theme.Paragraph} style={{ fontWeight: '600' }}>
                          {grade?.remark}
                        </Text>
                        <Text size="10px">{`(${grade?.start_range} - ${grade?.end_range})`}</Text>
                      </Box>
                    </Grade>
                  ))}
                </Grid>
              </Box>
            </TraitBox>
          ))}
        </Grid>
      ) : (
        <CustomEmptyState
          image={EmptyState}
          title="There are currently no grading formats."
          action={
            <Box align="center">
              <Button className="third_step" onClick={goToCreateFormat}>
                Add Grade Format
              </Button>
            </Box>
          }
        />
      )}
      {/* <GradeFormatModal
        open={gradeFormatModal}
        onClose={() => onClose()}
        format={format}
        addFormat={addGradeFormat}
        editFormat={updateGradeFormat}
        isEdit={isEdit}
        setIsEdit={setIsEdit}
        loading={buttonLoading}
      /> */}

      <DeleteGradeFormatModal
        open={deleteGradeFormatModal}
        close={() => {
          setDeleteFormat({});
          handleDeleteGradeFormatsModal(deleteGradeFormatModal);
        }}
        format={deleteFormat}
        deleteFormat={deleteGradeFormat}
        isLoading={buttonLoading}
      />
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  buttonLoading: selectButtonLoading,
  isLoading: selectIsLoading,
  gradeFormats: selectGradeFormats,
  gradeFormatModal: selectGradeFormatModal,
  deleteGradeFormatModal: selectDeleteGradeFormatModal,
});

const mapDispatchToProps = (dispatch) => ({
  fetchGradeFormats: () => dispatch(fetchGradeFormatsStart()),
  handleGradeFormatsModal: (data) => dispatch(handleGradeFormatsModal(data)),
  handleDeleteGradeFormatsModal: (data) => dispatch(handleDeleteGradeFormatsModal(data)),
  addGradeFormat: (data, callBack) => dispatch(addGradeFormatsStart(data, callBack)),
  updateGradeFormat: (data, callBack) => dispatch(updateGradeFormatsStart(data, callBack)),
  deleteGradeFormat: (data) => dispatch(deleteGradeFormatsStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(GradingFormat);
