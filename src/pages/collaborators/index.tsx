import { Box, Button, PageTitle, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { CollaboratorDto } from 'generated';
import { darken } from 'polished';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { useCollaborator } from './hooks/useCollaborator';
import AddEntity from './modals/addEntity';
import HouseMaster from './tabs/houseMaster';

const Collaborators = () => {
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [selectedCollaborator, setSelectedCollaborator] = useState<CollaboratorDto>({});

  const { fetchCollaboratorGet, loadingFetch, collaboratorList } = useCollaborator();

  const isSuperAdmin = useSelector(select_super_admin);
  const isSchoolAdmin = useSelector(select_school_admin);

  useEffect(() => {
    // Fetch Collaborator List
    fetchCollaboratorGet();
  }, [fetchCollaboratorGet]);

  const createActionCallback = () => {
    fetchCollaboratorGet();
    setOpenModal(false);
  };

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}> Collaborators </Text>
      </PageTitle>

      <Box display="flex" pad="10px 0" style={{ alignItems: 'center' }}>
        {collaboratorList?.length > 0
          ? collaboratorList?.map((item, index) => (
              <Button
                key={index}
                rounded
                height={30}
                color={
                  item?.id === selectedCollaborator?.id ? Theme.PrimaryFadedBlue : Theme.PrimaryFade
                }
                fontColor={darken(
                  0.2,
                  item?.id === selectedCollaborator?.id
                    ? Theme.PrimaryBlue
                    : Theme.PrimaryFontColor,
                )}
                onClick={() => setSelectedCollaborator(item)}
                style={{
                  margin: '2.5px',
                  border:
                    item?.id === selectedCollaborator?.id
                      ? `0.5px solid ${Theme.PrimaryBlue}`
                      : 'unset',
                }}
              >
                {item?.title}
              </Button>
            ))
          : null}

        {isSuperAdmin || isSchoolAdmin ? (
          <Button
            pad="0"
            fontColor={Theme.PrimaryGrey}
            color={Theme.PrimaryBackground}
            height={25}
            width={25}
            icon={<i className="saf-add" style={{ fontSize: '14px' }} />}
            onClick={() => setOpenModal(true)}
            style={{ margin: '2.5px' }}
          />
        ) : null}
      </Box>

      {selectedCollaborator?.id && <HouseMaster collaborator={selectedCollaborator} />}

      <AddEntity
        open={openModal}
        close={() => setOpenModal(false)}
        callBack={createActionCallback}
      />
    </Box>
  );
};

export default Collaborators;
