/**
 * Comparison Chart Block Edit Component
 */

import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl, Button, SelectControl, ToggleControl, Flex, FlexItem } from '@wordpress/components';
import { plus, trash } from '@wordpress/icons';
import { blockClass, elementClass } from '../../src/shared/utils/classnames';

const STATUS_OPTIONS = [
    { label: __('None', 'maw-blocks'), value: '' },
    { label: __('Green Dot', 'maw-blocks'), value: 'green' },
    { label: __('Orange Dot', 'maw-blocks'), value: 'orange' },
    { label: __('Red Dot', 'maw-blocks'), value: 'red' },
    { label: __('Green Text + Check', 'maw-blocks'), value: 'green-text' }
];

const ALIGNMENT_OPTIONS = [
    { label: __('Left', 'maw-blocks'), value: 'left' },
    { label: __('Center', 'maw-blocks'), value: 'center' },
    { label: __('Right', 'maw-blocks'), value: 'right' }
];

// Status indicator renderer
const renderStatus = (cellData) => {
    if (!cellData || !cellData.type) return null;
    
    if (cellData.type === 'green-text') {
        return (
            <span className={elementClass('comparison-chart', 'text-with-check')}>
                {cellData.text || 'TEXT'} <span className={elementClass('comparison-chart', 'check')}>✓</span>
            </span>
        );
    }
    
    const colors = {
        green: '#10b981',
        orange: '#f59e0b',
        red: '#ef4444'
    };
    
    return (
        <span 
            className={elementClass('comparison-chart', 'status', { [cellData.type]: true })}
            style={{ backgroundColor: colors[cellData.type] }}
            aria-label={cellData.type}
        />
    );
};

export default function Edit({ attributes, setAttributes }) {
    const {
        columns,
        rows,
        showRowLabels,
        alignment
    } = attributes;

    const blockProps = useBlockProps({
        className: blockClass('comparison-chart', {
            [`align-${alignment}`]: true,
            'no-row-labels': !showRowLabels
        })
    });

    // Column management
    const addColumn = () => {
        const newId = `col-${Date.now()}`;
        const newColumns = [...columns, {
            id: newId,
            superheading: '',
            heading: `Column ${columns.length + 1}`
        }];
        
        // Add cell for new column in all rows
        const newRows = rows.map(row => ({
            ...row,
            cells: {
                ...row.cells,
                [newId]: { type: '' }
            }
        }));
        
        setAttributes({ columns: newColumns, rows: newRows });
    };

    const updateColumn = (index, field, value) => {
        const newColumns = [...columns];
        newColumns[index][field] = value;
        setAttributes({ columns: newColumns });
    };

    const removeColumn = (index) => {
        const columnId = columns[index].id;
        const newColumns = columns.filter((_, i) => i !== index);
        
        // Remove cells for this column from all rows
        const newRows = rows.map(row => {
            const newCells = { ...row.cells };
            delete newCells[columnId];
            return { ...row, cells: newCells };
        });
        
        setAttributes({ columns: newColumns, rows: newRows });
    };

    // Row management
    const addRow = () => {
        const cells = {};
        columns.forEach(col => {
            cells[col.id] = { type: '' };
        });
        
        const newRows = [...rows, {
            id: `row-${Date.now()}`,
            label: `Row ${rows.length + 1}`,
            cells
        }];
        
        setAttributes({ rows: newRows });
    };

    const updateRowLabel = (index, value) => {
        const newRows = [...rows];
        newRows[index].label = value;
        setAttributes({ rows: newRows });
    };

    const updateCell = (rowIndex, columnId, field, value) => {
        const newRows = [...rows];
        // Ensure cell is an object
        if (typeof newRows[rowIndex].cells[columnId] === 'string') {
            newRows[rowIndex].cells[columnId] = { type: newRows[rowIndex].cells[columnId] };
        }
        if (!newRows[rowIndex].cells[columnId]) {
            newRows[rowIndex].cells[columnId] = { type: '' };
        }
        newRows[rowIndex].cells[columnId][field] = value;
        setAttributes({ rows: newRows });
    };

    const removeRow = (index) => {
        const newRows = rows.filter((_, i) => i !== index);
        setAttributes({ rows: newRows });
    };

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Chart Settings', 'maw-blocks')} initialOpen={true}>
                    <ToggleControl
                        label={__('Show Row Labels', 'maw-blocks')}
                        checked={showRowLabels}
                        onChange={(value) => setAttributes({ showRowLabels: value })}
                    />
                    <SelectControl
                        label={__('Alignment', 'maw-blocks')}
                        value={alignment}
                        options={ALIGNMENT_OPTIONS}
                        onChange={(value) => setAttributes({ alignment: value })}
                    />
                </PanelBody>

                <PanelBody title={__('Columns', 'maw-blocks')} initialOpen={false}>
                    {columns.map((column, index) => (
                        <div key={column.id} style={{ marginBottom: '20px', padding: '12px', background: '#f8f9fb', borderRadius: '6px' }}>
                            <Flex justify="space-between" align="flex-start">
                                <FlexItem style={{ flex: 1 }}>
                                    <TextControl
                                        label={__('Superheading', 'maw-blocks')}
                                        value={column.superheading}
                                        onChange={(value) => updateColumn(index, 'superheading', value)}
                                        placeholder={__('e.g., Mobile Manipulation', 'maw-blocks')}
                                    />
                                    <TextControl
                                        label={__('Heading', 'maw-blocks')}
                                        value={column.heading}
                                        onChange={(value) => updateColumn(index, 'heading', value)}
                                        placeholder={__('e.g., Locus Array', 'maw-blocks')}
                                    />
                                </FlexItem>
                                {columns.length > 1 && (
                                    <Button
                                        icon={trash}
                                        isDestructive
                                        label={__('Remove Column', 'maw-blocks')}
                                        onClick={() => removeColumn(index)}
                                        style={{ marginTop: '20px' }}
                                    />
                                )}
                            </Flex>
                        </div>
                    ))}
                    <Button
                        icon={plus}
                        variant="secondary"
                        onClick={addColumn}
                    >
                        {__('Add Column', 'maw-blocks')}
                    </Button>
                </PanelBody>

                <PanelBody title={__('Rows', 'maw-blocks')} initialOpen={false}>
                    {rows.map((row, index) => (
                        <div key={row.id} style={{ marginBottom: '16px', padding: '12px', background: '#f8f9fb', borderRadius: '6px' }}>
                            <Flex justify="space-between" align="flex-start">
                                <FlexItem style={{ flex: 1 }}>
                                    <TextControl
                                        label={__('Row Label', 'maw-blocks')}
                                        value={row.label}
                                        onChange={(value) => updateRowLabel(index, value)}
                                    />
                                </FlexItem>
                                {rows.length > 1 && (
                                    <Button
                                        icon={trash}
                                        isDestructive
                                        label={__('Remove Row', 'maw-blocks')}
                                        onClick={() => removeRow(index)}
                                        style={{ marginTop: '20px' }}
                                    />
                                )}
                            </Flex>
                        </div>
                    ))}
                    <Button
                        icon={plus}
                        variant="secondary"
                        onClick={addRow}
                    >
                        {__('Add Row', 'maw-blocks')}
                    </Button>
                </PanelBody>
            </InspectorControls>

            <div {...blockProps}>
                <div className={elementClass('comparison-chart', 'container')}>
                    <table className={elementClass('comparison-chart', 'table')}>
                        <thead className={elementClass('comparison-chart', 'header')}>
                            <tr>
                                {showRowLabels && (
                                    <th className={elementClass('comparison-chart', 'header-cell', { label: true })} />
                                )}
                                {columns.map((column) => (
                                    <th key={column.id} className={elementClass('comparison-chart', 'header-cell')}>
                                        {column.superheading && (
                                            <div className={elementClass('comparison-chart', 'superheading')}>
                                                {column.superheading}
                                            </div>
                                        )}
                                        <div className={elementClass('comparison-chart', 'heading')}>
                                            {column.heading}
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className={elementClass('comparison-chart', 'body')}>
                            {rows.map((row, rowIndex) => (
                                <tr key={row.id} className={elementClass('comparison-chart', 'row')}>
                                    {showRowLabels && (
                                        <td className={elementClass('comparison-chart', 'cell', { label: true })}>
                                            {row.label}
                                        </td>
                                    )}
                                    {columns.map((column) => {
                                        const cellData = row.cells[column.id];
                                        const cellType = typeof cellData === 'string' ? cellData : (cellData?.type || '');
                                        const cellText = typeof cellData === 'object' ? (cellData?.text || '') : '';
                                        
                                        return (
                                            <td key={column.id} className={elementClass('comparison-chart', 'cell')}>
                                                <SelectControl
                                                    value={cellType}
                                                    options={STATUS_OPTIONS}
                                                    onChange={(value) => updateCell(rowIndex, column.id, 'type', value)}
                                                    __nextHasNoMarginBottom
                                                />
                                                {cellType === 'green-text' && (
                                                    <TextControl
                                                        placeholder={__('Enter text...', 'maw-blocks')}
                                                        value={cellText}
                                                        onChange={(value) => updateCell(rowIndex, column.id, 'text', value)}
                                                        style={{ marginTop: '8px' }}
                                                    />
                                                )}
                                                <div className={elementClass('comparison-chart', 'status-preview')}>
                                                    {renderStatus(typeof cellData === 'string' ? { type: cellData } : cellData)}
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
