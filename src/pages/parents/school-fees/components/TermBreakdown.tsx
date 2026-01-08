import { Box, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { InvoiceItemDto } from 'generated';
import useDeleteItemFromInvoice from 'pages/fees-management/student-profile-page/hooks/useDeleteItemFromInvoice';
import { ModSelect } from 'pages/safsims-configuration/invoice-template/InvoiceTemplatePage';
import { transparentize } from 'polished';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import { formatNumber } from 'utils/utils';
import AddItemModal from '../modals/addItemModal';
import { InvoiceItemsTable } from '../sessionPayment';
import { StyledDiv } from './StudentCollapsible';

const TermBreakdown = ({
  term,
  currencySymbol,
  addToInvoice,
  child,
  refetchCheckout,
  form,
  addingItem,
}) => {
  const [items, setItems] = useState(term?.compulsory_items);
  const [selectedOptionalItem, setSelectedOptionalItem] = useState<InvoiceItemDto | undefined>();
  const [addItemModal, setAddItemModal] = useState(false);

  const {
    getFieldProps,
    getFieldError,
    validateFields,
    getFieldValue,
    setFieldsValue,
    resetFields,
  } = form;

  useEffect(() => {
    setItems(term?.compulsory_items);
  }, [term]);

  const { deleteItemFromInvoice, loading: deletingItem } = useDeleteItemFromInvoice({
    callback: refetchCheckout,
    checkout: { ...child, ...term },
  });

  const handleSelectChange = (option) => {
    const selectedItem = term?.optional_items?.find((item) => item?.id === option.value);
    setSelectedOptionalItem(selectedItem);

    addToInvoice({
      items: [
        {
          invoice_item_id: selectedItem?.id,
          quantity: selectedItem?.quantity,
        },
      ],
    });
  };

  return (
    <>
      <InvoiceItemsTable>
        <div
          style={{
            display: 'flex',
            backgroundColor: `${Theme.PrimaryFade}`,
          }}
        >
          <Box pad="5px 15px" className="item_name">
            <p>Item Name</p>
          </Box>

          <Box align="right" pad="5px" className="price">
            <p>Unit Price [{currencySymbol}]</p>
          </Box>
          <Box align="right" pad="5px" className="quantity">
            <p>Qty</p>
          </Box>
          <Box align="right" pad="5px 15px 5px 5px" className="sub_total">
            <p>Price [{currencySymbol}]</p>
          </Box>
        </div>
        {items?.map((item) => (
          <div
            style={{
              display: 'flex',
              borderTop: `1px solid #d1d1d1`,
            }}
          >
            {!item?.new_optional_item ? (
              <Box
                pad="15px"
                className="item_name"
                display="flex"
                style={{ justifyContent: 'space-between' }}
              >
                <Text>{item?.item_name}</Text>
                {item?.optional_item === true && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text>Optional fee</Text>
                    <div
                      style={{
                        color: `${Theme.PrimaryRed}`,
                        cursor: 'pointer',
                      }}
                      onClick={() => deleteItemFromInvoice(item.item_id)}
                    >
                      <Text>
                        <i className="saf-trash" />
                        Remove
                      </Text>
                    </div>
                  </div>
                )}
              </Box>
            ) : (
              <div className="item_name">
                <ModSelect
                  placeholder="Select item"
                  pale={false}
                  style={{ width: '100%', border: '13px' }}
                  options={term?.optional_items?.map((item) => {
                    return {
                      label: item?.payable_item?.name,
                      value: item?.id,
                    };
                  })}
                  error={getFieldError(`item`) ? 'Item is required' : null}
                  {...getFieldProps(`item`, {
                    name: `item`,
                    initialValue: [],
                    onChange: (e) => handleSelectChange(e),
                    rules: [{ required: true }],
                  })}
                />
              </div>
            )}

            <Box pad="15px 5px" align="right" className="price">
              <Text style={{ fontFamily: 'monospace' }}>{formatNumber(item?.unit_price)}</Text>
            </Box>
            <Box pad="15px" align="right" className="quantity">
              <Text style={{ fontFamily: 'monospace' }}>{item?.quantity}</Text>
            </Box>
            <Box pad="15px" align="left" className="sub_total">
              <Text style={{ fontFamily: 'monospace' }}>{formatNumber(item?.amount)}</Text>
            </Box>
          </div>
        ))}

        <div
          style={{
            textAlign: 'center',
            borderTop: `1px solid #d1d1d1`,
            padding: '15px',
            backgroundColor: transparentize(0.8, '#BFD8FC'),
            color: `${Theme.PrimaryColor}`,
            cursor: 'pointer',
          }}
          onClick={() => setAddItemModal(true)}
        >
          <Text>
            <i className="saf-add" style={{ fontSize: '15px' }} />
            Add optional item
          </Text>
        </div>

        <div style={{ display: 'flex', textAlign: 'right' }}>
          <StyledDiv
            style={{
              borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
              padding: '5px 15px',
            }}
          >
            <p>Outstanding Fee</p>
          </StyledDiv>
          <div
            style={{
              width: '20%',
              padding: '5px 15px',
              fontFamily: 'monospace',
              color: Theme.PrimaryRed,
            }}
          >
            <p>{formatNumber(term?.total_balance)}</p>
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
          }}
        >
          <StyledDiv
            style={{
              borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
              padding: '5px 15px',
            }}
          >
            <p>TOTAL</p>
          </StyledDiv>
          <div
            style={{
              width: '20%',
              padding: '5px 15px',
              fontFamily: 'monospace',
              textAlign: 'right',
            }}
          >
            <p>{formatNumber(term?.total_amount_expected)}</p>
          </div>
        </div>
      </InvoiceItemsTable>
      <AddItemModal
        open={addItemModal}
        addToInvoice={addToInvoice}
        term={term}
        close={() => setAddItemModal(false)}
        addingItem={addingItem}
      />
    </>
  );
};

export default createForm()(TermBreakdown);
