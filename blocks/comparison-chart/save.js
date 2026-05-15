/**
 * Comparison Chart Block Save Component
 */

import { useBlockProps } from '@wordpress/block-editor';
import { blockClass, elementClass } from '../../src/shared/utils/classnames';

// Status indicator renderer
const renderStatus = (cellData) => {
    if (!cellData) return null;
    
    // Handle legacy string format
    if (typeof cellData === 'string') {
        return (
            <span 
                className={elementClass('comparison-chart', 'status', { [cellData]: true })}
                aria-label={cellData}
            />
        );
    }
    
    // Handle object format
    if (!cellData.type) return null;
    
    if (cellData.type === 'green-text') {
        return (
            <span className={elementClass('comparison-chart', 'text-with-check')}>
                {cellData.text || ''} <span className={elementClass('comparison-chart', 'check')}>✓</span>
            </span>
        );
    }
    
    return (
        <span 
            className={elementClass('comparison-chart', 'status', { [cellData.type]: true })}
            aria-label={cellData.type}
        />
    );
};

export default function Save({ attributes }) {
    const {
        columns,
        rows,
        showRowLabels,
        alignment
    } = attributes;

    const blockProps = useBlockProps.save({
        className: blockClass('comparison-chart', {
            [`align-${alignment}`]: true,
            'no-row-labels': !showRowLabels
        })
    });

    if (!columns || columns.length === 0 || !rows || rows.length === 0) {
        return null;
    }

    return (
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
                        {rows.map((row) => (
                            <tr key={row.id} className={elementClass('comparison-chart', 'row')}>
                                {showRowLabels && (
                                    <td className={elementClass('comparison-chart', 'cell', { label: true })}>
                                        {row.label}
                                    </td>
                                )}
                                {columns.map((column) => (
                                    <td key={column.id} className={elementClass('comparison-chart', 'cell')}>
                                        {renderStatus(row.cells[column.id])}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
