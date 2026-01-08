import { Theme } from 'config/theme';
import { useEffect } from 'react';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { v4 as uuidv4 } from 'uuid';

interface IProps {
  title: string;
  children: any;
  defaultOpened?: boolean;
}

const SimpleAccordion = ({ title, children, defaultOpened }: IProps) => {
  const id = uuidv4();

  const { isOpen, onClose, onOpen } = useDisclosure();

  const onAccordionOpen = () => {
    if (document.getElementById(id)) {
      document.getElementById(id)!.style.height = 'auto';
      onOpen();
    }
  };

  const onAccordionClose = () => {
    if (document.getElementById(id)) {
      document.getElementById(id)!.style.height = '0px';
      onClose();
    }
  };

  useEffect(() => {
    if (defaultOpened) {
      onAccordionOpen();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultOpened]);

  return (
    <>
      <div
        style={{
          border: `1px solid ${Theme.PrimaryBorderColor}`,
          borderRadius: Theme.SecondaryRadius,
          width: '100%',
        }}
      >
        <header
          style={{
            padding: '5px 10px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <p>{title}</p>
          <i
            className={isOpen ? 'saf-arrow-up-1' : 'saf-arrow-down-1'}
            title="arrow"
            style={{ fontSize: '14px', cursor: 'pointer' }}
            onClick={() => {
              if (isOpen) {
                onAccordionClose();
              } else {
                onAccordionOpen();
              }
            }}
          />
        </header>

        <section
          id={id}
          style={{
            height: '0px',
            overflow: 'hidden',
            transition: '.2s ease',
          }}
        >
          <div style={{ height: '1px', background: Theme.PrimaryBorderColor }} />

          <div
            style={{
              padding: '10px',
            }}
          >
            {children}
          </div>
        </section>
      </div>
    </>
  );
};

export default SimpleAccordion;
