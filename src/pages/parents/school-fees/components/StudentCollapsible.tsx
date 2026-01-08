import { Avatar, Box, Button, Text } from '@flexisaf/flexibull2';
import Undo from 'assets/undo.svg';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import useCurrency from 'general-hooks/useCurrency';
import { BulkTermSchoolFeesCheckoutResponse, CreateStudentInvoiceItemRequest } from 'generated';
import { useState } from 'react';
import styled from 'styled-components';
import { currencySymbols, formatNumber } from 'utils/utils';
import DeleteTermModal from '../modals/deleteTermModal';
import { Remove } from '../sessionPayment';
import TermBreakdown from './TermBreakdown';

export const StyledDiv = styled.div`
  border-right: 1px solid ${Theme.PrimaryBorderColor};
  width: 80%;
  padding: 5px 15px;

  @media (max-width: 768px) {
    width: 60%;
  }
`;

type StudentCollapsibleProps = {
  removeTerm: (studentId: string | undefined, termId: string | undefined) => void;
  child: BulkTermSchoolFeesCheckoutResponse;
  removeChild: (child: BulkTermSchoolFeesCheckoutResponse) => void;
  totalOutstanding: number | undefined;
  restoreTerm: (studentId: string | undefined, termId: string | undefined) => void;
  removedTerms: any;
  addToInvoice: (item: CreateStudentInvoiceItemRequest) => void;
  refetchCheckout: () => void;
  addingItem: boolean;
};

const StudentCollapsible = ({
  child,
  removeChild,
  totalOutstanding,
  removedTerms,
  restoreTerm,
  removeTerm,
  addToInvoice,
  refetchCheckout,
  addingItem,
}: StudentCollapsibleProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [deleteTermModal, setDeleteTermModal] = useState(false);

  const currency = useCurrency();
  const currencySymbol = currencySymbols[currency]?.symbol ?? '₦';

  return (
    <Box
      key={child?.student_info?.id}
      style={{
        border: `1px solid ${Theme.PrimaryBorderColor}`,
        borderRadius: '5px',
        padding: '15px 15px 0',
        margin: '20px 0',
      }}
    >
      <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Box display="flex" vAlign pad="0 0 15px 0">
          <Box margin="0 10px 0 0">
            <Avatar
              src={child?.student_info?.profile_picture}
              round
              name={child?.student_info?.full_name}
            />
          </Box>
          <Box margin="0 20px 0 0">
            <Text block>{child?.student_info?.full_name}</Text>

            <Text>
              {`${child?.student_info?.class_level_name} ${child?.student_info?.arm_name}`}{' '}
              <span style={{ fontSize: '20px', fontWeight: 'bold' }}>&#183;</span>{' '}
              {child?.student_payment_term_breakdown_list?.[0]?.term?.session?.name}
            </Text>
          </Box>
        </Box>
        <Box>
          <Remove onClick={() => removeChild(child)} style={{ cursor: 'pointer' }}>
            <span>&times;</span>
          </Remove>
        </Box>
      </Box>

      <Box
        pad="15px 0"
        display="flex"
        style={{
          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
          justifyContent: 'space-between',
        }}
      >
        <Box>
          <Text block>Total Amount to pay in this session</Text>
          <Box style={{ marginTop: '10px' }}>
            <Text bold size="16px">
              <Currency amount={formatNumber(totalOutstanding)} />
            </Text>
          </Box>
        </Box>
        <div className="header-button__toggle" onClick={() => setIsOpen(!isOpen)}>
          {!isOpen ? (
            <Button
              color={Theme.PrimaryFade}
              fontColor={Theme.PrimaryFontColor}
              iconRight={<i className="saf-arrow-down-1" />}
            >
              Expand
            </Button>
          ) : (
            <Button
              color={Theme.PrimaryFade}
              fontColor={Theme.PrimaryFontColor}
              iconRight={<i className="saf-arrow-up-2" />}
            >
              Collapse
            </Button>
          )}
        </div>
      </Box>

      <div style={{ display: 'flex', borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
        {(removedTerms?.[child?.student_info?.id as string] || []).map((term) => (
          <div
            style={{
              padding: '10px 10px 10px 0',
              display: 'flex',
            }}
          >
            <Button
              color="black"
              onClick={() => restoreTerm(child?.student_info?.id, term?.term?.term_id)}
              iconRight={<img src={Undo} style={{ fontSize: '20px' }} />}
            >
              {`Restore ${term?.term?.school_term_definition?.name}`}
            </Button>
          </div>
        ))}
      </div>

      <Box>
        {isOpen
          ? child?.student_payment_term_breakdown_list?.map((term) => (
              <div
                style={{
                  padding: '20px 0',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text bold>{`${term?.term?.school_term_definition?.name} fee breakdown`}</Text>
                  <div>
                    <Button
                      color={Theme.PrimaryFade}
                      fontColor={Theme.PrimaryFontColor}
                      height={25}
                      iconRight={<i className="saf-minus" style={{ fontSize: '20px' }} />}
                      onClick={() => {
                        setDeleteTermModal(true);
                      }}
                    >
                      Remove term
                    </Button>
                  </div>
                </div>

                <TermBreakdown
                  term={term}
                  currencySymbol={currencySymbol}
                  addToInvoice={addToInvoice}
                  child={child}
                  refetchCheckout={refetchCheckout}
                  addingItem={addingItem}
                />

                <DeleteTermModal
                  open={deleteTermModal}
                  close={() => setDeleteTermModal(false)}
                  child={child}
                  term={term}
                  removeTerm={removeTerm}
                />
              </div>
            ))
          : null}
      </Box>
    </Box>
  );
};

export default StudentCollapsible;
